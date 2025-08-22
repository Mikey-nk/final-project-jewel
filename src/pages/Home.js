// src/pages/Home.js
import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import ProductCard from '../components/ProductCard';
import { getFeaturedProducts } from '../services/api';
import './Home.css';

const Home = () => {
  const [featuredProducts, setFeaturedProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadFeaturedProducts = async () => {
      try {
        const products = await getFeaturedProducts();
        setFeaturedProducts(products);
      } catch (error) {
        console.error('Error loading featured products:', error);
      } finally {
        setLoading(false);
      }
    };

    loadFeaturedProducts();
  }, []);

  return (
    <div className="home">
      {/* Hero Section */}
      <section className="hero">
        <div className="hero-content">
          <div className="hero-text">
            <h1>Exquisite Jewelry Collection</h1>
            <p>Discover our handcrafted bracelets, necklaces, and anklets made with premium materials</p>
            <div className="hero-buttons">
              <Link to="/products" className="btn btn-primary">Shop Now</Link>
              <Link to="/products/featured" className="btn btn-secondary">View Collection</Link>
            </div>
          </div>
          <div className="hero-image">
            <div className="hero-showcase">
              <div className="jewelry-icon">💎</div>
              <div className="jewelry-icon">✨</div>
              <div className="jewelry-icon">👑</div>
            </div>
          </div>
        </div>
      </section>

      {/* Categories Section */}
      <section className="categories">
        <div className="container">
          <h2>Our Collections</h2>
          <div className="categories-grid">
            <Link to="/products/bracelets" className="category-card">
              <div className="category-icon">🔗</div>
              <h3>Bracelets</h3>
              <p>Elegant bracelets for every occasion</p>
            </Link>
            <Link to="/products/necklaces" className="category-card">
              <div className="category-icon">📿</div>
              <h3>Necklaces</h3>
              <p>Beautiful necklaces to complement your style</p>
            </Link>
            <Link to="/products/anklets" className="category-card">
              <div className="category-icon">⚡</div>
              <h3>Anklets</h3>
              <p>Delicate anklets for a touch of elegance</p>
            </Link>
          </div>
        </div>
      </section>

      {/* Featured Products */}
      <section className="featured-products">
        <div className="container">
          <h2>Featured Products</h2>
          {loading ? (
            <div className="loading">Loading featured products...</div>
          ) : (
            <div className="products-grid">
              {featuredProducts.map(product => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
          <div className="text-center">
            <Link to="/products" className="btn btn-primary">View All Products</Link>
          </div>
        </div>
      </section>

      {/* Why Choose Us */}
      <section className="why-choose-us">
        <div className="container">
          <h2>Why Choose Elite Jewelry?</h2>
          <div className="features-grid">
            <div className="feature-card">
              <div className="feature-icon">🏆</div>
              <h3>Premium Quality</h3>
              <p>Only the finest materials and craftsmanship</p>
            </div>
            <div className="feature-card">
              <div className="feature-icon">🚚</div>
              <h3>Free Shipping</h3>
              <p>Free delivery on orders over KSh 5,000</p>
            </div>
            <div className="feature-card">
              <div className="feature-icon">💎</div>
              <h3>Handcrafted</h3>
              <p>Each piece is carefully handcrafted by artisans</p>
            </div>
            <div className="feature-card">
              <div className="feature-icon">🔒</div>
              <h3>Secure Payment</h3>
              <p>Safe and secure payment processing</p>
            </div>
          </div>
        </div>
      </section>

      {/* Newsletter Signup */}
      <section className="newsletter">
        <div className="container">
          <div className="newsletter-content">
            <h2>Stay Updated</h2>
            <p>Subscribe to get exclusive offers and new product updates</p>
            <form className="newsletter-form">
              <input
                type="email"
                placeholder="Enter your email address"
                className="newsletter-input"
              />
              <button type="submit" className="btn btn-primary">Subscribe</button>
            </form>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Home;
