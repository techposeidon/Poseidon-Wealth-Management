



import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useClientAuth } from '../context/ClientAuthContext';
import { toast } from 'react-hot-toast';
import {
  Mail,
  Lock,
  Eye,
  EyeOff,
  UserRound,
  ArrowRight,
  ArrowLeft,
  Loader2,
  ShieldCheck,
} from 'lucide-react';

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

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    console.log("we are here in clienitlogin page");
    if (!formData.email.trim() || !formData.password) {
      toast.error('Please enter your email and password.');
      return;
    }

    setLoading(true);

    try {
      await clientLogin(formData.email.trim(), formData.password);
      toast.success('Login successful!');
      navigate('/client-dashboard');
    } catch (error) {
      console.error('Client login error:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F7F7F4] px-4 py-12 sm:py-16 flex items-center justify-center">
      <div className="w-full max-w-md">
        {/* Back navigation */}
        <Link
          to="/"
          className="inline-flex items-center gap-2 text-sm text-[#66675F] hover:text-[#4D5324] transition-colors mb-8"
        >
          <ArrowLeft size={16} />
          Back to homepage
        </Link>

        {/* Login Card */}
        <div className="bg-white border border-[#E8E8E1] rounded-2xl shadow-[0_8px_35px_rgba(25,25,25,0.04)] p-6 sm:p-9">
          {/* Header */}

          {/* Header */}
          <div className="mb-8">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#737763] mb-3">
              CLIENT PORTAL
            </p>

            <h1 className="text-3xl sm:text-[34px] font-serif font-medium text-[#191919] tracking-tight">
              Sign in to your account
            </h1>

            <div className="w-12 h-[2px] bg-[#4D5324] mt-4 mb-4" />

            <p className="text-sm leading-6 text-[#77776F] max-w-sm">
              Enter your credentials to access your account and manage your profile.
            </p>
          </div>



          {/* Login Form */}
          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Email */}
            <div>
              <label
                htmlFor="email"
                className="block text-sm font-medium text-[#292923] mb-2"
              >
                Email address
              </label>

              <div className="relative">
                <Mail
                  size={18}
                  strokeWidth={1.7}
                  className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#8B8B80]"
                />

                <input
                  id="email"
                  type="email"
                  name="email"
                  autoComplete="email"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="you@example.com"
                  required
                  className="w-full h-12 pl-11 pr-4 rounded-lg border border-[#DEDED6] bg-white text-sm text-[#191919] placeholder:text-[#A2A298] outline-none transition-all focus:border-[#4D5324] focus:ring-2 focus:ring-[#4D5324]/10"
                />
              </div>
            </div>

            {/* Password */}
            <div>
              <div className="flex items-center justify-between gap-3 mb-2">
                <label
                  htmlFor="password"
                  className="block text-sm font-medium text-[#292923]"
                >
                  Password
                </label>

                <Link
                  to="/forgot-password"
                  state={{ from: "/client-login" }}
                  className="text-xs sm:text-sm font-medium text-[#4D5324] hover:text-[#353A19] hover:underline underline-offset-4 transition-colors"
                >
                  Forgot password?
                </Link>
              </div>

              <div className="relative">
                <Lock
                  size={18}
                  strokeWidth={1.7}
                  className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#8B8B80]"
                />

                <input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  name="password"
                  autoComplete="current-password"
                  value={formData.password}
                  onChange={handleChange}
                  placeholder="Enter your password"
                  required
                  className="w-full h-12 pl-11 pr-12 rounded-lg border border-[#DEDED6] bg-white text-sm text-[#191919] placeholder:text-[#A2A298] outline-none transition-all focus:border-[#4D5324] focus:ring-2 focus:ring-[#4D5324]/10"
                />

                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  aria-pressed={showPassword}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#8B8B80] hover:text-[#4D5324] transition-colors"
                >
                  {showPassword ? (
                    <EyeOff size={18} />
                  ) : (
                    <Eye size={18} />
                  )}
                </button>
              </div>
            </div>

            {/* Submit */}
            <button
              type="submit"
              disabled={loading}
              className="w-full h-12 mt-2 rounded-lg bg-[#4D5324] 
              text-white text-sm font-semibold flex items-center justify-center 
              gap-2 hover:bg-[#3D421E] focus:outline-none focus:ring-2 
              focus:ring-[#4D5324]/30 focus:ring-offset-2 transition-all 
              disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {loading ? (
                <>
                  <Loader2 size={18} className="animate-spin" />
                  Signing in...
                </>
              ) : (
                <>
                  Sign in to your account
                  <ArrowRight size={17} />
                </>
              )}
            </button>
          </form>

          {/* Registration */}
          <div className="mt-7 pt-6 border-t border-[#EEEEEA] text-center">
            <p className="text-sm text-[#77776F]">
              Don't have an account?{' '}
              <Link
                to="/client-register"
                className="font-semibold text-[#4D5324] hover:underline underline-offset-4"
              >
                Register here
              </Link>
            </p>
          </div>

          {/* Security note */}
          <div className="mt-6 flex items-start gap-3 rounded-lg bg-[#F8F8F5] border border-[#EEEEEA] p-3.5">
            <ShieldCheck
              size={18}
              className="text-[#737763] shrink-0 mt-0.5"
              strokeWidth={1.7}
            />

            <p className="text-xs leading-5 text-[#77776F]">
              Your client portal is intended for approved clients who have
              completed registration and created their password.
            </p>
          </div>
        </div>

      </div>
    </div>
  );
};

export default ClientLogin;
