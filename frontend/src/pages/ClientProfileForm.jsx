import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useClientAuth } from '../context/ClientAuthContext';
import { completeClientProfile, updateClientProfile, getClientProfile } from '../services/api';
import Navbar from '../components/Layout/Navbar';
import Footer from '../components/Layout/Footer';
import { toast } from 'react-hot-toast';

const ClientProfileForm = ({ mode = 'complete' }) => {
  const navigate = useNavigate();
  const { client, updateClient } = useClientAuth();
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);

  // Form state
  const [formData, setFormData] = useState({
    // Personal Info
    age: '',
    educationLevel: '',
    professionalQualification: '',
    occupation: '', // NEW
    clientType: 'Retail',
    
    // Income & Assets
    activeIncome: '', // NEW
    passiveIncome: '', // NEW
    investmentAmount: '',
    totalNetWorth: '',
    debtLoanAmount: '',
    
    // Cash Flow (NEW)
    cashFlowStatus: 'Positive',
    
    // Asset Allocation
    assets: {
      realEstate: '',
      equity: '',
      alternatives: '',
      fixedIncomeAndCash: ''
    },
    
    // Income Types
    incomeTypes: []
  });

  const [incomeTypeInput, setIncomeTypeInput] = useState('');

  // Education Level options (UPDATED)
  const educationOptions = [
    'Primary School',
    'Secondary School',
    'Undergraduate'
  ];

  // Cash Flow Status options (NEW)
  const cashFlowOptions = [
    'Positive',
    'Negative',
    'Neutral'
  ];

  // Client Type options
  const clientTypeOptions = [
    'Retail',
    'Corporate'
  ];

  // Occupation options (NEW)
  const occupationOptions = [
    'Consultant',
    'Mechanical Engineer',
    'Software Engineer',
    'Teacher',
    'Project Manager',
    'Sales Executive',
    'Business Owner',
    'Doctor',
    'Lawyer',
    'Accountant',
    'Architect',
    'Civil Engineer',
    'Electrical Engineer',
    'IT Professional',
    'Marketing Professional',
    'Financial Analyst',
    'HR Professional',
    'Operations Manager',
    'Entrepreneur',
    'Student',
    'Retired',
    'Other'
  ];

  // Income Types options
  const incomeTypeOptions = [
    'Salary',
    'Salary & Bonus',
    'Business',
    'Business Income',
    'Daily Wage',
    'No Income',
    'Investment Income',
    'Rental Income',
    'Pension',
    'Freelance',
    'Commission',
    'Dividend Income',
    'Interest Income',
    'Capital Gains',
    'Royalty Income',
    'Other'
  ];

  // Load existing profile data for edit mode
  useEffect(() => {
    const loadProfile = async () => {
      if (mode === 'edit' && client) {
        try {
          const response = await getClientProfile();
          const data = response.data || response;
          
          setFormData({
            age: data.age || '',
            educationLevel: data.educationLevel || '',
            professionalQualification: data.professionalQualification || '',
            occupation: data.occupation || '', // NEW
            clientType: data.clientType || 'Retail',
            activeIncome: data.activeIncome || '', // NEW
            passiveIncome: data.passiveIncome || '', // NEW
            investmentAmount: data.investmentAmount || '',
            totalNetWorth: data.totalNetWorth || '',
            debtLoanAmount: data.debtLoanAmount || '',
            cashFlowStatus: data.cashFlowStatus || 'Positive', // NEW
            assets: {
              realEstate: data.assetRealEstate || '',
              equity: data.assetEquity || '',
              alternatives: data.assetAlternatives || '',
              fixedIncomeAndCash: data.assetFixedIncomeAndCash || ''
            },
            incomeTypes: data.incomeTypes || []
          });
        } catch (error) {
          console.error('Error loading profile:', error);
          toast.error('Failed to load profile data');
        }
      }
      setFetching(false);
    };

    loadProfile();
  }, [mode, client]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleAssetChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      assets: {
        ...prev.assets,
        [name]: value
      }
    }));
  };

  const handleAddIncomeType = () => {
    if (incomeTypeInput && !formData.incomeTypes.includes(incomeTypeInput)) {
      setFormData(prev => ({
        ...prev,
        incomeTypes: [...prev.incomeTypes, incomeTypeInput]
      }));
      setIncomeTypeInput('');
    }
  };

  const handleRemoveIncomeType = (type) => {
    setFormData(prev => ({
      ...prev,
      incomeTypes: prev.incomeTypes.filter(t => t !== type)
    }));
  };

  const validateForm = () => {
    const {
      age, educationLevel, clientType,
      activeIncome, passiveIncome, investmentAmount, totalNetWorth,
      assets, cashFlowStatus
    } = formData;

    if (!age || age < 18 || age > 120) {
      toast.error('Please enter a valid age between 18 and 120');
      return false;
    }

    if (!educationLevel) {
      toast.error('Please select your education level');
      return false;
    }

    if (!clientType) {
      toast.error('Please select client type');
      return false;
    }

    if (!activeIncome || parseFloat(activeIncome) < 0) {
      toast.error('Please enter a valid active income');
      return false;
    }

    if (!passiveIncome || parseFloat(passiveIncome) < 0) {
      toast.error('Please enter a valid passive income');
      return false;
    }

    if (!investmentAmount || parseFloat(investmentAmount) < 0) {
      toast.error('Please enter a valid investment amount');
      return false;
    }

    if (!totalNetWorth || parseFloat(totalNetWorth) < 0) {
      toast.error('Please enter a valid net worth');
      return false;
    }

    if (!cashFlowStatus) {
      toast.error('Please select cash flow status');
      return false;
    }

    const totalAssets = Object.values(assets).reduce(
      (sum, val) => sum + (parseFloat(val) || 0), 0
    );
    if (totalAssets === 0) {
      toast.error('Please enter at least one asset value');
      return false;
    }

    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) return;

    setLoading(true);
    try {
      const {
        age, educationLevel, professionalQualification,
        occupation, clientType, activeIncome, passiveIncome,
        investmentAmount, totalNetWorth, debtLoanAmount,
        cashFlowStatus, assets, incomeTypes
      } = formData;

      const payload = {
        age: parseInt(age),
        educationLevel,
        professionalQualification: professionalQualification || null,
        occupation: occupation || null, // NEW
        clientType,
        activeIncome: parseFloat(activeIncome) || 0, // NEW
        passiveIncome: parseFloat(passiveIncome) || 0, // NEW
        investmentAmount: parseFloat(investmentAmount) || 0,
        totalNetWorth: parseFloat(totalNetWorth) || 0,
        debtLoanAmount: parseFloat(debtLoanAmount) || 0,
        cashFlowStatus, // NEW
        assets: {
          realEstate: parseFloat(assets.realEstate) || 0,
          equity: parseFloat(assets.equity) || 0,
          alternatives: parseFloat(assets.alternatives) || 0,
          fixedIncomeAndCash: parseFloat(assets.fixedIncomeAndCash) || 0
        },
        incomeTypes
      };

      let response;
      if (mode === 'complete') {
        response = await completeClientProfile(payload);
        toast.success('Profile completed successfully!');
      } else {
        response = await updateClientProfile(payload);
        toast.success('Profile updated successfully!');
      }

      // Update client context
      if (response && response.data) {
        updateClient(response.data);
      }

      // Navigate to dashboard
      navigate('/client-dashboard');
    } catch (error) {
      console.error('Error saving profile:', error);
      toast.error(error.response?.data?.message || 'Failed to save profile');
    } finally {
      setLoading(false);
    }
  };

  if (fetching) {
    return (
      <>
        <Navbar />
        <div className="min-h-screen flex items-center justify-center pt-[80px]">
          <div className="text-center">
            <div className="w-12 h-12 border-4 border-primary-light border-t-transparent rounded-full animate-spin mx-auto"></div>
            <p className="mt-4 text-gray-600">Loading profile...</p>
          </div>
        </div>
        <Footer />
      </>
    );
  }

  const isEditMode = mode === 'edit';
  const title = isEditMode ? 'Edit Profile' : 'Complete Your Profile';
  const subtitle = isEditMode 
    ? 'Update your financial information' 
    : 'Please provide your financial details to complete your profile';

  return (
    <>
      <Navbar />
      <div className="min-h-screen bg-gray-50 pt-[80px] pb-12">
        <div className="container-custom max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-white rounded-2xl shadow-lg overflow-hidden">
            {/* Header */}
            <div className="bg-gradient-to-r from-primary-dark to-primary-dark/90 px-6 py-8 md:px-8">
              <h1 className="text-2xl md:text-3xl font-extrabold text-white">
                {title}
              </h1>
              <p className="text-gray-300 mt-1 text-sm">{subtitle}</p>
            </div>

            {/* Form */}
            <form onSubmit={handleSubmit} className="p-6 md:p-8 space-y-8">
              {/* Personal Information */}
              <div>
                <h2 className="text-lg font-bold text-primary-dark mb-4 flex items-center gap-2">
                  <span className="text-2xl">👤</span>
                  Personal Information
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Age <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="number"
                      name="age"
                      value={formData.age}
                      onChange={handleChange}
                      min="18"
                      max="120"
                      required
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-light focus:border-transparent"
                      placeholder="Enter your age"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Education Level <span className="text-red-500">*</span>
                    </label>
                    <select
                      name="educationLevel"
                      value={formData.educationLevel}
                      onChange={handleChange}
                      required
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-light focus:border-transparent bg-white"
                    >
                      <option value="">Select education level</option>
                      {educationOptions.map(option => (
                        <option key={option} value={option}>{option}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Professional Qualification
                    </label>
                    <input
                      type="text"
                      name="professionalQualification"
                      value={formData.professionalQualification}
                      onChange={handleChange}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-light focus:border-transparent"
                      placeholder="e.g., MBA, PhD, CA"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Occupation <span className="text-red-500">*</span>
                    </label>
                    <select
                      name="occupation"
                      value={formData.occupation}
                      onChange={handleChange}
                      required
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-light focus:border-transparent bg-white"
                    >
                      <option value="">Select occupation</option>
                      {occupationOptions.map(option => (
                        <option key={option} value={option}>{option}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Client Type <span className="text-red-500">*</span>
                    </label>
                    <select
                      name="clientType"
                      value={formData.clientType}
                      onChange={handleChange}
                      required
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-light focus:border-transparent bg-white"
                    >
                      {clientTypeOptions.map(option => (
                        <option key={option} value={option}>{option}</option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>

              {/* Income & Financials */}
              <div>
                <h2 className="text-lg font-bold text-primary-dark mb-4 flex items-center gap-2">
                  <span className="text-2xl">💰</span>
                  Income & Financials
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Active Income (Annual) <span className="text-red-500">*</span>
                    </label>
                    <div className="relative">
                      <span className="absolute left-3 top-2 text-gray-500">₹</span>
                      <input
                        type="number"
                        name="activeIncome"
                        value={formData.activeIncome}
                        onChange={handleChange}
                        min="0"
                        step="1000"
                        required
                        className="w-full pl-8 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-light focus:border-transparent"
                        placeholder="e.g., 500000"
                      />
                    </div>
                    <p className="text-xs text-gray-500 mt-1">Annual active income from salary, business, etc.</p>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Passive Income (Annual) <span className="text-red-500">*</span>
                    </label>
                    <div className="relative">
                      <span className="absolute left-3 top-2 text-gray-500">₹</span>
                      <input
                        type="number"
                        name="passiveIncome"
                        value={formData.passiveIncome}
                        onChange={handleChange}
                        min="0"
                        step="1000"
                        required
                        className="w-full pl-8 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-light focus:border-transparent"
                        placeholder="e.g., 50000"
                      />
                    </div>
                    <p className="text-xs text-gray-500 mt-1">Annual passive income from investments, rentals, etc.</p>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Investment Amount <span className="text-red-500">*</span>
                    </label>
                    <div className="relative">
                      <span className="absolute left-3 top-2 text-gray-500">₹</span>
                      <input
                        type="number"
                        name="investmentAmount"
                        value={formData.investmentAmount}
                        onChange={handleChange}
                        min="0"
                        step="1000"
                        required
                        className="w-full pl-8 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-light focus:border-transparent"
                        placeholder="e.g., 1000000"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Total Net Worth <span className="text-red-500">*</span>
                    </label>
                    <div className="relative">
                      <span className="absolute left-3 top-2 text-gray-500">₹</span>
                      <input
                        type="number"
                        name="totalNetWorth"
                        value={formData.totalNetWorth}
                        onChange={handleChange}
                        min="0"
                        step="1000"
                        required
                        className="w-full pl-8 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-light focus:border-transparent"
                        placeholder="e.g., 5000000"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Debt/Loan Amount
                    </label>
                    <div className="relative">
                      <span className="absolute left-3 top-2 text-gray-500">₹</span>
                      <input
                        type="number"
                        name="debtLoanAmount"
                        value={formData.debtLoanAmount}
                        onChange={handleChange}
                        min="0"
                        step="1000"
                        className="w-full pl-8 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-light focus:border-transparent"
                        placeholder="e.g., 500000"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Cash Flow Status <span className="text-red-500">*</span>
                    </label>
                    <select
                      name="cashFlowStatus"
                      value={formData.cashFlowStatus}
                      onChange={handleChange}
                      required
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-light focus:border-transparent bg-white"
                    >
                      {cashFlowOptions.map(option => (
                        <option key={option} value={option}>{option}</option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>

              {/* Asset Allocation */}
              <div>
                <h2 className="text-lg font-bold text-primary-dark mb-4 flex items-center gap-2">
                  <span className="text-2xl">📊</span>
                  Asset Allocation
                </h2>
                <p className="text-sm text-gray-500 mb-4">
                  Please provide your current asset allocation across different categories
                </p>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Real Estate
                    </label>
                    <div className="relative">
                      <span className="absolute left-3 top-2 text-gray-500">₹</span>
                      <input
                        type="number"
                        name="realEstate"
                        value={formData.assets.realEstate}
                        onChange={handleAssetChange}
                        min="0"
                        step="1000"
                        className="w-full pl-8 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-light focus:border-transparent"
                        placeholder="e.g., 1000000"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Equity
                    </label>
                    <div className="relative">
                      <span className="absolute left-3 top-2 text-gray-500">₹</span>
                      <input
                        type="number"
                        name="equity"
                        value={formData.assets.equity}
                        onChange={handleAssetChange}
                        min="0"
                        step="1000"
                        className="w-full pl-8 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-light focus:border-transparent"
                        placeholder="e.g., 500000"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Alternatives
                    </label>
                    <div className="relative">
                      <span className="absolute left-3 top-2 text-gray-500">₹</span>
                      <input
                        type="number"
                        name="alternatives"
                        value={formData.assets.alternatives}
                        onChange={handleAssetChange}
                        min="0"
                        step="1000"
                        className="w-full pl-8 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-light focus:border-transparent"
                        placeholder="e.g., 200000"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Fixed Income & Cash
                    </label>
                    <div className="relative">
                      <span className="absolute left-3 top-2 text-gray-500">₹</span>
                      <input
                        type="number"
                        name="fixedIncomeAndCash"
                        value={formData.assets.fixedIncomeAndCash}
                        onChange={handleAssetChange}
                        min="0"
                        step="1000"
                        className="w-full pl-8 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-light focus:border-transparent"
                        placeholder="e.g., 300000"
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* Income Types */}
              <div>
                <h2 className="text-lg font-bold text-primary-dark mb-4 flex items-center gap-2">
                  <span className="text-2xl">📋</span>
                  Income Types
                </h2>
                <p className="text-sm text-gray-500 mb-4">
                  Select the types of income you receive
                </p>
                <div className="flex flex-wrap gap-2 mb-3">
                  {formData.incomeTypes.map(type => (
                    <span
                      key={type}
                      className="inline-flex items-center gap-1 px-3 py-1 bg-primary-light/20 text-primary-dark rounded-full text-sm"
                    >
                      {type}
                      <button
                        type="button"
                        onClick={() => handleRemoveIncomeType(type)}
                        className="hover:text-red-500 transition-colors"
                      >
                        ×
                      </button>
                    </span>
                  ))}
                </div>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={incomeTypeInput}
                    onChange={(e) => setIncomeTypeInput(e.target.value)}
                    placeholder="Type income source"
                    className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-light focus:border-transparent"
                    list="incomeTypeOptions"
                  />
                  <datalist id="incomeTypeOptions">
                    {incomeTypeOptions.map(option => (
                      <option key={option} value={option} />
                    ))}
                  </datalist>
                  <button
                    type="button"
                    onClick={handleAddIncomeType}
                    className="px-4 py-2 bg-primary-light text-primary-dark rounded-lg font-semibold hover:bg-opacity-90 transition-colors"
                  >
                    Add
                  </button>
                </div>
              </div>

              {/* Form Actions */}
              <div className="flex gap-4 pt-4 border-t border-gray-200">
                <button
                  type="submit"
                  disabled={loading}
                  className="flex-1 px-6 py-3 bg-primary-light text-primary-dark rounded-lg font-semibold hover:bg-opacity-90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {loading ? (
                    <span className="flex items-center justify-center gap-2">
                      <svg className="animate-spin h-5 w-5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                      </svg>
                      Saving...
                    </span>
                  ) : (
                    isEditMode ? 'Update Profile' : 'Complete Profile'
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => navigate('/client-dashboard')}
                  className="px-6 py-3 border border-gray-300 text-gray-700 rounded-lg font-semibold hover:bg-gray-50 transition-colors"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
      <Footer />
    </>
  );
};

export default ClientProfileForm;