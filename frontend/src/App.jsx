// import React from 'react'
// import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom'
// import { AuthProvider } from './context/AuthContext'
// import { ClientAuthProvider } from './context/ClientAuthContext'

// import Navbar from './components/Layout/Navbar'
// import Footer from './components/Layout/Footer'
// import ScrollToTop from './components/ScrollToTop'
// import HomePage from './pages/HomePage'
// import AboutUs from './pages/AboutUs'
// import RetailPlanFees from './pages/RetailPlanFees'
// import RetailFeatures from './pages/RetailFeatures'
// import RetailConsulting from './pages/RetailConsulting'
// import CorporatePlans from './pages/CorporatePlans'
// import CorporateStructure from './pages/CorporateStructure'
// import TestimonialPage from './pages/TestimonialPage'
// import ContactPage from './pages/ContactPage'
// import UnifiedLogin from './pages/UnifiedLogin'
// import ClientOnboarding from './pages/ClientOnboarding'
// import AdminDashboard from './pages/AdminDashboard'
// import ClientDetail from './pages/ClientDetail'
// import TryNowPage from './pages/TryNowPage'
// import AdminLogin from './pages/AdminLogin'
// import AdminSetup from './pages/Adminsetup'
// import ForgotPassword from './pages/Forgotpassword'
// import ResetPassword from './pages/Resetpassword'
// import CorporateComparisonPage from './pages/CorporateComparisonPage';

// // Client Pages
// import ClientLogin from './pages/ClientLogin'

// import ClientRegister from './pages/ClientRegister'
// import ClientDashboard from './pages/ClientDashboard'
// import ClientProfileForm from './pages/ClientProfileForm'
// import CorporateProfileForm from './pages/CorporateProfileForm'

// import ProtectedRoute from './components/ProtectedRoute'
// import ProtectedClientRoute from './components/ProtectedClientRoute'
// import { Toaster } from 'react-hot-toast'





// function App() {
//   return (
//     <AuthProvider>
//       <ClientAuthProvider>
//         <Router>
//           <ScrollToTop />
//           <Toaster
//             position="top-right"
//             toastOptions={{
//               duration: 1000,
//               style: {
//                 background: '#363636',
//                 color: '#fff',
//               },
//               success: {
//                 duration: 1000,
//                 iconTheme: {
//                   primary: '#8BC34A',
//                   secondary: '#fff',
//                 },
//               },
//               error: {
//                 duration: 2000,
//                 iconTheme: {
//                   primary: '#EF4444',
//                   secondary: '#fff',
//                 },
//               },
//             }}
//           />

//           <div className="flex flex-col min-h-screen">

//             <Navbar />
//             <main className="flex-grow">
//               <Routes>
//                 {/* ============ PUBLIC ROUTES ============ */}
//                 <Route path="/" element={<HomePage />} />
//                 <Route path="/about" element={<AboutUs />} />
//                 <Route path="/retail/plan-fees" element={<RetailPlanFees />} />
//                 <Route path="/retail/features" element={<RetailFeatures />} />
//                 <Route path="/retail/consulting" element={<RetailConsulting />} />
//                 <Route path="/corporate/plans" element={<CorporatePlans />} />
//                 <Route path="/corporate/structure" element={<CorporateStructure />} />
//                 <Route path="/testimonial" element={<TestimonialPage />} />
//                 <Route path="/contact" element={<ContactPage />} />

//                 {/* ============ AUTH ROUTES ============ */}
//                 <Route path="/login" element={<ClientLogin />} />

//                 <Route path="/client-login" element={<ClientLogin />} />
//                 <Route path="/admin-login" element={<AdminLogin />} />


//                 {/* Legacy redirects */}
//                 <Route
//                   path="/admin-login"
//                   element={<Navigate to="/admin" replace />}
//                 />
//                 <Route
//                   path="/client-login"
//                   element={<Navigate to="/login" replace />}
//                 />

//                 <Route path="/client-register" element={<ClientRegister />} />
//                 <Route path="/try-now" element={<TryNowPage />} />
//                 <Route path="/forgot-password" element={<ForgotPassword />} />
//                 <Route path="/reset-password" element={<ResetPassword />} />
//                 <Route path="/onboard" element={<ClientOnboarding />} />

//                 {/* ============ ADMIN PROTECTED ROUTES ============ */}
//                 <Route
//                   path="/admin-setup"
//                   element={
//                     <ProtectedRoute adminOnly>
//                       <AdminSetup />
//                     </ProtectedRoute>
//                   }
//                 />
//                 <Route
//                   path="/corporate-comparison"
//                   element={
//                     <ProtectedRoute adminOnly>
//                       <CorporateComparisonPage />
//                     </ProtectedRoute>
//                   }
//                 />
//                 <Route
//                   path="/dashboard"
//                   element={
//                     <ProtectedRoute adminOnly>
//                       <AdminDashboard />
//                     </ProtectedRoute>
//                   }
//                 />
//                 <Route
//                   path="/client/:id"
//                   element={
//                     <ProtectedRoute adminOnly>
//                       <ClientDetail />
//                     </ProtectedRoute>
//                   }
//                 />

//                 {/* ============ CLIENT PROTECTED ROUTES ============ */}
//                 <Route
//                   path="/client-dashboard"
//                   element={
//                     <ProtectedClientRoute>
//                       <ClientDashboard />
//                     </ProtectedClientRoute>
//                   }
//                 />
//                 <Route
//                   path="/client-profile/complete"
//                   element={
//                     <ProtectedClientRoute>
//                       <ClientProfileForm mode="complete" />
//                     </ProtectedClientRoute>
//                   }
//                 />
//                 <Route
//                   path="/client-profile/edit"
//                   element={
//                     <ProtectedClientRoute requireProfileComplete={true}>
//                       <ClientProfileForm mode="edit" />
//                     </ProtectedClientRoute>
//                   }
//                 />

//                 {/* ============ CORPORATE PROFILE ROUTES ============ */}
//                 <Route
//                   path="/corporate-profile/complete"
//                   element={
//                     <ProtectedClientRoute>
//                       <CorporateProfileForm mode="complete" />
//                     </ProtectedClientRoute>
//                   }
//                 />
//                 <Route
//                   path="/corporate-profile/edit"
//                   element={
//                     <ProtectedClientRoute requireProfileComplete={true}>
//                       <CorporateProfileForm mode="edit" />
//                     </ProtectedClientRoute>
//                   }
//                 />
//                 <Route
//                   path="/corporate-profile/edit"
//                   element={
//                     <ProtectedClientRoute requireProfileComplete={true}>
//                       <CorporateProfileForm mode="edit" />
//                     </ProtectedClientRoute>
//                   }
//                 />
//                 {/* ============ CATCH-ALL ============ */}
//                 <Route path="*" element={<HomePage />} />
//               </Routes>
//             </main>
//             <Footer />
//           </div>
//         </Router>
//       </ClientAuthProvider>
//     </AuthProvider>
//   )
// }

// export default App



import React from 'react'
import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
  useLocation,
} from 'react-router-dom'

import { AuthProvider } from './context/AuthContext'
import { ClientAuthProvider } from './context/ClientAuthContext'

import Navbar from './components/Layout/Navbar'
import Footer from './components/Layout/Footer'
import ScrollToTop from './components/ScrollToTop'

import HomePage from './pages/HomePage'
import AboutUs from './pages/AboutUs'
import RetailPlanFees from './pages/RetailPlanFees'
import RetailFeatures from './pages/RetailFeatures'
import RetailConsulting from './pages/RetailConsulting'
import CorporatePlans from './pages/CorporatePlans'
import CorporateStructure from './pages/CorporateStructure'
import TestimonialPage from './pages/TestimonialPage'
import ContactPage from './pages/ContactPage'
import ClientOnboarding from './pages/ClientOnboarding'
import AdminDashboard from './pages/AdminDashboard'
import ClientDetail from './pages/ClientDetail'
import TryNowPage from './pages/TryNowPage'
import AdminLogin from './pages/AdminLogin'
import AdminSetup from './pages/Adminsetup'
import ForgotPassword from './pages/Forgotpassword'
import ResetPassword from './pages/Resetpassword'
import CorporateComparisonPage from './pages/CorporateComparisonPage'

import ClientLogin from './pages/ClientLogin'
import ClientRegister from './pages/ClientRegister'
import ClientDashboard from './pages/ClientDashboard'
import ClientProfileForm from './pages/ClientProfileForm'
import CorporateProfileForm from './pages/CorporateProfileForm'

import ProtectedRoute from './components/ProtectedRoute'
import ProtectedClientRoute from './components/ProtectedClientRoute'
import { Toaster } from 'react-hot-toast'

// Application layout
// Hide Navbar and Footer only on the admin login page.
function AppLayout() {
  const location = useLocation()

  const hideLayout = location.pathname === '/admin-login' || location.pathname === '/reset-password' || location.pathname === '/forgot-password'

  return (
    <div className="flex flex-col min-h-screen">
      {!hideLayout && <Navbar />}

      <main className="flex-grow">
        <Routes>
          {/* ============ PUBLIC ROUTES ============ */}
          <Route path="/" element={<HomePage />}/>
          <Route path="/about" element={<AboutUs />} />
          <Route path="/retail/plan-fees" element={<RetailPlanFees />} />
          <Route path="/retail/features" element={<RetailFeatures />} />
          <Route path="/retail/consulting" element={<RetailConsulting />} />
          <Route path="/corporate/plans" element={<CorporatePlans />} />
          <Route path="/corporate/structure" element={<CorporateStructure />} />
          <Route path="/testimonial" element={<TestimonialPage />} />
          <Route path="/contact" element={<ContactPage />} />

          {/* ============ AUTH ROUTES ============ */}

          {/* Canonical client login URL */}
          <Route path="/client-login" element={<ClientLogin />} />

          {/* Keep old login URLs working without a redirect loop */}
          {/* <Route
            path="/login"
            element={<Navigate to="/client-login" replace />}
          /> */}

          {/* Admin login URL */}
          <Route path="/admin-login" element={<AdminLogin />} />

          {/* Legacy admin URL */}
          <Route
            path="/admin"
            element={<Navigate to="/admin-login" replace />}
          />

          <Route path="/client-register" element={<ClientRegister />} />
          <Route path="/try-now" element={<TryNowPage />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/reset-password" element={<ResetPassword />} />
          <Route path="/onboard" element={<ClientOnboarding />} />

          {/* ============ ADMIN PROTECTED ROUTES ============ */}
          <Route
            path="/admin-setup"
            element={
              <ProtectedRoute adminOnly>
                <AdminSetup />
              </ProtectedRoute>
            }
          />

          <Route
            path="/corporate-comparison"
            element={
              <ProtectedRoute adminOnly>
                <CorporateComparisonPage />
              </ProtectedRoute>
            }
          />

          <Route
            path="/dashboard"
            element={
              <ProtectedRoute adminOnly>
                <AdminDashboard />
              </ProtectedRoute>
            }
          />

          <Route
            path="/client/:id"
            element={
              <ProtectedRoute adminOnly>
                <ClientDetail />
              </ProtectedRoute>
            }
          />

          {/* ============ CLIENT PROTECTED ROUTES ============ */}
          <Route
            path="/client-dashboard"
            element={
              <ProtectedClientRoute>
                <ClientDashboard />
              </ProtectedClientRoute>
            }
          />

          <Route
            path="/client-profile/complete"
            element={
              <ProtectedClientRoute>
                <ClientProfileForm mode="complete" />
              </ProtectedClientRoute>
            }
          />

          <Route
            path="/client-profile/edit"
            element={
              <ProtectedClientRoute requireProfileComplete={true}>
                <ClientProfileForm mode="edit" />
              </ProtectedClientRoute>
            }
          />

          {/* ============ CORPORATE PROFILE ROUTES ============ */}
          <Route
            path="/corporate-profile/complete"
            element={
              <ProtectedClientRoute>
                <CorporateProfileForm mode="complete" />
              </ProtectedClientRoute>
            }
          />

          <Route
            path="/corporate-profile/edit"
            element={
              <ProtectedClientRoute requireProfileComplete={true}>
                <CorporateProfileForm mode="edit" />
              </ProtectedClientRoute>
            }
          />

          {/* ============ CATCH-ALL ============ */}
          <Route path="*" element={<HomePage />} />
        </Routes>
      </main>

      {!hideLayout && <Footer />}
    </div>
  )
}

function App() {
  return (
    <AuthProvider>
      <ClientAuthProvider>
        <Router>
          <ScrollToTop />

          <Toaster
            position="top-right"
            toastOptions={{
              duration: 1000,
              style: {
                background: '#363636',
                color: '#fff',
              },
              success: {
                duration: 1000,
                iconTheme: {
                  primary: '#8BC34A',
                  secondary: '#fff',
                },
              },
              error: {
                duration: 2000,
                iconTheme: {
                  primary: '#EF4444',
                  secondary: '#fff',
                },
              },
            }}
          />

          <AppLayout />
        </Router>
      </ClientAuthProvider>
    </AuthProvider>
  )
}

export default App