import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  getAllClients, deleteClient, approveLead, exportClientsCSV,
  getRegistrationRequests, approveRegistrationRequest, rejectRegistrationRequest
} from '../services/api';
import AnimatedSection from '../components/UI/AnimatedSection';
import { generateAllClientsPDF, generateCorporateClientPDF, generateCorporateClientExcel } from '../utils/pdfGenerator';
import { toast } from 'react-hot-toast';
import {
  Users,
  UserPlus,
  LogOut,
  FileText,
  Download,
  Search,
  Filter,
  Eye,
  CheckCircle,
  Clock,
  Calendar,
  UserCheck,
  Trash2,
  ChevronRight,
  Loader2,
  BarChart3,
  ShieldCheck,
  RefreshCw,
  Target,
  Sparkles,
  TrendingUp,
  Shield,
  Calculator,
  Activity,
  Wallet,
  Building2,
  User as UserIcon,
  Bell,
  X,
  UserCog,
  CheckCircle2,
  XCircle,
  AlertTriangle
} from 'lucide-react';

const ML_API_URL = import.meta.env.VITE_ML_API_URL || 'https://poseidon-ml-syu2.onrender.com';

// Risk profile color mapping
const riskColors = {
  'Conservative': 'bg-blue-100 text-blue-800 border-blue-200',
  'Moderately Conservative': 'bg-teal-100 text-teal-800 border-teal-200',
  'Moderate': 'bg-yellow-100 text-yellow-800 border-yellow-200',
  'Moderately Aggressive': 'bg-orange-100 text-orange-800 border-orange-200',
  'Aggressive': 'bg-red-100 text-red-800 border-red-200',
};

const riskIcons = {
  'Conservative': Shield,
  'Moderately Conservative': ShieldCheck,
  'Moderate': Target,
  'Moderately Aggressive': TrendingUp,
  'Aggressive': Sparkles,
};

// ============ RISK CAPACITY FORMULAS ============
const calculateRiskCapacity = (client) => {
  const assets = client.assets || {};
  const activeIncome = Number(client.activeIncome) || 0;
  const passiveIncome = Number(client.passiveIncome) || 0;
  const totalIncome = activeIncome + passiveIncome;
  const netDebtYearly = Number(client.debtLoanAmount) || 0;
  const netWorth = Number(client.totalNetWorth) || 1;
  const realEstate = Number(assets.realEstate) || 0;
  const equity = Number(assets.equity) || 0;
  const alternatives = Number(assets.alternatives) || 0;
  const cash = Number(assets.fixedIncomeAndCash) || 0;
  const liquidAssets = equity + alternatives + cash;
  const annualLivingExpenses = netDebtYearly + (totalIncome * 0.5);

  const weight1 = 0.30, weight2 = 0.25, weight3 = 0.25, weight4 = 0.20;
  const liquidToNetWorth = netWorth > 0 ? liquidAssets / netWorth : 0;
  const passiveToTotal = totalIncome > 0 ? passiveIncome / totalIncome : 0;
  const debtBurden = totalIncome > 0 ? 1 - (netDebtYearly / totalIncome) : 1;
  const solvencyCushion = (netDebtYearly * 5) > 0 ? netWorth / (netDebtYearly * 5) : (netWorth > 0 ? 10 : 0);
  
  const compositeScore = 
    (weight1 * Math.min(liquidToNetWorth, 1)) +
    (weight2 * passiveToTotal) +
    (weight3 * Math.max(debtBurden, 0)) +
    (weight4 * Math.min(solvencyCushion / 10, 1));

  const survivalRunway = (annualLivingExpenses - passiveIncome) > 0 
    ? liquidAssets / (annualLivingExpenses - passiveIncome)
    : (liquidAssets > 0 ? 99 : 0);

  const liquidToIncomeRatio = totalIncome > 0 ? liquidAssets / totalIncome : 0;
  const passiveCoverage = netDebtYearly > 0 ? passiveIncome / netDebtYearly : (passiveIncome > 0 ? 99 : 0);

  let capacityLevel, capacityColor, capacityBg;
  if (compositeScore >= 0.7) {
    capacityLevel = 'High';
    capacityColor = 'text-[#4D5324]';
    capacityBg = 'bg-[#4D5324]/10';
  } else if (compositeScore >= 0.4) {
    capacityLevel = 'Moderate';
    capacityColor = 'text-yellow-600';
    capacityBg = 'bg-yellow-100';
  } else {
    capacityLevel = 'Low';
    capacityColor = 'text-red-600';
    capacityBg = 'bg-red-100';
  }

  return { compositeScore, survivalRunway, liquidToIncomeRatio, passiveCoverage, liquidAssets, capacityLevel, capacityColor, capacityBg };
};

// ─── Registration Requests Modal ─────────────────────────────────────────────
const RegistrationRequestsModal = ({ requests, onClose, onApprove, onReject }) => {
  const [rejectingId, setRejectingId] = useState(null);
  const [rejectReason, setRejectReason] = useState('');
  const [actionLoading, setActionLoading] = useState({});

  const handleApprove = async (id) => {
    setActionLoading(prev => ({ ...prev, [id]: 'approving' }));
    try {
      await onApprove(id);
    } finally {
      setActionLoading(prev => ({ ...prev, [id]: null }));
    }
  };

  const handleReject = async (id) => {
    setActionLoading(prev => ({ ...prev, [id]: 'rejecting' }));
    try {
      await onReject(id, rejectReason);
      setRejectingId(null);
      setRejectReason('');
    } finally {
      setActionLoading(prev => ({ ...prev, [id]: null }));
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ backdropFilter: 'blur(4px)', backgroundColor: 'rgba(25,25,25,0.6)' }}>
      <div
        className="bg-white rounded-2xl shadow-2xl w-full max-w-lg max-h-[80vh] flex flex-col"
        style={{ animation: 'slideUp 0.25s ease-out' }}
      >
        {/* Modal header */}
        <div className="flex items-center justify-between px-6 py-5 border-b border-[#191919]/10">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-orange-100 flex items-center justify-center">
              <UserCog className="w-5 h-5 text-orange-600" />
            </div>
            <div>
              <h2 className="font-serif text-xl text-[#191919]">Registration Requests</h2>
              <p className="font-sans text-xs text-[#191919]/50">{requests.length} pending approval</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-lg bg-[#F6F6F2] flex items-center justify-center text-[#191919]/50 hover:text-[#191919] hover:bg-[#191919]/10 transition-all"
          >
            <X size={16} />
          </button>
        </div>

        {/* Request list */}
        <div className="flex-1 overflow-y-auto p-6 space-y-4">
          {requests.length === 0 ? (
            <div className="text-center py-8">
              <CheckCircle2 className="w-12 h-12 text-[#4D5324] mx-auto mb-3 opacity-50" />
              <p className="font-sans text-[#191919]/50">No pending registration requests</p>
            </div>
          ) : (
            requests.map((req) => (
              <div key={req.id} className="bg-[#F6F6F2] rounded-xl p-4 border border-[#191919]/5">
                {/* Request info */}
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <p className="font-sans font-semibold text-[#191919] text-sm">{req.email}</p>
                    <p className="font-sans text-xs text-[#191919]/50 mt-0.5">
                      Requested {new Date(req.created_at).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })}
                    </p>
                  </div>
                  <span className="inline-flex items-center gap-1 px-2 py-1 bg-yellow-100 text-yellow-700 rounded-full text-[10px] font-bold">
                    <span className="w-1.5 h-1.5 rounded-full bg-yellow-500 animate-pulse" />
                    Pending
                  </span>
                </div>

                {/* Reject reason input (shown when rejecting this item) */}
                {rejectingId === req.id ? (
                  <div className="mb-3">
                    <label className="block font-sans text-xs font-semibold text-[#191919]/70 mb-1">Rejection Reason (optional)</label>
                    <textarea
                      value={rejectReason}
                      onChange={e => setRejectReason(e.target.value)}
                      placeholder="e.g. Incomplete lead information, duplicate account..."
                      rows={2}
                      className="w-full px-3 py-2 bg-white border border-red-200 rounded-lg font-sans text-sm text-[#191919] placeholder:text-[#191919]/30 focus:ring-2 focus:ring-red-300 focus:border-transparent transition-all resize-none"
                    />
                    <div className="flex gap-2 mt-2">
                      <button
                        onClick={() => handleReject(req.id)}
                        disabled={!!actionLoading[req.id]}
                        className="flex-1 py-2 bg-red-500 text-white rounded-lg font-sans font-bold text-xs hover:bg-red-600 transition-all disabled:opacity-50 flex items-center justify-center gap-1"
                      >
                        {actionLoading[req.id] === 'rejecting' ? <Loader2 size={12} className="animate-spin" /> : <XCircle size={12} />}
                        Confirm Reject
                      </button>
                      <button
                        onClick={() => { setRejectingId(null); setRejectReason(''); }}
                        className="px-4 py-2 bg-white border border-[#191919]/20 text-[#191919] rounded-lg font-sans font-semibold text-xs hover:bg-[#F6F6F2] transition-all"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                ) : (
                  /* Action buttons */
                  <div className="flex gap-2">
                    <button
                      onClick={() => handleApprove(req.id)}
                      disabled={!!actionLoading[req.id]}
                      className="flex-1 py-2.5 bg-[#4D5324] text-white rounded-xl font-sans font-bold text-xs hover:bg-[#3d421e] transition-all disabled:opacity-50 flex items-center justify-center gap-1.5 shadow-sm hover:shadow-md"
                    >
                      {actionLoading[req.id] === 'approving' ? (
                        <><Loader2 size={13} className="animate-spin" /> Approving...</>
                      ) : (
                        <><CheckCircle2 size={13} /> Approve</>  
                      )}
                    </button>
                    <button
                      onClick={() => setRejectingId(req.id)}
                      disabled={!!actionLoading[req.id]}
                      className="flex-1 py-2.5 bg-red-50 text-red-600 border border-red-200 rounded-xl font-sans font-bold text-xs hover:bg-red-100 transition-all disabled:opacity-50 flex items-center justify-center gap-1.5"
                    >
                      <XCircle size={13} /> Reject
                    </button>
                  </div>
                )}
              </div>
            ))
          )}
        </div>

        <div className="px-6 py-4 border-t border-[#191919]/10">
          <button onClick={onClose} className="w-full py-3 bg-[#F6F6F2] text-[#191919] font-sans font-semibold rounded-xl hover:bg-[#191919]/10 transition-all text-sm">
            Close
          </button>
        </div>
      </div>

      <style>{`
        @keyframes slideUp {
          from { opacity: 0; transform: translateY(20px) scale(0.97); }
          to { opacity: 1; transform: translateY(0) scale(1); }
        }
      `}</style>
    </div>
  );
};

// ─────────────────────────────────────────────────────────────────────────────

const AdminDashboard = () => {
  const navigate = useNavigate();
  const { logout } = useAuth();
  const [clients, setClients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [filterType, setFilterType] = useState('all');
  const [isExportingCSV, setIsExportingCSV] = useState(false);
  const [clientPredictions, setClientPredictions] = useState({});
  const [predictingClients, setPredictingClients] = useState({});

  // ── Registration request state ──
  const [registrationRequests, setRegistrationRequests] = useState([]);
  const [showRegModal, setShowRegModal] = useState(false);
  const [prevRequestCount, setPrevRequestCount] = useState(0);
  const pollRegRef = useRef(null);

  const fetchRegistrationRequests = useCallback(async () => {
    try {
      const data = await getRegistrationRequests();
      const requests = data.data || [];
      setRegistrationRequests(requests);
      // Show notification if new requests arrived
      if (requests.length > prevRequestCount && prevRequestCount >= 0) {
        const newCount = requests.length - prevRequestCount;
        if (prevRequestCount >= 0 && newCount > 0) {
          toast(
            `🔔 ${newCount} new registration request${newCount > 1 ? 's' : ''} awaiting approval`,
            { duration: 5000, icon: '👤' }
          );
        }
      }
      setPrevRequestCount(requests.length);
    } catch (err) {
      // silently ignore — might be network error
    }
  }, [prevRequestCount]);

  useEffect(() => {
    fetchClients();
    fetchRegistrationRequests();
    // Poll every 10 seconds
    pollRegRef.current = setInterval(fetchRegistrationRequests, 10000);
    return () => clearInterval(pollRegRef.current);
  }, []);

  const handleApproveRegistration = async (id) => {
    try {
      await approveRegistrationRequest(id);
      toast.success('✅ Registration approved! Client can now login.');
      setRegistrationRequests(prev => prev.filter(r => r.id !== id));
      setPrevRequestCount(prev => Math.max(0, prev - 1));
      fetchClients(); // refresh client list
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to approve registration');
      throw error;
    }
  };

  const handleRejectRegistration = async (id, reason) => {
    try {
      await rejectRegistrationRequest(id, reason);
      toast.success('Registration request rejected.');
      setRegistrationRequests(prev => prev.filter(r => r.id !== id));
      setPrevRequestCount(prev => Math.max(0, prev - 1));
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to reject registration');
      throw error;
    }
  };




  useEffect(() => {
    if (clients.length > 0) {
      const activeRetailClients = clients.filter(c => c.status === 'Active' && c.clientType !== 'Corporate');
      activeRetailClients.forEach(client => {
        if (!clientPredictions[client.id] && !predictingClients[client.id]) {
          fetchPredictionForClient(client);
        }
      });
    }
  }, [clients]);

  const fetchClients = async () => {
    try {
      const response = await getAllClients();
      setClients(response.data || []);
    } catch (error) {
      console.error('Error fetching clients:', error);
      if (error.response?.status === 401) {
        navigate('/admin-login');
      }
    } finally {
      setLoading(false);
    }
  };

  const fetchPredictionForClient = async (client) => {
    setPredictingClients(prev => ({ ...prev, [client.id]: true }));
    
    try {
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

      const response = await fetch(`${ML_API_URL}/api/ml/predict`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(predictionData),
      });

      const result = await response.json();
      
      if (result.success && result.prediction) {
        setClientPredictions(prev => ({
          ...prev,
          [client.id]: result
        }));
      }
    } catch (error) {
      console.error(`Prediction failed for client ${client.id}:`, error);
    } finally {
      setPredictingClients(prev => ({ ...prev, [client.id]: false }));
    }
  };

  const handleDelete = async (id, name) => {
    if (window.confirm(`Are you sure you want to delete ${name}?`)) {
      try {
        await deleteClient(id);
        setClients(clients.filter(client => client.id !== id));
        setClientPredictions(prev => {
          const updated = { ...prev };
          delete updated[id];
          return updated;
        });
        toast.success('Client deleted successfully');
      } catch (error) {
        console.error('Error deleting client:', error);
        toast.error('Failed to delete client');
      }
    }
  };

  const handleApprove = async (id, name) => {
    if (window.confirm(`Approve ${name} for registration?`)) {
      try {
        await approveLead(id);
        toast.success(`${name} has been approved for registration`);
        fetchClients();
      } catch (error) {
        console.error('Error approving lead:', error);
        toast.error(error.response?.data?.message || 'Failed to approve lead');
      }
    }
  };

  const handleExportAll = () => {
    if (clients.length === 0) {
      toast.error('No clients to export!');
      return;
    }
    generateAllClientsPDF(clients);
  };

  const handleExportCSV = async () => {
    if (clients.length === 0) {
      toast.error('No clients to export!');
      return;
    }
    
    try {
      setIsExportingCSV(true);
      const blob = await exportClientsCSV();
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `clients_${new Date().toISOString().split('T')[0]}.csv`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
      toast.success(`Exported ${clients.length} clients to CSV`);
    } catch (error) {
      console.error('Failed to export CSV:', error);
      toast.error(error.response?.data?.message || 'Failed to export CSV. Please try again.');
    } finally {
      setIsExportingCSV(false);
    }
  };

  const handleDownloadCorporatePDF = (client) => {
    generateCorporateClientPDF(client);
    toast.success('Financial report downloaded!');
  };

  const getStatusColor = (status) => {
    const colors = {
      'Pending': 'bg-[#191919]/10 text-[#191919]',
      'Scheduled': 'bg-blue-100 text-blue-800',
      'Registered': 'bg-purple-100 text-purple-800',
      'Active': 'bg-[#4D5324]/10 text-[#4D5324]'
    };
    return colors[status] || 'bg-[#191919]/10 text-[#191919]';
  };

  const handleDownloadCorporateExcel = async (client) => {
    try {
      await generateCorporateClientExcel(client);
      toast.success('Excel downloaded!');
    } catch (error) {
      toast.error('Failed to generate Excel');
    }
  };

  const getStatusBadge = (status) => {
    const labels = {
      'Pending': 'Pending',
      'Scheduled': 'Scheduled',
      'Registered': 'Registered',
      'Active': 'Active'
    };
    return labels[status] || status;
  };

  const getStatusIcon = (status) => {
    const icons = {
      'Pending': Clock,
      'Scheduled': Calendar,
      'Registered': UserCheck,
      'Active': CheckCircle
    };
    return icons[status] || Clock;
  };

  const filteredClients = clients.filter(client => {
    const matchesSearch =
      (client.name || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
      (client.panCardNumber || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
      (client.email || '').toLowerCase().includes(searchTerm.toLowerCase());

    const matchesFilter =
      filterStatus === 'all' ||
      (client.status || '').toLowerCase() === filterStatus;

    const matchesType =
      filterType === 'all' ||
      (client.clientType === 'Corporate' ? 'corporate' : 'retail') === filterType;

    return matchesSearch && matchesFilter && matchesType;
  });

  const stats = {
    total: clients.length,
    pending: clients.filter(c => c.status === 'Pending').length,
    scheduled: clients.filter(c => c.status === 'Scheduled').length,
    registered: clients.filter(c => c.status === 'Registered').length,
    active: clients.filter(c => c.status === 'Active').length
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center pt-[80px] bg-[#F6F6F2]">
        <div className="text-center">
          <Loader2 className="w-12 h-12 text-[#4D5324] animate-spin mx-auto" />
          <p className="mt-4 font-sans text-[#191919]/60">Loading clients...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="pt-[80px] min-h-screen bg-[#F6F6F2]">
      {/* Header */}
      <header className="bg-[#191919] text-white py-16 px-6 relative">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(77,83,36,0.1),transparent_50%)]" />
        <div className="max-w-7xl mx-auto relative z-10">
          <div className="flex justify-between items-center flex-wrap gap-4">
            <div>
              <span className="inline-block px-3 py-1 bg-[#4D5324] text-white text-[10px] font-bold uppercase tracking-[0.2em] rounded mb-4">
                Admin Panel
              </span>
              <h1 className="font-serif text-3xl md:text-4xl tracking-tight">Admin Dashboard</h1>
              <p className="font-sans text-[#AAA] mt-2">Manage all clients and their AI-powered risk profiles</p>
            </div>
            <div className="flex gap-3 flex-wrap">
              {/* Registration Requests Bell */}
              <button
                onClick={() => setShowRegModal(true)}
                className="relative px-4 py-2.5 bg-orange-500 text-white rounded-xl font-sans font-semibold text-sm hover:bg-orange-600 transition-all hover:shadow-lg flex items-center gap-2"
              >
                <Bell size={16} />
                Registrations
                {registrationRequests.length > 0 && (
                  <span className="absolute -top-2 -right-2 min-w-[22px] h-[22px] px-1 bg-red-500 text-white text-[11px] font-black rounded-full flex items-center justify-center border-2 border-[#191919] animate-bounce">
                    {registrationRequests.length}
                  </span>
                )}
              </button>
              <button onClick={() => navigate('/corporate-comparison')} className="px-4 py-2.5 bg-blue-600 text-white rounded-xl font-sans font-semibold text-sm hover:bg-blue-700 transition-all hover:shadow-lg flex items-center gap-2">
                <BarChart3 size={16} /> Comparison
              </button>
              <button onClick={handleExportAll} className="px-4 py-2.5 bg-red-600 text-white rounded-xl font-sans font-semibold text-sm hover:bg-red-700 transition-all hover:shadow-lg flex items-center gap-2">
                <FileText size={16} />Export PDF
              </button>
              <button onClick={handleExportCSV} disabled={isExportingCSV} className="px-4 py-2.5 bg-[#4D5324] text-white rounded-xl font-sans font-semibold text-sm hover:bg-[#3d421e] transition-all hover:shadow-lg flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed">
                {isExportingCSV ? <Loader2 size={16} className="animate-spin" /> : <Download size={16} />}Export CSV
              </button>
              <button onClick={() => navigate('/onboard')} className="px-4 py-2.5 bg-white text-[#191919] rounded-xl font-sans font-semibold text-sm hover:bg-[#F6F6F2] transition-all hover:shadow-lg flex items-center gap-2">
                <UserPlus size={16} />Add Client
              </button>
              <button onClick={async () => { await logout(); navigate('/admin-login'); }} className="px-4 py-2.5 bg-red-600/80 text-white rounded-xl font-sans font-semibold text-sm hover:bg-red-700 transition-all hover:shadow-lg flex items-center gap-2">
                <LogOut size={16} />Logout
              </button>
            </div>
          </div>
        </div>
      </header>

      <section className="py-12 px-6">
        <div className="max-w-7xl mx-auto">
          {/* Stats */}
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-4 mb-8">
            <div className="bg-white p-4 rounded-2xl shadow-sm border border-[#191919]/5">
              <div className="flex items-center gap-2 mb-1"><Users size={14} className="text-[#4D5324]" /><h3 className="font-sans text-[10px] font-semibold text-[#191919]/40 uppercase tracking-wider">Total</h3></div>
              <p className="font-serif text-2xl text-[#191919]">{stats.total}</p>
            </div>
            <div className="bg-white p-4 rounded-2xl shadow-sm border border-[#191919]/5">
              <div className="flex items-center gap-2 mb-1"><Clock size={14} className="text-yellow-600" /><h3 className="font-sans text-[10px] font-semibold text-[#191919]/40 uppercase tracking-wider">Pending</h3></div>
              <p className="font-serif text-2xl text-yellow-600">{stats.pending}</p>
            </div>
            <div className="bg-white p-4 rounded-2xl shadow-sm border border-[#191919]/5">
              <div className="flex items-center gap-2 mb-1"><Calendar size={14} className="text-blue-600" /><h3 className="font-sans text-[10px] font-semibold text-[#191919]/40 uppercase tracking-wider">Scheduled</h3></div>
              <p className="font-serif text-2xl text-blue-600">{stats.scheduled}</p>
            </div>
            <div className="bg-white p-4 rounded-2xl shadow-sm border border-[#191919]/5">
              <div className="flex items-center gap-2 mb-1"><UserCheck size={14} className="text-purple-600" /><h3 className="font-sans text-[10px] font-semibold text-[#191919]/40 uppercase tracking-wider">Registered</h3></div>
              <p className="font-serif text-2xl text-purple-600">{stats.registered}</p>
            </div>
            <div className="bg-white p-4 rounded-2xl shadow-sm border border-[#191919]/5">
              <div className="flex items-center gap-2 mb-1"><CheckCircle size={14} className="text-[#4D5324]" /><h3 className="font-sans text-[10px] font-semibold text-[#191919]/40 uppercase tracking-wider">Active</h3></div>
              <p className="font-serif text-2xl text-[#4D5324]">{stats.active}</p>
            </div>
          </div>

          {/* Search and Filter */}
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-[#191919]/5 mb-8">
            <div className="flex flex-wrap gap-4">
              <div className="flex-1 min-w-[200px] relative">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[#191919]/40" />
                <input type="text" placeholder="Search by name, PAN or email..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} className="w-full pl-11 pr-4 py-3 bg-[#F6F6F2] border border-[#191919]/10 rounded-xl font-sans text-sm text-[#191919] placeholder:text-[#191919]/40 focus:ring-2 focus:ring-[#4D5324] focus:border-transparent transition-all" />
              </div>
              <div className="min-w-[150px] relative">
                <Filter className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[#191919]/40" />
                <select value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)} className="w-full pl-11 pr-4 py-3 bg-[#F6F6F2] border border-[#191919]/10 rounded-xl font-sans text-sm text-[#191919] focus:ring-2 focus:ring-[#4D5324] focus:border-transparent transition-all appearance-none">
                  <option value="all">All Statuses</option>
                  <option value="pending">Pending</option>
                  <option value="scheduled">Scheduled</option>
                  <option value="registered">Registered</option>
                  <option value="active">Active</option>
                </select>
              </div>
              <div className="min-w-[150px] relative">
                <Filter className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[#191919]/40" />
                <select value={filterType} onChange={(e) => setFilterType(e.target.value)} className="w-full pl-11 pr-4 py-3 bg-[#F6F6F2] border border-[#191919]/10 rounded-xl font-sans text-sm text-[#191919] focus:ring-2 focus:ring-[#4D5324] focus:border-transparent transition-all appearance-none">
                  <option value="all">All Types</option>
                  <option value="retail">Retail</option>
                  <option value="corporate">Corporate</option>
                </select>
              </div>
            </div>
          </div>

          {/* Client Grid */}
          {filteredClients.length === 0 ? (
            <div className="bg-white p-12 rounded-2xl shadow-sm border border-[#191919]/5 text-center">
              <p className="font-sans text-[#191919]/60">No clients found.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredClients.map((client) => {
                const StatusIcon = getStatusIcon(client.status);
                const prediction = clientPredictions[client.id];
                const isPredicting = predictingClients[client.id];
                const RiskIcon = prediction ? (riskIcons[prediction.prediction] || Target) : null;
                const riskColor = prediction ? (riskColors[prediction.prediction] || 'bg-gray-100 text-gray-800 border-gray-200') : '';
                const isCorporate = client.clientType === 'Corporate';
                const riskCapacity = client.status === 'Active' && !isCorporate ? calculateRiskCapacity(client) : null;
                
                return (
                  <div key={client.id} className="bg-white rounded-2xl shadow-sm border border-[#191919]/5 overflow-hidden hover:shadow-md transition-all hover:border-[#4D5324]/20">
                    <div className="p-6">
                      <div className="flex items-start justify-between mb-4">
                        <div className="flex items-center gap-3">
                          <div className={`w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0 ${isCorporate ? 'bg-blue-100' : 'bg-[#4D5324]/10'}`}>
                            {isCorporate ? <Building2 className="w-6 h-6 text-blue-600" /> : <Users className="w-6 h-6 text-[#4D5324]" />}
                          </div>
                          <div>
                            <h3 className="font-serif text-lg text-[#191919]">{client.name}</h3>
                            <div className="flex items-center gap-2 flex-wrap">
                              <span className={`inline-flex items-center gap-1 text-xs px-3 py-1 rounded-full font-semibold ${getStatusColor(client.status)}`}>
                                <StatusIcon size={12} />
                                {getStatusBadge(client.status)}
                              </span>
                              <span className={`inline-flex items-center gap-1 text-xs px-2 py-1 rounded-full font-semibold ${isCorporate ? 'bg-blue-100 text-blue-800' : 'bg-green-100 text-green-800'}`}>
                                {isCorporate ? <Building2 size={10} /> : <UserIcon size={10} />}
                                {isCorporate ? 'Corporate' : 'Retail'}
                              </span>
                            </div>
                          </div>
                        </div>
                        <button onClick={(e) => { e.stopPropagation(); handleDelete(client.id, client.name); }} className="text-[#191919]/30 hover:text-red-500 transition-colors p-1">
                          <Trash2 size={18} />
                        </button>
                      </div>

                      <div className="space-y-1.5 font-sans text-sm">
                        <p><span className="text-[#191919]/40">Email:</span> <span className="text-[#191919]">{client.email}</span></p>
                        <p><span className="text-[#191919]/40">Phone:</span> <span className="text-[#191919]">{client.phone}</span></p>
                        
                        {/* RETAIL ONLY - ML Risk Profile */}
                        {client.status === 'Active' && !isCorporate && (
                          <div className="mt-3 pt-3 border-t border-[#191919]/10">
                            <p className="text-[#191919]/40 text-xs mb-1.5">Risk Profile:</p>
                            {isPredicting ? (
                              <div className="flex items-center gap-2 text-xs text-[#191919]/40"><Loader2 size={12} className="animate-spin" />Analyzing...</div>
                            ) : prediction ? (
                              <span className={`inline-flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-full font-semibold border ${riskColor}`}>
                                {RiskIcon && <RiskIcon size={12} />}{prediction.prediction}
                              </span>
                            ) : (
                              <span className="text-xs text-[#191919]/40">Not available</span>
                            )}
                          </div>
                        )}

                        {/* RETAIL ONLY - Risk Capacity */}
                        {client.status === 'Active' && !isCorporate && riskCapacity && (
                          <div className="mt-3 pt-3 border-t border-[#191919]/10">
                            <div className="flex items-center justify-between mb-2">
                              <p className="text-[#191919]/40 text-xs flex items-center gap-1.5"><Calculator size={12} className="text-[#4D5324]" />Risk Capacity:</p>
                              <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${riskCapacity.capacityBg} ${riskCapacity.capacityColor}`}>{riskCapacity.capacityLevel}</span>
                            </div>
                            <div className="mb-2">
                              <div className="flex justify-between items-center mb-0.5"><span className="text-[10px] text-[#191919]/40">Composite Score</span><span className="text-[10px] font-bold text-[#191919]">{(riskCapacity.compositeScore * 100).toFixed(0)}%</span></div>
                              <div className="h-1.5 bg-[#191919]/10 rounded-full overflow-hidden"><div className="h-full bg-[#4D5324] rounded-full" style={{ width: `${riskCapacity.compositeScore * 100}%` }} /></div>
                            </div>
                            <div className="grid grid-cols-3 gap-2 mt-2">
                              <div className="p-2 bg-[#F6F6F2] rounded-lg text-center"><p className="text-[9px] text-[#191919]/40">Runway</p><p className="text-[11px] font-bold text-[#191919]">{riskCapacity.survivalRunway >= 99 ? '∞' : `${riskCapacity.survivalRunway.toFixed(1)}y`}</p></div>
                              <div className="p-2 bg-[#F6F6F2] rounded-lg text-center"><p className="text-[9px] text-[#191919]/40">Liq/Inc</p><p className="text-[11px] font-bold text-[#191919]">{riskCapacity.liquidToIncomeRatio.toFixed(1)}x</p></div>
                              <div className="p-2 bg-[#F6F6F2] rounded-lg text-center"><p className="text-[9px] text-[#191919]/40">Pas Cov</p><p className="text-[11px] font-bold text-[#191919]">{riskCapacity.passiveCoverage >= 99 ? '∞' : `${riskCapacity.passiveCoverage.toFixed(1)}x`}</p></div>
                            </div>
                          </div>
                        )}

                        {/* Status messages */}
                        {client.status === 'Pending' && (
                          <p className="text-xs text-yellow-600 mt-1 flex items-center gap-1"><Clock size={12} /> Awaiting approval</p>
                        )}
                        {client.status === 'Scheduled' && (
                          <p className="text-xs text-blue-600 mt-1 flex items-center gap-1"><Calendar size={12} /> Approved for registration</p>
                        )}
                        {client.status === 'Registered' && (
                          <p className="text-xs text-purple-600 mt-1 flex items-center gap-1"><UserCheck size={12} /> Registered, profile pending</p>
                        )}
                        {client.status === 'Active' && (
                          <p className="text-xs text-[#4D5324] mt-1 flex items-center gap-1"><CheckCircle size={12} /> Profile complete</p>
                        )}
                      </div>

                      <div className="mt-4 pt-4 border-t border-[#191919]/10 flex flex-wrap gap-2 justify-between items-center">
                        <span className="font-sans text-xs text-[#191919]/40">Submitted {client.submittedAt ? new Date(client.submittedAt).toLocaleDateString() : 'N/A'}</span>
                        <div className="flex gap-2 flex-wrap">
                          {client.status === 'Pending' && (
                            <button onClick={(e) => { e.stopPropagation(); handleApprove(client.id, client.name); }} className="text-xs px-3 py-1.5 bg-[#4D5324] text-white rounded-lg font-sans font-semibold hover:bg-[#3d421e] transition-all">Approve</button>
                          )}
                          
                          {/* CORPORATE - Download Report Button */}
                          {isCorporate && client.status === 'Active' && (
                            <button onClick={(e) => { e.stopPropagation(); handleDownloadCorporatePDF(client); }} className="text-xs px-3 py-1.5 bg-blue-600 text-white rounded-lg font-sans font-semibold hover:bg-blue-700 transition-all inline-flex items-center gap-1">
                              <Download size={12} /> Report
                            </button>
                          )}
                          
                          <button onClick={() => navigate(`/client/${client.id}`)} className="text-xs px-3 py-1.5 bg-[#F6F6F2] text-[#191919] rounded-lg font-sans font-semibold hover:bg-[#191919]/10 transition-all inline-flex items-center gap-1">
                            View <ChevronRight size={12} />
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* Registration Requests Modal */}
      {showRegModal && (
        <RegistrationRequestsModal
          requests={registrationRequests}
          onClose={() => setShowRegModal(false)}
          onApprove={handleApproveRegistration}
          onReject={handleRejectRegistration}
        />
      )}
    </div>
  );
};

export default AdminDashboard;