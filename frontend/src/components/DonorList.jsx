import React, { useEffect, useState } from 'react';
import axios from 'axios';

export default function DonorList({ isAdmin, onUpdate }) {
  const [donors, setDonors] = useState([]);
  const [editingId, setEditingId] = useState(null);
  const [editForm, setEditForm] = useState({});

  useEffect(() => {
    fetchDonors();
  }, []);

  async function fetchDonors() {
    try {
      const res = await axios.get('http://localhost:5000/donors');
      setDonors(res.data);
    } catch (err) {
      console.error(err);
      alert('Failed to fetch donors');
    }
  }

  const handleEdit = (donor) => {
    setEditingId(donor.id);
    setEditForm({ ...donor });
  };

  const handleUpdate = async (donorId) => {
    try {
      await axios.put(`http://localhost:5000/donors/${donorId}`, editForm);
      alert('Donor updated successfully');
      setEditingId(null);
      fetchDonors();
      onUpdate();
    } catch (err) {
      alert('Failed to update donor: ' + (err.response?.data?.error || err.message));
    }
  };

  const handleDelete = async (donorId, donorName) => {
    if (window.confirm(`Are you sure you want to delete donor: ${donorName}?`)) {
      try {
        await axios.delete(`http://localhost:5000/donors/${donorId}`);
        alert('Donor deleted successfully');
        fetchDonors();
        onUpdate();
      } catch (err) {
        alert('Failed to delete donor: ' + (err.response?.data?.error || err.message));
      }
    }
  };

  const handleCancel = () => {
    setEditingId(null);
    setEditForm({});
  };

  return (
    <div>
      {donors.length === 0 ? (
        <p>No donors registered yet.</p>
      ) : (
        <div className="donor-list">
          {donors.map((donor) => (
            <div key={donor.id} className="donor-card">
              {editingId === donor.id ? (
                // Edit Mode
                <div className="edit-form">
                  <input
                    type="text"
                    value={editForm.name}
                    onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
                    placeholder="Name"
                    className="form-input"
                  />
                  <select
                    value={editForm.blood_type}
                    onChange={(e) => setEditForm({ ...editForm, blood_type: e.target.value })}
                    className="form-input"
                  >
                    <option value="A+">A+</option>
                    <option value="A-">A-</option>
                    <option value="B+">B+</option>
                    <option value="B-">B-</option>
                    <option value="O+">O+</option>
                    <option value="O-">O-</option>
                    <option value="AB+">AB+</option>
                    <option value="AB-">AB-</option>
                  </select>
                  <input
                    type="text"
                    value={editForm.city}
                    onChange={(e) => setEditForm({ ...editForm, city: e.target.value })}
                    placeholder="City"
                    className="form-input"
                  />
                  <input
                    type="text"
                    value={editForm.phone}
                    onChange={(e) => setEditForm({ ...editForm, phone: e.target.value })}
                    placeholder="Phone"
                    className="form-input"
                  />
                  <div className="button-group">
                    <button onClick={() => handleUpdate(donor.id)} className="btn-save">
                      Save
                    </button>
                    <button onClick={handleCancel} className="btn-cancel">
                      Cancel
                    </button>
                  </div>
                </div>
              ) : (
                // View Mode
                <>
                  <h3>{donor.name}</h3>
                  <p><strong>Blood Type:</strong> {donor.blood_type}</p>
                  <p><strong>City:</strong> {donor.city || 'N/A'}</p>
                  <p><strong>Phone:</strong> {donor.phone || 'N/A'}</p>
                  
                  {isAdmin && (
                    <div className="button-group">
                      <button 
                        onClick={() => handleEdit(donor)} 
                        className="btn-edit"
                      >
                        Edit
                      </button>
                      <button 
                        onClick={() => handleDelete(donor.id, donor.name)} 
                        className="btn-delete"
                      >
                        Delete
                      </button>
                    </div>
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
