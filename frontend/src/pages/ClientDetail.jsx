import React, { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { toast } from 'react-hot-toast'
import AnimatedSection from '../components/UI/AnimatedSection'
import { getClientById, deleteClient, updateClientStatus, approveLead } from '../services/api'
//import { generateClientPDF, generateCorporateClientPDF, generateCorporateClientExcel } from '../utils/pdfGenerator'
import {
  generateClientPDF
} from '../utils/pdfGenerator'

import {
  generateCorporateClientCSV
} from '../utils/corporateCSVGenerator'
import {
  ArrowLeft,
  User,
  Mail,
  Phone,
  Calendar,
  FileText,
  Download,
  Trash2,
  CheckCircle,
  Clock,
  AlertCircle,
  ShieldCheck,
  UserCheck,
  Briefcase,
  GraduationCap,
  Wallet,
  Home,
  TrendingUp,
  Coins,
  Landmark,
  Loader2,
  Building2,
  Globe,
  MapPin,
  Calculator,
  Users,
  DollarSign
} from 'lucide-react'

const ClientDetail = () => {
  const { id } = useParams()
  const navigate = useNavigate()
  const [client, setClient] = useState(null)
  const [loading, setLoading] = useState(true)
  const [updatingStatus, setUpdatingStatus] = useState(false)

  useEffect(() => {
    fetchClient()
  }, [id])

  const fetchClient = async () => {
    try {
      const response = await getClientById(id)
      setClient(response.data)
    } catch (error) {
      console.error('Error fetching client:', error)
      if (error.response?.status === 401) {
        navigate('/admin-login')
      } else {
        toast.error('Client not found')
        navigate('/dashboard')
      }
    } finally {
      setLoading(false)
    }
  }

  const handleStatusChange = async (newStatus) => {
    setUpdatingStatus(true)
    try {
      const response = await updateClientStatus(id, newStatus)
      setClient(response.data)
      toast.success(`Status updated to ${newStatus}`)
    } catch (error) {
      console.error('Error updating status:', error)
      toast.error('Failed to update status')
    } finally {
      setUpdatingStatus(false)
    }
  }

  const handleApprove = async () => {
    setUpdatingStatus(true)
    try {
      const response = await approveLead(id)
      setClient(response.data)
      toast.success('Client approved for registration!')
    } catch (error) {
      console.error('Error approving lead:', error)
      toast.error(error.response?.data?.message || 'Failed to approve lead')
    } finally {
      setUpdatingStatus(false)
    }
  }

  const handleDelete = async () => {
    if (!window.confirm(`Are you sure you want to delete ${client.name}?`)) return

    try {
      await deleteClient(id)
      toast.success('Client deleted')
      navigate('/dashboard')
    } catch (error) {
      console.error('Error deleting client:', error)
      toast.error('Failed to delete client')
    }
  }

  // const handleDownloadPDF = () => {
  //   if (client.clientType === 'Corporate') {
  //     generateCorporateClientExcel(client);
  //     // generateCorporateClientPDF(client)
  //     toast.success('Corporate financial report downloaded!')
  //   } else {
  //     generateClientPDF(client)
  //     toast.success('Client report downloaded!')
  //   }
  // }

  // const handleDownloadPDF = () => {
  //   if (client.clientType === 'Corporate') {
  //     generateCorporateClientCSV(client);

  //     toast.success(
  //       'Corporate financial CSV downloaded!'
  //     );
  //   } else {
  //     generateClientPDF(client);

  //     toast.success(
  //       'Client report downloaded!'
  //     );
  //   }
  // };


  const handleDownloadPDF = () => {
    try {

      if (client.clientType === 'Corporate') {
        console.log("the client corporate info is ", client);
        generateCorporateClientCSV(client);

        toast.success(
          'Corporate financial report downloaded!'
        );

      } else {

        generateClientPDF(client);

        toast.success(
          'Client report downloaded!'
        );

      }

    } catch (error) {

      console.error(
        'Corporate CSV download error:',
        error
      );

      toast.error(
        error.message ||
        'Failed to download report'
      );

    }
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center pt-[80px] bg-[#F6F6F2]">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-[#4D5324] border-t-transparent rounded-full animate-spin mx-auto"></div>
          <p className="mt-4 font-sans text-[#191919]/60">Loading client...</p>
        </div>
      </div>
    )
  }

  if (!client) return null

  const isCorporate = client.clientType === 'Corporate'
  const assets = client.assets || {}
  const incomeTypesDisplay = Array.isArray(client.incomeTypes)
    ? client.incomeTypes.join(', ')
    : (client.incomeTypes || 'N/A')

  // Parse notes for corporate data
  let corporateNotes = {}
  if (client.notes) {
    try {
      corporateNotes = JSON.parse(client.notes)
    } catch (e) {
      corporateNotes = {}
    }
  }

  const statusOptions = ['Pending', 'Scheduled', 'Registered', 'Active']
  const statusColors = {
    Pending: 'bg-[#191919]/10 text-[#191919]',
    Scheduled: 'bg-blue-100 text-blue-800',
    Registered: 'bg-purple-100 text-purple-800',
    Active: 'bg-[#4D5324]/10 text-[#4D5324]',
  }
  const statusLabels = {
    Pending: '⏳ Pending Approval',
    Scheduled: '📅 Scheduled (Approved)',
    Registered: '🔐 Registered',
    Active: '✅ Active',
  }

  const hasFullProfile = client.profileComplete || client.status === 'Active'

  // Base fields (shared)
  const baseFields = isCorporate ? [
    { label: 'Company Name', value: client.name, icon: Building2 },
    { label: 'Email', value: client.email, icon: Mail },
    { label: 'Phone', value: client.phone, icon: Phone },
  ] : [
    { label: 'Full Name', value: client.name, icon: User },
    { label: 'Email', value: client.email, icon: Mail },
    { label: 'Phone', value: client.phone, icon: Phone },
    { label: 'Preferred Contact Time', value: client.preferredContactTime || 'Not specified', icon: Calendar },
  ]

  // Corporate fields - from contact form notes
  const corporateFields = isCorporate ? [
    { label: 'CEO Name', value: corporateNotes.ceoName || 'N/A', icon: User },
    { label: 'Industry', value: corporateNotes.industry || 'N/A', icon: Briefcase },
    { label: 'Sub-Industry', value: corporateNotes.subIndustry || 'N/A', icon: Briefcase },
    { label: 'Service Type', value: corporateNotes.serviceType || 'N/A', icon: TrendingUp },
    { label: 'DUNS', value: corporateNotes.duns || 'N/A', icon: FileText },
    { label: 'TAN', value: corporateNotes.tan || 'N/A', icon: FileText },
    ...(hasFullProfile ? [
      { label: 'CIN', value: client.cinNumber || 'N/A', icon: FileText },
      { label: 'Company PAN', value: client.companyPAN || 'N/A', icon: ShieldCheck },
      ...(client.website ? [{ label: 'Website', value: client.website, icon: Globe }] : []),
      ...(client.companyAddress ? [{ label: 'Address', value: client.companyAddress, icon: MapPin }] : []),
    ] : []),
  ] : []

  // Retail profile fields
  const retailProfileFields = !isCorporate && hasFullProfile ? [
    { label: 'Age', value: client.age || 'N/A', icon: User },
    { label: 'PAN Card Number', value: client.panCardNumber || 'Not provided', icon: ShieldCheck },
    { label: 'Aadhar Number', value: client.aadharNumber || 'Not provided', icon: ShieldCheck },
    { label: 'Education Level', value: client.educationLevel || 'N/A', icon: GraduationCap },
    { label: 'Professional Qualification', value: client.professionalQualification || 'N/A', icon: Briefcase },
    { label: 'Occupation', value: client.occupation || 'N/A', icon: Briefcase },
    { label: 'Client Type', value: client.clientType || 'Not set', icon: UserCheck },
    {
      label: 'Cash Flow Status', value: client.cashFlowStatus ? (
        <span className={`px-3 py-1 rounded-full text-xs font-semibold inline-block ${client.cashFlowStatus === 'positive' ? 'bg-[#4D5324]/10 text-[#4D5324]' :
          client.cashFlowStatus === 'negative' ? 'bg-red-100 text-red-800' :
            'bg-yellow-100 text-yellow-800'
          }`}>
          {client.cashFlowStatus.charAt(0).toUpperCase() + client.cashFlowStatus.slice(1)}
        </span>
      ) : 'N/A', icon: TrendingUp
    },
    { label: 'Active Income', value: client.activeIncome ? `₹${client.activeIncome.toLocaleString()}` : 'N/A', icon: Wallet },
    { label: 'Passive Income', value: client.passiveIncome ? `₹${client.passiveIncome.toLocaleString()}` : 'N/A', icon: Wallet },
    { label: 'Debt/Loan Amount', value: client.debtLoanAmount ? `₹${client.debtLoanAmount.toLocaleString()}` : 'N/A', icon: Coins },
    { label: 'Amount for Investments', value: client.investmentAmount ? `₹${client.investmentAmount.toLocaleString()}` : 'N/A', icon: TrendingUp },
    { label: 'Income Type/s', value: incomeTypesDisplay, icon: FileText },
    { label: 'Annual Income', value: client.annualIncome ? `₹${client.annualIncome.toLocaleString()}` : 'N/A', icon: Wallet },
    { label: 'Total Net Worth', value: client.totalNetWorth ? `₹${client.totalNetWorth.toLocaleString()}` : 'N/A', icon: Wallet },
    { label: 'Real Estate', value: assets.realEstate ? `₹${assets.realEstate.toLocaleString()}` : 'N/A', icon: Home },
    { label: 'Equity', value: assets.equity ? `₹${assets.equity.toLocaleString()}` : 'N/A', icon: TrendingUp },
    { label: 'Alternatives', value: assets.alternatives ? `₹${assets.alternatives.toLocaleString()}` : 'N/A', icon: Coins },
    { label: 'Fixed Income and Cash', value: assets.fixedIncomeAndCash ? `₹${assets.fixedIncomeAndCash.toLocaleString()}` : 'N/A', icon: Landmark },
  ] : []

  const fields = isCorporate ? [...baseFields, ...corporateFields] : [...baseFields, ...retailProfileFields]

  const registrationInfo = []
  if (client.registeredAt) {
    registrationInfo.push({ label: 'Registered On', value: new Date(client.registeredAt).toLocaleString() })
  }
  if (client.hasPassword !== undefined) {
    registrationInfo.push({ label: 'Has Password Set', value: client.hasPassword ? '✅ Yes' : '❌ No' })
  }
  if (client.profileComplete !== undefined) {
    registrationInfo.push({ label: 'Profile Complete', value: client.profileComplete ? '✅ Yes' : '❌ No' })
  }

  return (
    <div className="pt-[80px] min-h-screen bg-[#F6F6F2]">
      {/* Header */}
      <header className="bg-[#191919] text-white py-16 px-6 relative">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(77,83,36,0.1),transparent_50%)]" />
        <div className="max-w-6xl mx-auto relative z-10">
          <div className="flex justify-between items-center flex-wrap gap-4">
            <div>
              <span className="inline-block px-3 py-1 bg-[#4D5324] text-white text-[10px] font-bold uppercase tracking-[0.2em] rounded mb-4">
                {isCorporate ? 'Corporate Client' : 'Client Details'}
              </span>
              <h1 className="font-serif text-3xl md:text-4xl tracking-tight">
                {isCorporate ? 'Corporate Profile' : 'Client Profile'}
              </h1>
              <p className="font-sans text-[#AAA] mt-2">Complete client information and status</p>
            </div>
            <button
              onClick={() => navigate('/dashboard')}
              className="inline-flex items-center gap-2 px-6 py-2.5 bg-[#4D5324] text-white rounded-xl font-sans font-semibold text-sm hover:bg-[#3d421e] transition-all hover:shadow-lg"
            >
              <ArrowLeft size={16} />
              Back to Dashboard
            </button>
          </div>
        </div>
      </header>

      <section className="py-12 px-6">
        <div className="max-w-5xl mx-auto">
          <div className="bg-white rounded-2xl shadow-sm border border-[#191919]/5 overflow-hidden">
            {/* Header Card */}
            <div className="bg-[#F6F6F2] p-6 md:p-8 border-b border-[#191919]/10 flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-6">
                <div className={`w-20 h-20 rounded-2xl flex items-center justify-center flex-shrink-0 ${isCorporate ? 'bg-blue-100' : 'bg-[#4D5324]/10'}`}>
                  {isCorporate ? <Building2 className="w-10 h-10 text-blue-600" /> : <User className="w-10 h-10 text-[#4D5324]" />}
                </div>
                <div>
                  <h2 className="font-serif text-2xl text-[#191919]">{client.name}</h2>
                  <p className="font-sans text-sm text-[#191919]/60">
                    {client.clientType || 'Client'} • {client.email}
                  </p>
                  <p className="font-sans text-xs text-[#191919]/40">
                    Submitted {client.submittedAt ? new Date(client.submittedAt).toLocaleDateString() : 'N/A'}
                  </p>
                  {client.registeredAt && (
                    <p className="font-sans text-xs text-[#4D5324]">
                      Registered {new Date(client.registeredAt).toLocaleDateString()}
                    </p>
                  )}
                </div>
              </div>

              {/* Status controls */}
              <div className="flex flex-col items-end gap-3">
                <div>
                  <label className="block font-sans text-[10px] font-semibold text-[#191919]/40 uppercase tracking-wider mb-1">
                    Current Status
                  </label>
                  <span className={`px-4 py-2 rounded-xl font-sans font-semibold text-sm ${statusColors[client.status] || statusColors.Pending}`}>
                    {statusLabels[client.status] || client.status}
                  </span>
                </div>

                <div className="flex gap-2 flex-wrap">
                  {client.status === 'Pending' && (
                    <button
                      onClick={handleApprove}
                      disabled={updatingStatus}
                      className="px-4 py-1.5 bg-[#4D5324] text-white rounded-lg font-sans font-semibold text-sm hover:bg-[#3d421e] transition-colors disabled:opacity-50 flex items-center gap-1.5"
                    >
                      {updatingStatus ? <Loader2 size={14} className="animate-spin" /> : <CheckCircle size={14} />}
                      Approve
                    </button>
                  )}

                  {client.status !== 'Pending' && (
                    <select
                      value={client.status}
                      onChange={(e) => handleStatusChange(e.target.value)}
                      disabled={updatingStatus}
                      className={`px-3 py-1.5 rounded-lg font-sans font-semibold text-sm border cursor-pointer ${statusColors[client.status] || statusColors.Pending} disabled:opacity-50 bg-white`}
                    >
                      {statusOptions.map((s) => (
                        <option key={s} value={s}>{s}</option>
                      ))}
                    </select>
                  )}
                </div>
              </div>
            </div>

            {/* Client Details */}
            <div className="p-6 md:p-8">
              {/* Profile Warning */}
              {!hasFullProfile && client.status !== 'Active' && (
                <div className="mb-6 p-4 bg-[#4D5324]/5 border border-[#4D5324]/10 rounded-xl flex items-start gap-3">
                  <AlertCircle className="w-5 h-5 text-[#4D5324] shrink-0 mt-0.5" />
                  <p className="font-sans text-sm text-[#191919]/70">
                    ⚠️ This client has not completed their full profile yet.
                    {client.status === 'Registered' && ' They need to complete their financial details.'}
                  </p>
                </div>
              )}

              {/* Fields Grid */}
              <div className="grid md:grid-cols-2 gap-6">
                {fields.map((field, index) => {
                  const Icon = field.icon
                  return (
                    <div key={index} className="border-b border-[#191919]/5 pb-3">
                      <div className="flex items-center gap-2 mb-1">
                        {Icon && <Icon size={14} className="text-[#4D5324]" />}
                        <label className="font-sans text-[10px] font-semibold text-[#191919]/40 uppercase tracking-wider">
                          {field.label}
                        </label>
                      </div>
                      <p className="font-sans text-[#191919] font-medium mt-1">{field.value}</p>
                    </div>
                  )
                })}
              </div>

              {/* Corporate - Download Report Notice */}
              {isCorporate && hasFullProfile && (
                <div className="mt-6 p-4 bg-blue-50 border border-blue-200 rounded-xl flex items-start gap-3">
                  <Download className="w-5 h-5 text-blue-600 shrink-0 mt-0.5" />
                  <div>
                    <p className="font-sans text-sm font-semibold text-blue-800">Full Financial Report Available</p>
                    <p className="font-sans text-xs text-blue-600 mt-0.5">
                      Download the complete financial report with all projections, schedules, and ratio analysis.
                    </p>
                  </div>
                </div>
              )}

              {/* Registration Info */}
              {registrationInfo.length > 0 && (
                <div className="mt-6 p-4 bg-[#4D5324]/5 rounded-xl border border-[#4D5324]/10">
                  <h4 className="font-sans text-sm font-semibold text-[#4D5324] mb-2 flex items-center gap-2">
                    <ShieldCheck size={16} />
                    Registration Details
                  </h4>
                  <div className="grid md:grid-cols-2 gap-4">
                    {registrationInfo.map((info, index) => (
                      <div key={index}>
                        <label className="font-sans text-[10px] font-semibold text-[#191919]/40 uppercase tracking-wider">
                          {info.label}
                        </label>
                        <p className="font-sans text-[#191919] font-medium">{info.value}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Action Buttons */}
              <div className="mt-8 flex flex-wrap gap-4">
                <button
                  onClick={handleDownloadPDF}
                  className="flex-1 min-w-[150px] py-3 bg-[#191919] text-white rounded-xl font-sans font-semibold hover:bg-black transition-all hover:shadow-lg flex items-center justify-center gap-2"
                >
                  <Download size={18} />
                  {isCorporate ? 'Download Financial Report' : 'Download PDF Report'}
                </button>
                <button
                  onClick={handleDelete}
                  className="px-6 py-3 bg-red-600 text-white rounded-xl font-sans font-semibold hover:bg-red-700 transition-all hover:shadow-lg flex items-center justify-center gap-2"
                >
                  <Trash2 size={18} />
                  Delete Client
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}

export default ClientDetail