// src/components/Footer.js
import React from 'react';
import { Link } from 'react-router-dom';
import './Footer.css';

const Footer = () => {
  const year = new Date().getFullYear();
  return (
    <footer className="footer">
      <div className="container footer-grid">
        <div className="footer-brand">
          <h3>✨ Elite Jewelry</h3>
          <p>Handcrafted elegance for every occasion.</p>
        </div>
        <div className="footer-links">
          <h4>Shop</h4>
          <Link to="/products/bracelets">Bracelets</Link>
          <Link to="/products/necklaces">Necklaces</Link>
          <Link to="/products/anklets">Anklets</Link>
          <Link to="/products">All Products</Link>
        </div>
        <div className="footer-contact">
          <h4>Contact</h4>
          <Link to="/contact">Contact Us</Link>
          <a href="mailto:support@elitejewelry.example">support@elitejewelry.example</a>
        </div>
      </div>
      <div className="footer-bottom">
        <div className="container">
          <p>© {year} Elite Jewelry. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
