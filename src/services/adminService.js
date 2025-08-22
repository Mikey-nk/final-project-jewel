// src/services/adminService.js
import { 
  collection, 
  addDoc, 
  getDocs, 
  doc, 
  updateDoc, 
  deleteDoc, 
  query, 
  orderBy,
  where 
} from 'firebase/firestore';
import { auth, db } from '../firebase';
import { 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword,
  updateProfile,
  signOut 
} from 'firebase/auth';

console.log('🔄 AdminService loaded - NEW VERSION');

// Admin credentials - in production, this should be more secure
const ADMIN_CREDENTIALS = {
  email: 'admin@auricjewels.com',
  password: 'AdminJewels2024!'
};

// Check if user is admin
export const isAdminUser = (email) => {
  return email === ADMIN_CREDENTIALS.email;
};

export const getAdminCredentials = () => ADMIN_CREDENTIALS;

// Products Collection Operations
export const addProduct = async (productData) => {
  try {
    const docRef = await addDoc(collection(db, 'products'), {
      ...productData,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    });
    return { id: docRef.id, ...productData };
  } catch (error) {
    console.error('Error adding product:', error);
    throw error;
  }
};

export const getProducts = async () => {
  try {
    const q = query(collection(db, 'products'), orderBy('created_at', 'desc'));
    const querySnapshot = await getDocs(q);
    const products = [];
    querySnapshot.forEach((doc) => {
      products.push({ id: doc.id, ...doc.data() });
    });
    return products;
  } catch (error) {
    console.error('Error getting products:', error);
    throw error;
  }
};

export const updateProduct = async (productId, productData) => {
  try {
    const productRef = doc(db, 'products', productId);
    await updateDoc(productRef, {
      ...productData,
      updated_at: new Date().toISOString()
    });
    return { id: productId, ...productData };
  } catch (error) {
    console.error('Error updating product:', error);
    throw error;
  }
};

export const deleteProduct = async (productId) => {
  try {
    await deleteDoc(doc(db, 'products', productId));
    return productId;
  } catch (error) {
    console.error('Error deleting product:', error);
    throw error;
  }
};

// Categories Collection Operations
export const addCategory = async (categoryData) => {
  try {
    const docRef = await addDoc(collection(db, 'categories'), {
      ...categoryData,
      created_at: new Date().toISOString()
    });
    return { id: docRef.id, ...categoryData };
  } catch (error) {
    console.error('Error adding category:', error);
    throw error;
  }
};

export const getCategories = async () => {
  try {
    const q = query(collection(db, 'categories'), orderBy('name'));
    const querySnapshot = await getDocs(q);
    const categories = [];
    querySnapshot.forEach((doc) => {
      categories.push({ id: doc.id, ...doc.data() });
    });
    return categories;
  } catch (error) {
    console.error('Error getting categories:', error);
    throw error;
  }
};

export const updateCategory = async (categoryId, categoryData) => {
  try {
    const categoryRef = doc(db, 'categories', categoryId);
    await updateDoc(categoryRef, categoryData);
    return { id: categoryId, ...categoryData };
  } catch (error) {
    console.error('Error updating category:', error);
    throw error;
  }
};

export const deleteCategory = async (categoryId) => {
  try {
    await deleteDoc(doc(db, 'categories', categoryId));
    return categoryId;
  } catch (error) {
    console.error('Error deleting category:', error);
    throw error;
  }
};

// Admin login function
export const adminLogin = async (email, password) => {
  console.log('🚀 ADMIN LOGIN FUNCTION CALLED WITH:', email);
  try {
    // Validate admin credentials
    if (email !== ADMIN_CREDENTIALS.email || password !== ADMIN_CREDENTIALS.password) {
      console.log('❌ Credential validation failed');
      throw new Error('Invalid admin credentials');
    }

    console.log('✅ Credentials validated, attempting admin login...');

    // First, try to create the admin account (this will fail if it already exists)
    try {
      console.log('Trying to create admin account...');
      const createCredential = await createUserWithEmailAndPassword(auth, email, password);
      
      // Update the user profile
      await updateProfile(createCredential.user, {
        displayName: 'Admin User'
      });
      
      console.log('Admin account created and logged in successfully');
      return createCredential.user;
    } catch (createError) {
      console.log('Account creation failed:', createError.code);
      
      // If account already exists, try to sign in
      if (createError.code === 'auth/email-already-in-use') {
        console.log('Account exists, trying to sign in...');
        try {
          const signInCredential = await signInWithEmailAndPassword(auth, email, password);
          console.log('Admin signed in successfully');
          return signInCredential.user;
        } catch (signInError) {
          console.error('Sign in failed:', signInError);
          throw signInError;
        }
      } else {
        console.error('Account creation failed with unexpected error:', createError);
        throw createError;
      }
    }
  } catch (error) {
    console.error('Admin login error:', error);
    throw error;
  }
};

// Orders Collection Operations
export const getOrders = async () => {
  try {
    const q = query(collection(db, 'orders'), orderBy('created_at', 'desc'));
    const querySnapshot = await getDocs(q);
    const orders = [];
    querySnapshot.forEach((doc) => {
      orders.push({ id: doc.id, ...doc.data() });
    });
    return orders;
  } catch (error) {
    console.error('Error getting orders:', error);
    throw error;
  }
};

export const updateOrderStatus = async (orderId, status) => {
  try {
    const orderRef = doc(db, 'orders', orderId);
    await updateDoc(orderRef, { 
      status,
      updated_at: new Date().toISOString()
    });
    return { id: orderId, status };
  } catch (error) {
    console.error('Error updating order status:', error);
    throw error;
  }
};

// Migration function for existing mock products
export const migrateProducts = async (mockProducts) => {
  try {
    const batch = [];
    for (const product of mockProducts) {
      const productData = {
        name: product.name,
        description: product.description,
        price: product.price,
        material: product.material,
        category: product.category?.name || 'misc',
        is_in_stock: product.is_in_stock,
        average_rating: product.average_rating || 0,
        review_count: product.review_count || 0,
        featured: product.featured || false,
        created_at: product.created_at || new Date().toISOString(),
        // Note: Not migrating images as per requirement
        primary_image: null
      };
      batch.push(addProduct(productData));
    }
    await Promise.all(batch);
    return true;
  } catch (error) {
    console.error('Error migrating products:', error);
    throw error;
  }
};
