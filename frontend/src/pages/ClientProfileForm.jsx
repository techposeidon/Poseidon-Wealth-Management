import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useClientAuth } from '../context/ClientAuthContext';
import { completeClientProfile, updateClientProfile, getClientProfile } from '../services/api';
import Navbar from '../components/Layout/Navbar';
import Footer from '../components/Layout/Footer';
import { toast } from 'react-hot-toast';
import { 
  User, 
  Phone, 
  Clock, 
  Calendar, 
  GraduationCap, 
  Briefcase, 
  Users, 
  Wallet, 
  TrendingUp, 
  Home, 
  Building2, 
  Coins, 
  Landmark, 
  ShieldCheck,
  ArrowLeft,
  Save,
  Loader2,
  CheckCircle2,
  DollarSign,
  PiggyBank,
  ChartBar,
  CreditCard
} from 'lucide-react';

const ClientProfileForm = ({ mode = 'complete' }) => {
  const navigate = useNavigate();
  const { client, updateClient } = useClientAuth();
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);
  const [formData, setFormData] = useState({
    // Personal
    name: '',
    phone: '',
    preferredContactTime: '',
    age: '',
    // Education & Occupation
    educationLevel: '',
    professionalQualification: '',
    occupation: '',
    clientType: 'Retail',
    // Financial
    debtLoanAmount: '',
    investmentAmount: '',
    incomeTypes: [],
    annualIncome: '',
    activeIncome: '',
    passiveIncome: '',
    totalNetWorth: '',
    cashFlowStatus: '',
    // Assets
    assets: {
      realEstate: '',
      equity: '',
      alternatives: '',
      fixedIncomeAndCash: ''
    }
  });

  const educationOptions = [
    'Primary School',
    'Secondary School', 
    'Undergraduate',
    'Graduate',
    'Post Graduate',
    'Doctorate',
    'Other'
  ];
  
  const incomeTypeOptions = ['Salary', 'Business', 'Investments', 'Rental', 'Pension', 'Other'];
  
  const cashFlowOptions = [
    { value: 'positive', label: 'Positive', icon: '💰' },
    { value: 'neutral', label: 'Neutral', icon: '⚖️' },
    { value: 'negative', label: 'Negative', icon: '📉' }
  ];

  useEffect(() => {
    loadProfile();
  }, []);

  const loadProfile = async () => {
    try {
      const data = await getClientProfile();
      if (data) {
        setFormData({
          name: data.name || '',
          phone: data.phone || '',
          preferredContactTime: data.preferredContactTime || '',
          age: data.age || '',
          educationLevel: data.educationLevel || '',
          professionalQualification: data.professionalQualification || '',
          occupation: data.occupation || '',
          clientType: data.clientType || 'Retail',
          debtLoanAmount: data.debtLoanAmount || '',
          investmentAmount: data.investmentAmount || '',
          incomeTypes: data.incomeTypes || [],
          annualIncome: data.annualIncome || '',
          activeIncome: data.activeIncome || '',
          passiveIncome: data.passiveIncome || '',
          totalNetWorth: data.totalNetWorth || '',
          cashFlowStatus: data.cashFlowStatus || '',
          assets: {
            realEstate: data.assets?.realEstate || '',
            equity: data.assets?.equity || '',
            alternatives: data.assets?.alternatives || '',
            fixedIncomeAndCash: data.assets?.fixedIncomeAndCash || ''
          }
        });
      }
    } catch (error) {
      console.error('Error loading profile:', error);
      toast.error('Failed to load profile data');
    } finally {
      setFetching(false);
    }
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    
    if (name.includes('.')) {
      const [parent, child] = name.split('.');
      setFormData(prev => ({
        ...prev,
        [parent]: {
          ...prev[parent],
          [child]: value
        }
      }));
    } else if (type === 'checkbox') {
      setFormData(prev => ({
        ...prev,
        incomeTypes: checked 
          ? [...prev.incomeTypes, value]
          : prev.incomeTypes.filter(item => item !== value)
      }));
    } else {
      setFormData(prev => ({
        ...prev,
        [name]: value
      }));
    }
  };

  const validateForm = () => {
    if (mode === 'edit') {
      return true;
    }

    const required = [
      'age', 'educationLevel', 'clientType', 
      'investmentAmount', 'totalNetWorth', 'cashFlowStatus'
    ];
    
    for (let field of required) {
      if (!formData[field]) {
        toast.error(`Please fill in ${field.replace(/([A-Z])/g, ' $1').toLowerCase()}`);
        return false;
      }
    }

    if (!formData.panCardNumber) {
      toast.error('PAN Card number is required');
      return false;
    }
    if (!formData.aadharNumber) {
      toast.error('Aadhar number is required');
      return false;
    }

    if (parseInt(formData.age) < 18 || parseInt(formData.age) > 120) {
      toast.error('Age must be between 18 and 120');
      return false;
    }

    const panRegex = /^[A-Z]{5}[0-9]{4}[A-Z]{1}$/;
    if (!panRegex.test(formData.panCardNumber.toUpperCase())) {
      toast.error('Please enter a valid PAN card number (e.g., ABCDE1234F)');
      return false;
    }

    const aadharRegex = /^[0-9]{12}$/;
    if (!aadharRegex.test(formData.aadharNumber)) {
      toast.error('Please enter a valid 12-digit Aadhar number');
      return false;
    }

    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) return;
    
    setLoading(true);

    try {
      const submitData = {
        ...formData,
        age: parseInt(formData.age) || null,
        panCardNumber: formData.panCardNumber?.toUpperCase(),
        debtLoanAmount: parseFloat(formData.debtLoanAmount) || 0,
        investmentAmount: parseFloat(formData.investmentAmount) || 0,
        annualIncome: parseFloat(formData.annualIncome) || 0,
        activeIncome: parseFloat(formData.activeIncome) || 0,
        passiveIncome: parseFloat(formData.passiveIncome) || 0,
        totalNetWorth: parseFloat(formData.totalNetWorth) || 0,
        assets: {
          realEstate: parseFloat(formData.assets.realEstate) || 0,
          equity: parseFloat(formData.assets.equity) || 0,
          alternatives: parseFloat(formData.assets.alternatives) || 0,
          fixedIncomeAndCash: parseFloat(formData.assets.fixedIncomeAndCash) || 0
        }
      };

      let response;
      if (mode === 'complete') {
        response = await completeClientProfile(submitData);
        toast.success('Profile completed successfully!');
      } else {
        response = await updateClientProfile(submitData);
        toast.success('Profile updated successfully!');
      }

      if (response.data) {
        updateClient(response.data);
      }

      navigate('/client-dashboard');
    } catch (error) {
      console.error('Profile submission error:', error);
      toast.error(error.response?.data?.message || 'Failed to save profile');
    } finally {
      setLoading(false);
    }
  };

  if (fetching) {
    return (
      <>
        <Navbar />
        <div className="min-h-screen flex items-center justify-center pt-[80px] bg-[#F6F6F2]">
          <div className="text-center">
            <div className="w-12 h-12 border-4 border-[#4D5324] border-t-transparent rounded-full animate-spin mx-auto"></div>
            <p className="mt-4 text-[#191919]/60 font-sans">Loading profile...</p>
          </div>
        </div>
        <Footer />
      </>
    );
  }

  const isCompleteMode = mode === 'complete';
  const title = isCompleteMode ? 'Complete Your Profile' : 'Edit Profile';
  const subtitle = isCompleteMode 
    ? 'Fill in your financial details to complete your profile' 
    : 'Update your personal and financial information';

  return (
    <>
      <Navbar />
      <div className="min-h-screen bg-[#F6F6F2] pt-20 pb-12">
        <div className="container-custom max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Header */}
          <div className="mb-8">
            <button
              onClick={() => navigate('/client-dashboard')}
              className="inline-flex items-center gap-2 text-[#191919]/60 hover:text-[#191919] font-sans text-sm transition-colors mb-4"
            >
              <ArrowLeft size={16} />
              Back to Dashboard
            </button>
            
            <div className="bg-white rounded-2xl shadow-sm border border-[#191919]/5 p-6 md:p-10">
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 rounded-xl bg-[#4D5324]/10 flex items-center justify-center shrink-0">
                  <ShieldCheck className="w-6 h-6 text-[#4D5324]" />
                </div>
                <div>
                  <h1 className="font-serif text-3xl md:text-4xl text-[#191919] tracking-tight">
                    {title}
                  </h1>
                  <p className="font-sans text-[#191919]/60 mt-1">{subtitle}</p>
                </div>
              </div>
            </div>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="bg-white rounded-2xl shadow-sm border border-[#191919]/5 p-6 md:p-10 space-y-8">
            {/* Client Type Selection - Only in complete mode */}
            {isCompleteMode && (
              <div className="bg-[#4D5324]/5 rounded-xl p-6 border border-[#4D5324]/10">
                <label className="block font-sans font-semibold text-[#191919] mb-3">
                  I am a *
                </label>
                <div className="flex gap-4 flex-wrap">
                  {['Retail', 'Corporate'].map((type) => (
                    <label key={type} className="flex items-center gap-2 cursor-pointer group">
                      <input
                        type="radio"
                        name="clientType"
                        value={type}
                        checked={formData.clientType === type}
                        onChange={handleChange}
                        className="w-4 h-4 text-[#4D5324] focus:ring-[#4D5324] border-[#191919]/20"
                      />
                      <span className="font-sans font-medium text-[#191919] group-hover:text-[#4D5324] transition-colors">
                        {type} Client
                      </span>
                    </label>
                  ))}
                </div>
              </div>
            )}

            {/* Personal Information Section */}
            <div>
              <h2 className="font-serif text-xl text-[#191919] mb-4 flex items-center gap-2">
                <User size={20} className="text-[#4D5324]" />
                Personal Information
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block font-sans font-semibold text-[#191919] text-sm mb-2">
                    Full Name *
                  </label>
                  <input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    className="w-full px-4 py-3 bg-[#F6F6F2] border border-[#191919]/10 rounded-xl focus:ring-2 focus:ring-[#4D5324] focus:border-transparent font-sans text-[#191919] placeholder:text-[#191919]/40 transition-all"
                    placeholder="Enter your full name"
                    required
                  />
                </div>
                <div>
                  <label className="block font-sans font-semibold text-[#191919] text-sm mb-2">
                    Phone Number *
                  </label>
                  <div className="relative">
                    <Phone className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[#191919]/40" />
                    <input
                      type="tel"
                      name="phone"
                      value={formData.phone}
                      onChange={handleChange}
                      className="w-full pl-11 pr-4 py-3 bg-[#F6F6F2] border border-[#191919]/10 rounded-xl focus:ring-2 focus:ring-[#4D5324] focus:border-transparent font-sans text-[#191919] placeholder:text-[#191919]/40 transition-all"
                      placeholder="9876543210"
                      maxLength="10"
                      required
                    />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
                <div>
                  <label className="block font-sans font-semibold text-[#191919] text-sm mb-2">
                    Preferred Contact Time
                  </label>
                  <div className="relative">
                    <Clock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[#191919]/40" />
                    <input
                      type="text"
                      name="preferredContactTime"
                      value={formData.preferredContactTime}
                      onChange={handleChange}
                      className="w-full pl-11 pr-4 py-3 bg-[#F6F6F2] border border-[#191919]/10 rounded-xl focus:ring-2 focus:ring-[#4D5324] focus:border-transparent font-sans text-[#191919] placeholder:text-[#191919]/40 transition-all"
                      placeholder="e.g., Weekday evenings"
                    />
                  </div>
                </div>
                <div>
                  <label className="block font-sans font-semibold text-[#191919] text-sm mb-2">
                    Age {isCompleteMode && '*'}
                  </label>
                  <div className="relative">
                    <Calendar className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[#191919]/40" />
                    <input
                      type="number"
                      name="age"
                      value={formData.age}
                      onChange={handleChange}
                      className="w-full pl-11 pr-4 py-3 bg-[#F6F6F2] border border-[#191919]/10 rounded-xl focus:ring-2 focus:ring-[#4D5324] focus:border-transparent font-sans text-[#191919] placeholder:text-[#191919]/40 transition-all"
                      placeholder="Enter your age"
                      min="18"
                      max="120"
                      required={isCompleteMode}
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* PAN & Aadhar - Only in complete mode */}
            {isCompleteMode && (
              <div className="border-t border-[#191919]/10 pt-6">
                <h2 className="font-serif text-xl text-[#191919] mb-4 flex items-center gap-2">
                  <ShieldCheck size={20} className="text-[#4D5324]" />
                  Identity Verification
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block font-sans font-semibold text-[#191919] text-sm mb-2">
                      PAN Card Number *
                    </label>
                    <input
                      type="text"
                      name="panCardNumber"
                      value={formData.panCardNumber || ''}
                      onChange={handleChange}
                      className="w-full px-4 py-3 bg-[#F6F6F2] border border-[#191919]/10 rounded-xl focus:ring-2 focus:ring-[#4D5324] focus:border-transparent font-sans text-[#191919] uppercase placeholder:text-[#191919]/40 transition-all"
                      placeholder="ABCDE1234F"
                      maxLength="10"
                      required
                    />
                    <p className="text-xs font-sans text-[#4D5324] mt-1 flex items-center gap-1">
                      <ShieldCheck size={12} /> Encrypted for security
                    </p>
                  </div>
                  <div>
                    <label className="block font-sans font-semibold text-[#191919] text-sm mb-2">
                      Aadhar Number *
                    </label>
                    <input
                      type="text"
                      name="aadharNumber"
                      value={formData.aadharNumber || ''}
                      onChange={handleChange}
                      className="w-full px-4 py-3 bg-[#F6F6F2] border border-[#191919]/10 rounded-xl focus:ring-2 focus:ring-[#4D5324] focus:border-transparent font-sans text-[#191919] placeholder:text-[#191919]/40 transition-all"
                      placeholder="Enter 12-digit Aadhar number"
                      maxLength="12"
                      required
                    />
                    <p className="text-xs font-sans text-[#4D5324] mt-1 flex items-center gap-1">
                      <ShieldCheck size={12} /> Encrypted for security
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* Education & Occupation */}
            <div className="border-t border-[#191919]/10 pt-6">
              <h2 className="font-serif text-xl text-[#191919] mb-4 flex items-center gap-2">
                <GraduationCap size={20} className="text-[#4D5324]" />
                Education & Career
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block font-sans font-semibold text-[#191919] text-sm mb-2">
                    Education Level {isCompleteMode && '*'}
                  </label>
                  <select
                    name="educationLevel"
                    value={formData.educationLevel}
                    onChange={handleChange}
                    className="w-full px-4 py-3 bg-[#F6F6F2] border border-[#191919]/10 rounded-xl focus:ring-2 focus:ring-[#4D5324] focus:border-transparent font-sans text-[#191919] transition-all"
                    required={isCompleteMode}
                  >
                    <option value="">Select education level</option>
                    {educationOptions.map(opt => (
                      <option key={opt} value={opt}>{opt}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block font-sans font-semibold text-[#191919] text-sm mb-2">
                    Occupation {isCompleteMode && '*'}
                  </label>
                  <div className="relative">
                    <Briefcase className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[#191919]/40" />
                    <input
                      type="text"
                      name="occupation"
                      value={formData.occupation}
                      onChange={handleChange}
                      className="w-full pl-11 pr-4 py-3 bg-[#F6F6F2] border border-[#191919]/10 rounded-xl focus:ring-2 focus:ring-[#4D5324] focus:border-transparent font-sans text-[#191919] placeholder:text-[#191919]/40 transition-all"
                      placeholder="e.g., Software Engineer, Business Owner"
                      required={isCompleteMode}
                    />
                  </div>
                </div>
              </div>
              <div className="mt-4">
                <label className="block font-sans font-semibold text-[#191919] text-sm mb-2">
                  Professional Qualification
                </label>
                <input
                  type="text"
                  name="professionalQualification"
                  value={formData.professionalQualification}
                  onChange={handleChange}
                  className="w-full px-4 py-3 bg-[#F6F6F2] border border-[#191919]/10 rounded-xl focus:ring-2 focus:ring-[#4D5324] focus:border-transparent font-sans text-[#191919] placeholder:text-[#191919]/40 transition-all"
                  placeholder="e.g., CA, MBA, B.Tech"
                />
              </div>
            </div>

            {/* Financial Information */}
            <div className="border-t border-[#191919]/10 pt-6">
              <h2 className="font-serif text-xl text-[#191919] mb-4 flex items-center gap-2">
                <Wallet size={20} className="text-[#4D5324]" />
                Financial Information
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block font-sans font-semibold text-[#191919] text-sm mb-2">
                    Debt/Loan Amount (₹)
                  </label>
                  <div className="relative">
                    <DollarSign className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[#191919]/40" />
                    <input
                      type="number"
                      name="debtLoanAmount"
                      value={formData.debtLoanAmount}
                      onChange={handleChange}
                      className="w-full pl-11 pr-4 py-3 bg-[#F6F6F2] border border-[#191919]/10 rounded-xl focus:ring-2 focus:ring-[#4D5324] focus:border-transparent font-sans text-[#191919] placeholder:text-[#191919]/40 transition-all"
                      placeholder="0"
                      min="0"
                    />
                  </div>
                </div>
                <div>
                  <label className="block font-sans font-semibold text-[#191919] text-sm mb-2">
                    Amount for Investments (₹) {isCompleteMode && '*'}
                  </label>
                  <div className="relative">
                    <TrendingUp className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[#191919]/40" />
                    <input
                      type="number"
                      name="investmentAmount"
                      value={formData.investmentAmount}
                      onChange={handleChange}
                      className="w-full pl-11 pr-4 py-3 bg-[#F6F6F2] border border-[#191919]/10 rounded-xl focus:ring-2 focus:ring-[#4D5324] focus:border-transparent font-sans text-[#191919] placeholder:text-[#191919]/40 transition-all"
                      placeholder="Enter investment amount"
                      min="0"
                      required={isCompleteMode}
                    />
                  </div>
                </div>
              </div>

              <div className="mt-4">
                <label className="block font-sans font-semibold text-[#191919] text-sm mb-2">
                  Income Type/s
                </label>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                  {incomeTypeOptions.map(type => (
                    <label key={type} className="flex items-center gap-2 cursor-pointer group">
                      <input
                        type="checkbox"
                        value={type}
                        checked={formData.incomeTypes.includes(type)}
                        onChange={handleChange}
                        className="w-4 h-4 text-[#4D5324] focus:ring-[#4D5324] border-[#191919]/20 rounded"
                      />
                      <span className="font-sans text-sm text-[#191919] group-hover:text-[#4D5324] transition-colors">{type}</span>
                    </label>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-4">
                <div>
                  <label className="block font-sans font-semibold text-[#191919] text-sm mb-2">
                    Active Income (₹) {isCompleteMode && '*'}
                  </label>
                  <div className="relative">
                    <Briefcase className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[#191919]/40" />
                    <input
                      type="number"
                      name="activeIncome"
                      value={formData.activeIncome}
                      onChange={handleChange}
                      className="w-full pl-11 pr-4 py-3 bg-[#F6F6F2] border border-[#191919]/10 rounded-xl focus:ring-2 focus:ring-[#4D5324] focus:border-transparent font-sans text-[#191919] placeholder:text-[#191919]/40 transition-all"
                      placeholder="Salary, business income"
                      min="0"
                      required={isCompleteMode}
                    />
                  </div>
                  <p className="text-xs font-sans text-[#191919]/50 mt-1">💼 Salary, business, freelance</p>
                </div>
                <div>
                  <label className="block font-sans font-semibold text-[#191919] text-sm mb-2">
                    Passive Income (₹) {isCompleteMode && '*'}
                  </label>
                  <div className="relative">
                    <PiggyBank className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[#191919]/40" />
                    <input
                      type="number"
                      name="passiveIncome"
                      value={formData.passiveIncome}
                      onChange={handleChange}
                      className="w-full pl-11 pr-4 py-3 bg-[#F6F6F2] border border-[#191919]/10 rounded-xl focus:ring-2 focus:ring-[#4D5324] focus:border-transparent font-sans text-[#191919] placeholder:text-[#191919]/40 transition-all"
                      placeholder="Rental, investment income"
                      min="0"
                      required={isCompleteMode}
                    />
                  </div>
                  <p className="text-xs font-sans text-[#191919]/50 mt-1">🏠 Rent, investments, pension</p>
                </div>
                <div>
                  <label className="block font-sans font-semibold text-[#191919] text-sm mb-2">
                    Total Annual Income
                  </label>
                  <div className="relative">
                    <ChartBar className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[#191919]/40" />
                    <input
                      type="number"
                      name="annualIncome"
                      value={formData.annualIncome}
                      onChange={handleChange}
                      className="w-full pl-11 pr-4 py-3 bg-[#F6F6F2]/50 border border-[#191919]/10 rounded-xl font-sans text-[#191919] cursor-not-allowed"
                      placeholder="Auto-calculated"
                      readOnly
                    />
                  </div>
                  <p className="text-xs font-sans text-[#191919]/50 mt-1">📊 Active + Passive income</p>
                </div>
              </div>
            </div>

            {/* Cash Flow Status */}
            <div className="border-t border-[#191919]/10 pt-6">
              <h2 className="font-serif text-xl text-[#191919] mb-4 flex items-center gap-2">
                <CreditCard size={20} className="text-[#4D5324]" />
                Cash Flow Status {isCompleteMode && '*'}
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                {cashFlowOptions.map(option => (
                  <label 
                    key={option.value} 
                    className={`flex items-center gap-3 p-4 rounded-xl border-2 cursor-pointer transition-all ${
                      formData.cashFlowStatus === option.value
                        ? 'border-[#4D5324] bg-[#4D5324]/5'
                        : 'border-[#191919]/10 hover:border-[#191919]/20 bg-[#F6F6F2]'
                    }`}
                  >
                    <input
                      type="radio"
                      name="cashFlowStatus"
                      value={option.value}
                      checked={formData.cashFlowStatus === option.value}
                      onChange={handleChange}
                      className="w-4 h-4 text-[#4D5324] focus:ring-[#4D5324] border-[#191919]/20"
                      required={isCompleteMode}
                    />
                    <span className="font-sans text-sm text-[#191919]">
                      {option.icon} {option.label}
                    </span>
                  </label>
                ))}
              </div>
              <p className="text-xs font-sans text-[#191919]/50 mt-2">
                💰 Positive: Income &gt; Expenses • Neutral: Income ≈ Expenses • Negative: Income &lt; Expenses
              </p>
            </div>

            {/* Net Worth */}
            <div className="border-t border-[#191919]/10 pt-6">
              <h2 className="font-serif text-xl text-[#191919] mb-4 flex items-center gap-2">
                <ChartBar size={20} className="text-[#4D5324]" />
                Net Worth {isCompleteMode && '*'}
              </h2>
              <div className="relative">
                <DollarSign className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[#191919]/40" />
                <input
                  type="number"
                  name="totalNetWorth"
                  value={formData.totalNetWorth}
                  onChange={handleChange}
                  className="w-full pl-11 pr-4 py-3 bg-[#F6F6F2] border border-[#191919]/10 rounded-xl focus:ring-2 focus:ring-[#4D5324] focus:border-transparent font-sans text-[#191919] placeholder:text-[#191919]/40 transition-all"
                  placeholder="Enter total net worth"
                  min="0"
                  required={isCompleteMode}
                />
              </div>
            </div>

            {/* Asset Classes */}
            <div className="border-t border-[#191919]/10 pt-6">
              <h2 className="font-serif text-xl text-[#191919] mb-4 flex items-center gap-2">
                <Building2 size={20} className="text-[#4D5324]" />
                Asset Allocation
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block font-sans font-semibold text-[#191919] text-sm mb-2">
                    <Home className="inline w-4 h-4 mr-1 text-[#191919]/60" /> Real Estate (₹)
                  </label>
                  <input
                    type="number"
                    name="assets.realEstate"
                    value={formData.assets.realEstate}
                    onChange={handleChange}
                    className="w-full px-4 py-3 bg-[#F6F6F2] border border-[#191919]/10 rounded-xl focus:ring-2 focus:ring-[#4D5324] focus:border-transparent font-sans text-[#191919] placeholder:text-[#191919]/40 transition-all"
                    placeholder="0"
                    min="0"
                  />
                </div>
                <div>
                  <label className="block font-sans font-semibold text-[#191919] text-sm mb-2">
                    <TrendingUp className="inline w-4 h-4 mr-1 text-[#191919]/60" /> Equity (₹)
                  </label>
                  <input
                    type="number"
                    name="assets.equity"
                    value={formData.assets.equity}
                    onChange={handleChange}
                    className="w-full px-4 py-3 bg-[#F6F6F2] border border-[#191919]/10 rounded-xl focus:ring-2 focus:ring-[#4D5324] focus:border-transparent font-sans text-[#191919] placeholder:text-[#191919]/40 transition-all"
                    placeholder="0"
                    min="0"
                  />
                </div>
                <div>
                  <label className="block font-sans font-semibold text-[#191919] text-sm mb-2">
                    <Coins className="inline w-4 h-4 mr-1 text-[#191919]/60" /> Alternatives (₹)
                  </label>
                  <input
                    type="number"
                    name="assets.alternatives"
                    value={formData.assets.alternatives}
                    onChange={handleChange}
                    className="w-full px-4 py-3 bg-[#F6F6F2] border border-[#191919]/10 rounded-xl focus:ring-2 focus:ring-[#4D5324] focus:border-transparent font-sans text-[#191919] placeholder:text-[#191919]/40 transition-all"
                    placeholder="0"
                    min="0"
                  />
                </div>
                <div>
                  <label className="block font-sans font-semibold text-[#191919] text-sm mb-2">
                    <Landmark className="inline w-4 h-4 mr-1 text-[#191919]/60" /> Fixed Income & Cash (₹)
                  </label>
                  <input
                    type="number"
                    name="assets.fixedIncomeAndCash"
                    value={formData.assets.fixedIncomeAndCash}
                    onChange={handleChange}
                    className="w-full px-4 py-3 bg-[#F6F6F2] border border-[#191919]/10 rounded-xl focus:ring-2 focus:ring-[#4D5324] focus:border-transparent font-sans text-[#191919] placeholder:text-[#191919]/40 transition-all"
                    placeholder="0"
                    min="0"
                  />
                </div>
              </div>
            </div>

            {/* Submit Button */}
            <div className="flex gap-4 flex-wrap pt-4 border-t border-[#191919]/10">
              <button
                type="submit"
                disabled={loading}
                className="flex-1 bg-[#4D5324] text-white font-sans font-bold py-4 px-8 rounded-xl hover:bg-[#3d421e] transition-all duration-300 hover:shadow-lg disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    Saving...
                  </>
                ) : (
                  <>
                    <Save size={20} />
                    {isCompleteMode ? 'Complete Profile' : 'Update Profile'}
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={() => navigate('/client-dashboard')}
                className="flex-1 bg-[#191919]/5 text-[#191919] font-sans font-bold py-4 px-8 rounded-xl hover:bg-[#191919]/10 transition-all duration-300"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      </div>
      <Footer />
    </>
  );
};

export default ClientProfileForm;