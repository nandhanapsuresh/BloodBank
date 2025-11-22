import React, { useState, useEffect } from 'react';
import axios from 'axios';
import DonorList from './components/DonorList';
import RegisterForm from './components/RegisterForm';
import RequestForm from './components/RequestForm';
import RequestList from './components/RequestList';
import InventoryView from './components/InventoryView';
import AdminLogin from './components/AdminLogin';
import './styles.css';

// Configure axios to send credentials (cookies) with every request
axios.defaults.withCredentials = true;

export default function App() {
  const [isAdmin, setIsAdmin] = useState(false);
  const [showAdminLogin, setShowAdminLogin] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    checkAdminStatus();
  }, []);

  const checkAdminStatus = async () => {
    try {
      const res = await axios.get('http://localhost:5000/admin/check');
      setIsAdmin(res.data.is_admin);
    } catch (err) {
      console.error('Failed to check admin status:', err);
    }
  };

  const handleLoginSuccess = () => {
    setIsAdmin(true);
    setShowAdminLogin(false);
    setRefreshKey(prev => prev + 1); // Trigger refresh of all components
  };

  const handleLogout = async () => {
    try {
      await axios.post('http://localhost:5000/admin/logout');
      setIsAdmin(false);
      setRefreshKey(prev => prev + 1); // Trigger refresh of all components
    } catch (err) {
      console.error('Logout failed:', err);
    }
  };

  const triggerRefresh = () => {
    setRefreshKey(prev => prev + 1);
  };

  return (
    <div>
      <header className="header">
        <h1>Blood Bank Management System</h1>
        <div className="header-actions">
          {isAdmin ? (
            <>
              <span className="admin-badge">Admin Mode</span>
              <button onClick={handleLogout} className="btn-logout">
                Logout
              </button>
            </>
          ) : (
            <button onClick={() => setShowAdminLogin(true)} className="btn-admin">
              Admin Login
            </button>
          )}
        </div>
      </header>

      {showAdminLogin && !isAdmin && (
        <AdminLogin 
          onSuccess={handleLoginSuccess}
          onClose={() => setShowAdminLogin(false)}
        />
      )}

      <div className="container">
        <div className="grid">
          <div>
            <div className="card">
              <h2>Donor Registry</h2>
              <DonorList 
                key={`donors-${refreshKey}`}
                isAdmin={isAdmin}
                onUpdate={triggerRefresh}
              />
            </div>
            <div className="card">
              <h2>Register as Donor</h2>
              <RegisterForm onSuccess={triggerRefresh} />
            </div>
          </div>
          <div>
            <div className="card">
              <h2>Blood Requests</h2>
              <RequestForm onSuccess={triggerRefresh} />
              <RequestList 
                key={`requests-${refreshKey}`}
                isAdmin={isAdmin}
                onUpdate={triggerRefresh}
              />
            </div>
            <div className="card">
              <h2>Current Inventory</h2>
              <InventoryView 
                key={`inventory-${refreshKey}`}
                isAdmin={isAdmin}
                onUpdate={triggerRefresh}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}