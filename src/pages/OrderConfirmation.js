// src/pages/OrderConfirmation.js
import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { getOrderByNumber } from '../services/api';

const OrderConfirmation = () => {
  const { orderNumber } = useParams();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const loadOrder = async () => {
      setLoading(true);
      setError(null);
      try {
        const data = await getOrderByNumber(orderNumber);
        setOrder(data);
      } catch (err) {
        console.warn('Could not fetch order details, showing minimal info');
        setError('Order details unavailable.');
      } finally {
        setLoading(false);
      }
    };
    if (orderNumber) loadOrder();
  }, [orderNumber]);

  const formatPrice = (price) =>
    new Intl.NumberFormat('en-KE', { style: 'currency', currency: 'KES' }).format(price);

  return (
    <div className="container" style={{ padding: '2rem 0' }}>
      <div className="card" style={{ textAlign: 'center' }}>
        <div style={{ fontSize: 48, marginBottom: 12 }}>🎉</div>
        <h1 style={{ marginBottom: 8 }}>Thank you for your purchase!</h1>
        <p style={{ color: 'var(--dark-gray)' }}>
          Your order number is <strong>#{orderNumber}</strong>.
        </p>

        {loading ? (
          <div className="loading" style={{ marginTop: 16 }}>Loading order...</div>
        ) : (
          <>
            {order ? (
              <div className="card" style={{ marginTop: 16, textAlign: 'left' }}>
                <h3 style={{ marginBottom: 12 }}>Order Summary</h3>
                <div style={{ marginBottom: 12 }}>
                  {(order.items || []).map((it) => (
                    <div key={it.id || it.product} className="grid" style={{ gridTemplateColumns: '1fr auto', marginBottom: 6 }}>
                      <span>{it.product_name || `Product ${it.product}`} x {it.quantity}</span>
                      <span style={{ fontWeight: 'bold' }}>
                        {formatPrice((it.price || 0) * (it.quantity || 1))}
                      </span>
                    </div>
                  ))}
                </div>
                <div className="grid" style={{ gridTemplateColumns: '1fr auto' }}>
                  <span>Total Paid</span>
                  <span style={{ color: 'var(--primary-gold)', fontWeight: 'bold' }}>
                    {formatPrice(order.total || order.amount || 0)}
                  </span>
                </div>
              </div>
            ) : (
              error && <div className="error" style={{ marginTop: 16 }}>{error}</div>
            )}
          </>
        )}

        <div style={{ marginTop: 24, display: 'flex', gap: 12, justifyContent: 'center' }}>
          <Link className="btn btn-primary" to="/products">Continue Shopping</Link>
          <Link className="btn btn-secondary" to="/contact">Need Help?</Link>
        </div>
      </div>
    </div>
  );
};

export default OrderConfirmation;
