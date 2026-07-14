import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useClientAuth } from '../context/ClientAuthContext';
import { getClientProfile } from '../services/api';
import Navbar from '../components/Layout/Navbar';
import Footer from '../components/Layout/Footer';
import { toast } from 'react-hot-toast';
import {
  User,
  Mail,
  Phone,
  Calendar,
  Home,
  TrendingUp,
  Coins,
  Landmark,
  Wallet,
  Briefcase,
  GraduationCap,
  UserCheck,
  ShieldCheck,
  LogOut,
  RefreshCw,
  Edit,
  Plus,
  Loader2,
  ArrowRight,
  Sparkles,
  BarChart3,
  PiggyBank,
  CreditCard,
  Building2,
  AlertCircle,
  CheckCircle2,
  XCircle,
  BrainCircuit,
  Lightbulb,
  Target
} from 'lucide-react';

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
      // ✅ Fixed: Get asset values from nested assets object
      const assets = client.assets || {};
      
      const predictionData = {
        age: Number(client.age) || 30,
        active_income: Number(client.activeIncome) || 0,
        passive_income: Number(client.passiveIncome) || 0,
        annual_income: Number(client.annualIncome) || 0,
        total_net_worth: Number(client.totalNetWorth) || 0,
        investment_amount: Number(client.investmentAmount) || 0,
        debt_loan_amount: Number(client.debtLoanAmount) || 0,
        asset_real_estate: Number(assets.realEstate) || 0,
        asset_equity: Number(assets.equity) || 0,
        asset_alternatives: Number(assets.alternatives) || 0,
        asset_fixed_income: Number(assets.fixedIncomeAndCash) || 0,
        education_level: String(client.educationLevel || 'Graduate'),
        professional_qualification: String(client.professionalQualification || 'None'),
        occupation: String(client.occupation || 'Professional'),
        client_type: String(client.clientType || 'Retail'),
        cash_flow_status: String(client.cashFlowStatus || 'neutral'),
        income_types: Array.isArray(client.incomeTypes) ? client.incomeTypes : []
      };

      console.log('📤 Sending prediction data:', predictionData);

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
        <div className="min-h-screen flex items-center justify-center pt-[80px] bg-[#F6F6F2]">
          <div className="text-center">
            <Loader2 className="w-12 h-12 text-[#4D5324] animate-spin mx-auto" />
            <p className="mt-4 font-sans text-[#191919]/60">Loading your dashboard...</p>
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
        <div className="min-h-screen pt-[80px] flex items-center justify-center bg-[#F6F6F2]">
          <div className="text-center">
            <p className="font-sans text-[#191919]/60">No client data found</p>
            <button
              onClick={() => navigate('/client-login')}
              className="mt-4 px-6 py-2.5 bg-[#4D5324] text-white rounded-xl font-sans font-semibold hover:bg-[#3d421e] transition-all hover:shadow-lg"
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

  // ✅ Fixed: Get asset values from nested assets object
  const assets = client.assets || {};
  const totalAssets = (assets.realEstate || 0) + (assets.equity || 0) + (assets.alternatives || 0) + (assets.fixedIncomeAndCash || 0);

  const getCashFlowDisplay = (status) => {
    if (!status) return 'N/A';
    const labels = {
      positive: 'Positive',
      neutral: 'Neutral',
      negative: 'Negative'
    };
    return labels[status] || status;
  };

  const getCashFlowColor = (status) => {
    if (!status) return 'bg-[#191919]/10 text-[#191919]';
    const colors = {
      positive: 'bg-[#4D5324]/10 text-[#4D5324]',
      neutral: 'bg-yellow-100 text-yellow-800',
      negative: 'bg-red-100 text-red-800'
    };
    return colors[status] || 'bg-[#191919]/10 text-[#191919]';
  };

  // ✅ Fixed PredictionCard with Lucide icons
  const PredictionCard = () => {
    if (predicting) {
      return (
        <div className="bg-white rounded-2xl shadow-sm border border-[#191919]/5 p-6 sticky top-[100px]">
          <div className="flex items-center justify-center py-8">
            <div className="text-center">
              <Loader2 className="w-12 h-12 text-[#4D5324] animate-spin mx-auto" />
              <p className="mt-4 font-sans text-[#191919]/60">Analyzing your financial profile...</p>
            </div>
          </div>
        </div>
      );
    }

    if (predictionError) {
      return (
        <div className="bg-white rounded-2xl shadow-sm border border-[#191919]/5 p-6 sticky top-[100px]">
          <div className="text-center py-4">
            <div className="w-12 h-12 rounded-full bg-red-100 flex items-center justify-center mx-auto mb-3">
              <XCircle className="w-6 h-6 text-red-500" />
            </div>
            <h3 className="font-serif text-xl text-[#191919]">Unable to Generate</h3>
            <p className="font-sans text-sm text-[#191919]/60 mt-2">{predictionError}</p>
            <button
              onClick={handlePrediction}
              className="mt-4 px-6 py-2.5 bg-[#4D5324] text-white rounded-xl font-sans font-semibold hover:bg-[#3d421e] transition-all hover:shadow-lg"
            >
              Try Again
            </button>
          </div>
        </div>
      );
    }

    if (!prediction) {
      return (
        <div className="bg-white rounded-2xl shadow-sm border border-[#191919]/5 p-6 sticky top-[100px]">
          <div className="text-center py-4">
            <div className="w-16 h-16 rounded-2xl bg-[#4D5324]/10 flex items-center justify-center mx-auto mb-3">
              <BrainCircuit className="w-8 h-8 text-[#4D5324]" />
            </div>
            <h3 className="font-serif text-xl text-[#191919]">AI Recommendation</h3>
            <p className="font-sans text-sm text-[#191919]/60 mt-2">
              Get personalized investment recommendations based on your profile
            </p>
            <button
              onClick={handlePrediction}
              disabled={predicting}
              className="mt-4 px-6 py-2.5 bg-[#4D5324] text-white rounded-xl font-sans font-semibold hover:bg-[#3d421e] transition-all hover:shadow-lg disabled:opacity-50 disabled:cursor-not-allowed inline-flex items-center gap-2"
            >
              <Sparkles size={18} />
              Get Recommendation
            </button>
          </div>
        </div>
      );
    }

    const confidencePercent = (prediction.confidence * 100).toFixed(1);
    const confidenceColor = 
      prediction.confidence > 0.8 ? 'text-[#4D5324]' :
      prediction.confidence > 0.6 ? 'text-yellow-600' : 'text-red-600';

    return (
      <div className="bg-white rounded-2xl shadow-sm border border-[#191919]/5 p-6 sticky top-[100px]">
        <div className="flex items-start justify-between mb-4">
          <div>
            <h3 className="font-serif text-xl text-[#191919] flex items-center gap-2">
              <Target size={20} className="text-[#4D5324]" />
              Your Risk Profile
            </h3>
            <p className="font-sans text-xs text-[#191919]/40 mt-1">
              AI-powered analysis
            </p>
          </div>
          <div className="text-right">
            <span className={`font-sans text-sm font-semibold ${confidenceColor}`}>
              {confidencePercent}%
            </span>
            <p className="font-sans text-[10px] text-[#191919]/40">confidence</p>
          </div>
        </div>

        <div className="p-4 bg-[#4D5324]/5 rounded-xl border border-[#4D5324]/10">
          <div className="flex items-start gap-3">
            <Lightbulb className="w-5 h-5 text-[#4D5324] shrink-0 mt-0.5" />
            <div>
              <p className="font-serif text-lg text-[#191919] font-semibold">
                {prediction.prediction}
              </p>
              {prediction.recommendation && (
                <p className="font-sans text-sm text-[#191919]/70 mt-2 leading-relaxed">
                  {prediction.recommendation}
                </p>
              )}
            </div>
          </div>
        </div>

        {prediction.probabilities && (
          <div className="mt-4">
            <p className="font-sans text-xs text-[#191919]/40 mb-2">Probability Distribution</p>
            <div className="space-y-1.5">
              {Object.entries(prediction.probabilities).map(([key, value]) => {
                const percentage = (value * 100).toFixed(1);
                const barColor = 
                  parseFloat(percentage) > 60 ? 'bg-[#4D5324]' :
                  parseFloat(percentage) > 30 ? 'bg-yellow-500' : 'bg-red-400';
                
                return (
                  <div key={key} className="flex items-center gap-2">
                    <span className="font-sans text-xs text-[#191919]/60 w-24 truncate">{key}</span>
                    <div className="flex-1 h-2 bg-[#191919]/10 rounded-full overflow-hidden">
                      <div 
                        className={`h-full ${barColor} rounded-full transition-all duration-700`}
                        style={{ width: `${percentage}%` }}
                      />
                    </div>
                    <span className="font-sans text-xs text-[#191919]/40 w-12 text-right">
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
          className="mt-4 w-full px-4 py-2.5 bg-[#191919] text-white rounded-xl font-sans font-semibold hover:bg-black transition-all hover:shadow-lg disabled:opacity-50 disabled:cursor-not-allowed inline-flex items-center justify-center gap-2"
        >
          {predicting ? (
            <>
              <Loader2 size={16} className="animate-spin" />
              Analyzing...
            </>
          ) : (
            <>
              <RefreshCw size={16} />
              Refresh Analysis
            </>
          )}
        </button>
      </div>
    );
  };

  return (
    <>
      <Navbar />
      <div className="min-h-screen bg-[#F6F6F2] pt-[80px] pb-12">
        <div className="container-custom max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Header */}
          <div className="bg-[#191919] rounded-2xl p-6 md:p-8 mb-8 text-white relative overflow-hidden">
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(77,83,36,0.1),transparent_50%)]" />
            <div className="relative z-10 flex flex-wrap items-center justify-between gap-4">
              <div>
                <div className="flex items-center gap-3 mb-1">
                  <div className="w-10 h-10 rounded-xl bg-[#4D5324]/20 flex items-center justify-center">
                    <User className="w-5 h-5 text-[#4D5324]" />
                  </div>
                  <div>
                    <h1 className="font-serif text-2xl md:text-3xl tracking-tight">
                      Welcome, {client.name}!
                    </h1>
                    <p className="font-sans text-[#AAA] text-sm mt-0.5">
                      {client.clientType || 'Client'} • Status: {client.status}
                    </p>
                  </div>
                </div>
              </div>
              <div className="flex gap-3 flex-wrap">
                <button
                  onClick={handleRefresh}
                  disabled={refreshing}
                  className="px-4 py-2 bg-white/10 text-white rounded-xl font-sans font-semibold hover:bg-white/20 transition-colors disabled:opacity-50 inline-flex items-center gap-2"
                >
                  {refreshing ? <Loader2 size={16} className="animate-spin" /> : <RefreshCw size={16} />}
                  {refreshing ? 'Refreshing...' : 'Refresh'}
                </button>
                <button
                  onClick={handleLogout}
                  className="px-4 py-2 bg-red-600/80 text-white rounded-xl font-sans font-semibold hover:bg-red-700 transition-colors inline-flex items-center gap-2"
                >
                  <LogOut size={16} />
                  Logout
                </button>
              </div>
            </div>
          </div>

          {/* Stats Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-[#191919]/5">
              <p className="font-sans text-[10px] font-semibold text-[#191919]/40 uppercase tracking-wider">Status</p>
              <p className="font-serif text-xl text-[#191919] mt-1">{client.status}</p>
            </div>
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-[#191919]/5">
              <p className="font-sans text-[10px] font-semibold text-[#191919]/40 uppercase tracking-wider">Profile Status</p>
              <p className="font-serif text-xl text-[#191919] mt-1">
                {isProfileComplete ? 'Complete' : 'Incomplete'}
              </p>
            </div>
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-[#191919]/5">
              <p className="font-sans text-[10px] font-semibold text-[#191919]/40 uppercase tracking-wider">Total Annual Income</p>
              <p className="font-serif text-xl text-[#191919] mt-1">
                ₹{(client.annualIncome || 0).toLocaleString()}
              </p>
            </div>
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-[#191919]/5">
              <p className="font-sans text-[10px] font-semibold text-[#191919]/40 uppercase tracking-wider">Net Worth</p>
              <p className="font-serif text-xl text-[#191919] mt-1">
                ₹{(client.totalNetWorth || 0).toLocaleString()}
              </p>
            </div>
          </div>

          {/* Profile Complete Warning */}
          {!isProfileComplete && (
            <div className="bg-[#4D5324]/5 border border-[#4D5324]/10 rounded-2xl p-6 mb-8">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-start gap-3">
                  <AlertCircle className="w-5 h-5 text-[#4D5324] shrink-0 mt-0.5" />
                  <div>
                    <h3 className="font-sans font-bold text-[#191919]">Complete Your Profile</h3>
                    <p className="font-sans text-sm text-[#191919]/60">
                      Please complete your financial profile to access AI-powered recommendations.
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => navigate('/client-profile/complete')}
                  className="px-6 py-2.5 bg-[#4D5324] text-white rounded-xl font-sans font-semibold hover:bg-[#3d421e] transition-all hover:shadow-lg inline-flex items-center gap-2"
                >
                  Complete Profile Now
                  <ArrowRight size={16} />
                </button>
              </div>
            </div>
          )}

          {/* Main Content - Two Column Layout */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Left Column - Profile & Investment Summary */}
            <div className="lg:col-span-2 space-y-6">
              {/* Profile Card */}
              <div className="bg-white rounded-2xl shadow-sm border border-[#191919]/5 p-6">
                <div className="flex items-center justify-between mb-6">
                  <h2 className="font-serif text-xl text-[#191919] flex items-center gap-2">
                    <User size={20} className="text-[#4D5324]" />
                    Your Profile
                  </h2>
                  <button
                    onClick={() => navigate('/client-profile/edit')}
                    className="px-4 py-2 bg-[#F6F6F2] text-[#191919] rounded-xl font-sans font-semibold hover:bg-[#191919]/10 transition-all text-sm inline-flex items-center gap-2"
                  >
                    <Edit size={14} />
                    Edit Profile
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <p className="font-sans text-[10px] font-semibold text-[#191919]/40 uppercase tracking-wider">Full Name</p>
                    <p className="font-sans text-[#191919] font-medium mt-1">{client.name}</p>
                  </div>
                  <div>
                    <p className="font-sans text-[10px] font-semibold text-[#191919]/40 uppercase tracking-wider">Email</p>
                    <p className="font-sans text-[#191919] font-medium mt-1">{client.email}</p>
                  </div>
                  <div>
                    <p className="font-sans text-[10px] font-semibold text-[#191919]/40 uppercase tracking-wider">Phone</p>
                    <p className="font-sans text-[#191919] font-medium mt-1">{client.phone}</p>
                  </div>
                  <div>
                    <p className="font-sans text-[10px] font-semibold text-[#191919]/40 uppercase tracking-wider">Preferred Contact Time</p>
                    <p className="font-sans text-[#191919] font-medium mt-1">{client.preferredContactTime || 'Not specified'}</p>
                  </div>
                  
                  {isProfileComplete && (
                    <>
                      <div>
                        <p className="font-sans text-[10px] font-semibold text-[#191919]/40 uppercase tracking-wider">Age</p>
                        <p className="font-sans text-[#191919] font-medium mt-1">{client.age || 'N/A'}</p>
                      </div>
                      <div>
                        <p className="font-sans text-[10px] font-semibold text-[#191919]/40 uppercase tracking-wider">Client Type</p>
                        <p className="font-sans text-[#191919] font-medium mt-1">{client.clientType || 'Not set'}</p>
                      </div>
                      <div>
                        <p className="font-sans text-[10px] font-semibold text-[#191919]/40 uppercase tracking-wider">Education</p>
                        <p className="font-sans text-[#191919] font-medium mt-1">{client.educationLevel || 'N/A'}</p>
                      </div>
                      <div>
                        <p className="font-sans text-[10px] font-semibold text-[#191919]/40 uppercase tracking-wider">Qualification</p>
                        <p className="font-sans text-[#191919] font-medium mt-1">{client.professionalQualification || 'N/A'}</p>
                      </div>
                      <div>
                        <p className="font-sans text-[10px] font-semibold text-[#191919]/40 uppercase tracking-wider">Occupation</p>
                        <p className="font-sans text-[#191919] font-medium mt-1">{client.occupation || 'N/A'}</p>
                      </div>
                      <div>
                        <p className="font-sans text-[10px] font-semibold text-[#191919]/40 uppercase tracking-wider">Cash Flow</p>
                        <p className="font-sans text-[#191919] font-medium mt-1">
                          {client.cashFlowStatus ? (
                            <span className={`px-3 py-1 rounded-full text-xs font-semibold inline-block ${getCashFlowColor(client.cashFlowStatus)}`}>
                              {getCashFlowDisplay(client.cashFlowStatus)}
                            </span>
                          ) : 'N/A'}
                        </p>
                      </div>
                      <div>
                        <p className="font-sans text-[10px] font-semibold text-[#191919]/40 uppercase tracking-wider">Active Income</p>
                        <p className="font-sans text-[#191919] font-medium mt-1">₹{(client.activeIncome || 0).toLocaleString()}</p>
                      </div>
                      <div>
                        <p className="font-sans text-[10px] font-semibold text-[#191919]/40 uppercase tracking-wider">Passive Income</p>
                        <p className="font-sans text-[#191919] font-medium mt-1">₹{(client.passiveIncome || 0).toLocaleString()}</p>
                      </div>
                    </>
                  )}
                </div>
              </div>

              {/* Investment Summary Card */}
              {isProfileComplete && (
                <div className="bg-white rounded-2xl shadow-sm border border-[#191919]/5 p-6">
                  <h2 className="font-serif text-xl text-[#191919] mb-4 flex items-center gap-2">
                    <BarChart3 size={20} className="text-[#4D5324]" />
                    Investment Summary
                  </h2>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <div className="p-3 bg-[#F6F6F2] rounded-xl">
                      <p className="font-sans text-[10px] text-[#191919]/40">Real Estate</p>
                      <p className="font-sans font-bold text-[#191919]">
                        ₹{(assets.realEstate || 0).toLocaleString()}
                      </p>
                    </div>
                    <div className="p-3 bg-[#F6F6F2] rounded-xl">
                      <p className="font-sans text-[10px] text-[#191919]/40">Equity</p>
                      <p className="font-sans font-bold text-[#191919]">
                        ₹{(assets.equity || 0).toLocaleString()}
                      </p>
                    </div>
                    <div className="p-3 bg-[#F6F6F2] rounded-xl">
                      <p className="font-sans text-[10px] text-[#191919]/40">Alternatives</p>
                      <p className="font-sans font-bold text-[#191919]">
                        ₹{(assets.alternatives || 0).toLocaleString()}
                      </p>
                    </div>
                    <div className="p-3 bg-[#F6F6F2] rounded-xl">
                      <p className="font-sans text-[10px] text-[#191919]/40">Fixed Income</p>
                      <p className="font-sans font-bold text-[#191919]">
                        ₹{(assets.fixedIncomeAndCash || 0).toLocaleString()}
                      </p>
                    </div>
                  </div>
                  <div className="mt-4 pt-4 border-t-2 border-[#4D5324] flex justify-between">
                    <span className="font-sans font-bold text-[#191919]">Total Investments</span>
                    <span className="font-sans font-bold text-[#4D5324]">
                      ₹{totalAssets.toLocaleString()}
                    </span>
                  </div>

                  <div className="mt-4 pt-4 border-t border-[#191919]/10 grid grid-cols-2 gap-4">
                    <div>
                      <p className="font-sans text-[10px] text-[#191919]/40">Total Annual Income</p>
                      <p className="font-sans font-bold text-[#191919]">₹{(client.annualIncome || 0).toLocaleString()}</p>
                    </div>
                    <div>
                      <p className="font-sans text-[10px] text-[#191919]/40">Cash Flow Status</p>
                      <p className="font-sans font-bold">
                        {client.cashFlowStatus ? (
                          <span className={`px-3 py-1 rounded-full text-xs font-semibold inline-block ${getCashFlowColor(client.cashFlowStatus)}`}>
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