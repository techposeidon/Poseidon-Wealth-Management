import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useClientAuth } from '../context/ClientAuthContext';
import { getClientProfile } from '../services/api';
import Navbar from '../components/Layout/Navbar';
import Footer from '../components/Layout/Footer';
import { toast } from 'react-hot-toast';

// ML API Configuration
const ML_API_URL = import.meta.env.VITE_ML_API_URL || 'http://localhost:8001';

const ClientDashboard = () => {
  const navigate = useNavigate();
  const { client, clientLogout, updateClient } = useClientAuth();
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [prediction, setPrediction] = useState(null);
  const [predicting, setPredicting] = useState(false);
  const [predictionError, setPredictionError] = useState(null);

  useEffect(() => {
    fetchProfile();
  }, []);

  // Auto-predict when profile is complete and client data is loaded
  useEffect(() => {
    if (client && client.profileComplete && !prediction && !predicting) {
      handlePrediction();
    }
  }, [client]);

  const fetchProfile = async () => {
    try {
      const data = await getClientProfile();
      updateClient(data);
    } catch (error) {
      console.error('Error fetching profile:', error);
      if (error.response?.status === 401) {
        navigate('/client-login');
      }
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const handleRefresh = () => {
    setRefreshing(true);
    fetchProfile();
  };

  const handleLogout = async () => {
    await clientLogout();
    navigate('/');
  };

  const handlePrediction = async () => {
    if (!client) {
      toast.error('Please complete your profile first');
      return;
    }

    if (!client.profileComplete && client.status !== 'Active') {
      toast.error('Please complete your profile first to get recommendations');
      return;
    }

    setPredicting(true);
    setPredictionError(null);
    
    try {
      // Prepare data for ML prediction
      const predictionData = {
        age: Number(client.age) || 30,
        active_income: Number(client.activeIncome) || 0,
        passive_income: Number(client.passiveIncome) || 0,
        annual_income: Number(client.annualIncome) || 0,
        total_net_worth: Number(client.totalNetWorth) || 0,
        investment_amount: Number(client.investmentAmount) || 0,
        debt_loan_amount: Number(client.debtLoanAmount) || 0,
        asset_real_estate: Number(client.assetRealEstate) || 0,
        asset_equity: Number(client.assetEquity) || 0,
        asset_alternatives: Number(client.assetAlternatives) || 0,
        asset_fixed_income: Number(client.assetFixedIncomeAndCash) || 0,
        education_level: String(client.educationLevel || 'Graduate'),
        professional_qualification: String(client.professionalQualification || 'None'),
        occupation: String(client.occupation || 'Professional'),
        client_type: String(client.clientType || 'Retail'),
        cash_flow_status: String(client.cashFlowStatus || 'neutral'),
        income_types: Array.isArray(client.incomeTypes) ? client.incomeTypes : []
      };

      console.log('📤 Sending prediction data:', predictionData);

      // Call ML API
      const response = await fetch(`${ML_API_URL}/api/ml/predict`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(predictionData),
      });

      const result = await response.json();
      console.log('📥 Prediction result:', result);
      
      if (result.success && result.prediction) {
        setPrediction(result);
        toast.success('Investment recommendation generated!');
      } else {
        const errorMsg = result.message || 'Prediction failed';
        setPredictionError(errorMsg);
        toast.error(errorMsg);
      }
    } catch (error) {
      console.error('Prediction error:', error);
      const errorMsg = error.message || 'Could not connect to ML service. Please try again later.';
      setPredictionError(errorMsg);
      toast.error(errorMsg);
    } finally {
      setPredicting(false);
    }
  };

  if (loading) {
    return (
      <>
        <Navbar />
        <div className="min-h-screen flex items-center justify-center pt-[80px]">
          <div className="text-center">
            <div className="w-12 h-12 border-4 border-primary-light border-t-transparent rounded-full animate-spin mx-auto"></div>
            <p className="mt-4 text-gray-600">Loading your dashboard...</p>
          </div>
        </div>
        <Footer />
      </>
    );
  }

  if (!client) {
    return (
      <>
        <Navbar />
        <div className="min-h-screen pt-[80px] flex items-center justify-center">
          <div className="text-center">
            <p className="text-gray-600">No client data found</p>
            <button
              onClick={() => navigate('/client-login')}
              className="mt-4 px-6 py-2 bg-primary-light text-primary-dark rounded-lg font-semibold hover:shadow-lg transition-all"
            >
              Go to Login
            </button>
          </div>
        </div>
        <Footer />
      </>
    );
  }

  const isProfileComplete = client.profileComplete || client.status === 'Active';

  // Get cash flow status display
  const getCashFlowDisplay = (status) => {
    if (!status) return 'N/A';
    const labels = {
      positive: '💰 Positive',
      neutral: '⚖️ Neutral',
      negative: '📉 Negative'
    };
    return labels[status] || status;
  };

  const getCashFlowColor = (status) => {
    if (!status) return 'bg-gray-100 text-gray-800';
    const colors = {
      positive: 'bg-green-100 text-green-800',
      neutral: 'bg-yellow-100 text-yellow-800',
      negative: 'bg-red-100 text-red-800'
    };
    return colors[status] || 'bg-gray-100 text-gray-800';
  };

  // Investment Recommendation Card Component
  const PredictionCard = () => {
    if (predicting) {
      return (
        <div className="bg-white rounded-xl shadow-lg p-6 border-l-4 border-primary-light">
          <div className="flex items-center justify-center py-8">
            <div className="text-center">
              <div className="w-12 h-12 border-4 border-primary-light border-t-transparent rounded-full animate-spin mx-auto"></div>
              <p className="mt-4 text-gray-600">Analyzing your financial profile...</p>
            </div>
          </div>
        </div>
      );
    }

    if (predictionError) {
      return (
        <div className="bg-white rounded-xl shadow-lg p-6 border-l-4 border-red-500">
          <div className="text-center py-4">
            <div className="text-4xl mb-2">⚠️</div>
            <h3 className="font-bold text-red-600">Unable to Generate Recommendation</h3>
            <p className="text-sm text-gray-600 mt-2">{predictionError}</p>
            <button
              onClick={handlePrediction}
              className="mt-4 px-4 py-2 bg-primary-light text-primary-dark rounded-lg font-semibold hover:bg-opacity-90 transition-colors"
            >
              Try Again
            </button>
          </div>
        </div>
      );
    }

    if (!prediction) {
      return (
        <div className="bg-white rounded-xl shadow-lg p-6 border-l-4 border-primary-light">
          <div className="text-center py-4">
            <div className="text-4xl mb-2">🔮</div>
            <h3 className="font-bold text-primary-dark">Get AI Recommendation</h3>
            <p className="text-sm text-gray-600 mt-2">
              Click the button below to get personalized investment recommendations
            </p>
            <button
              onClick={handlePrediction}
              disabled={predicting}
              className="mt-4 px-6 py-2 bg-primary-light text-primary-dark rounded-lg font-semibold hover:bg-opacity-90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Get Recommendation
            </button>
          </div>
        </div>
      );
    }

    const confidencePercent = (prediction.confidence * 100).toFixed(1);
    const confidenceColor = 
      prediction.confidence > 0.8 ? 'text-green-600' :
      prediction.confidence > 0.6 ? 'text-yellow-600' : 'text-red-600';

    return (
      <div className="bg-white rounded-xl shadow-lg p-6 border-l-4 border-primary-light">
        <div className="flex items-start justify-between">
          <div>
            <h3 className="text-lg font-bold text-primary-dark">
              📊 Investment Recommendation
            </h3>
            <p className="text-xs text-gray-500 mt-1">
              Based on your financial profile
            </p>
          </div>
          <div className="text-right">
            <span className={`text-sm font-semibold ${confidenceColor}`}>
              Confidence: {confidencePercent}%
            </span>
          </div>
        </div>

        <div className="mt-4 p-4 bg-primary-light/10 rounded-lg">
          <div className="flex items-start gap-3">
            <div className="text-2xl">💡</div>
            <div>
              <p className="font-bold text-primary-dark text-lg">
                {prediction.prediction || 'No prediction available'}
              </p>
              {prediction.recommendation && (
                <p className="text-sm text-gray-600 mt-2 leading-relaxed">
                  {prediction.recommendation}
                </p>
              )}
            </div>
          </div>
        </div>

        {prediction.probabilities && (
          <div className="mt-4">
            <p className="text-xs text-gray-500 mb-2">Probability Distribution</p>
            <div className="space-y-1.5">
              {Object.entries(prediction.probabilities).map(([key, value]) => {
                const percentage = (value * 100).toFixed(1);
                const barColor = 
                  parseFloat(percentage) > 60 ? 'bg-green-500' :
                  parseFloat(percentage) > 30 ? 'bg-yellow-500' : 'bg-red-400';
                
                return (
                  <div key={key} className="flex items-center gap-2">
                    <span className="text-xs text-gray-600 w-24 truncate">{key.replace('Class_', '')}</span>
                    <div className="flex-1 h-2.5 bg-gray-200 rounded-full overflow-hidden">
                      <div 
                        className={`h-full ${barColor} rounded-full transition-all duration-700`}
                        style={{ width: `${percentage}%` }}
                      />
                    </div>
                    <span className="text-xs text-gray-500 w-12 text-right">
                      {percentage}%
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        <button
          onClick={handlePrediction}
          disabled={predicting}
          className="mt-4 px-4 py-2 bg-primary-light text-primary-dark rounded-lg font-semibold hover:bg-opacity-90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
        >
          {predicting ? (
            <>
              <span className="animate-spin">⏳</span>
              Analyzing...
            </>
          ) : (
            <>
              🔄 Refresh Recommendation
            </>
          )}
        </button>
      </div>
    );
  };

  return (
    <>
      <Navbar />
      <div className="min-h-screen bg-gray-50 pt-[80px] pb-12">
        <div className="container-custom max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Header */}
          <div className="bg-gradient-to-r from-primary-dark to-primary-dark/90 rounded-2xl p-6 md:p-8 mb-8 text-white">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h1 className="text-2xl md:text-3xl font-extrabold">
                  Welcome, {client.name}!
                </h1>
                <p className="text-gray-300 text-sm mt-1">
                  {client.clientType || 'Client'} • Status: {client.status}
                </p>
              </div>
              <div className="flex gap-3 flex-wrap">
                <button
                  onClick={handleRefresh}
                  disabled={refreshing}
                  className="px-4 py-2 bg-white/20 text-white rounded-lg font-semibold hover:bg-white/30 transition-colors disabled:opacity-50"
                >
                  {refreshing ? 'Refreshing...' : '🔄 Refresh'}
                </button>
                <button
                  onClick={handleLogout}
                  className="px-4 py-2 bg-red-600/80 text-white rounded-lg font-semibold hover:bg-red-700 transition-colors"
                >
                  Logout
                </button>
              </div>
            </div>
          </div>

          {/* Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
            <div className="bg-white p-6 rounded-xl shadow-md">
              <p className="text-xs font-medium text-gray-500 uppercase tracking-wider">Status</p>
              <p className="text-xl font-bold text-primary-dark mt-1">{client.status}</p>
            </div>
            <div className="bg-white p-6 rounded-xl shadow-md">
              <p className="text-xs font-medium text-gray-500 uppercase tracking-wider">Profile Status</p>
              <p className="text-xl font-bold text-primary-dark mt-1">
                {isProfileComplete ? '✅ Complete' : '⚠️ Incomplete'}
              </p>
            </div>
            <div className="bg-white p-6 rounded-xl shadow-md">
              <p className="text-xs font-medium text-gray-500 uppercase tracking-wider">Total Annual Income</p>
              <p className="text-xl font-bold text-primary-dark mt-1">
                ₹{(client.annualIncome || 0).toLocaleString()}
              </p>
            </div>
            <div className="bg-white p-6 rounded-xl shadow-md">
              <p className="text-xs font-medium text-gray-500 uppercase tracking-wider">Net Worth</p>
              <p className="text-xl font-bold text-primary-dark mt-1">
                ₹{(client.totalNetWorth || 0).toLocaleString()}
              </p>
            </div>
          </div>

          {/* Profile Complete Warning */}
          {!isProfileComplete && (
            <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-6 mb-8">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h3 className="font-bold text-yellow-800">Complete Your Profile</h3>
                  <p className="text-sm text-yellow-700">
                    Please complete your financial profile to access AI-powered recommendations.
                  </p>
                </div>
                <button
                  onClick={() => navigate('/client-profile/complete')}
                  className="px-6 py-2 bg-yellow-600 text-white rounded-lg font-semibold hover:bg-yellow-700 transition-colors"
                >
                  Complete Profile Now →
                </button>
              </div>
            </div>
          )}

          {/* Main Content - Two Column Layout */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Left Column - Profile & Investment Summary */}
            <div className="lg:col-span-2">
              {/* Profile Card */}
              <div className="bg-white rounded-xl shadow-md p-6">
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-xl font-bold text-primary-dark">Your Profile</h2>
                  <button
                    onClick={() => navigate('/client-profile/edit')}
                    className="px-4 py-2 bg-primary-light text-primary-dark rounded-lg font-semibold hover:shadow-lg transition-all text-sm"
                  >
                    ✏️ Edit Profile
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <p className="text-xs font-medium text-gray-500 uppercase tracking-wider">Full Name</p>
                    <p className="text-gray-900 font-medium mt-1">{client.name}</p>
                  </div>
                  <div>
                    <p className="text-xs font-medium text-gray-500 uppercase tracking-wider">Email</p>
                    <p className="text-gray-900 font-medium mt-1">{client.email}</p>
                  </div>
                  <div>
                    <p className="text-xs font-medium text-gray-500 uppercase tracking-wider">Phone</p>
                    <p className="text-gray-900 font-medium mt-1">{client.phone}</p>
                  </div>
                  <div>
                    <p className="text-xs font-medium text-gray-500 uppercase tracking-wider">Preferred Contact Time</p>
                    <p className="text-gray-900 font-medium mt-1">{client.preferredContactTime || 'Not specified'}</p>
                  </div>
                  
                  {isProfileComplete && (
                    <>
                      <div>
                        <p className="text-xs font-medium text-gray-500 uppercase tracking-wider">Age</p>
                        <p className="text-gray-900 font-medium mt-1">{client.age || 'N/A'}</p>
                      </div>
                      <div>
                        <p className="text-xs font-medium text-gray-500 uppercase tracking-wider">Client Type</p>
                        <p className="text-gray-900 font-medium mt-1">{client.clientType || 'Not set'}</p>
                      </div>
                      <div>
                        <p className="text-xs font-medium text-gray-500 uppercase tracking-wider">Education</p>
                        <p className="text-gray-900 font-medium mt-1">{client.educationLevel || 'N/A'}</p>
                      </div>
                      <div>
                        <p className="text-xs font-medium text-gray-500 uppercase tracking-wider">Qualification</p>
                        <p className="text-gray-900 font-medium mt-1">{client.professionalQualification || 'N/A'}</p>
                      </div>
                      <div>
                        <p className="text-xs font-medium text-gray-500 uppercase tracking-wider">Occupation</p>
                        <p className="text-gray-900 font-medium mt-1">{client.occupation || 'N/A'}</p>
                      </div>
                      <div>
                        <p className="text-xs font-medium text-gray-500 uppercase tracking-wider">Cash Flow Status</p>
                        <p className="text-gray-900 font-medium mt-1">
                          {client.cashFlowStatus ? (
                            <span className={`px-2 py-1 rounded-full text-xs font-semibold inline-block ${getCashFlowColor(client.cashFlowStatus)}`}>
                              {getCashFlowDisplay(client.cashFlowStatus)}
                            </span>
                          ) : 'N/A'}
                        </p>
                      </div>
                      <div>
                        <p className="text-xs font-medium text-gray-500 uppercase tracking-wider">Active Income</p>
                        <p className="text-gray-900 font-medium mt-1">₹{(client.activeIncome || 0).toLocaleString()}</p>
                      </div>
                      <div>
                        <p className="text-xs font-medium text-gray-500 uppercase tracking-wider">Passive Income</p>
                        <p className="text-gray-900 font-medium mt-1">₹{(client.passiveIncome || 0).toLocaleString()}</p>
                      </div>
                    </>
                  )}
                </div>
              </div>

              {/* Investment Summary Card - Only show when profile is complete */}
              {isProfileComplete && (
                <div className="bg-white rounded-xl shadow-md p-6 mt-6">
                  <h2 className="text-xl font-bold text-primary-dark mb-4">Investment Summary</h2>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <div className="p-3 bg-gray-50 rounded-lg">
                      <p className="text-xs text-gray-500">Real Estate</p>
                      <p className="font-bold text-primary-dark">
                        ₹{(client.assetRealEstate || 0).toLocaleString()}
                      </p>
                    </div>
                    <div className="p-3 bg-gray-50 rounded-lg">
                      <p className="text-xs text-gray-500">Equity</p>
                      <p className="font-bold text-primary-dark">
                        ₹{(client.assetEquity || 0).toLocaleString()}
                      </p>
                    </div>
                    <div className="p-3 bg-gray-50 rounded-lg">
                      <p className="text-xs text-gray-500">Alternatives</p>
                      <p className="font-bold text-primary-dark">
                        ₹{(client.assetAlternatives || 0).toLocaleString()}
                      </p>
                    </div>
                    <div className="p-3 bg-gray-50 rounded-lg">
                      <p className="text-xs text-gray-500">Fixed Income</p>
                      <p className="font-bold text-primary-dark">
                        ₹{(client.assetFixedIncomeAndCash || 0).toLocaleString()}
                      </p>
                    </div>
                  </div>
                  <div className="mt-4 pt-4 border-t-2 border-primary-light flex justify-between">
                    <span className="font-bold text-primary-dark">Total Investments</span>
                    <span className="font-bold text-primary-dark">
                      ₹{(
                        (client.assetRealEstate || 0) +
                        (client.assetEquity || 0) +
                        (client.assetAlternatives || 0) +
                        (client.assetFixedIncomeAndCash || 0)
                      ).toLocaleString()}
                    </span>
                  </div>

                  {/* Income Summary */}
                  <div className="mt-4 pt-4 border-t border-gray-200 grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-xs text-gray-500">Total Annual Income</p>
                      <p className="font-bold text-primary-dark">₹{(client.annualIncome || 0).toLocaleString()}</p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-500">Cash Flow Status</p>
                      <p className="font-bold">
                        {client.cashFlowStatus ? (
                          <span className={`px-2 py-1 rounded-full text-xs font-semibold inline-block ${getCashFlowColor(client.cashFlowStatus)}`}>
                            {getCashFlowDisplay(client.cashFlowStatus)}
                          </span>
                        ) : 'N/A'}
                      </p>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Right Column - ML Prediction Card */}
            <div className="lg:col-span-1">
              <PredictionCard />
            </div>
          </div>
        </div>
      </div>
      <Footer />
    </>
  );
};

export default ClientDashboard;