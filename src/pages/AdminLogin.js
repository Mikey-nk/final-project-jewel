// src/pages/AdminLogin.js
import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { toast } from 'react-toastify';
import { useAdmin } from '../context/AdminContext';

const AdminLogin = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { adminLogin } = useAdmin();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const from = location.state?.from?.pathname || '/admin/dashboard';

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email || !password) {
      toast.error('Please enter email and password');
      return;
    }

    try {
      setLoading(true);
      await adminLogin(email, password);
      toast.success('Admin login successful');
      navigate(from, { replace: true });
    } catch (err) {
      console.error('Admin login error:', err);
      let errorMessage = 'Admin login failed';
      
      switch (err.code) {
        case 'auth/user-not-found':
          errorMessage = 'Admin account not found';
          break;
        case 'auth/wrong-password':
          errorMessage = 'Incorrect admin password';
          break;
        case 'auth/invalid-email':
          errorMessage = 'Invalid email address';
          break;
        default:
          errorMessage = err.message || 'Admin login failed';
      }
      
      toast.error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container" style={{ padding: '2rem 0', minHeight: '80vh', display: 'flex', alignItems: 'center' }}>
      <div className="grid grid-2" style={{ width: '100%' }}>
        <div className="card">
          <h1 style={{ color: 'var(--primary-gold)', marginBottom: '0.5rem' }}>Admin Access</h1>
          <p style={{ color: 'var(--dark-gray)', marginBottom: '2rem' }}>
            Enter admin credentials to access the dashboard
          </p>
          
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label htmlFor="email">Admin Email</label>
              <input
                id="email"
                type="email"
                className="form-control"
                placeholder="admin@auricjewels.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="password">Admin Password</label>
              <input
                id="password"
                type="password"
                className="form-control"
                placeholder="Enter admin password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>

            <button className="btn btn-primary" type="submit" disabled={loading}>
              {loading ? 'Signing in...' : 'Admin Sign In'}
            </button>
          </form>

          <div style={{ marginTop: '2rem', padding: '1rem', backgroundColor: 'var(--light-gray)', borderRadius: '4px' }}>
            <h4 style={{ color: 'var(--primary-gold)', marginBottom: '0.5rem' }}>Admin Credentials</h4>
            <p style={{ color: 'var(--dark-gray)', fontSize: '0.9rem', margin: 0 }}>
              <strong>Email:</strong> admin@auricjewels.com<br />
              <strong>Password:</strong> AdminJewels2024!
            </p>
          </div>
        </div>

        <div className="card">
          <h2 style={{ color: 'var(--primary-gold)' }}>Admin Dashboard</h2>
          <p style={{ color: 'var(--dark-gray)' }}>
            Access the admin dashboard to manage your jewelry store:
          </p>
          <ul style={{ color: 'var(--dark-gray)', paddingLeft: '1.5rem', lineHeight: 1.8 }}>
            <li>Add and manage jewelry products</li>
            <li>Create and edit product categories</li>
            <li>View and manage customer orders</li>
            <li>Update order status and tracking</li>
            <li>Monitor inventory and stock levels</li>
          </ul>
        </div>
      </div>
    </div>
  );
};

export default AdminLogin;
