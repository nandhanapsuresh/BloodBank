# BloodBankProject

This repository contains a simple Blood Bank application with a Flask backend, React frontend, and MySQL schema.

Structure
- backend/ - Flask API
- frontend/ - React UI
- mysql/ - SQL schema and sample data

Quick setup (Windows PowerShell)

1) Prepare MySQL
- Ensure MySQL server is running and you can connect as a user with privileges.
- Import schema and sample data:

```powershell
# from project root
mysql -u root -p < .\mysql\schema.sql
mysql -u root -p < .\mysql\sample_data.sql
```

2) Backend

Copy `.env.example` to `.env` in `backend/` and edit DB credentials, or set environment variables.

Install and run the backend:

```powershell
cd .\backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
# set env vars (or create .env)
$env:DB_HOST='localhost'; $env:DB_USER='root'; $env:DB_PASSWORD=''; $env:DB_NAME='bloodbank'; $env:PORT='5000'
python app.py
```

Backend will run at http://localhost:5000

3) Frontend

```powershell
cd ..\frontend
npm install
npm start
```

The frontend runs at http://localhost:3000 and talks to the backend at port 5000.

Notes and next steps
- This is a minimal scaffold. Production hardening (input validation, auth, migrations, and error handling) should be added before deployment.
- If you prefer SQLite for quick local testing, I can modify the backend to use SQLite instead of MySQL.
