import React, { useEffect, useState } from 'react';
import axios from 'axios';

export default function RequestList({ isAdmin, onUpdate }) {
  const [requests, setRequests] = useState([]);

  useEffect(() => {
    fetchRequests();
  }, []);

  const fetchRequests = async () => {
    try {
      const res = await axios.get('http://localhost:5000/requests');
      setRequests(res.data);
    } catch (err) {
      console.error('Failed to fetch requests:', err);
    }
  };

  const handleStatusUpdate = async (requestId, newStatus) => {
    try {
      await axios.put(`http://localhost:5000/requests/${requestId}`, { status: newStatus });
      alert(`Request ${newStatus} successfully`);
      fetchRequests();
      onUpdate();
    } catch (err) {
      alert('Failed to update request: ' + (err.response?.data?.error || err.message));
    }
  };

  const handleDelete = async (requestId, hospital) => {
    if (window.confirm(`Are you sure you want to delete request from ${hospital}?`)) {
      try {
        await axios.delete(`http://localhost:5000/requests/${requestId}`);
        alert('Request deleted successfully');
        fetchRequests();
        onUpdate();
      } catch (err) {
        alert('Failed to delete request: ' + (err.response?.data?.error || err.message));
      }
    }
  };

  const getStatusClass = (status) => {
    switch(status) {
      case 'approved': return 'status-approved';
      case 'rejected': return 'status-rejected';
      default: return 'status-pending';
    }
  };

  return (
    <div>
      {requests.length === 0 ? (
        <p>No blood requests found.</p>
      ) : (
        <div className="request-list">
          {requests.map((request) => (
            <div key={request.id} className="request-card">
              <div className="request-header">
                <span className="blood-type-badge">{request.blood_type}</span>
                <span className={`status-badge ${getStatusClass(request.status)}`}>
                  {request.status}
                </span>
              </div>
              <p><strong>Hospital:</strong> {request.hospital}</p>
              <p><strong>Units:</strong> {request.amount}</p>
              <p><strong>Requested:</strong> {request.created_at}</p>
              
              {isAdmin && (
                <div className="button-group">
                  {request.status === 'pending' && (
                    <>
                      <button 
                        onClick={() => handleStatusUpdate(request.id, 'approved')}
                        className="btn-approve"
                      >
                        Approve
                      </button>
                      <button 
                        onClick={() => handleStatusUpdate(request.id, 'rejected')}
                        className="btn-reject"
                      >
                        Reject
                      </button>
                    </>
                  )}
                  <button 
                    onClick={() => handleDelete(request.id, request.hospital)}
                    className="btn-delete"
                  >
                    Delete
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
