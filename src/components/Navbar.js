// src/components/Navbar.js
import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { toast } from 'react-toastify';
import './Navbar.css';

const Navbar = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const { getCartItemsCount } = useCart();
  const { user, logout, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/products?search=${searchQuery.trim()}`);
      setSearchQuery('');
    }
  };

  const toggleMenu = () => {
    setIsMenuOpen(!isMenuOpen);
  };

  const handleLogout = async () => {
    try {
      await logout();
      toast.success('Logged out successfully');
      navigate('/');
    } catch (error) {
      toast.error('Error logging out');
    }
  };

  return (
    <nav className="navbar">
      <div className="container">
        <div className="navbar-brand">
          <Link to="/" className="brand-link">
            <h2>✨ Elite Jewelry</h2>
          </Link>
        </div>

        <div className={`navbar-menu ${isMenuOpen ? 'active' : ''}`}>
          <ul className="navbar-nav">
            <li><Link to="/" onClick={() => setIsMenuOpen(false)}>Home</Link></li>
            <li className="dropdown">
              <span className="dropdown-toggle">Collections</span>
              <div className="dropdown-menu">
                <Link to="/products/bracelets" onClick={() => setIsMenuOpen(false)}>Bracelets</Link>
                <Link to="/products/necklaces" onClick={() => setIsMenuOpen(false)}>Necklaces</Link>
                <Link to="/products/anklets" onClick={() => setIsMenuOpen(false)}>Anklets</Link>
                <Link to="/products" onClick={() => setIsMenuOpen(false)}>All Products</Link>
              </div>
            </li>
            <li><Link to="/contact" onClick={() => setIsMenuOpen(false)}>Contact</Link></li>
          </ul>

          <div className="navbar-actions">
            <form onSubmit={handleSearch} className="search-form">
              <input
                type="text"
                placeholder="Search jewelry..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="search-input"
              />
              <button type="submit" className="search-btn">🔍</button>
            </form>

            <Link to="/cart" className="cart-link">
              <span className="cart-icon">🛒</span>
              {getCartItemsCount() > 0 && (
                <span className="cart-count">{getCartItemsCount()}</span>
              )}
            </Link>

            {/* Authentication Links */}
            <div className="auth-links">
              {isAuthenticated ? (
                <div className="user-menu">
                  <span className="user-greeting">
                    Hi, {user?.displayName || user?.email?.split('@')[0]}
                  </span>
                  <button onClick={handleLogout} className="logout-btn">
                    Logout
                  </button>
                </div>
              ) : (
                <div className="auth-buttons">
                  <Link to="/login" className="login-link">Login</Link>
                  <Link to="/register" className="register-link">Register</Link>
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="mobile-menu-toggle" onClick={toggleMenu}>
          <span></span>
          <span></span>
          <span></span>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
