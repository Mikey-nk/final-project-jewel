// src/pages/AdminProductForm.js
import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { toast } from 'react-toastify';
import { addProduct, updateProduct, getProducts, getCategories, addCategory } from '../services/adminService';
import './AdminProductForm.css';

const AdminProductForm = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const isEdit = Boolean(id);

  const [formData, setFormData] = useState({
    name: '',
    description: '',
    price: '',
    material: '',
    category: '',
    is_in_stock: true,
    featured: false,
    average_rating: 0,
    review_count: 0
  });
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(false);
  const [loadingProduct, setLoadingProduct] = useState(isEdit);

  const materialOptions = [
    'gold', 'silver', 'platinum', 'stainless_steel', 'brass', 'leather', 'beads', 'mixed'
  ];

  useEffect(() => {
    loadCategories();
    if (isEdit) {
      loadProduct();
    }
  }, [isEdit, id]);

  const loadCategories = async () => {
    try {
      const categoriesData = await getCategories();
      setCategories(categoriesData);
      
      // If no categories exist, create default ones
      if (categoriesData.length === 0) {
        console.log('No categories found, creating default categories...');
        await createDefaultCategories();
        // Reload categories after creating defaults
        const newCategoriesData = await getCategories();
        setCategories(newCategoriesData);
      }
    } catch (error) {
      console.error('Error loading categories:', error);
      toast.error('Failed to load categories');
    }
  };

  const createDefaultCategories = async () => {
    const defaultCategories = [
      { name: 'necklaces', description: 'Beautiful necklaces for every occasion' },
      { name: 'bracelets', description: 'Elegant bracelets and bangles' },
      { name: 'anklets', description: 'Delicate anklets for a touch of elegance' },
      { name: 'rings', description: 'Stunning rings for special moments' },
      { name: 'accessories', description: 'Jewelry accessories and gift items' },
    ];

    try {
      for (const category of defaultCategories) {
        await addCategory(category);
        console.log(`Created category: ${category.name}`);
      }
      toast.success('Default categories created successfully');
    } catch (error) {
      console.error('Error creating default categories:', error);
    }
  };

  const loadProduct = async () => {
    try {
      setLoadingProduct(true);
      const products = await getProducts();
      const product = products.find(p => p.id === id);
      if (product) {
        setFormData({
          name: product.name || '',
          description: product.description || '',
          price: product.price || '',
          material: product.material || '',
          category: product.category || '',
          is_in_stock: product.is_in_stock !== undefined ? product.is_in_stock : true,
          featured: product.featured || false,
          average_rating: product.average_rating || 0,
          review_count: product.review_count || 0
        });
      } else {
        toast.error('Product not found');
        navigate('/admin/products');
      }
    } catch (error) {
      console.error('Error loading product:', error);
      toast.error('Failed to load product');
    } finally {
      setLoadingProduct(false);
    }
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!formData.name || !formData.description || !formData.price || !formData.category) {
      toast.error('Please fill in all required fields');
      return;
    }

    if (parseFloat(formData.price) <= 0) {
      toast.error('Price must be greater than 0');
      return;
    }

    try {
      setLoading(true);
      const productData = {
        ...formData,
        price: parseFloat(formData.price),
        average_rating: parseFloat(formData.average_rating) || 0,
        review_count: parseInt(formData.review_count) || 0
      };

      if (isEdit) {
        await updateProduct(id, productData);
        toast.success('Product updated successfully');
      } else {
        await addProduct(productData);
        toast.success('Product added successfully');
      }
      
      navigate('/admin/products');
    } catch (error) {
      console.error('Error saving product:', error);
      toast.error(`Failed to ${isEdit ? 'update' : 'add'} product`);
    } finally {
      setLoading(false);
    }
  };

  if (loadingProduct) {
    return <div className="loading">Loading product...</div>;
  }

  return (
    <div className="admin-product-form">
      <div className="container">
        <div className="form-header">
          <h1>{isEdit ? 'Edit Product' : 'Add New Product'}</h1>
          <button
            onClick={() => navigate('/admin/products')}
            className="btn btn-secondary"
          >
            Back to Products
          </button>
        </div>

        <form onSubmit={handleSubmit} className="product-form">
          <div className="form-grid">
            <div className="form-section">
              <h3>Basic Information</h3>
              
              <div className="form-group">
                <label htmlFor="name">Product Name *</label>
                <input
                  type="text"
                  id="name"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  className="form-control"
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="description">Description *</label>
                <textarea
                  id="description"
                  name="description"
                  value={formData.description}
                  onChange={handleChange}
                  className="form-control"
                  rows="4"
                  required
                />
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="price">Price (KES) *</label>
                  <input
                    type="number"
                    id="price"
                    name="price"
                    value={formData.price}
                    onChange={handleChange}
                    className="form-control"
                    min="0"
                    step="0.01"
                    required
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="material">Material</label>
                  <select
                    id="material"
                    name="material"
                    value={formData.material}
                    onChange={handleChange}
                    className="form-control"
                  >
                    <option value="">Select Material</option>
                    {materialOptions.map(material => (
                      <option key={material} value={material}>
                        {material.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase())}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="form-group">
                <label htmlFor="category">Category *</label>
                <select
                  id="category"
                  name="category"
                  value={formData.category}
                  onChange={handleChange}
                  className="form-control"
                  required
                >
                  <option value="">Select Category</option>
                  {categories.map(category => (
                    <option key={category.id} value={category.name}>
                      {category.name.charAt(0).toUpperCase() + category.name.slice(1)}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="form-section">
              <h3>Product Settings</h3>
              
              <div className="form-group">
                <label className="checkbox-label">
                  <input
                    type="checkbox"
                    name="is_in_stock"
                    checked={formData.is_in_stock}
                    onChange={handleChange}
                  />
                  <span className="checkmark"></span>
                  In Stock
                </label>
              </div>

              <div className="form-group">
                <label className="checkbox-label">
                  <input
                    type="checkbox"
                    name="featured"
                    checked={formData.featured}
                    onChange={handleChange}
                  />
                  <span className="checkmark"></span>
                  Featured Product
                </label>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="average_rating">Average Rating</label>
                  <input
                    type="number"
                    id="average_rating"
                    name="average_rating"
                    value={formData.average_rating}
                    onChange={handleChange}
                    className="form-control"
                    min="0"
                    max="5"
                    step="0.1"
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="review_count">Review Count</label>
                  <input
                    type="number"
                    id="review_count"
                    name="review_count"
                    value={formData.review_count}
                    onChange={handleChange}
                    className="form-control"
                    min="0"
                  />
                </div>
              </div>
            </div>
          </div>

          <div className="form-actions">
            <button
              type="button"
              onClick={() => navigate('/admin/products')}
              className="btn btn-secondary"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="btn btn-primary"
              disabled={loading}
            >
              {loading ? 'Saving...' : (isEdit ? 'Update Product' : 'Add Product')}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AdminProductForm;
