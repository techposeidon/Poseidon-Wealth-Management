// import React, { createContext, useState, useContext, useEffect } from 'react';
// import axios from 'axios';
// import { getCurrentUser, logout as logoutApi, login as loginApi } from '../services/api';
// import { toast } from 'react-hot-toast';

// const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';

// const AuthContext = createContext();

// export const useAuth = () => useContext(AuthContext);

// export const AuthProvider = ({ children }) => {
//   const [user, setUser] = useState(null);
//   const [loading, setLoading] = useState(true);
//   const [isAuthenticated, setIsAuthenticated] = useState(false);

//   useEffect(() => {
//     const storedUser = localStorage.getItem('adminUser');

//     if (storedUser) {
//       try {
//         const parsedUser = JSON.parse(storedUser);
//         setUser(parsedUser);
//         // ✅ Set authenticated ONLY if setup is complete
//         setIsAuthenticated(parsedUser.setupComplete === true);
//         setLoading(false);
//         return;
//       } catch (error) {
//         console.error('Error parsing admin user:', error);
//         localStorage.removeItem('adminUser');
//       }
//     }
//     checkAuth();
//   }, []);

//   const checkAuth = async () => {
//     try {
//       console.log('🔍 Checking authentication...');
//       const userData = await getCurrentUser();
//       if (userData) {
//         console.log('✅ User authenticated:', userData.email);
//         localStorage.setItem('adminUser', JSON.stringify(userData));
//         setUser(userData);
//         // ✅ Set authenticated ONLY if setup is complete
//         setIsAuthenticated(userData.setupComplete === true);
//       }
//     } catch (error) {
//       console.log('🔍 Auth check failed:', error.message);
//       localStorage.removeItem('adminUser');
//       localStorage.removeItem('adminToken');
//       localStorage.removeItem('refreshToken');
//       setUser(null);
//       setIsAuthenticated(false);
//     } finally {
//       setLoading(false);
//     }
//   };

//   const login = (userData) => {
//     console.log('📝 Login called with:', userData);

//     if (userData && typeof userData === 'object' && userData.id) {
//       localStorage.setItem('adminUser', JSON.stringify(userData));
//       setUser(userData);
//       setIsAuthenticated(userData.setupComplete === true);
//       if (userData.setupComplete === true) {
//         toast.success('Admin login successful!');
//       }
//     } else {
//       console.error('❌ Invalid user data for login:', userData);
//       toast.error('Login failed: Invalid user data');
//     }
//   };

//   const adminLogin = async (email, password) => {
//     try {
//       console.log('🔐 Attempting admin login for:', email);
//       const data = await loginApi({ email, password });

//       if (data && data.user) {
//         console.log('✅ Admin login successful:', data.user);
//         localStorage.setItem('adminUser', JSON.stringify(data.user));
//         setUser(data.user);
//         setIsAuthenticated(data.user.setupComplete === true);

//         if (data.user.setupComplete === true) {
//           toast.success('Welcome Admin! 🎉');
//         }
//         return data;
//       }
//       throw new Error('Invalid response from server');
//     } catch (error) {
//       console.error('❌ adminLogin error:', error);
//       const message = error.response?.data?.message || 'Login failed. Please try again.';
//       toast.error(message);
//       throw error;
//     }
//   };

//   const logout = async () => {
//     try {
//       console.log('🚪 Attempting logout...');
//       await logoutApi();
//       console.log('✅ Logout API call successful');
//     } catch (error) {
//       console.error('Logout error (ignoring):', error);
//     } finally {
//       localStorage.removeItem('adminUser');
//       localStorage.removeItem('adminToken');
//       localStorage.removeItem('refreshToken');
//       localStorage.removeItem('clientUser');
//       localStorage.removeItem('clientToken');
//       setUser(null);
//       setIsAuthenticated(false);
//       toast.success('Logged out successfully');
//     }
//   };

//   const value = {
//     user,
//     setUser,
//     loading,
//     isAuthenticated,
//     setIsAuthenticated,
//     login,
//     adminLogin,
//     logout,
//     checkAuth
//   };

//   return (
//     <AuthContext.Provider value={value}>
//       {children}
//     </AuthContext.Provider>
//   );
// };

// export default AuthContext;






import React, {
  createContext,
  useState,
  useContext,
  useEffect,
  useCallback
} from 'react';

import {
  getCurrentUser,
  logout as logoutApi,
  login as loginApi
} from '../services/api';

import { toast } from 'react-hot-toast';

const AuthContext = createContext();

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  // Always verify the admin session with the backend.
  const checkAuth = useCallback(async () => {
    try {
      console.log('Checking admin authentication...');

      const response = await getCurrentUser();

      // Your /auth/me controller currently returns the user directly.
      const userData = response?.user || response;

      if (userData && userData.id && userData.role === 'admin') {
        console.log('Admin authenticated:', userData.email);

        localStorage.setItem('adminUser', JSON.stringify(userData));

        setUser(userData);
        setIsAuthenticated(true);

        return userData;
      }

      throw new Error('Invalid admin user response');

    } catch (error) {
      console.error(
        'Admin authentication check failed:',
        error.response?.data || error.message
      );

      localStorage.removeItem('adminUser');

      setUser(null);
      setIsAuthenticated(false);

      return null;

    } finally {
      setLoading(false);
    }
  }, []);

  // Verify session whenever the application loads or refreshes.
  useEffect(() => {
    checkAuth();
  }, [checkAuth]);

  // Admin login
  const login = (userData) => {
    if (userData && userData.id && userData.role === 'admin') {
      localStorage.setItem('adminUser', JSON.stringify(userData));

      setUser(userData);
      setIsAuthenticated(true);

      toast.success('Admin login successful!');
    } else {
      toast.error('Invalid admin user data');
    }
  };

  const adminLogin = async (email, password) => {
    try {
      const data = await loginApi({ email, password });

      if (!data?.user || data.user.role !== 'admin') {
        throw new Error('Invalid admin login response');
      }

      localStorage.setItem('adminUser', JSON.stringify(data.user));

      setUser(data.user);
      setIsAuthenticated(true);

      toast.success('Welcome Admin!');

      return data;

    } catch (error) {
      const message =
        error.response?.data?.message ||
        error.message ||
        'Login failed. Please try again.';

      toast.error(message);
      throw error;
    }
  };

  // Admin logout
  const logout = async () => {
    try {
      await logoutApi();
    } catch (error) {
      console.error('Logout API error:', error);
    } finally {
      localStorage.removeItem('adminUser');
      localStorage.removeItem('adminToken');
      localStorage.removeItem('refreshToken');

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
