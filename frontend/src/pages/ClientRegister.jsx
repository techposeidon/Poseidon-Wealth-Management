import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import Navbar from '../components/Layout/Navbar';
import Footer from '../components/Layout/Footer';
import { toast } from 'react-hot-toast';
import { requestRegistration, getRegistrationStatus } from '../services/api';
import {
  Mail, Lock, Eye, EyeOff, CheckCircle2, XCircle, ShieldCheck,
  ArrowRight, Loader2, Clock, AlertTriangle, RefreshCw
} from 'lucide-react';

// ─── Phase 2: Waiting Screen ────────────────────────────────────────────────
const WaitingScreen = ({ requestId, email, onRejected }) => {
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [pollCount, setPollCount] = useState(0);
  const navigate = useNavigate();
  const intervalRef = useRef(null);
  const pollRef = useRef(null);

  // Elapsed time counter
  useEffect(() => {
    intervalRef.current = setInterval(() => {
      setElapsedSeconds(s => s + 1);
    }, 1000);
    return () => clearInterval(intervalRef.current);
  }, []);

  // Polling loop — every 5 seconds
  useEffect(() => {
    const poll = async () => {
      try {
        const data = await getRegistrationStatus(requestId);
        setPollCount(c => c + 1);

        if (data.status === 'approved') {
          clearInterval(pollRef.current);
          toast.success('🎉 Registration approved! You can now log in.', { duration: 4000 });
          navigate('/client-login');
        } else if (data.status === 'rejected') {
          clearInterval(pollRef.current);
          const reason = data.rejectionReason || 'Your registration was rejected by the admin.';
          toast.error(`❌ ${reason}`, { duration: 6000 });
          onRejected();
        }
      } catch (err) {
        // silently ignore network errors during polling
      }
    };

    poll(); // immediate first check
    pollRef.current = setInterval(poll, 5000);
    return () => clearInterval(pollRef.current);
  }, [requestId]);

  const formatTime = (s) => {
    const m = Math.floor(s / 60);
    const sec = s % 60;
    return m > 0 ? `${m}m ${sec}s` : `${sec}s`;
  };

  return (
    <div className="min-h-screen bg-[#F6F6F2] pt-24 pb-12 flex items-center justify-center">
      <div className="container-custom max-w-md mx-auto px-4">
        <div className="bg-white rounded-2xl shadow-sm border border-[#191919]/5 p-8 md:p-10 text-center">

          {/* Animated Icon */}
          <div className="relative w-24 h-24 mx-auto mb-6">
            {/* Outer pulse rings */}
            <span className="absolute inset-0 rounded-full bg-[#4D5324]/10 animate-ping" style={{ animationDuration: '2s' }} />
            <span className="absolute inset-2 rounded-full bg-[#4D5324]/10 animate-ping" style={{ animationDuration: '2s', animationDelay: '0.5s' }} />
            {/* Center icon */}
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="w-20 h-20 rounded-full bg-[#4D5324]/10 flex items-center justify-center">
                <Clock className="w-10 h-10 text-[#4D5324]" />
              </div>
            </div>
          </div>

          <h1 className="font-serif text-2xl text-[#191919] tracking-tight mb-2">
            Awaiting Admin Approval
          </h1>
          <p className="font-sans text-[#191919]/60 text-sm mb-6">
            Your registration request for <span className="font-semibold text-[#191919]">{email}</span> has been sent to the admin. This page will update automatically.
          </p>

          {/* Status card */}
          <div className="bg-[#4D5324]/5 border border-[#4D5324]/15 rounded-xl p-5 mb-6">
            <div className="flex items-center justify-between mb-3">
              <span className="font-sans text-xs font-semibold text-[#191919]/50 uppercase tracking-wider">Status</span>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-yellow-100 text-yellow-700 rounded-full text-xs font-bold">
                <span className="w-1.5 h-1.5 rounded-full bg-yellow-500 animate-pulse" />
                Pending Review
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="font-sans text-xs font-semibold text-[#191919]/50 uppercase tracking-wider">Time Elapsed</span>
              <span className="font-mono text-sm font-bold text-[#191919]">{formatTime(elapsedSeconds)}</span>
            </div>
          </div>

          {/* Steps */}
          <div className="space-y-3 text-left mb-6">
            {[
              { label: 'Registration request submitted', done: true },
              { label: 'Admin reviewing your request', done: false, active: true },
              { label: 'Account activation & login', done: false },
            ].map((step, i) => (
              <div key={i} className="flex items-center gap-3">
                <div className={`w-7 h-7 rounded-full flex items-center justify-center flex-shrink-0 transition-all ${
                  step.done ? 'bg-[#4D5324]' : step.active ? 'bg-yellow-400' : 'bg-[#191919]/10'
                }`}>
                  {step.done ? (
                    <CheckCircle2 className="w-4 h-4 text-white" />
                  ) : step.active ? (
                    <Loader2 className="w-4 h-4 text-white animate-spin" />
                  ) : (
                    <span className="text-[10px] font-bold text-[#191919]/40">{i + 1}</span>
                  )}
                </div>
                <span className={`font-sans text-sm ${
                  step.done ? 'text-[#4D5324] font-semibold' :
                  step.active ? 'text-yellow-700 font-semibold' : 'text-[#191919]/40'
                }`}>{step.label}</span>
              </div>
            ))}
          </div>

          {/* Polling indicator */}
          <p className="font-sans text-xs text-[#191919]/40 flex items-center justify-center gap-1.5">
            <RefreshCw className="w-3 h-3 animate-spin" style={{ animationDuration: '3s' }} />
            Checking for updates every 5 seconds {pollCount > 0 && `(${pollCount} check${pollCount !== 1 ? 's' : ''})`}
          </p>

          <div className="mt-6 pt-5 border-t border-[#191919]/10">
            <p className="font-sans text-xs text-[#191919]/40">
              Please keep this page open. You may also refresh it if needed — your request will still be tracked.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

// ─── Phase 1: Registration Form ──────────────────────────────────────────────
const ClientRegister = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [formData, setFormData] = useState({ email: '', password: '', confirmPassword: '' });

  // Phase 2 state
  const [waitingMode, setWaitingMode] = useState(false);
  const [requestId, setRequestId] = useState(null);
  const [submittedEmail, setSubmittedEmail] = useState('');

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
      const data = await requestRegistration(formData.email, formData.password);
      setRequestId(data.requestId);
      setSubmittedEmail(formData.email.toLowerCase());
      setWaitingMode(true);
      if (data.alreadyPending) {
        toast('A pending request already exists — resuming tracking.', { icon: 'ℹ️' });
      } else {
        toast.success('Registration request submitted! Waiting for admin approval.');
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to submit registration request');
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

  // Switch to waiting mode if requestId is set
  if (waitingMode && requestId) {
    return (
      <>
        <Navbar />
        <WaitingScreen
          requestId={requestId}
          email={submittedEmail}
          onRejected={() => {
            setWaitingMode(false);
            setRequestId(null);
            setFormData({ email: submittedEmail, password: '', confirmPassword: '' });
          }}
        />
        <Footer />
      </>
    );
  }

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
                Submit your details — an admin will review and approve your registration.
              </p>
            </div>

            {/* How it works notice */}
            <div className="bg-blue-50 border border-blue-100 rounded-xl p-4 mb-6 flex items-start gap-3">
              <Clock className="w-5 h-5 text-blue-500 shrink-0 mt-0.5" />
              <div>
                <p className="font-sans text-sm font-semibold text-blue-800 mb-0.5">Admin Approval Required</p>
                <p className="font-sans text-xs text-blue-600">
                  After you submit, an admin will review your request. You'll be automatically redirected to login once approved.
                </p>
              </div>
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
                    Submitting Request...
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