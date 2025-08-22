// src/context/AdminContext.js
import React, { createContext, useContext, useState, useEffect } from 'react';
import { signInWithEmailAndPassword, signOut } from 'firebase/auth';
import { auth } from '../firebase';
import { getAdminCredentials, isAdminUser, adminLogin as adminLoginService } from '../services/adminService';

const AdminContext = createContext();

export const useAdmin = () => {
  const context = useContext(AdminContext);
  if (!context) {
    throw new Error('useAdmin must be used within an AdminProvider');
  }
  return context;
};

export const AdminProvider = ({ children }) => {
  const [isAdmin, setIsAdmin] = useState(false);
  const [adminUser, setAdminUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Save admin session to localStorage
  const saveAdminSession = (user) => {
    localStorage.setItem('adminSession', JSON.stringify({
      isAdmin: true,
      user: {
        uid: user.uid,
        email: user.email,
        displayName: user.displayName
      }
    }));
  };

  // Clear admin session from localStorage
  const clearAdminSession = () => {
    localStorage.removeItem('adminSession');
  };

  // Restore admin session from localStorage
  const restoreAdminSession = () => {
    try {
      const savedSession = localStorage.getItem('adminSession');
      if (savedSession) {
        const session = JSON.parse(savedSession);
        if (session.isAdmin && session.user && isAdminUser(session.user.email)) {
          console.log('🔄 Restoring admin session from localStorage');
          return session;
        }
      }
    } catch (error) {
      console.error('Error restoring admin session:', error);
    }
    return null;
  };

  useEffect(() => {
    // First, check if we have a saved admin session
    const savedSession = restoreAdminSession();
    if (savedSession) {
      setIsAdmin(true);
      setAdminUser(savedSession.user);
    }

    const unsubscribe = auth.onAuthStateChanged((user) => {
      if (user && isAdminUser(user.email)) {
        console.log('🔐 Firebase auth detected admin user, saving session');
        setIsAdmin(true);
        setAdminUser(user);
        saveAdminSession(user);
      } else {
        setIsAdmin(false);
        setAdminUser(null);
        clearAdminSession();
      }
      setLoading(false);
    });

    // If no saved session, Firebase auth will handle the loading state
    if (!savedSession) {
      setLoading(false);
    }

    return unsubscribe;
  }, []);

  const adminLogin = async (email, password) => {
    console.log('🔥 AdminContext adminLogin called, delegating to adminService...');
    try {
      const user = await adminLoginService(email, password);
      if (isAdminUser(user.email)) {
        setIsAdmin(true);
        setAdminUser(user);
        saveAdminSession(user);
        console.log('💾 Admin session saved to localStorage');
        return user;
      } else {
        throw new Error('User is not an admin');
      }
    } catch (error) {
      throw error;
    }
  };

  const adminLogout = async () => {
    try {
      console.log('🚪 Admin logging out, clearing session...');
      await signOut(auth);
      setIsAdmin(false);
      setAdminUser(null);
      clearAdminSession();
      console.log('🧹 Admin session cleared from localStorage');
    } catch (error) {
      console.error('Error signing out admin:', error);
    }
  };

  const value = {
    isAdmin,
    adminUser,
    loading,
    adminLogin,
    adminLogout
  };

  return (
    <AdminContext.Provider value={value}>
      {children}
    </AdminContext.Provider>
  );
};

export default AdminContext;
