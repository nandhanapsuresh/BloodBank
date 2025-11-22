import React, { useEffect, useState } from 'react';
import axios from 'axios';

export default function InventoryView({ isAdmin, onUpdate }) {
  const [items, setItems] = useState([]);
  const [editingType, setEditingType] = useState(null);
  const [editUnits, setEditUnits] = useState('');

  useEffect(() => {
    fetchInventory();
  }, []);

  async function fetchInventory() {
    try {
      const res = await axios.get('http://localhost:5000/inventory');
      setItems(res.data);
    } catch (err) {
      console.error(err);
      alert('Failed to fetch inventory');
    }
  }

  const handleEdit = (bloodType, currentUnits) => {
    setEditingType(bloodType);
    setEditUnits(currentUnits);
  };

  const handleUpdate = async (bloodType) => {
    try {
      await axios.put('http://localhost:5000/inventory', {
        blood_type: bloodType,
        units: parseInt(editUnits)
      });
      alert('Inventory updated successfully');
      setEditingType(null);
      fetchInventory();
      onUpdate();
    } catch (err) {
      alert('Failed to update inventory: ' + (err.response?.data?.error || err.message));
    }
  };

  const handleCancel = () => {
    setEditingType(null);
    setEditUnits('');
  };

  return (
    <div>
      {items.length === 0 ? (
        <p>No inventory data available.</p>
      ) : (
        <div className="inventory-grid">
          {items.map((item) => (
            <div key={item.blood_type} className="inventory-card">
              <div className="blood-type-large">{item.blood_type}</div>
              
              {editingType === item.blood_type ? (
                <div className="edit-inline">
                  <input
                    type="number"
                    value={editUnits}
                    onChange={(e) => setEditUnits(e.target.value)}
                    className="form-input-small"
                    min="0"
                  />
                  <div className="button-group-inline">
                    <button onClick={() => handleUpdate(item.blood_type)} className="btn-save-small">
                      ✓
                    </button>
                    <button onClick={handleCancel} className="btn-cancel-small">
                      ✗
                    </button>
                  </div>
                </div>
              ) : (
                <>
                  <div className="units-display">{item.units} units</div>
                  {isAdmin && (
                    <button 
                      onClick={() => handleEdit(item.blood_type, item.units)}
                      className="btn-edit-small"
                    >
                      Edit
                    </button>
                  )}
                </>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
