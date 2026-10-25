// import React from 'react';
// import { Navigate } from 'react-router-dom';
// import { useAuth } from '../context/AuthContext';

// const ProtectedRoute = ({ children, adminOnly = false }) => {
//   const { loading, user } = useAuth();

//   if (loading) {
//     return (
//       <div className="min-h-screen flex items-center justify-center">
//         <div className="text-center">
//           <div className="w-12 h-12 border-4 border-primary-light border-t-transparent rounded-full animate-spin mx-auto"></div>
//           <p className="mt-4 text-gray-600">Loading...</p>
//         </div>
//       </div>
//     );
//   }

//   // ✅ If no user at all, redirect to login
//   if (!user) {
//     return <Navigate to="/login" replace />;
//   }

//   // ✅ If user exists but setup is not complete, allow access to admin-setup only
//   if (user.setupComplete === false && window.location.pathname !== '/admin-setup') {
//     return <Navigate to="/admin-setup" replace />;
//   }

//   // ✅ If user exists and setup is complete, allow access
//   if (adminOnly && user?.role !== 'admin') {
//     return <Navigate to="/client-dashboard" replace />;
//   }

//   return children;
// };

// export default ProtectedRoute;




import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const ProtectedRoute = ({ children, adminOnly = false }) => {
  const { loading, user } = useAuth();
  const location = useLocation();

  console.log("adminonly from the ", adminOnly);

  // Wait until authentication has been checked.
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-primary-light border-t-transparent rounded-full animate-spin mx-auto" />

          <p className="mt-4 text-gray-600">
            Loading...
          </p>
        </div>
      </div>
    );
  }

  // No authenticated user.
  // Admin pages go to admin login; other protected pages go to client login.
  if (!user) {
    return (
      <Navigate
        to={adminOnly ? '/admin-login' : '/client-login'}
        state={{ from: location }}
        replace
      />
    );
  }



  // An admin-only page must not be accessed by a client.
  if (adminOnly && user.role !== 'admin') {
    return <Navigate to="/client-dashboard" replace />;
  }

  // An admin who has not completed setup must finish setup first.
  if (
    adminOnly &&
    user.role === 'admin' &&
    user.setupComplete === false &&
    location.pathname !== '/admin-setup'
  ) {
    return <Navigate to="/admin-setup" replace />;
  }

  return children;
};

export default ProtectedRoute;