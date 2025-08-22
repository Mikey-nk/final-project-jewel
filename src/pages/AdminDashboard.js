// src/pages/AdminDashboard.js
import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAdmin } from '../context/AdminContext';
import { getProducts, getCategories, getOrders } from '../services/adminService';
import './AdminDashboard.css';

const AdminDashboard = () => {
  const { adminUser, adminLogout } = useAdmin();
  const [stats, setStats] = useState({
    totalProducts: 0,
    totalCategories: 0,
    totalOrders: 0,
    recentProducts: [],
    recentOrders: []
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      setLoading(true);
      const [products, categories, orders] = await Promise.all([
        getProducts(),
        getCategories(),
        getOrders()
      ]);

      setStats({
        totalProducts: products.length,
        totalCategories: categories.length,
        totalOrders: orders.length,
        recentProducts: products.slice(0, 5),
        recentOrders: orders.slice(0, 5)
      });
    } catch (error) {
      console.error('Error loading dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const formatPrice = (price) => {
    return new Intl.NumberFormat('en-KE', {
      style: 'currency',
      currency: 'KES'
    }).format(price);
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-KE', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  if (loading) {
    return <div className="loading">Loading dashboard...</div>;
  }

  return (
    <div className="admin-dashboard">
      <div className="container">
        {/* Header */}
        <div className="admin-header">
          <div>
            <h1>Admin Dashboard</h1>
            <p>Welcome back, {adminUser?.email}</p>
          </div>
          <button onClick={adminLogout} className="btn btn-secondary">
            Logout
          </button>
        </div>

        {/* Stats Cards */}
        <div className="stats-grid">
          <div className="stat-card">
            <div className="stat-icon">📦</div>
            <div className="stat-info">
              <h3>{stats.totalProducts}</h3>
              <p>Total Products</p>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon">🏷️</div>
            <div className="stat-info">
              <h3>{stats.totalCategories}</h3>
              <p>Categories</p>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon">🛒</div>
            <div className="stat-info">
              <h3>{stats.totalOrders}</h3>
              <p>Total Orders</p>
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="quick-actions">
          <h2>Quick Actions</h2>
          <div className="actions-grid">
            <Link to="/admin/products/new" className="action-card">
              <div className="action-icon">➕</div>
              <h3>Add Product</h3>
              <p>Add new jewelry to your catalog</p>
            </Link>
            <Link to="/admin/products" className="action-card">
              <div className="action-icon">📋</div>
              <h3>Manage Products</h3>
              <p>View and edit existing products</p>
            </Link>
            <Link to="/admin/categories" className="action-card">
              <div className="action-icon">🏷️</div>
              <h3>Manage Categories</h3>
              <p>Add or edit product categories</p>
            </Link>
            <Link to="/admin/orders" className="action-card">
              <div className="action-icon">📊</div>
              <h3>View Orders</h3>
              <p>Manage customer orders</p>
            </Link>
          </div>
        </div>

        {/* Recent Activity */}
        <div className="recent-activity">
          <div className="activity-section">
            <h2>Recent Products</h2>
            <div className="card">
              {stats.recentProducts.length > 0 ? (
                <div className="products-list">
                  {stats.recentProducts.map(product => (
                    <div key={product.id} className="product-item">
                      <div className="product-info">
                        <h4>{product.name}</h4>
                        <p>{product.category}</p>
                      </div>
                      <div className="product-details">
                        <span className="price">{formatPrice(product.price)}</span>
                        <span className={`status ${product.is_in_stock ? 'in-stock' : 'out-of-stock'}`}>
                          {product.is_in_stock ? 'In Stock' : 'Out of Stock'}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p>No products found. <Link to="/admin/products/new">Add your first product</Link></p>
              )}
            </div>
          </div>

          <div className="activity-section">
            <h2>Recent Orders</h2>
            <div className="card">
              {stats.recentOrders.length > 0 ? (
                <div className="orders-list">
                  {stats.recentOrders.map(order => (
                    <div key={order.id} className="order-item">
                      <div className="order-info">
                        <h4>Order #{order.order_number || order.id}</h4>
                        <p>{formatDate(order.created_at)}</p>
                      </div>
                      <div className="order-details">
                        <span className="total">{formatPrice(order.total || 0)}</span>
                        <span className={`status ${order.status || 'processing'}`}>
                          {order.status || 'Processing'}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p>No orders yet.</p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
