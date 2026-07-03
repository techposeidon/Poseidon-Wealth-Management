import React, { createContext, useState, useContext, useEffect } from 'react';
import axios from 'axios';
import { getCurrentUser, logout as logoutApi, login as loginApi } from '../services/api';
import { toast } from 'react-hot-toast';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';

const AuthContext = createContext();

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  useEffect(() => {
    // ✅ Check if admin user exists in localStorage
    const storedUser = localStorage.getItem('adminUser');
    if (storedUser) {
      try {
        const parsedUser = JSON.parse(storedUser);
        setUser(parsedUser);
        setIsAuthenticated(true);
        setLoading(false);
        return;
      } catch (error) {
        console.error('Error parsing admin user:', error);
        localStorage.removeItem('adminUser');
      }
    }
    checkAuth();
  }, []);

  const checkAuth = async () => {
    try {
      const userData = await getCurrentUser();
      if (userData) {
        localStorage.setItem('adminUser', JSON.stringify(userData));
        setUser(userData);
        setIsAuthenticated(true);
      }
    } catch (error) {
      console.log('🔍 Auth check failed:', error.message);
      localStorage.removeItem('adminUser');
      setUser(null);
      setIsAuthenticated(false);
    } finally {
      setLoading(false);
    }
  };

  // ✅ Login function for unified login
  const login = (userData) => {
    
    if (userData && typeof userData === 'object' && userData.id) {
      localStorage.setItem('adminUser', JSON.stringify(userData));
      setUser(userData);
      setIsAuthenticated(true);
      toast.success('Admin login successful!');
    } else {
      console.error('❌ Invalid user data for login:', userData);
      toast.error('Login failed: Invalid user data');
    }
  };

  const adminLogin = async (email, password) => {
    try {
      const data = await loginApi({ email, password });
      
      if (data && data.user) {
        localStorage.setItem('adminUser', JSON.stringify(data.user));
        setUser(data.user);
        setIsAuthenticated(true);
        toast.success('Welcome Admin! 🎉');
        return data;
      }
      throw new Error('Invalid response from server');
    } catch (error) {
      console.error('❌ adminLogin error:', error);
      const message = error.response?.data?.message || 'Login failed. Please try again.';
      toast.error(message);
      throw error;
    }
  };

  const logout = async () => {
    try {
      await logoutApi();
    } catch (error) {
      console.error('Logout error:', error);
    } finally {
      localStorage.removeItem('adminUser');
      localStorage.removeItem('adminToken');
      localStorage.removeItem('refreshToken');
      localStorage.removeItem('clientUser');
      localStorage.removeItem('clientToken');
      setUser(null);
      setIsAuthenticated(false);
      toast.success('Logged out successfully');
    }
  };

  const value = {
    user,
    setUser,
    loading,
    isAuthenticated,
    setIsAuthenticated,
    login,
    adminLogin,
    logout,
    checkAuth
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

export default AuthContext;