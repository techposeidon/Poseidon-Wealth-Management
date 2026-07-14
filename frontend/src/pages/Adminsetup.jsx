import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import { completeAdminSetup } from '../services/api';
import { 
  Mail, 
  Lock, 
  Eye, 
  EyeOff, 
  ShieldCheck, 
  CheckCircle2, 
  XCircle,
  Loader2,
  ArrowRight
} from 'lucide-react';

const Adminsetup = () => {
  const navigate = useNavigate();
  const { user, setUser, setIsAuthenticated } = useAuth();
  const [loading, setLoading] = useState(false);
  const [sessionChecked, setSessionChecked] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [form, setForm] = useState({
    newEmail: '',
    newPassword: '',
    confirmPassword: '',
  });

  useEffect(() => {
    if (!user) {
      console.log('❌ No user found, redirecting to login');
      navigate('/login');
      return;
    }
    
    if (user.setupComplete === true) {
      toast.info('Setup already completed. Redirecting to dashboard...');
      navigate('/dashboard');
      return;
    }
    
    if (user.email && !form.newEmail) {
      setForm(prev => ({ ...prev, newEmail: user.email }));
    }
    
    setSessionChecked(true);
  }, []);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const getPasswordStrength = () => {
    const pwd = form.newPassword;
    let strength = 0;
    if (pwd.length >= 8) strength++;
    if (/[A-Z]/.test(pwd)) strength++;
    if (/[0-9]/.test(pwd)) strength++;
    if (/[!@#$%^&*]/.test(pwd)) strength++;
    return strength;
  };

  const passwordStrength = getPasswordStrength();
  const getStrengthColor = () => {
    if (passwordStrength <= 1) return 'bg-[#191919]/20';
    if (passwordStrength === 2) return 'bg-yellow-500';
    if (passwordStrength === 3) return 'bg-blue-500';
    return 'bg-[#4D5324]';
  };

  const getStrengthText = () => {
    if (passwordStrength <= 1) return 'Weak';
    if (passwordStrength === 2) return 'Fair';
    if (passwordStrength === 3) return 'Good';
    return 'Strong';
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!form.newEmail || !form.newEmail.match(/^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/)) {
      toast.error('Please enter a valid email address');
      return;
    }

    if (!form.newPassword || form.newPassword.length < 8) {
      toast.error('Password must be at least 8 characters');
      return;
    }
    if (!/[A-Z]/.test(form.newPassword)) {
      toast.error('Password must contain at least one uppercase letter');
      return;
    }
    if (!/[0-9]/.test(form.newPassword)) {
      toast.error('Password must contain at least one number');
      return;
    }
    if (!/[!@#$%^&*]/.test(form.newPassword)) {
      toast.error('Password must contain at least one special character (!@#$%^&*)');
      return;
    }

    if (form.newPassword !== form.confirmPassword) {
      toast.error('Passwords do not match');
      return;
    }

    setLoading(true);
    try {
      console.log('🔄 Starting admin setup process...');
      
      const response = await completeAdminSetup(form.newEmail, form.newPassword);
      
      console.log('✅ Admin setup completed successfully:', response);
      toast.success('Admin credentials updated successfully! Please login with your new credentials.');
      
      // ✅ Clear ALL auth data and reset auth state
      localStorage.removeItem('adminUser');
      localStorage.removeItem('adminToken');
      localStorage.removeItem('refreshToken');
      localStorage.removeItem('clientUser');
      localStorage.removeItem('clientToken');
      
      // ✅ Reset auth context state
      setUser(null);
      setIsAuthenticated(false);
      
      // ✅ Navigate to login page
      navigate('/login');
    } catch (error) {
      console.error('❌ Admin setup error:', error);
      
      if (error.response) {
        console.error('❌ Error response data:', error.response.data);
        console.error('❌ Error response status:', error.response.status);
      }
      
      const message = error.response?.data?.message || 'Setup failed. Please try again.';
      toast.error(message);

      if (error.response?.status === 401) {
        toast.error('Your session has expired. Please login again with default credentials.');
        localStorage.removeItem('adminUser');
        localStorage.removeItem('adminToken');
        localStorage.removeItem('refreshToken');
        setUser(null);
        setIsAuthenticated(false);
        navigate('/login');
      }

      if (error.response?.status === 403 || error.response?.data?.message?.includes('already been completed')) {
        toast.info('Setup already completed. Redirecting to dashboard...');
        navigate('/dashboard');
      }
    } finally {
      setLoading(false);
    }
  };

  if (!sessionChecked || !user) {
    return (
      <div className="min-h-screen bg-[#F6F6F2] flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-[#4D5324]" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F6F6F2] flex items-center justify-center px-4 py-8">
      <div className="w-full max-w-md">
        <div className="bg-white rounded-2xl shadow-sm border border-[#191919]/5 p-8 md:p-10">
          {/* Header */}
          <div className="text-center mb-8">
            <div className="w-20 h-20 rounded-2xl bg-[#4D5324]/10 flex items-center justify-center mx-auto mb-4">
              <ShieldCheck className="w-10 h-10 text-[#4D5324]" />
            </div>
            <h1 className="font-serif text-2xl md:text-3xl text-[#191919] tracking-tight">
              Complete Admin Setup
            </h1>
            <p className="font-sans text-[#191919]/60 mt-2 text-sm">
              You are using the default admin credentials. Please update them for security.
            </p>
            <p className="font-sans text-xs text-[#191919]/40 mt-1">
              Current email: {user?.email}
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Email */}
            <div>
              <label className="block font-sans font-semibold text-[#191919] text-sm mb-2">
                New Admin Email
              </label>
              <div className="relative">
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[#191919]/40" />
                <input
                  type="email"
                  name="newEmail"
                  value={form.newEmail}
                  onChange={handleChange}
                  required
                  className="w-full pl-11 pr-4 py-3 bg-[#F6F6F2] border border-[#191919]/10 rounded-xl focus:ring-2 focus:ring-[#4D5324] focus:border-transparent font-sans text-[#191919] placeholder:text-[#191919]/40 transition-all"
                  placeholder="you@example.com"
                />
              </div>
            </div>

            {/* Password */}
            <div>
              <label className="block font-sans font-semibold text-[#191919] text-sm mb-2">
                New Password
              </label>
              <div className="relative">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[#191919]/40" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  name="newPassword"
                  value={form.newPassword}
                  onChange={handleChange}
                  required
                  className="w-full pl-11 pr-12 py-3 bg-[#F6F6F2] border border-[#191919]/10 rounded-xl focus:ring-2 focus:ring-[#4D5324] focus:border-transparent font-sans text-[#191919] placeholder:text-[#191919]/40 transition-all"
                  placeholder="At least 8 characters"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-[#191919]/40 hover:text-[#191919] transition-colors"
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>

              {/* Password Strength */}
              {form.newPassword && (
                <div className="mt-3">
                  <div className="flex items-center gap-3 mb-1">
                    <div className="flex-1 h-1.5 bg-[#191919]/10 rounded-full overflow-hidden">
                      <div 
                        className={`h-full transition-all duration-300 ${getStrengthColor()}`}
                        style={{ width: `${(passwordStrength / 4) * 100}%` }}
                      />
                    </div>
                    <span className={`font-sans text-xs font-semibold ${
                      passwordStrength <= 1 ? 'text-[#191919]/40' : 
                      passwordStrength === 2 ? 'text-yellow-600' :
                      passwordStrength === 3 ? 'text-blue-600' : 'text-[#4D5324]'
                    }`}>
                      {getStrengthText()}
                    </span>
                  </div>
                  <p className="font-sans text-xs text-[#191919]/40 mt-1">
                    Must include: uppercase letter, number, and special character (!@#$%^&*)
                  </p>
                </div>
              )}
            </div>

            {/* Confirm Password */}
            <div>
              <label className="block font-sans font-semibold text-[#191919] text-sm mb-2">
                Confirm Password
              </label>
              <div className="relative">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[#191919]/40" />
                <input
                  type={showConfirmPassword ? 'text' : 'password'}
                  name="confirmPassword"
                  value={form.confirmPassword}
                  onChange={handleChange}
                  required
                  className="w-full pl-11 pr-12 py-3 bg-[#F6F6F2] border border-[#191919]/10 rounded-xl focus:ring-2 focus:ring-[#4D5324] focus:border-transparent font-sans text-[#191919] placeholder:text-[#191919]/40 transition-all"
                  placeholder="Re-enter password"
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-[#191919]/40 hover:text-[#191919] transition-colors"
                >
                  {showConfirmPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
              {form.confirmPassword && (
                <p className={`font-sans text-xs mt-1 flex items-center gap-1 ${
                  form.newPassword === form.confirmPassword ? 'text-[#4D5324]' : 'text-red-500'
                }`}>
                  {form.newPassword === form.confirmPassword ? (
                    <CheckCircle2 size={12} />
                  ) : (
                    <XCircle size={12} />
                  )}
                  {form.newPassword === form.confirmPassword ? 'Passwords match' : 'Passwords do not match'}
                </p>
              )}
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-[#4D5324] text-white font-sans font-bold py-4 px-6 rounded-xl hover:bg-[#3d421e] transition-all duration-300 hover:shadow-lg disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              {loading ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  Saving...
                </>
              ) : (
                <>
                  Save & Continue
                  <ArrowRight size={18} />
                </>
              )}
            </button>

            <div className="text-center font-sans text-xs text-[#191919]/40 border-t border-[#191919]/10 pt-4">
              <p>🔒 This setup screen is only available when using default credentials</p>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Adminsetup;