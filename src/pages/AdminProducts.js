// src/pages/AdminProducts.js
import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { toast } from 'react-toastify';
import { getProducts, deleteProduct } from '../services/adminService';
import './AdminProducts.css';

const AdminProducts = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('');
  const [sortBy, setSortBy] = useState('name');

  useEffect(() => {
    loadProducts();
  }, []);

  const loadProducts = async () => {
    try {
      setLoading(true);
      const productsData = await getProducts();
      setProducts(productsData);
    } catch (error) {
      console.error('Error loading products:', error);
      toast.error('Failed to load products');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteProduct = async (productId, productName) => {
    if (window.confirm(`Are you sure you want to delete "${productName}"?`)) {
      try {
        await deleteProduct(productId);
        setProducts(products.filter(p => p.id !== productId));
        toast.success('Product deleted successfully');
      } catch (error) {
        console.error('Error deleting product:', error);
        toast.error('Failed to delete product');
      }
    }
  };

  const formatPrice = (price) => {
    return new Intl.NumberFormat('en-KE', {
      style: 'currency',
      currency: 'KES'
    }).format(price);
  };

  const filteredProducts = products
    .filter(product => 
      product.name.toLowerCase().includes(filter.toLowerCase()) ||
      product.category.toLowerCase().includes(filter.toLowerCase())
    )
    .sort((a, b) => {
      switch (sortBy) {
        case 'name':
          return a.name.localeCompare(b.name);
        case 'price':
          return a.price - b.price;
        case 'category':
          return a.category.localeCompare(b.category);
        case 'created_at':
          return new Date(b.created_at) - new Date(a.created_at);
        default:
          return 0;
      }
    });

  if (loading) {
    return <div className="loading">Loading products...</div>;
  }

  return (
    <div className="admin-products">
      <div className="container">
        <div className="products-header">
          <div>
            <h1>Manage Products</h1>
            <p>{products.length} products in catalog</p>
          </div>
          <Link to="/admin/products/new" className="btn btn-primary">
            Add New Product
          </Link>
        </div>

        <div className="products-controls">
          <div className="search-filter">
            <input
              type="text"
              placeholder="Search products..."
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              className="form-control"
            />
          </div>
          <div className="sort-control">
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="form-control"
            >
              <option value="name">Sort by Name</option>
              <option value="price">Sort by Price</option>
              <option value="category">Sort by Category</option>
              <option value="created_at">Sort by Date Added</option>
            </select>
          </div>
        </div>

        {filteredProducts.length === 0 ? (
          <div className="no-products">
            <h3>No products found</h3>
            <p>
              {filter ? 'Try adjusting your search criteria.' : 'Start by adding your first product.'}
            </p>
            <Link to="/admin/products/new" className="btn btn-primary">
              Add Product
            </Link>
          </div>
        ) : (
          <div className="products-grid">
            {filteredProducts.map(product => (
              <div key={product.id} className="product-card">
                <div className="product-image">
                  <img
                    src="/images/placeholder-jewelry.svg"
                    alt={product.name}
                    onError={(e) => {
                      e.target.src = '/images/71O6vqEeBLL.webp';
                    }}
                  />
                  <div className="product-status">
                    <span className={`status ${product.is_in_stock ? 'in-stock' : 'out-of-stock'}`}>
                      {product.is_in_stock ? 'In Stock' : 'Out of Stock'}
                    </span>
                    {product.featured && (
                      <span className="featured-badge">Featured</span>
                    )}
                  </div>
                </div>
                
                <div className="product-info">
                  <div className="product-category">{product.category}</div>
                  <h3 className="product-name">{product.name}</h3>
                  <p className="product-description">{product.description}</p>
                  <div className="product-details">
                    <span className="product-price">{formatPrice(product.price)}</span>
                    <span className="product-material">{product.material}</span>
                  </div>
                  <div className="product-rating">
                    ⭐ {product.average_rating} ({product.review_count} reviews)
                  </div>
                </div>

                <div className="product-actions">
                  <Link 
                    to={`/admin/products/edit/${product.id}`}
                    className="btn btn-secondary"
                  >
                    Edit
                  </Link>
                  <button
                    onClick={() => handleDeleteProduct(product.id, product.name)}
                    className="btn btn-danger"
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminProducts;
