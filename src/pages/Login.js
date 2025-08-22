// src/pages/Login.js
import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { toast } from 'react-toastify';

const Login = () => {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email || !password) {
      toast.error('Please enter email and password');
      return;
    }
    if (password.length < 6) {
      toast.error('Password must be at least 6 characters');
      return;
    }

    try {
      setLoading(true);
      // Mock login - no backend call, keeps existing app behavior unchanged
      await new Promise((res) => setTimeout(res, 600));
      toast.success('Logged in successfully');
      navigate('/');
    } catch (err) {
      toast.error('Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container" style={{ padding: '2rem 0' }}>
      <div className="grid grid-2">
        <div className="card">
          <h1>Welcome back</h1>
          <p style={{ color: 'var(--dark-gray)', marginBottom: 16 }}>Login to your account</p>
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label htmlFor="email">Email</label>
              <input
                id="email"
                type="email"
                className="form-control"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="password">Password</label>
              <input
                id="password"
                type="password"
                className="form-control"
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>

            <button className="btn btn-primary" type="submit" disabled={loading}>
              {loading ? 'Signing in...' : 'Sign In'}
            </button>
          </form>

          <div style={{ marginTop: 16, color: 'var(--dark-gray)' }}>
            Don't have an account? <Link to="/register">Create one</Link>
          </div>
        </div>

        <div className="card">
          <h2>Exclusive Jewelry, Just For You</h2>
          <p style={{ color: 'var(--dark-gray)' }}>
            Sign in to save your cart, track orders, and receive personalized recommendations.
          </p>
        </div>
      </div>
    </div>
  );
};

export default Login;
