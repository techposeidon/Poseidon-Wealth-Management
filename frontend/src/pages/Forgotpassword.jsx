// import React, { useState } from 'react';
// import { Link, useNavigate } from 'react-router-dom';
// import { toast } from 'react-hot-toast';
// import axios from 'axios';

// const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';

// const ForgotPassword = () => {
//   const [email, setEmail] = useState('');
//   const [loading, setLoading] = useState(false);
//   const [submitted, setSubmitted] = useState(false);
//   const navigate = useNavigate();


//   const handleSubmit = async (e) => {
//     e.preventDefault();
//     setLoading(true);

//     try {
//       await axios.post(`${API_URL}/api/auth/forgot-password`, { email });

//       setSubmitted(true);
//       toast.success("Reset link sent to your email");
//       navigate("/client-login");
//     } catch (error) {
//       console.log("error when i click set password", error);
//       console.log("error whenn i clikc art pa", error.response?.data);
//       const message = error.response?.data?.message || 'Something went wrong. Please try again.';
//       toast.error(message);
//     } finally {
//       setLoading(false);
//     }
//   };

//   if (submitted) {
//     return (
//       <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4">
//         <div className="w-full max-w-md">
//           <div className="bg-white rounded-2xl shadow-xl p-8 text-center">
//             <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
//               <svg className="w-8 h-8 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
//                 <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
//               </svg>
//             </div>
//             <h2 className="text-xl font-bold text-primary-dark mb-2">Check your email</h2>
//             <p className="text-text-muted text-sm">
//               If an account with that email exists, we've sent a password reset link.
//               It expires in 30 minutes.
//             </p>
//             <Link
//               to="/client-login"
//               className="inline-block mt-6 text-sm font-semibold text-primary-dark hover:underline"
//             >
//               ← Back to login
//             </Link>
//           </div>
//         </div>
//       </div>
//     );
//   }

//   return (
//     <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4">
//       <div className="w-full max-w-md">
//         <div className="bg-white rounded-2xl shadow-xl p-8 md:p-10">
//           <div className="text-center mb-8">
//             <h1 className="text-2xl md:text-3xl font-extrabold text-primary-dark">
//               Forgot Password
//             </h1>
//             <p className="text-text-muted mt-2 text-sm">
//               Enter your email and we'll send you a reset link
//             </p>
//           </div>

//           <form onSubmit={handleSubmit} className="space-y-5">
//             <div>
//               <label className="block text-sm font-semibold text-primary-dark mb-2">
//                 Email Address
//               </label>
//               <input
//                 type="email"
//                 value={email}
//                 onChange={(e) => setEmail(e.target.value)}
//                 required
//                 className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-light focus:border-transparent"
//                 placeholder="you@example.com"
//               />
//             </div>

//             <button
//               type="submit"
//               disabled={loading}
//               className="w-full h-12 mt-2 rounded-lg bg-[#4D5324] 
//               text-white text-sm font-semibold flex items-center justify-center 
//               gap-2 hover:bg-[#3D421E] focus:outline-none focus:ring-2 
//               focus:ring-[#4D5324]/30 focus:ring-offset-2 transition-all 
//               disabled:opacity-60 disabled:cursor-not-allowed"
//             //className="w-full bg-primary-light text-primary-dark font-bold py-3 px-6 rounded-lg hover:shadow-lg transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
//             >
//               {loading ? 'Sending...' : 'Send Reset Link'}
//             </button>

//             <div className="text-center">
//               <Link to="/client-login" className="text-sm text-text-muted hover:underline">
//                 ← Back to login
//               </Link>
//             </div>
//           </form>
//         </div>
//       </div>
//     </div>
//   );
// };

// export default ForgotPassword;






import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { toast } from 'react-hot-toast';
import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';

const ForgotPassword = () => {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const navigate = useNavigate();
  const location = useLocation();

  // Get the login page from which the user opened Forgot Password.
  const loginPath =
    location.state?.from === '/admin-login'
      ? '/admin-login'
      : '/client-login';

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      await axios.post(`${API_URL}/api/auth/forgot-password`, {
        email,
      });

      setSubmitted(true);
      toast.success('Reset link sent to your email');
    } catch (error) {
      console.log('Forgot password error:', error);
      console.log('Error response:', error.response?.data);

      const message =
        error.response?.data?.message ||
        'Something went wrong. Please try again.';

      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  if (submitted) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4">
        <div className="w-full max-w-md">
          <div className="bg-white rounded-2xl shadow-xl p-8 text-center">
            <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <svg
                className="w-8 h-8 text-green-500"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
                />
              </svg>
            </div>

            <h2 className="text-xl font-bold text-primary-dark mb-2">
              Check your email
            </h2>

            <p className="text-text-muted text-sm">
              If an account with that email exists, we've sent a password
              reset link. It expires in 30 minutes.
            </p>

            <Link
              to={loginPath}
              replace
              className="inline-block mt-6 text-sm font-semibold text-primary-dark hover:underline"
            >
              ← Back to login
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4">
      <div className="w-full max-w-md">
        <div className="bg-white rounded-2xl shadow-xl p-8 md:p-10">
          <div className="text-center mb-8">
            <h1 className="text-2xl md:text-3xl font-extrabold text-primary-dark">
              Forgot Password
            </h1>

            <p className="text-text-muted mt-2 text-sm">
              Enter your email and we'll send you a reset link
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-sm font-semibold text-primary-dark mb-2">
                Email Address
              </label>

              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-light focus:border-transparent"
                placeholder="you@example.com"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full h-12 mt-2 rounded-lg bg-[#4D5324] text-white text-sm font-semibold flex items-center justify-center gap-2 hover:bg-[#3D421E] focus:outline-none focus:ring-2 focus:ring-[#4D5324]/30 focus:ring-offset-2 transition-all disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {loading ? 'Sending...' : 'Send Reset Link'}
            </button>

            <div className="text-center">
              <Link
                to={loginPath}
                className="text-sm text-text-muted hover:underline"
              >
                ← Back to login
              </Link>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default ForgotPassword;