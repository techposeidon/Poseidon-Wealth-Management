import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const ProtectedRoute = ({ children, adminOnly = false }) => {
  const { loading, user } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-primary-light border-t-transparent rounded-full animate-spin mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  // ✅ If no user at all, redirect to login
  if (!user) {
    return <Navigate to="/login" replace />;
  }

  // ✅ If user exists but setup is not complete, allow access to admin-setup only
  if (user.setupComplete === false && window.location.pathname !== '/admin-setup') {
    return <Navigate to="/admin-setup" replace />;
  }

  // ✅ If user exists and setup is complete, allow access
  if (adminOnly && user?.role !== 'admin') {
    return <Navigate to="/client-dashboard" replace />;
  }

  return children;
};

export default ProtectedRoute;