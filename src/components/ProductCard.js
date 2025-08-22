// src/components/ProductCard.js
import React from 'react';
import { Link } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { toast } from 'react-toastify';
import './ProductCard.css';

const ProductCard = ({ product }) => {
  const { addToCart } = useCart();

  const handleAddToCart = (e) => {
    e.preventDefault();
    e.stopPropagation();
    
    if (!product.is_in_stock) {
      toast.error('Sorry, this item is out of stock');
      return;
    }

    addToCart(product);
    toast.success(`${product.name} added to cart!`);
  };

  const formatPrice = (price) => {
    return new Intl.NumberFormat('en-KE', {
      style: 'currency',
      currency: 'KES'
    }).format(price);
  };

  const getProductImage = () => {
    if (product.primary_image && product.primary_image.image) {
      return product.primary_image.image;
    }
    // Fallback to an existing local product image (no placeholder)
    return '/images/71O6vqEeBLL.webp';
  };

  const renderStars = (rating) => {
    return '⭐'.repeat(Math.floor(rating)) + (rating % 1 !== 0 ? '⭐' : '');
  };

  return (
    <div className="product-card">
      <Link to={`/product/${product.id}`} className="product-link">
        <div className="product-image">
          <img 
            src={getProductImage()} 
            alt={product.name}
            onError={(e) => {
              // Fallback again to a real local image if the primary fails
              e.target.src = '/images/71O6vqEeBLL.webp';
            }}
          />
          {!product.is_in_stock && (
            <div className="out-of-stock-overlay">
              <span>Out of Stock</span>
            </div>
          )}
          {product.featured && (
            <div className="featured-badge">Featured</div>
          )}
        </div>
        
        <div className="product-info">
          <div className="product-category">{product.category?.name || 'Jewelry'}</div>
          <h3 className="product-name">{product.name}</h3>
          {product.material && (
            <div className="product-material">{product.material}</div>
          )}
          
          <div className="product-rating">
            {product.average_rating > 0 ? (
              <>
                <span className="stars">{renderStars(product.average_rating)}</span>
                <span className="rating-text">
                  {product.average_rating} ({product.review_count} reviews)
                </span>
              </>
            ) : (
              <span className="no-reviews">No reviews yet</span>
            )}
          </div>
          
          <div className="product-price">
            {formatPrice(product.price)}
          </div>
          
          <div className="product-stock">
            {product.is_in_stock ? (
              <span className="in-stock">✅ In Stock</span>
            ) : (
              <span className="out-of-stock">❌ Out of Stock</span>
            )}
          </div>
        </div>
      </Link>
      
      <div className="product-actions">
        <button 
          onClick={handleAddToCart}
          className={`btn ${product.is_in_stock ? 'btn-primary' : 'btn-disabled'}`}
          disabled={!product.is_in_stock}
        >
          {product.is_in_stock ? 'Add to Cart' : 'Out of Stock'}
        </button>
      </div>
    </div>
  );
};

export default ProductCard;
