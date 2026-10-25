import React, { createContext, useState, useContext, useEffect } from 'react';
import {
  clientLogin as apiClientLogin,
  clientLogout as apiClientLogout,
  getClientProfile,
  clientRegister as apiClientRegister
} from '../services/api';
import { toast } from 'react-hot-toast';

const ClientAuthContext = createContext(null);

export const useClientAuth = () => {
  const context = useContext(ClientAuthContext);
  if (!context) {
    throw new Error('useClientAuth must be used within a ClientAuthProvider');
  }
  return context;
};

export const ClientAuthProvider = ({ children }) => {
  const [client, setClient] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  useEffect(() => {
    // ✅ Check if client user exists in localStorage
    const storedUser = localStorage.getItem('clientUser');
    if (storedUser) {
      try {
        const parsedUser = JSON.parse(storedUser);
        setClient(parsedUser);
        setIsAuthenticated(true);
        setLoading(false);
        return;
      } catch (error) {
        console.error('Error parsing client user:', error);
        localStorage.removeItem('clientUser');
      }
    }
    checkAuth();
  }, []);

  const checkAuth = async () => {
    try {
      const data = await getClientProfile();
      if (data && data.data) {
        localStorage.setItem('clientUser', JSON.stringify(data.data));
        setClient(data.data);
        setIsAuthenticated(true);
      } else if (data && data.id) {
        localStorage.setItem('clientUser', JSON.stringify(data));
        setClient(data);
        setIsAuthenticated(true);
      } else {
        localStorage.removeItem('clientUser');
        setClient(null);
        setIsAuthenticated(false);
      }
    } catch (error) {
      localStorage.removeItem('clientUser');
      setClient(null);
      setIsAuthenticated(false);
    } finally {
      setLoading(false);
    }
  };

  const login = (userData) => {
    if (userData) {
      localStorage.setItem('clientUser', JSON.stringify(userData));
      setClient(userData);
      setIsAuthenticated(true);
      toast.success('Client login successful!');
    }
  };

  const clientLogin = async (email, password) => {
    try {
      const data = await apiClientLogin(email, password);
      console.log("we are here in context", data);
      if (data && data.user) {
        localStorage.setItem('clientUser', JSON.stringify(data.user));
        setClient(data.user);
        setIsAuthenticated(true);
        toast.success('Client login successful!');
        return data;
      }
      throw new Error('Invalid response from server');
    } catch (error) {
      console.error('❌ clientLogin error:', error);
      toast.error(error.response?.data?.message || 'Login failed');
      throw error;
    }
  };

  const clientRegister = async (email, password) => {
    try {
      const data = await apiClientRegister(email, password);
      toast.success(data.message || 'Registration successful! Please login.');
      return data;
    } catch (error) {
      toast.error(error.response?.data?.message || 'Registration failed');
      throw error;
    }
  };

  const clientLogout = async () => {
    try {
      await apiClientLogout();
    } catch (error) {
      console.error('Logout error:', error);
    } finally {
      localStorage.removeItem('clientUser');
      localStorage.removeItem('clientToken');
      localStorage.removeItem('refreshToken');
      setClient(null);
      setIsAuthenticated(false);
      toast.success('Logged out successfully');
    }
  };

  const updateClient = (updatedData) => {
    setClient(prev => {
      const updated = { ...prev, ...updatedData };
      localStorage.setItem('clientUser', JSON.stringify(updated));
      return updated;
    });
  };

  const value = {
    client,
    loading,
    isAuthenticated,
    login,
    clientLogin,
    clientRegister,
    clientLogout,
    checkAuth,
    updateClient,
    user: client,
    logout: clientLogout,
    setUser: setClient,
    setIsAuthenticated,
  };

  return (
    <ClientAuthContext.Provider value={value}>
      {children}
    </ClientAuthContext.Provider>
  );
};

export default ClientAuthContext;