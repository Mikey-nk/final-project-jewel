// src/pages/Products.js
import React, { useState, useEffect } from 'react';
import { useParams, useSearchParams } from 'react-router-dom';
import ProductCard from '../components/ProductCard';
import { getProducts, getProductsByCategory, getFeaturedProducts, searchProducts } from '../services/api';
import './Products.css';

const Products = () => {
  const { category } = useParams();
  const [searchParams] = useSearchParams();
  const searchQuery = searchParams.get('search');

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [filters, setFilters] = useState({
    material: '',
    min_price: '',
    max_price: '',
    ordering: '-created_at'
  });

  useEffect(() => {
    loadProducts();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [category, searchQuery, filters]);

  const loadProducts = async () => {
    setLoading(true);
    setError(null);

    try {
      let productsData;
      
      if (searchQuery) {
        productsData = await searchProducts(searchQuery);
      } else if (category) {
        if (category.toLowerCase() === 'featured') {
          productsData = await getFeaturedProducts();
        } else {
          productsData = await getProductsByCategory(category, filters);
        }
      } else {
        productsData = await getProducts(filters);
      }

      setProducts(Array.isArray(productsData) ? productsData : productsData.results || []);
    } catch (error) {
      console.error('Error loading products:', error);
      setError('Failed to load products. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleFilterChange = (filterName, value) => {
    setFilters(prev => ({
      ...prev,
      [filterName]: value
    }));
  };

  const clearFilters = () => {
    setFilters({
      material: '',
      min_price: '',
      max_price: '',
      ordering: '-created_at'
    });
  };

  const getPageTitle = () => {
    if (searchQuery) return `Search Results for "${searchQuery}"`;
    if (category) return category.charAt(0).toUpperCase() + category.slice(1);
    return 'All Products';
  };

  const materialOptions = [
    { value: '', label: 'All Materials' },
    { value: 'gold', label: 'Gold' },
    { value: 'silver', label: 'Silver' },
    { value: 'platinum', label: 'Platinum' },
    { value: 'stainless_steel', label: 'Stainless Steel' },
    { value: 'brass', label: 'Brass' },
    { value: 'leather', label: 'Leather' },
    { value: 'beads', label: 'Beads' },
    { value: 'mixed', label: 'Mixed Materials' }
  ];

  const sortOptions = [
    { value: '-created_at', label: 'Newest First' },
    { value: 'created_at', label: 'Oldest First' },
    { value: 'price', label: 'Price: Low to High' },
    { value: '-price', label: 'Price: High to Low' },
    { value: 'name', label: 'Name: A to Z' },
    { value: '-name', label: 'Name: Z to A' }
  ];

  return (
    <div className="products-page">
      <div className="container">
        <div className="products-header">
          <h1>{getPageTitle()}</h1>
          <p>{products.length} products found</p>
        </div>

        <div className="products-layout">
          <aside className="filters-sidebar">
            <div className="filters-card">
              <h3>Filters</h3>
              
              <div className="filter-group">
                <label>Material</label>
                <select
                  value={filters.material}
                  onChange={(e) => handleFilterChange('material', e.target.value)}
                  className="form-control"
                >
                  {materialOptions.map(option => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="filter-group">
                <label>Price Range</label>
                <div className="price-inputs">
                  <input
                    type="number"
                    placeholder="Min"
                    value={filters.min_price}
                    onChange={(e) => handleFilterChange('min_price', e.target.value)}
                    className="form-control"
                  />
                  <input
                    type="number"
                    placeholder="Max"
                    value={filters.max_price}
                    onChange={(e) => handleFilterChange('max_price', e.target.value)}
                    className="form-control"
                  />
                </div>
              </div>

              <div className="filter-group">
                <label>Sort By</label>
                <select
                  value={filters.ordering}
                  onChange={(e) => handleFilterChange('ordering', e.target.value)}
                  className="form-control"
                >
                  {sortOptions.map(option => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </div>

              <button onClick={clearFilters} className="btn btn-secondary clear-filters">
                Clear All Filters
              </button>
            </div>
          </aside>

          <main className="products-content">
            {loading ? (
              <div className="loading">Loading products...</div>
            ) : error ? (
              <div className="error">{error}</div>
            ) : products.length === 0 ? (
              <div className="no-products">
                <h3>No products found</h3>
                <p>Try adjusting your search criteria or filters.</p>
              </div>
            ) : (
              <div className="products-grid">
                {products.map(product => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            )}
          </main>
        </div>
      </div>
    </div>
  );
};

export default Products;
