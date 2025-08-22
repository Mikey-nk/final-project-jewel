// src/pages/Checkout.js
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { useCart } from '../context/CartContext';
import { createOrder } from '../services/api';

const Checkout = () => {
  const navigate = useNavigate();
  const { items, getCartTotal, clearCart } = useCart();

  const [form, setForm] = useState({
    first_name: '',
    last_name: '',
    email: '',
    phone: '',
    address_line1: '',
    address_line2: '',
    city: '',
    country: 'Kenya',
    notes: ''
  });
  const [submitting, setSubmitting] = useState(false);

  const onChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const formatPrice = (price) =>
    new Intl.NumberFormat('en-KE', { style: 'currency', currency: 'KES' }).format(price);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (items.length === 0) {
      toast.error('Your cart is empty');
      return;
    }

    setSubmitting(true);
    try {
      const orderPayload = {
        customer: {
          first_name: form.first_name,
          last_name: form.last_name,
          email: form.email,
          phone: form.phone,
        },
        shipping_address: {
          address_line1: form.address_line1,
          address_line2: form.address_line2,
          city: form.city,
          country: form.country,
        },
        notes: form.notes,
        items: items.map((it) => ({ product: it.id, quantity: it.quantity })),
      };

      const result = await createOrder(orderPayload);
      const orderNumber = result.order_number || result.number || result.id;
      toast.success('Order placed successfully');
      clearCart();
      if (orderNumber) {
        navigate(`/order-confirmation/${orderNumber}`);
      } else {
        navigate('/');
      }
    } catch (err) {
      console.error(err);
      toast.error('Failed to place order. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="container" style={{ padding: '2rem 0' }}>
      <h1>Checkout</h1>
      <div className="grid" style={{ gridTemplateColumns: '2fr 1fr', gap: '2rem' }}>
        <form className="card" onSubmit={handleSubmit}>
          <h3 style={{ marginBottom: '1rem' }}>Shipping Details</h3>
          <div className="grid grid-2" style={{ gap: '1rem' }}>
            <div className="form-group">
              <label>First Name</label>
              <input className="form-control" name="first_name" value={form.first_name} onChange={onChange} required />
            </div>
            <div className="form-group">
              <label>Last Name</label>
              <input className="form-control" name="last_name" value={form.last_name} onChange={onChange} required />
            </div>
          </div>
          <div className="grid grid-2" style={{ gap: '1rem' }}>
            <div className="form-group">
              <label>Email</label>
              <input type="email" className="form-control" name="email" value={form.email} onChange={onChange} required />
            </div>
            <div className="form-group">
              <label>Phone</label>
              <input className="form-control" name="phone" value={form.phone} onChange={onChange} />
            </div>
          </div>
          <div className="form-group">
            <label>Address Line 1</label>
            <input className="form-control" name="address_line1" value={form.address_line1} onChange={onChange} required />
          </div>
          <div className="form-group">
            <label>Address Line 2</label>
            <input className="form-control" name="address_line2" value={form.address_line2} onChange={onChange} />
          </div>
          <div className="grid grid-2" style={{ gap: '1rem' }}>
            <div className="form-group">
              <label>City</label>
              <input className="form-control" name="city" value={form.city} onChange={onChange} required />
            </div>
            <div className="form-group">
              <label>Country</label>
              <input className="form-control" name="country" value={form.country} onChange={onChange} />
            </div>
          </div>
          <div className="form-group">
            <label>Notes</label>
            <textarea className="form-control" name="notes" value={form.notes} onChange={onChange} rows={3} />
          </div>
          <button className="btn btn-primary" type="submit" disabled={submitting}>
            {submitting ? 'Placing Order...' : 'Place Order'}
          </button>
        </form>

        <aside className="card" style={{ height: 'fit-content' }}>
          <h3 style={{ marginBottom: '1rem' }}>Order Summary</h3>
          <div style={{ marginBottom: '1rem' }}>
            {items.map((it) => (
              <div key={it.id} className="grid" style={{ gridTemplateColumns: '1fr auto auto', gap: 8, marginBottom: 8 }}>
                <span>{it.name} x {it.quantity}</span>
                <span style={{ color: 'var(--dark-gray)' }}>@ {formatPrice(it.price)}</span>
                <span style={{ fontWeight: 'bold' }}>{formatPrice(it.price * it.quantity)}</span>
              </div>
            ))}
          </div>
          <hr style={{ margin: '1rem 0', borderColor: 'var(--gray)' }} />
          <div className="grid" style={{ gridTemplateColumns: '1fr auto' }}>
            <span>Total</span>
            <span style={{ color: 'var(--primary-gold)', fontWeight: 'bold' }}>{formatPrice(getCartTotal())}</span>
          </div>
        </aside>
      </div>
    </div>
  );
};

export default Checkout;
