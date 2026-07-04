import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useClientAuth } from '../context/ClientAuthContext';
import Navbar from '../components/Layout/Navbar';
import Footer from '../components/Layout/Footer';
import { toast } from 'react-hot-toast';
import { Mail, Lock, Eye, EyeOff, CheckCircle2, XCircle, ShieldCheck, ArrowRight, Loader2, AlertCircle } from 'lucide-react';

const ClientRegister = () => {
  const navigate = useNavigate();
  const { clientRegister } = useClientAuth();
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    confirmPassword: '',
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const validateForm = () => {
    const emailRegex = /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/;
    if (!emailRegex.test(formData.email)) {
      toast.error('Please enter a valid email address');
      return false;
    }

    if (formData.password.length < 8) {
      toast.error('Password must be at least 8 characters');
      return false;
    }
    if (!/[A-Z]/.test(formData.password)) {
      toast.error('Password must contain at least one uppercase letter');
      return false;
    }
    if (!/[0-9]/.test(formData.password)) {
      toast.error('Password must contain at least one number');
      return false;
    }
    if (!/[!@#$%^&*]/.test(formData.password)) {
      toast.error('Password must contain at least one special character (!@#$%^&*)');
      return false;
    }

    if (formData.password !== formData.confirmPassword) {
      toast.error('Passwords do not match');
      return false;
    }

    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    setLoading(true);
    try {
      await clientRegister(formData.email, formData.password);
      navigate('/client-login');
    } catch (error) {
      // Error is handled in the context
    } finally {
      setLoading(false);
    }
  };

  const getPasswordStrength = () => {
    const pwd = formData.password;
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

  return (
    <>
      <Navbar />
      <div className="min-h-screen bg-[#F6F6F2] pt-24 pb-12 flex items-center justify-center">
        <div className="container-custom max-w-md mx-auto px-4">
          <div className="bg-white rounded-2xl shadow-sm border border-[#191919]/5 p-8 md:p-10">
            {/* Header */}
            <div className="text-center mb-8">
              <div className="w-16 h-16 rounded-2xl bg-[#4D5324]/10 flex items-center justify-center mx-auto mb-4">
                <ShieldCheck className="w-8 h-8 text-[#4D5324]" />
              </div>
              <h1 className="font-serif text-3xl text-[#191919] tracking-tight">
                Create Your Account
              </h1>
              <p className="font-sans text-[#191919]/60 text-sm mt-2">
                Already approved? Set up your password to access your dashboard.
              </p>
            </div>

            {/* Approval Notice */}
            <div className="bg-[#4D5324]/5 border border-[#4D5324]/10 rounded-xl p-4 mb-6 flex items-start gap-3">
              <AlertCircle className="w-5 h-5 text-[#4D5324] shrink-0 mt-0.5" />
              <p className="font-sans text-sm text-[#191919]/80">
                ⚠️ You can only register if your email has been approved by our team.
                Please wait for the approval email before registering.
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
                <p className="font-sans text-xs text-[#191919]/50 mt-1">
                  Use the same email you submitted your lead with
                </p>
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
                    placeholder="Create a strong password"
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

                {/* Password Strength Indicator */}
                {formData.password && (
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
                    <ul className="grid grid-cols-2 gap-1 text-xs font-sans">
                      <li className={`flex items-center gap-1 ${formData.password.length >= 8 ? 'text-[#4D5324]' : 'text-[#191919]/40'}`}>
                        {formData.password.length >= 8 ? <CheckCircle2 size={12} /> : <XCircle size={12} />}
                        8+ characters
                      </li>
                      <li className={`flex items-center gap-1 ${/[A-Z]/.test(formData.password) ? 'text-[#4D5324]' : 'text-[#191919]/40'}`}>
                        {/[A-Z]/.test(formData.password) ? <CheckCircle2 size={12} /> : <XCircle size={12} />}
                        Uppercase
                      </li>
                      <li className={`flex items-center gap-1 ${/[0-9]/.test(formData.password) ? 'text-[#4D5324]' : 'text-[#191919]/40'}`}>
                        {/[0-9]/.test(formData.password) ? <CheckCircle2 size={12} /> : <XCircle size={12} />}
                        Number
                      </li>
                      <li className={`flex items-center gap-1 ${/[!@#$%^&*]/.test(formData.password) ? 'text-[#4D5324]' : 'text-[#191919]/40'}`}>
                        {/[!@#$%^&*]/.test(formData.password) ? <CheckCircle2 size={12} /> : <XCircle size={12} />}
                        Special char
                      </li>
                    </ul>
                  </div>
                )}
              </div>

              {/* Confirm Password */}
              <div>
                <label className="block font-sans font-semibold text-[#191919] text-sm mb-2">
                  Confirm Password *
                </label>
                <div className="relative">
                  <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[#191919]/40" />
                  <input
                    type={showConfirmPassword ? 'text' : 'password'}
                    name="confirmPassword"
                    value={formData.confirmPassword}
                    onChange={handleChange}
                    className="w-full pl-11 pr-12 py-3 bg-[#F6F6F2] border border-[#191919]/10 rounded-xl focus:ring-2 focus:ring-[#4D5324] focus:border-transparent font-sans text-[#191919] placeholder:text-[#191919]/40 transition-all"
                    placeholder="Confirm your password"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-[#191919]/40 hover:text-[#191919] transition-colors"
                  >
                    {showConfirmPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
                {formData.confirmPassword && (
                  <p className={`font-sans text-xs mt-1 flex items-center gap-1 ${
                    formData.password === formData.confirmPassword ? 'text-[#4D5324]' : 'text-red-500'
                  }`}>
                    {formData.password === formData.confirmPassword ? (
                      <CheckCircle2 size={12} />
                    ) : (
                      <XCircle size={12} />
                    )}
                    {formData.password === formData.confirmPassword ? 'Passwords match' : 'Passwords do not match'}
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
                    Registering...
                  </>
                ) : (
                  <>
                    Create Account
                    <ArrowRight size={18} />
                  </>
                )}
              </button>
            </form>

            <p className="text-center font-sans text-sm text-[#191919]/60 mt-6">
              Already have an account?{' '}
              <Link to="/client-login" className="text-[#4D5324] font-semibold hover:underline transition-colors">
                Sign In
              </Link>
            </p>

            <p className="text-center font-sans text-xs text-[#191919]/40 mt-4">
              By creating an account, you agree to our{' '}
              <a href="/terms" className="text-[#4D5324] hover:underline transition-colors">Terms of Service</a>{' '}
              and{' '}
              <a href="/privacy" className="text-[#4D5324] hover:underline transition-colors">Privacy Policy</a>
            </p>
          </div>
        </div>
      </div>
      <Footer />
    </>
  );
};

export default ClientRegister;