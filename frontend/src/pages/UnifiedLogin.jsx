import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useClientAuth } from '../context/ClientAuthContext';
import { toast } from 'react-hot-toast';
import { ShieldCheck, Lock, Eye, EyeOff, Loader2, User, Users } from 'lucide-react';

const UnifiedLogin = () => {
  const navigate = useNavigate();
  const { adminLogin, isAuthenticated: isAdminAuth, user: adminUser } = useAuth();
  const { clientLogin, isAuthenticated: isClientAuth } = useClientAuth();
  
  const [loginMode, setLoginMode] = useState('admin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  // ✅ Redirect based on auth state changes
  useEffect(() => {
    if (isAdminAuth && adminUser && adminUser.setupComplete === true) {
      console.log('✅ Admin fully authenticated, redirecting to dashboard');
      navigate('/dashboard', { replace: true });
    } else if (isClientAuth) {
      console.log('👤 Client authenticated, redirecting to client dashboard');
      navigate('/client-dashboard', { replace: true });
    }
  }, [isAdminAuth, isClientAuth, adminUser, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!email || !password) {
      toast.error('Please fill in all fields');
      return;
    }

    setLoading(true);
    try {
      if (loginMode === 'admin') {
        console.log('🔐 Submitting admin login...');
        const response = await adminLogin(email, password);
        console.log('📥 Admin login response:', response);
        
        if (response && response.user) {
          if (response.user.setupComplete === false) {
            console.log('⚠️ Setup incomplete, navigating to admin-setup');
            // ✅ Use setTimeout to ensure state updates complete before navigation
            setTimeout(() => {
              navigate('/admin-setup', { replace: true });
            }, 100);
          } else {
            console.log('✅ Setup complete, navigating to dashboard');
            setTimeout(() => {
              navigate('/dashboard', { replace: true });
            }, 100);
          }
        }
      } else {
        const response = await clientLogin(email, password);
        
        if (response && response.user) {
          setTimeout(() => {
            navigate('/client-dashboard', { replace: true });
          }, 100);
        }
      }
    } catch (error) {
      console.error('❌ Login error:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#F6F6F2] py-12 px-4 sm:px-6 lg:px-8 pt-[80px]">
      <div className="max-w-md w-full">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="flex justify-center mb-4">
            <div className="w-16 h-16 bg-[#4D5324]/10 rounded-full flex items-center justify-center">
              <ShieldCheck size={32} className="text-[#4D5324]" />
            </div>
          </div>
          <h2 className="font-serif text-3xl font-bold text-[#191919]">
            Welcome to PlanPoseidon
          </h2>
          <p className="mt-2 text-sm text-neutral-500">
            Sign in to your account
          </p>
        </div>

        {/* Mode Toggle */}
        <div className="bg-white rounded-lg shadow-sm border border-neutral-200 p-1 flex mb-6">
          <button
            onClick={() => setLoginMode('admin')}
            className={`flex-1 py-2.5 px-4 rounded-md text-sm font-medium transition-all flex items-center justify-center gap-2 ${
              loginMode === 'admin'
                ? 'bg-[#4D5324] text-white shadow-sm'
                : 'text-neutral-600 hover:text-[#191919] hover:bg-neutral-50'
            }`}
          >
            <User size={16} />
            Admin
          </button>
          <button
            onClick={() => setLoginMode('client')}
            className={`flex-1 py-2.5 px-4 rounded-md text-sm font-medium transition-all flex items-center justify-center gap-2 ${
              loginMode === 'client'
                ? 'bg-[#4D5324] text-white shadow-sm'
                : 'text-neutral-600 hover:text-[#191919] hover:bg-neutral-50'
            }`}
          >
            <Users size={16} />
            Client
          </button>
        </div>

        {/* Login Form */}
        <div className="bg-white rounded-2xl border border-neutral-200 p-8 sm:p-10 shadow-lg relative overflow-hidden">
          <div className="absolute top-0 left-0 w-full h-1 bg-[#4D5324]" />

          <div className="flex justify-center mb-6">
            <span className="inline-flex items-center gap-2 px-3 py-1.5 bg-[#4D5324]/10 text-[#4D5324] rounded-full text-[10px] font-bold uppercase tracking-wider">
              <Lock size={12} /> SECURE GATEWAY PORTAL
            </span>
          </div>

          <form className="space-y-5" onSubmit={handleSubmit}>
            <div>
              <label className="block text-xs font-bold text-neutral-600 uppercase tracking-wider mb-2">
                Email Address
              </label>
              <input
                id="email"
                name="email"
                type="email"
                autoComplete="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-4 py-3 bg-neutral-50 border border-neutral-200 rounded-xl font-sans text-sm focus:outline-none focus:border-[#4D5324] focus:bg-white transition-all duration-200"
                placeholder="Enter your email"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-neutral-600 uppercase tracking-wider mb-2">
                Password
              </label>
              <div className="relative">
                <input
                  id="password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full px-4 py-3 bg-neutral-50 border border-neutral-200 rounded-xl font-sans text-sm focus:outline-none focus:border-[#4D5324] focus:bg-white transition-all duration-200 pr-12"
                  placeholder="Enter your password"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-0 pr-4 flex items-center text-neutral-400 hover:text-neutral-600 transition-colors"
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between text-xs">
              <label className="flex items-center gap-2 cursor-pointer select-none text-neutral-500">
                <input
                  type="checkbox"
                  className="rounded text-[#4D5324] focus:ring-[#4D5324] border-neutral-300 w-4 h-4"
                />
                <span>Remember me</span>
              </label>
              <Link
                to="/forgot-password"
                className="font-semibold text-[#4D5324] hover:underline transition-colors"
              >
                Forgot Password?
              </Link>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-4 bg-[#4D5324] text-white rounded-xl font-bold tracking-widest text-xs uppercase flex items-center justify-center gap-2 transition-all hover:bg-opacity-90 shadow-md active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? (
                <>
                  <Loader2 size={16} className="animate-spin" />
                  Signing in...
                </>
              ) : (
                `Sign in as ${loginMode === 'admin' ? 'Admin' : 'Client'}`
              )}
            </button>

            <div className="text-center text-xs">
              {loginMode === 'client' ? (
                <p className="text-neutral-500">
                  Don't have an account?{' '}
                  <Link to="/client-register" className="font-semibold text-[#4D5324] hover:underline transition-colors">
                    Register here
                  </Link>
                </p>
              ) : (
                <p className="text-neutral-500">
                  New admin? Contact your system administrator.
                </p>
              )}
            </div>
          </form>
        </div>

        <p className="text-[10px] text-center text-neutral-400 mt-8 leading-relaxed uppercase tracking-wider">
          All connection packets are logged for absolute audit integrity. <br />
          Protected under 256-bit SSL protocols.
        </p>
      </div>
    </div>
  );
};

export default UnifiedLogin;