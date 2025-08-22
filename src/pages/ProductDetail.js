// src/pages/ProductDetail.js
import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { toast } from 'react-toastify';
import { getProductById } from '../services/api';
import { useCart } from '../context/CartContext';

const ProductDetail = () => {
  const { id } = useParams();
  const { addToCart } = useCart();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const loadProduct = async () => {
      setLoading(true);
      setError(null);
      try {
        const data = await getProductById(id);
        setProduct(data);
      } catch (err) {
        console.error('Error fetching product:', err);
        setError('Failed to load product.');
      } finally {
        setLoading(false);
      }
    };
    loadProduct();
  }, [id]);

  const handleAddToCart = () => {
    if (!product?.is_in_stock) {
      toast.error('Sorry, this item is out of stock');
      return;
    }
    addToCart(product);
    toast.success(`${product.name} added to cart!`);
  };

  const getImage = () => {
    if (product?.primary_image?.image) return product.primary_image.image;
    // Fallback to an existing local product image (no placeholder)
    return '/images/71O6vqEeBLL.webp';
  };

  const formatPrice = (price) =>
    new Intl.NumberFormat('en-KE', { style: 'currency', currency: 'KES' }).format(price);

  if (loading) return <div className="loading">Loading product...</div>;
  if (error) return <div className="error">{error}</div>;
  if (!product) return null;

  return (
    <div className="container" style={{ padding: '2rem 0' }}>
      <div className="grid grid-2">
        <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
          <img
            src={getImage()}
            alt={product.name}
            style={{ width: '100%', height: 500, objectFit: 'cover' }}
            onError={(e) => { e.currentTarget.src = '/images/71O6vqEeBLL.webp'; }}
          />
        </div>
        <div className="card">
          <div className="product-category" style={{ color: 'var(--dark-gray)', marginBottom: 8 }}>
            {product.category?.name || 'Jewelry'}
          </div>
          <h1 style={{ marginBottom: 8 }}>{product.name}</h1>
          <div style={{ marginBottom: 16, color: 'var(--dark-gray)' }}>{product.material}</div>
          <div className="product-price" style={{ marginBottom: 16 }}>{formatPrice(product.price)}</div>
          <div style={{ marginBottom: 16 }}>
            {product.is_in_stock ? (
              <span className="in-stock">✅ In Stock</span>
            ) : (
              <span className="out-of-stock">❌ Out of Stock</span>
            )}
          </div>
          {product.description && (
            <p style={{ color: 'var(--dark-gray)', marginBottom: 24 }}>{product.description}</p>
          )}
          <button
            className={`btn ${product.is_in_stock ? 'btn-primary' : 'btn-disabled'}`}
            onClick={handleAddToCart}
            disabled={!product.is_in_stock}
          >
            {product.is_in_stock ? 'Add to Cart' : 'Out of Stock'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default ProductDetail;
