// src/services/api.js
import axios from 'axios';
import { getProducts as getFirebaseProducts } from './adminService';

// Toggle mock mode with an env var. Set REACT_APP_USE_MOCK=true to force mocks.
const USE_MOCK = String(process.env.REACT_APP_USE_MOCK).toLowerCase() === 'true';
const USE_FIREBASE = true; // Always use Firebase for products now

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:8000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// -----------------------------
// Mock catalog wired to provided images
// Make sure these files are available under public/images/
// -----------------------------
const MOCK_PRODUCTS = [
  {
    id: 1,
    name: 'Elegant Gold Necklace',
    description: 'A timeless gold-plated necklace for any occasion.',
    price: 12500,
    material: 'gold',
    category: { name: 'necklaces' },
    is_in_stock: true,
    average_rating: 4.6,
    review_count: 18,
    featured: true,
    created_at: '2025-08-10T10:00:00Z',
    primary_image: { image: './images/placeholder-jewelry.svg' },
  },
  {
    id: 2,
    name: 'Silver Charm Bracelet',
    description: 'Sterling silver bracelet with delicate charms.',
    price: 5500,
    material: 'silver',
    category: { name: 'bracelets' },
    is_in_stock: true,
    average_rating: 4.3,
    review_count: 9,
    featured: true,
    created_at: '2025-08-08T10:00:00Z',
    primary_image: { image: './images/placeholder-jewelry.svg' },
  },
  {
    id: 3,
    name: 'Pearl Pendant Necklace',
    description: 'Classic pearl pendant with gold accents.',
    price: 9800,
    material: 'gold',
    category: { name: 'necklaces' },
    is_in_stock: true,
    average_rating: 4.8,
    review_count: 22,
    featured: false,
    created_at: '2025-08-05T10:00:00Z',
    primary_image: { image: './images/placeholder-jewelry.svg' },
  },
  {
    id: 4,
    name: 'Classic Solitaire Ring',
    description: 'Elegant solitaire ring with a brilliant stone.',
    price: 22000,
    material: 'gold',
    category: { name: 'rings' },
    is_in_stock: true,
    average_rating: 4.7,
    review_count: 31,
    featured: false,
    created_at: '2025-08-03T10:00:00Z',
    primary_image: { image: './images/placeholder-jewelry.svg' },
  },
  {
    id: 5,
    name: 'Birthstone Pendant - January',
    description: 'Beautiful January birthstone pendant necklace.',
    price: 7500,
    material: 'gold',
    category: { name: 'necklaces' },
    is_in_stock: true,
    average_rating: 4.5,
    review_count: 14,
    featured: true,
    created_at: '2025-08-01T10:00:00Z',
    primary_image: { image: './images/placeholder-jewelry.svg' },
  },
  {
    id: 6,
    name: 'Beaded Anklet',
    description: 'Lightweight anklet made with premium beads.',
    price: 2500,
    material: 'beads',
    category: { name: 'anklets' },
    is_in_stock: true,
    average_rating: 4.1,
    review_count: 6,
    featured: false,
    created_at: '2025-07-30T10:00:00Z',
    primary_image: { image: './images/placeholder-jewelry.svg' },
  },
  {
    id: 7,
    name: 'Luxury Gift Box',
    description: 'Premium box to present and store your jewelry.',
    price: 1200,
    material: 'mixed',
    category: { name: 'accessories' },
    is_in_stock: true,
    average_rating: 4.0,
    review_count: 5,
    featured: false,
    created_at: '2025-07-28T10:00:00Z',
    primary_image: { image: './images/placeholder-jewelry.svg' },
  },
  {
    id: 8,
    name: 'Sterling Silver Anklet',
    description: '92.5 sterling silver anklet with fine motifs.',
    price: 4000,
    material: 'silver',
    category: { name: 'anklets' },
    is_in_stock: true,
    average_rating: 4.2,
    review_count: 11,
    featured: false,
    created_at: '2025-07-25T10:00:00Z',
    primary_image: { image: './images/placeholder-jewelry.svg' },
  },
];

const clone = (v) => JSON.parse(JSON.stringify(v));

const applyFilters = (items, params = {}) => {
  let out = [...items];
  const material = (params.material || '').toString().trim().toLowerCase();
  const min = params.min_price ? parseFloat(params.min_price) : null;
  const max = params.max_price ? parseFloat(params.max_price) : null;
  const ordering = (params.ordering || '-created_at').toString();

  if (material) {
    out = out.filter((p) => String(p.material).toLowerCase().includes(material));
  }
  if (min != null && !Number.isNaN(min)) {
    out = out.filter((p) => Number(p.price) >= min);
  }
  if (max != null && !Number.isNaN(max)) {
    out = out.filter((p) => Number(p.price) <= max);
  }

  const sorters = {
    'price': (a, b) => Number(a.price) - Number(b.price),
    '-price': (a, b) => Number(b.price) - Number(a.price),
    'name': (a, b) => a.name.localeCompare(b.name),
    '-name': (a, b) => b.name.localeCompare(a.name),
    'created_at': (a, b) => new Date(a.created_at) - new Date(b.created_at),
    '-created_at': (a, b) => new Date(b.created_at) - new Date(a.created_at),
  };
  out.sort(sorters[ordering] || sorters['-created_at']);
  return out;
};

const categoriesFrom = (items) => {
  const set = new Set(items.map((p) => (p.category?.name || 'misc').toLowerCase()));
  return Array.from(set);
};

// Persist last order locally for confirmation page
const saveLastOrder = (order) => {
  try { localStorage.setItem('last_order', JSON.stringify(order)); } catch (_) {}
};
const loadLastOrder = (orderNumber) => {
  try {
    const raw = localStorage.getItem('last_order');
    if (!raw) return null;
    const obj = JSON.parse(raw);
    return obj.order_number === orderNumber ? obj : null;
  } catch (_) { return null; }
};

// Products API
export const getProducts = async (params = {}) => {
  if (USE_FIREBASE) {
    try {
      const firebaseProducts = await getFirebaseProducts();
      // Transform Firebase products to match expected structure
      const transformedProducts = firebaseProducts.map(product => ({
        ...product,
        category: { name: product.category },
        primary_image: product.primary_image || { image: './images/placeholder-jewelry.svg' }
      }));
      return applyFilters(transformedProducts, params);
    } catch (error) {
      console.warn('Falling back to mock products due to Firebase error:', error?.message);
      return applyFilters(clone(MOCK_PRODUCTS), params);
    }
  }
  
  if (USE_MOCK) {
    return applyFilters(clone(MOCK_PRODUCTS), params);
  }
  try {
    const response = await api.get('/products/', { params });
    return response.data;
  } catch (error) {
    console.warn('Falling back to mock products due to API error:', error?.message);
    return applyFilters(clone(MOCK_PRODUCTS), params);
  }
};

export const getProductById = async (id) => {
  if (USE_FIREBASE) {
    try {
      const firebaseProducts = await getFirebaseProducts();
      const product = firebaseProducts.find((p) => String(p.id) === String(id));
      if (product) {
        return {
          ...product,
          category: { name: product.category },
          primary_image: product.primary_image || { image: './images/placeholder-jewelry.svg' }
        };
      }
      return null;
    } catch (error) {
      console.warn('Falling back to mock product due to Firebase error:', error?.message);
      return clone(MOCK_PRODUCTS.find((p) => String(p.id) === String(id)) || null);
    }
  }
  
  if (USE_MOCK) {
    return clone(MOCK_PRODUCTS.find((p) => String(p.id) === String(id)) || null);
  }
  try {
    const response = await api.get(`/products/${id}/`);
    return response.data;
  } catch (error) {
    console.warn('Falling back to mock product due to API error:', error?.message);
    return clone(MOCK_PRODUCTS.find((p) => String(p.id) === String(id)) || null);
  }
};

export const getFeaturedProducts = async () => {
  if (USE_FIREBASE) {
    try {
      const firebaseProducts = await getFirebaseProducts();
      const featuredProducts = firebaseProducts.filter((p) => p.featured);
      return featuredProducts.map(product => ({
        ...product,
        category: { name: product.category },
        primary_image: product.primary_image || { image: './images/placeholder-jewelry.svg' }
      }));
    } catch (error) {
      console.warn('Falling back to mock featured products due to Firebase error:', error?.message);
      return clone(MOCK_PRODUCTS.filter((p) => p.featured));
    }
  }
  
  if (USE_MOCK) {
    return clone(MOCK_PRODUCTS.filter((p) => p.featured));
  }
  try {
    const response = await api.get('/products/featured/');
    return response.data;
  } catch (error) {
    console.warn('Falling back to mock featured products due to API error:', error?.message);
    return clone(MOCK_PRODUCTS.filter((p) => p.featured));
  }
};

export const getProductsByCategory = async (category, params = {}) => {
  if (USE_FIREBASE) {
    try {
      const firebaseProducts = await getFirebaseProducts();
      const cat = String(category).toLowerCase();
      const categoryProducts = firebaseProducts.filter((p) => (p.category || '').toLowerCase() === cat);
      const transformedProducts = categoryProducts.map(product => ({
        ...product,
        category: { name: product.category },
        primary_image: product.primary_image || { image: './images/placeholder-jewelry.svg' }
      }));
      return applyFilters(transformedProducts, params);
    } catch (error) {
      console.warn('Falling back to mock by-category due to Firebase error:', error?.message);
      const cat = String(category).toLowerCase();
      return applyFilters(clone(MOCK_PRODUCTS).filter((p) => (p.category?.name || '').toLowerCase() === cat), params);
    }
  }
  
  if (USE_MOCK) {
    const cat = String(category).toLowerCase();
    return applyFilters(clone(MOCK_PRODUCTS).filter((p) => (p.category?.name || '').toLowerCase() === cat), params);
  }
  try {
    const response = await api.get(`/products/category/${category}/`, { params });
    return response.data;
  } catch (error) {
    console.warn('Falling back to mock by-category due to API error:', error?.message);
    const cat = String(category).toLowerCase();
    return applyFilters(clone(MOCK_PRODUCTS).filter((p) => (p.category?.name || '').toLowerCase() === cat), params);
  }
};

export const searchProducts = async (query) => {
  if (USE_MOCK) {
    const q = String(query || '').toLowerCase();
    return clone(MOCK_PRODUCTS).filter((p) =>
      p.name.toLowerCase().includes(q) ||
      (p.description || '').toLowerCase().includes(q) ||
      (p.category?.name || '').toLowerCase().includes(q)
    );
  }
  try {
    const response = await api.get('/products/search/', { params: { q: query } });
    return response.data;
  } catch (error) {
    console.warn('Falling back to mock search due to API error:', error?.message);
    const q = String(query || '').toLowerCase();
    return clone(MOCK_PRODUCTS).filter((p) =>
      p.name.toLowerCase().includes(q) ||
      (p.description || '').toLowerCase().includes(q) ||
      (p.category?.name || '').toLowerCase().includes(q)
    );
  }
};

// Categories API
export const getCategories = async () => {
  if (USE_MOCK) {
    return categoriesFrom(MOCK_PRODUCTS);
  }
  try {
    const response = await api.get('/products/categories/');
    return response.data;
  } catch (error) {
    console.warn('Falling back to mock categories due to API error:', error?.message);
    return categoriesFrom(MOCK_PRODUCTS);
  }
};

// Orders API
export const createOrder = async (orderData) => {
  const computeFromMock = () => {
    const items = (orderData?.items || []).map((it) => {
      const prod = MOCK_PRODUCTS.find((p) => String(p.id) === String(it.product));
      return {
        product: it.product,
        product_name: prod?.name || `Product ${it.product}`,
        price: prod?.price || 0,
        quantity: it.quantity || 1,
      };
    });
    const total = items.reduce((sum, it) => sum + Number(it.price) * Number(it.quantity), 0);
    const order = {
      order_number: `MOCK-${Date.now()}`,
      items,
      total,
      created_at: new Date().toISOString(),
    };
    saveLastOrder(order);
    return order;
  };

  if (USE_MOCK) {
    return computeFromMock();
  }
  try {
    const response = await api.post('/orders/create/', orderData);
    if (response?.data?.order_number) {
      saveLastOrder({
        order_number: response.data.order_number,
        items: response.data.items || [],
        total: response.data.total || 0,
        created_at: new Date().toISOString(),
      });
    }
    return response.data;
  } catch (error) {
    console.warn('Falling back to mock order create due to API error:', error?.message);
    return computeFromMock();
  }
};

export const getOrderByNumber = async (orderNumber) => {
  if (USE_MOCK) {
    return loadLastOrder(orderNumber) || { order_number: orderNumber, items: [], total: 0 };
  }
  try {
    const response = await api.get(`/orders/${orderNumber}/`);
    return response.data;
  } catch (error) {
    console.warn('Falling back to mock order lookup due to API error:', error?.message);
    return loadLastOrder(orderNumber) || { order_number: orderNumber, items: [], total: 0 };
  }
};

export const getOrderStatus = async (orderNumber) => {
  if (USE_MOCK) {
    return { order_number: orderNumber, status: 'processing' };
  }
  try {
    const response = await api.get(`/orders/${orderNumber}/status/`);
    return response.data;
  } catch (error) {
    console.warn('Falling back to mock order status due to API error:', error?.message);
    return { order_number: orderNumber, status: 'processing' };
  }
};

// Customer API
export const subscribeToNewsletter = async (email, firstName = '') => {
  if (USE_MOCK) {
    return { ok: true, subscribed: true };
  }
  try {
    const response = await api.post('/customers/newsletter/subscribe/', {
      email,
      first_name: firstName
    });
    return response.data;
  } catch (error) {
    console.warn('Falling back to mock newsletter due to API error:', error?.message);
    return { ok: true, subscribed: true };
  }
};

export const sendContactMessage = async (messageData) => {
  if (USE_MOCK) {
    return { ok: true, sent: true };
  }
  try {
    const response = await api.post('/customers/contact/', messageData);
    return response.data;
  } catch (error) {
    console.warn('Falling back to mock contact due to API error:', error?.message);
    return { ok: true, sent: true };
  }
};

// Product Reviews API
export const createProductReview = async (productId, reviewData) => {
  if (USE_MOCK) {
    return { ok: true, created: true };
  }
  try {
    const response = await api.post(`/products/${productId}/reviews/`, reviewData);
    return response.data;
  } catch (error) {
    console.warn('Falling back to mock review due to API error:', error?.message);
    return { ok: true, created: true };
  }
};

export default api;
