// src/pages/Cart.js
import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';

const Cart = () => {
  const { items, updateQuantity, removeFromCart, getCartTotal, clearCart } = useCart();
  const navigate = useNavigate();

  const formatPrice = (price) =>
    new Intl.NumberFormat('en-KE', { style: 'currency', currency: 'KES' }).format(price);

  if (items.length === 0) {
    return (
      <div className="container" style={{ padding: '2rem 0' }}>
        <div className="card" style={{ textAlign: 'center' }}>
          <h2>Your Cart is Empty</h2>
          <p>Browse our collection to add items to your cart.</p>
          <Link to="/products" className="btn btn-primary">Shop Products</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="container" style={{ padding: '2rem 0' }}>
      <div className="products-header" style={{ textAlign: 'left', marginBottom: '1rem' }}>
        <h1>Your Cart</h1>
      </div>

      <div className="grid" style={{ gridTemplateColumns: '2fr 1fr' }}>
        <div className="card">
          {items.map(item => (
            <div key={item.id} className="grid" style={{ gridTemplateColumns: '100px 1fr auto', gap: '1rem', alignItems: 'center', marginBottom: '1rem' }}>
              <img
                src={item?.primary_image?.image || '/api/static/images/placeholder-jewelry.jpg'}
                alt={item.name}
                style={{ width: 100, height: 100, objectFit: 'cover', borderRadius: 8 }}
                onError={(e) => { e.currentTarget.src = '/api/static/images/placeholder-jewelry.jpg'; }}
              />
              <div>
                <Link to={`/product/${item.id}`} className="product-name" style={{ display: 'inline-block', marginBottom: 6 }}>
                  {item.name}
                </Link>
                <div style={{ color: 'var(--dark-gray)', marginBottom: 6 }}>{item.material || 'Jewelry'}</div>
                <div style={{ color: 'var(--primary-gold)', fontWeight: 'bold' }}>{formatPrice(item.price)}</div>
              </div>
              <div style={{ textAlign: 'right' }}>
                <div className="grid" style={{ gridTemplateColumns: 'repeat(3, 40px)', gap: 6, justifyContent: 'end', marginBottom: 8 }}>
                  <button className="btn btn-secondary" onClick={() => updateQuantity(item.id, Math.max(0, item.quantity - 1))}>-</button>
                  <div className="card" style={{ padding: '10px 0', textAlign: 'center' }}>{item.quantity}</div>
                  <button className="btn btn-secondary" onClick={() => updateQuantity(item.id, item.quantity + 1)}>+</button>
                </div>
                <button className="btn btn-dark" onClick={() => removeFromCart(item.id)}>Remove</button>
              </div>
            </div>
          ))}
        </div>

        <div className="card" style={{ height: 'fit-content', position: 'sticky', top: 100 }}>
          <h3 style={{ marginBottom: '1rem' }}>Order Summary</h3>
          <div className="grid" style={{ gridTemplateColumns: '1fr auto', marginBottom: 8 }}>
            <span>Subtotal</span>
            <span style={{ fontWeight: 'bold' }}>{formatPrice(getCartTotal())}</span>
          </div>
          <div className="grid" style={{ gridTemplateColumns: '1fr auto', marginBottom: 8 }}>
            <span>Shipping</span>
            <span>Calculated at checkout</span>
          </div>
          <hr style={{ margin: '1rem 0', borderColor: 'var(--gray)' }} />
          <div className="grid" style={{ gridTemplateColumns: '1fr auto', marginBottom: 16 }}>
            <span>Total</span>
            <span style={{ fontWeight: 'bold', color: 'var(--primary-gold)' }}>{formatPrice(getCartTotal())}</span>
          </div>
          <button className="btn btn-primary" onClick={() => navigate('/checkout')} style={{ width: '100%', marginBottom: 8 }}>
            Proceed to Checkout
          </button>
          <button className="btn btn-secondary" onClick={clearCart} style={{ width: '100%' }}>
            Clear Cart
          </button>
        </div>
      </div>
    </div>
  );
};

export default Cart;
