import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useClientAuth } from '../context/ClientAuthContext';
import Navbar from '../components/Layout/Navbar';
import Footer from '../components/Layout/Footer';
import { toast } from 'react-hot-toast';
import { Mail, Lock, Eye, EyeOff, User, ShieldCheck, ArrowLeft, Loader2, AlertCircle, Key } from 'lucide-react';

const ClientLogin = () => {
  const navigate = useNavigate();
  const { clientLogin } = useClientAuth();
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [formData, setFormData] = useState({
    email: '',
    password: '',
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!formData.email || !formData.password) {
      toast.error('Please fill in all fields');
      return;
    }

    setLoading(true);
    try {
      await clientLogin(formData.email, formData.password);
      toast.success('Login successful!');
      navigate('/client-dashboard');
    } catch (error) {
      console.error('Login error:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Navbar />
      <div className="min-h-screen bg-[#F6F6F2] pt-24 pb-12 flex items-center justify-center">
        <div className="container-custom max-w-md mx-auto px-4">
          <div className="bg-white rounded-2xl shadow-sm border border-[#191919]/5 p-8 md:p-10">
            {/* Header */}
            <div className="text-center mb-8">
              <div className="w-16 h-16 rounded-2xl bg-[#4D5324]/10 flex items-center justify-center mx-auto mb-4">
                <User className="w-8 h-8 text-[#4D5324]" />
              </div>
              <h1 className="font-serif text-3xl text-[#191919] tracking-tight">
                Client Login
              </h1>
              <p className="font-sans text-[#191919]/60 text-sm mt-2">
                Access your dashboard and manage your profile
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
              {/* Email */}
              <div>
                <label className="block font-sans font-semibold text-[#191919] text-sm mb-2">
                  Email Address *
                </label>
                <div className="relative">
                  <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[#191919]/40" />
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    className="w-full pl-11 pr-4 py-3 bg-[#F6F6F2] border border-[#191919]/10 rounded-xl focus:ring-2 focus:ring-[#4D5324] focus:border-transparent font-sans text-[#191919] placeholder:text-[#191919]/40 transition-all"
                    placeholder="your@email.com"
                    required
                  />
                </div>
              </div>

              {/* Password */}
              <div>
                <label className="block font-sans font-semibold text-[#191919] text-sm mb-2">
                  Password *
                </label>
                <div className="relative">
                  <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[#191919]/40" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    name="password"
                    value={formData.password}
                    onChange={handleChange}
                    className="w-full pl-11 pr-12 py-3 bg-[#F6F6F2] border border-[#191919]/10 rounded-xl focus:ring-2 focus:ring-[#4D5324] focus:border-transparent font-sans text-[#191919] placeholder:text-[#191919]/40 transition-all"
                    placeholder="Enter your password"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-[#191919]/40 hover:text-[#191919] transition-colors"
                  >
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-[#4D5324] text-white font-sans font-bold py-4 px-6 rounded-xl hover:bg-[#3d421e] transition-all duration-300 hover:shadow-lg disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    Logging in...
                  </>
                ) : (
                  <>
                    Sign In
                    <Key size={18} />
                  </>
                )}
              </button>
            </form>

            {/* Navigation Links */}
            <div className="mt-6 text-center space-y-2">
              <p className="font-sans text-sm text-[#191919]/60">
                Don't have an account?{' '}
                <Link to="/client-register" className="text-[#4D5324] font-semibold hover:underline transition-colors">
                  Register Here
                </Link>
              </p>
              <p className="font-sans text-sm text-[#191919]/60">
                <Link to="/" className="text-[#4D5324] hover:underline transition-colors inline-flex items-center gap-1">
                  <ArrowLeft size={14} />
                  Back to Homepage
                </Link>
              </p>
            </div>

            {/* Requirements Box */}
            <div className="mt-6 bg-[#4D5324]/5 border border-[#4D5324]/10 rounded-xl p-4 flex items-start gap-3">
              <AlertCircle className="w-5 h-5 text-[#4D5324] shrink-0 mt-0.5" />
              <div>
                <p className="font-sans text-sm text-[#191919]/80 font-semibold mb-1">
                  ⚠️ You can only login if you have:
                </p>
                <ul className="font-sans text-xs text-[#191919]/70 space-y-0.5">
                  <li>1. Submitted your lead details via the form</li>
                  <li>2. Been approved by our team</li>
                  <li>3. Completed your registration (set password)</li>
                </ul>
              </div>
            </div>

            {/* Demo Credentials */}
            <div className="mt-4 bg-[#F6F6F2] border border-[#191919]/10 rounded-xl p-4">
              <p className="font-sans text-xs text-[#191919] font-semibold mb-1 flex items-center gap-1.5">
                <ShieldCheck size={14} className="text-[#4D5324]" />
                Demo Credentials
              </p>
              <p className="font-sans text-xs text-[#191919]/60">
                Email: test@client.com<br />
                Password: Test@1234
              </p>
              <p className="font-sans text-[10px] text-[#191919]/40 mt-1">
                * Only works after approval and registration
              </p>
            </div>
          </div>
        </div>
      </div>
      <Footer />
    </>
  );
};

export default ClientLogin;