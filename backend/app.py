from flask import Flask, request, jsonify, session
from flask_cors import CORS
import mysql.connector
from mysql.connector import Error
import os
from dotenv import load_dotenv
from functools import wraps
import secrets

# Load environment variables from .env file
load_dotenv()

app = Flask(__name__)
app.secret_key = os.getenv('SECRET_KEY', secrets.token_hex(32))
CORS(app, supports_credentials=True)

# Admin password from environment variable
ADMIN_PASSWORD = os.getenv('ADMIN_PASSWORD', 'admin123')

def get_db_connection():
    try:
        conn = mysql.connector.connect(
            host=os.getenv('DB_HOST', 'localhost'),
            user=os.getenv('DB_USER', 'root'),
            password=os.getenv('DB_PASSWORD', ''),
            database=os.getenv('DB_NAME', 'bloodbank')
        )
        return conn
    except Error as e:
        app.logger.error('DB connection error: %s', e)
        print(f'Database connection failed: {str(e)}')
        return None

def admin_required(f):
    @wraps(f)
    def decorated_function(*args, **kwargs):
        if not session.get('is_admin'):
            return jsonify({'error': 'admin authentication required'}), 401
        return f(*args, **kwargs)
    return decorated_function


@app.route('/')
def home():
    return jsonify({'message': 'Blood Bank API is running'}), 200

# ============= ADMIN AUTH ROUTES =============
@app.route('/admin/login', methods=['POST'])
def admin_login():
    data = request.json
    password = data.get('password')
    
    if password == ADMIN_PASSWORD:
        session['is_admin'] = True
        return jsonify({'success': True, 'message': 'login successful'}), 200
    else:
        return jsonify({'success': False, 'error': 'invalid password'}), 401

@app.route('/admin/logout', methods=['POST'])
def admin_logout():
    session.pop('is_admin', None)
    return jsonify({'message': 'logged out'}), 200

@app.route('/admin/check', methods=['GET'])
def check_admin():
    return jsonify({'is_admin': session.get('is_admin', False)}), 200

# ============= DONOR ROUTES =============
@app.route('/donors', methods=['GET'])
def list_donors():
    conn = get_db_connection()
    if not conn:
        return jsonify({'error': 'db connection failed'}), 500
    cursor = conn.cursor(dictionary=True)
    cursor.execute('SELECT id, name, blood_type, city, phone FROM donors')
    rows = cursor.fetchall()
    cursor.close()
    conn.close()
    return jsonify(rows)

@app.route('/donors', methods=['POST'])
def register_donor():
    data = request.json
    required = ['name', 'blood_type']
    if not all(k in data for k in required):
        return jsonify({'error': 'missing fields'}), 400

    conn = get_db_connection()
    if not conn:
        return jsonify({'error': 'db connection failed'}), 500
    cursor = conn.cursor()
    cursor.execute(
        'INSERT INTO donors (name, blood_type, city, phone) VALUES (%s, %s, %s, %s)',
        (data.get('name'), data.get('blood_type'), data.get('city'), data.get('phone'))
    )
    conn.commit()
    donor_id = cursor.lastrowid
    cursor.close()
    conn.close()
    return jsonify({'id': donor_id}), 201

@app.route('/donors/<int:donor_id>', methods=['PUT'])
@admin_required
def update_donor(donor_id):
    data = request.json
    conn = get_db_connection()
    if not conn:
        return jsonify({'error': 'db connection failed'}), 500
    
    cursor = conn.cursor()
    cursor.execute(
        'UPDATE donors SET name=%s, blood_type=%s, city=%s, phone=%s WHERE id=%s',
        (data.get('name'), data.get('blood_type'), data.get('city'), data.get('phone'), donor_id)
    )
    conn.commit()
    cursor.close()
    conn.close()
    return jsonify({'message': 'donor updated'}), 200

@app.route('/donors/<int:donor_id>', methods=['DELETE'])
@admin_required
def delete_donor(donor_id):
    conn = get_db_connection()
    if not conn:
        return jsonify({'error': 'db connection failed'}), 500
    
    cursor = conn.cursor()
    cursor.execute('DELETE FROM donors WHERE id=%s', (donor_id,))
    conn.commit()
    cursor.close()
    conn.close()
    return jsonify({'message': 'donor deleted'}), 200

# ============= REQUEST ROUTES =============
@app.route('/requests', methods=['POST'])
def create_request():
    data = request.json
    required = ['blood_type', 'amount', 'hospital']
    if not all(k in data for k in required):
        return jsonify({'error': 'missing fields'}), 400

    conn = get_db_connection()
    if not conn:
        return jsonify({'error': 'db connection failed'}), 500
    cursor = conn.cursor()
    cursor.execute(
        'INSERT INTO requests (blood_type, amount, hospital, status) VALUES (%s, %s, %s, %s)',
        (data.get('blood_type'), data.get('amount'), data.get('hospital'), 'pending')
    )
    conn.commit()
    req_id = cursor.lastrowid
    cursor.close()
    conn.close()
    return jsonify({'id': req_id}), 201

@app.route('/requests', methods=['GET'])
def list_requests():
    conn = get_db_connection()
    if not conn:
        return jsonify({'error': 'db connection failed'}), 500
    cursor = conn.cursor(dictionary=True)
    cursor.execute('''
        SELECT id, blood_type, amount, hospital, status, 
               DATE_FORMAT(created_at, '%Y-%m-%d %H:%i') as created_at 
        FROM requests 
        ORDER BY created_at DESC
    ''')
    rows = cursor.fetchall()
    cursor.close()
    conn.close()
    return jsonify(rows)

@app.route('/requests/<int:request_id>', methods=['PUT'])
@admin_required
def update_request(request_id):
    data = request.json
    new_status = data.get('status', 'pending')
    
    conn = get_db_connection()
    if not conn:
        return jsonify({'error': 'db connection failed'}), 500
    
    try:
        cursor = conn.cursor(dictionary=True)
        
        # Get the request details
        cursor.execute(
            'SELECT blood_type, amount, status FROM requests WHERE id=%s',
            (request_id,)
        )
        request_data = cursor.fetchone()
        
        if not request_data:
            cursor.close()
            conn.close()
            return jsonify({'error': 'request not found'}), 404
        
        blood_type = request_data['blood_type']
        amount = request_data['amount']
        current_status = request_data['status']
        
        # If status is being changed to 'approved' and was not already approved
        if new_status == 'approved' and current_status != 'approved':
            # Check current inventory for this blood type
            cursor.execute(
                'SELECT units FROM inventory WHERE blood_type=%s',
                (blood_type,)
            )
            inventory_data = cursor.fetchone()
            
            if not inventory_data:
                cursor.close()
                conn.close()
                return jsonify({
                    'error': f'Blood type {blood_type} not found in inventory'
                }), 400
            
            available_units = inventory_data['units']
            
            # Check if enough units are available
            if available_units < amount:
                cursor.close()
                conn.close()
                return jsonify({
                    'error': f'Insufficient inventory. Available: {available_units} units, Requested: {amount} units'
                }), 400
            
            # Update inventory - deduct the requested amount
            new_units = available_units - amount
            cursor.execute(
                'UPDATE inventory SET units=%s WHERE blood_type=%s',
                (new_units, blood_type)
            )
            
            # Log the transaction (optional but recommended)
            app.logger.info(
                f'Inventory updated: {blood_type} reduced by {amount} units. '
                f'Previous: {available_units}, New: {new_units}'
            )
        
        # If status is being changed from 'approved' to something else, restore inventory
        elif current_status == 'approved' and new_status != 'approved':
            # Restore inventory by adding back the amount
            cursor.execute(
                'SELECT units FROM inventory WHERE blood_type=%s',
                (blood_type,)
            )
            inventory_data = cursor.fetchone()
            
            if inventory_data:
                restored_units = inventory_data['units'] + amount
                cursor.execute(
                    'UPDATE inventory SET units=%s WHERE blood_type=%s',
                    (restored_units, blood_type)
                )
                app.logger.info(
                    f'Inventory restored: {blood_type} increased by {amount} units. '
                    f'New total: {restored_units}'
                )
        
        # Update the request status
        cursor.execute(
            'UPDATE requests SET status=%s WHERE id=%s',
            (new_status, request_id)
        )
        
        # Commit all changes
        conn.commit()
        cursor.close()
        conn.close()
        
        return jsonify({
            'message': 'request updated successfully',
            'blood_type': blood_type,
            'amount': amount,
            'new_status': new_status
        }), 200
        
    except Error as e:
        # Rollback in case of any error
        conn.rollback()
        cursor.close()
        conn.close()
        app.logger.error(f'Error updating request: {str(e)}')
        return jsonify({'error': f'Failed to update request: {str(e)}'}), 500

@app.route('/requests/<int:request_id>', methods=['DELETE'])
@admin_required
def delete_request(request_id):
    conn = get_db_connection()
    if not conn:
        return jsonify({'error': 'db connection failed'}), 500
    
    cursor = conn.cursor()
    cursor.execute('DELETE FROM requests WHERE id=%s', (request_id,))
    conn.commit()
    cursor.close()
    conn.close()
    return jsonify({'message': 'request deleted'}), 200

# ============= INVENTORY ROUTES =============
@app.route('/inventory', methods=['GET'])
def view_inventory():
    conn = get_db_connection()
    if not conn:
        return jsonify({'error': 'db connection failed'}), 500
    cursor = conn.cursor(dictionary=True)
    cursor.execute('SELECT blood_type, units FROM inventory')
    rows = cursor.fetchall()
    cursor.close()
    conn.close()
    return jsonify(rows)

@app.route('/inventory', methods=['PUT'])
@admin_required
def update_inventory():
    data = request.json
    blood_type = data.get('blood_type')
    units = data.get('units')
    
    if not blood_type or units is None:
        return jsonify({'error': 'missing blood_type or units'}), 400
    
    conn = get_db_connection()
    if not conn:
        return jsonify({'error': 'db connection failed'}), 500
    
    cursor = conn.cursor()
    cursor.execute(
        'INSERT INTO inventory (blood_type, units) VALUES (%s, %s) ON DUPLICATE KEY UPDATE units=%s',
        (blood_type, units, units)
    )
    conn.commit()
    cursor.close()
    conn.close()
    return jsonify({'message': 'inventory updated'}), 200


if __name__ == '__main__':
    port = int(os.environ.get('PORT', 5000))
    app.run(host='0.0.0.0', port=port, debug=True)