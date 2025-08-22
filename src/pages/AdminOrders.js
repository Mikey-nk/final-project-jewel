// src/pages/AdminOrders.js
import React, { useState, useEffect } from 'react';
import { toast } from 'react-toastify';
import { getOrders, updateOrderStatus } from '../services/adminService';
import './AdminOrders.css';

const AdminOrders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const [sortBy, setSortBy] = useState('created_at');

  const statusOptions = [
    { value: 'processing', label: 'Processing', color: '#856404' },
    { value: 'confirmed', label: 'Confirmed', color: '#004085' },
    { value: 'shipped', label: 'Shipped', color: '#0c5460' },
    { value: 'delivered', label: 'Delivered', color: '#155724' },
    { value: 'cancelled', label: 'Cancelled', color: '#721c24' }
  ];

  useEffect(() => {
    loadOrders();
  }, []);

  const loadOrders = async () => {
    try {
      setLoading(true);
      const ordersData = await getOrders();
      setOrders(ordersData);
    } catch (error) {
      console.error('Error loading orders:', error);
      toast.error('Failed to load orders');
    } finally {
      setLoading(false);
    }
  };

  const handleStatusUpdate = async (orderId, newStatus) => {
    try {
      await updateOrderStatus(orderId, newStatus);
      setOrders(orders.map(order => 
        order.id === orderId ? { ...order, status: newStatus } : order
      ));
      toast.success('Order status updated successfully');
    } catch (error) {
      console.error('Error updating order status:', error);
      toast.error('Failed to update order status');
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
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getStatusColor = (status) => {
    const statusOption = statusOptions.find(opt => opt.value === status);
    return statusOption ? statusOption.color : '#6c757d';
  };

  const filteredOrders = orders
    .filter(order => {
      if (filter === 'all') return true;
      return order.status === filter;
    })
    .sort((a, b) => {
      switch (sortBy) {
        case 'created_at':
          return new Date(b.created_at) - new Date(a.created_at);
        case 'total':
          return (b.total || 0) - (a.total || 0);
        case 'status':
          return (a.status || '').localeCompare(b.status || '');
        default:
          return 0;
      }
    });

  if (loading) {
    return <div className="loading">Loading orders...</div>;
  }

  return (
    <div className="admin-orders">
      <div className="container">
        <div className="orders-header">
          <div>
            <h1>Manage Orders</h1>
            <p>{orders.length} total orders</p>
          </div>
        </div>

        <div className="orders-controls">
          <div className="filter-control">
            <select
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              className="form-control"
            >
              <option value="all">All Orders</option>
              {statusOptions.map(status => (
                <option key={status.value} value={status.value}>
                  {status.label}
                </option>
              ))}
            </select>
          </div>
          <div className="sort-control">
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="form-control"
            >
              <option value="created_at">Sort by Date</option>
              <option value="total">Sort by Total</option>
              <option value="status">Sort by Status</option>
            </select>
          </div>
        </div>

        {filteredOrders.length === 0 ? (
          <div className="no-orders">
            <h3>No orders found</h3>
            <p>
              {filter === 'all' 
                ? 'No orders have been placed yet.' 
                : `No orders with status "${filter}" found.`
              }
            </p>
          </div>
        ) : (
          <div className="orders-list">
            {filteredOrders.map(order => (
              <div key={order.id} className="order-card">
                <div className="order-header">
                  <div className="order-info">
                    <h3>Order #{order.order_number || order.id}</h3>
                    <p className="order-date">{formatDate(order.created_at)}</p>
                  </div>
                  <div className="order-status">
                    <select
                      value={order.status || 'processing'}
                      onChange={(e) => handleStatusUpdate(order.id, e.target.value)}
                      className="status-select"
                      style={{ color: getStatusColor(order.status || 'processing') }}
                    >
                      {statusOptions.map(status => (
                        <option key={status.value} value={status.value}>
                          {status.label}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="order-details">
                  <div className="customer-info">
                    <h4>Customer Information</h4>
                    <p><strong>Name:</strong> {order.customer?.first_name} {order.customer?.last_name}</p>
                    <p><strong>Email:</strong> {order.customer?.email}</p>
                    <p><strong>Phone:</strong> {order.customer?.phone || 'N/A'}</p>
                  </div>

                  <div className="shipping-info">
                    <h4>Shipping Address</h4>
                    <p>{order.shipping_address?.address_line1}</p>
                    {order.shipping_address?.address_line2 && (
                      <p>{order.shipping_address.address_line2}</p>
                    )}
                    <p>{order.shipping_address?.city}, {order.shipping_address?.country}</p>
                  </div>
                </div>

                <div className="order-items">
                  <h4>Order Items</h4>
                  <div className="items-list">
                    {order.items?.map((item, index) => (
                      <div key={index} className="order-item">
                        <span className="item-name">{item.product_name}</span>
                        <span className="item-quantity">x{item.quantity}</span>
                        <span className="item-price">{formatPrice(item.price * item.quantity)}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="order-footer">
                  <div className="order-total">
                    <strong>Total: {formatPrice(order.total || 0)}</strong>
                  </div>
                  {order.notes && (
                    <div className="order-notes">
                      <strong>Notes:</strong> {order.notes}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminOrders;
