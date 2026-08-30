import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { toast } from 'react-hot-toast';
import Navbar from '../components/Layout/Navbar';
import Footer from '../components/Layout/Footer';
import {
  User,
  Mail,
  Phone,
  Clock,
  ShieldCheck,
  Lock,
  CheckCircle2,
  ArrowRight,
  Loader2,
  Home,
  Calendar,
  Building2,
  Briefcase,
  FileText,
  Hash,
  BadgeCheck,
  ChevronDown
} from 'lucide-react';

// Industry and Sub-Industry data
const industries = {
  'Automotive & Mobility': [
    'Auto Parts & Components', 'Automotive Retail', 'Autonomous Vehicles',
    'Electric Vehicles', 'Mobility Services', 'Vehicle Manufacturing'
  ],
  'Construction & Infrastructure': [
    'Building Materials', 'Commercial Construction', 'Contech',
    'Infrastructure', 'Residential Construction'
  ],
  'Consumer Goods & CPG': [
    'Apparel & Footwear', 'Consumer Electronics', 'Household Products',
    'Personal Care & Beauty'
  ],
  'Education': [
    'Edtech', 'Higher Education', 'K-12 Education', 'Vocational & Skills Training'
  ],
  'Energy & Utilities': [
    'Energy Storage & Cleantech', 'Nuclear Energy', 'Oil & Gas',
    'Renewable Energy', 'Utilities'
  ],
  'Financial Services': [
    'Asset & Wealth Management', 'Banking', 'Capital Markets',
    'Fintech', 'Insurance', 'Payments Infrastructure'
  ],
  'Food, Beverage & Agriculture': [
    'Agriculture-Agtech', 'Beverage', 'Food Processing-CPG Food',
    'Foodtech', 'Livestock & Animal Husbandry', 'Restaurants-Food Service'
  ],
  'Government & Public Sector': [
    'Civic Tech-Govtech', 'Defense & Military', 'Public Administration',
    'Public Safety Tech'
  ],
  'Healthcare & Life Sciences': [
    'Biotechnology', 'Digital Health-Healthtech', 'Health Insurance-Payers',
    'Healthcare IT & Services', 'Healthcare Providers', 'Medical Devices',
    'Pharmaceuticals'
  ],
  'Manufacturing & Industrials': [
    'Aerospace & Defense', 'Chemicals & Materials', 'Electronics Manufacturing',
    'Industrial IoT-Industry 4.0', 'Industrial Machinery & Equipment',
    'Metals & Mining', 'Textiles Manufacturing'
  ],
  'Media, Entertainment & Gaming': [
    'Adtech-Marketing Tech', 'Film & Television', 'Gaming',
    'Music Industry', 'Publishing', 'Streaming Services'
  ],
  'Nonprofit & Social Sector': [
    'Charitable Organizations', 'Foundations', 'NGOs-International Development',
    'Social Enterprises'
  ],
  'Professional & Business Services': [
    'Accounting & Tax', 'Consulting', 'HR Tech',
    'Legal Services-Legaltech', 'Marketing & Advertising Agencies'
  ],
  'Real Estate': [
    'Commercial', 'Proptech', 'REITs', 'Residential'
  ],
  'Retail & E-Commerce': [
    'E-Commerce', 'Fashion & Apparel Retail', 'Retail Tech', 'Traditional Retail'
  ],
  'Technology & IT': [
    'AI & Machine Learning', 'Cloud Computing', 'Cybersecurity',
    'Hardware', 'IT Services & Consulting', 'Internet & Digital Platforms', 'Software'
  ],
  'Telecommunications': [
    '5G-Network Infrastructure', 'Broadband-ISPs', 'Satellite Communications',
    'Telecom Equipment', 'Wireless Carriers'
  ],
  'Transportation & Logistics': [
    'Aviation', 'Freight & Logistics', 'Maritime & Shipping',
    'Rail Transportation', 'Supply Chain Tech'
  ],
  'Travel & Hospitality': [
    'Cruise Lines', 'Hotels & Accommodations', 'Tourism & Attractions', 'Traveltech'
  ]
};

const serviceTypes = ['Private Equity', 'Strategy & Consulting', 'M&A'];

const TryNowPage = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [activeTab, setActiveTab] = useState('retail');
  
  // Retail form
  const [retailForm, setRetailForm] = useState({
    name: '',
    email: '',
    phone: '',
    preferredContactTime: '',
  });

  // Corporate form
  const [corporateForm, setCorporateForm] = useState({
    companyName: '',
    officialMail: '',
    officialNumber: '',
    ceoName: '',
    duns: '',
    tan: '',
    cin: '',
    industry: '',
    subIndustry: '',
    serviceType: ''
  });

  const handleRetailChange = (e) => {
    const { name, value } = e.target;
    setRetailForm(prev => ({ ...prev, [name]: value }));
  };

  const handleCorporateChange = (e) => {
    const { name, value } = e.target;
    setCorporateForm(prev => {
      const updated = { ...prev, [name]: value };
      if (name === 'industry') {
        updated.subIndustry = '';
      }
      return updated;
    });
  };

  const validateRetailForm = () => {
    if (!retailForm.name || !retailForm.name.trim()) {
      toast.error('Please enter your full name');
      return false;
    }
    const emailRegex = /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/;
    if (!emailRegex.test(retailForm.email)) {
      toast.error('Please enter a valid email address');
      return false;
    }
    const phoneRegex = /^[0-9]{10}$/;
    if (!phoneRegex.test(retailForm.phone)) {
      toast.error('Please enter a valid 10-digit phone number');
      return false;
    }
    return true;
  };

  const validateCorporateForm = () => {
    if (!corporateForm.companyName || !corporateForm.companyName.trim()) {
      toast.error('Please enter company name');
      return false;
    }
    const emailRegex = /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/;
    if (!emailRegex.test(corporateForm.officialMail)) {
      toast.error('Please enter a valid official mail id');
      return false;
    }
    const phoneRegex = /^[0-9]{10}$/;
    if (!phoneRegex.test(corporateForm.officialNumber)) {
      toast.error('Please enter a valid 10-digit official number');
      return false;
    }
    if (!corporateForm.ceoName || !corporateForm.ceoName.trim()) {
      toast.error('Please enter CEO name');
      return false;
    }
    // Either DUNS or CIN is required
    if (!corporateForm.duns && !corporateForm.cin) {
      toast.error('Please provide either DUNS or CIN');
      return false;
    }
    if (!corporateForm.industry) {
      toast.error('Please select industry');
      return false;
    }
    if (!corporateForm.subIndustry) {
      toast.error('Please select sub-industry');
      return false;
    }
    if (!corporateForm.serviceType) {
      toast.error('Please select type of service');
      return false;
    }
    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (activeTab === 'retail') {
      if (!validateRetailForm()) return;
      
      setLoading(true);
      try {
        const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';
        const response = await axios.post(`${API_URL}/api/leads/submit`, retailForm);
        
        if (response.data.success) {
          setSubmitted(true);
          toast.success('✅ Thank you! We will contact you shortly to schedule a consultation.');
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }
      } catch (error) {
        console.error('Submission error:', error);
        if (error.response?.data?.alreadySubmitted) {
          toast.error('You have already submitted your details. Our team will contact you shortly.');
          setSubmitted(true);
        } else if (error.response?.data?.message) {
          toast.error(error.response.data.message);
        } else {
          toast.error('Failed to submit form. Please try again.');
        }
      } finally {
        setLoading(false);
      }
    } else {
      // Corporate
      if (!validateCorporateForm()) return;
      
      setLoading(true);
      try {
        const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';
        const response = await axios.post(`${API_URL}/api/leads/submit-corporate`, corporateForm);
        
        if (response.data.success) {
          setSubmitted(true);
          toast.success('✅ Thank you! We will contact you shortly.');
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }
      } catch (error) {
        console.error('Submission error:', error);
        if (error.response?.data?.message) {
          toast.error(error.response.data.message);
        } else {
          toast.error('Failed to submit form. Please try again.');
        }
      } finally {
        setLoading(false);
      }
    }
  };

  if (submitted) {
    return (
      <>
        <Navbar />
        <div className="min-h-screen bg-[#F6F6F2] pt-20 pb-12">
          <div className="container-custom max-w-2xl mx-auto px-4">
            <div className="bg-white rounded-2xl shadow-sm border border-[#191919]/5 p-8 md:p-12 text-center">
              <div className="w-20 h-20 rounded-2xl bg-[#4D5324]/10 flex items-center justify-center mx-auto mb-6">
                <CheckCircle2 className="w-10 h-10 text-[#4D5324]" />
              </div>
              <h2 className="font-serif text-2xl md:text-3xl text-[#191919] mb-4">
                Thank You for Your Interest! 🎉
              </h2>
              <p className="font-sans text-[#191919]/60 text-lg mb-4">
                We have received your details and will contact you shortly to schedule a consultation.
              </p>
              <div className="bg-[#4D5324]/5 border border-[#4D5324]/10 rounded-xl p-4 mb-6">
                <p className="font-sans text-sm text-[#191919] font-medium flex items-center justify-center gap-2">
                  <Mail size={16} className="text-[#4D5324]" />
                  A confirmation email has been sent to your registered email address.
                </p>
              </div>
              <div className="space-y-3 text-left max-w-md mx-auto">
                <div className="flex items-center gap-3 font-sans text-sm text-[#191919]/60">
                  <CheckCircle2 size={16} className="text-[#4D5324] shrink-0" />
                  <span>Our team will review your request</span>
                </div>
                <div className="flex items-center gap-3 font-sans text-sm text-[#191919]/60">
                  <CheckCircle2 size={16} className="text-[#4D5324] shrink-0" />
                  <span>You'll receive a call within 24-48 hours</span>
                </div>
                <div className="flex items-center gap-3 font-sans text-sm text-[#191919]/60">
                  <CheckCircle2 size={16} className="text-[#4D5324] shrink-0" />
                  <span>We'll schedule a consultation at your preferred time</span>
                </div>
              </div>
              <button
                onClick={() => navigate('/')}
                className="mt-8 bg-[#4D5324] text-white font-sans font-bold px-8 py-3 rounded-xl hover:bg-[#3d421e] transition-all hover:shadow-lg inline-flex items-center gap-2"
              >
                <Home size={16} />
                Return to Homepage
              </button>
            </div>
          </div>
        </div>
        <Footer />
      </>
    );
  }

  return (
    <>
      <Navbar />
      <div className="min-h-screen bg-[#F6F6F2] pt-20 pb-12">
        <div className="container-custom max-w-2xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Trust Banner */}
          <div className="bg-[#191919] rounded-2xl p-4 md:p-6 mb-6 text-white relative overflow-hidden">
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(77,83,36,0.1),transparent_50%)]" />
            <div className="relative z-10 grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="flex items-center gap-3">
                <Lock size={18} className="text-[#4D5324] shrink-0" />
                <span className="font-sans text-xs font-medium">256-bit SSL Encrypted</span>
              </div>
              <div className="flex items-center gap-3">
                <ShieldCheck size={18} className="text-[#4D5324] shrink-0" />
                <span className="font-sans text-xs font-medium">Your data is secure</span>
              </div>
              <div className="flex items-center gap-3">
                <CheckCircle2 size={18} className="text-[#4D5324] shrink-0" />
                <span className="font-sans text-xs font-medium">We never share your data</span>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl shadow-sm border border-[#191919]/5 p-6 md:p-10">
            <div className="text-center mb-8">
              <h1 className="font-serif text-3xl md:text-4xl text-[#191919] tracking-tight">
                Start Your Financial Journey
              </h1>
              <p className="font-sans text-[#191919]/60 mt-2">
                Share your contact details and our experts will reach out to you
              </p>
              
              {/* Toggle */}
              <div className="flex justify-center mt-6">
                <div className="bg-[#F6F6F2] rounded-full p-1.5 flex gap-2 border border-[#191919]/10">
                  <button
                    type="button"
                    onClick={() => setActiveTab('retail')}
                    className={`px-6 py-2.5 rounded-full font-sans font-semibold text-sm transition-all ${
                      activeTab === 'retail'
                        ? 'bg-[#4D5324] text-white shadow-lg'
                        : 'text-[#191919]/60 hover:text-[#191919]'
                    }`}
                  >
                    Retail
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab('corporate')}
                    className={`px-6 py-2.5 rounded-full font-sans font-semibold text-sm transition-all ${
                      activeTab === 'corporate'
                        ? 'bg-[#4D5324] text-white shadow-lg'
                        : 'text-[#191919]/60 hover:text-[#191919]'
                    }`}
                  >
                    Corporate
                  </button>
                </div>
              </div>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">
              {/* ============ RETAIL FORM ============ */}
              {activeTab === 'retail' && (
                <>
                  {/* Name */}
                  <div>
                    <label className="block font-sans font-semibold text-[#191919] text-sm mb-2">
                      Full Name *
                    </label>
                    <div className="relative">
                      <User className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[#191919]/40" />
                      <input
                        type="text"
                        name="name"
                        value={retailForm.name}
                        onChange={handleRetailChange}
                        className="w-full pl-11 pr-4 py-3 bg-[#F6F6F2] border border-[#191919]/10 rounded-xl focus:ring-2 focus:ring-[#4D5324] focus:border-transparent font-sans text-[#191919] placeholder:text-[#191919]/40 transition-all"
                        placeholder="Enter your full name"
                        required
                      />
                    </div>
                  </div>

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
                        value={retailForm.email}
                        onChange={handleRetailChange}
                        className="w-full pl-11 pr-4 py-3 bg-[#F6F6F2] border border-[#191919]/10 rounded-xl focus:ring-2 focus:ring-[#4D5324] focus:border-transparent font-sans text-[#191919] placeholder:text-[#191919]/40 transition-all"
                        placeholder="your@email.com"
                        required
                      />
                    </div>
                  </div>

                  {/* Phone */}
                  <div>
                    <label className="block font-sans font-semibold text-[#191919] text-sm mb-2">
                      Phone Number *
                    </label>
                    <div className="relative">
                      <Phone className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[#191919]/40" />
                      <input
                        type="tel"
                        name="phone"
                        value={retailForm.phone}
                        onChange={handleRetailChange}
                        className="w-full pl-11 pr-4 py-3 bg-[#F6F6F2] border border-[#191919]/10 rounded-xl focus:ring-2 focus:ring-[#4D5324] focus:border-transparent font-sans text-[#191919] placeholder:text-[#191919]/40 transition-all"
                        placeholder="9876543210"
                        maxLength="10"
                        required
                      />
                    </div>
                  </div>

                  {/* Preferred Contact Time */}
                  <div>
                    <label className="block font-sans font-semibold text-[#191919] text-sm mb-2">
                      Preferred Contact Time
                      <span className="font-sans text-[#191919]/40 font-normal ml-1">(Optional)</span>
                    </label>
                    <div className="relative">
                      <Clock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[#191919]/40" />
                      <input
                        type="text"
                        name="preferredContactTime"
                        value={retailForm.preferredContactTime}
                        onChange={handleRetailChange}
                        className="w-full pl-11 pr-4 py-3 bg-[#F6F6F2] border border-[#191919]/10 rounded-xl focus:ring-2 focus:ring-[#4D5324] focus:border-transparent font-sans text-[#191919] placeholder:text-[#191919]/40 transition-all"
                        placeholder="e.g., Weekday evenings, Weekend mornings, 2-4 PM IST"
                      />
                    </div>
                  </div>
                </>
              )}

              {/* ============ CORPORATE FORM ============ */}
              {activeTab === 'corporate' && (
                <>
                  {/* Company Name */}
                  <div>
                    <label className="block font-sans font-semibold text-[#191919] text-sm mb-2">
                      Name of Company *
                    </label>
                    <div className="relative">
                      <Building2 className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[#191919]/40" />
                      <input
                        type="text"
                        name="companyName"
                        value={corporateForm.companyName}
                        onChange={handleCorporateChange}
                        className="w-full pl-11 pr-4 py-3 bg-[#F6F6F2] border border-[#191919]/10 rounded-xl focus:ring-2 focus:ring-[#4D5324] focus:border-transparent font-sans text-[#191919] placeholder:text-[#191919]/40 transition-all"
                        placeholder="Enter company name"
                        required
                      />
                    </div>
                  </div>

                  {/* Official Mail */}
                  <div>
                    <label className="block font-sans font-semibold text-[#191919] text-sm mb-2">
                      Official Mail Id *
                    </label>
                    <div className="relative">
                      <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[#191919]/40" />
                      <input
                        type="email"
                        name="officialMail"
                        value={corporateForm.officialMail}
                        onChange={handleCorporateChange}
                        className="w-full pl-11 pr-4 py-3 bg-[#F6F6F2] border border-[#191919]/10 rounded-xl focus:ring-2 focus:ring-[#4D5324] focus:border-transparent font-sans text-[#191919] placeholder:text-[#191919]/40 transition-all"
                        placeholder="official@company.com"
                        required
                      />
                    </div>
                  </div>

                  {/* Official Number */}
                  <div>
                    <label className="block font-sans font-semibold text-[#191919] text-sm mb-2">
                      Official Number *
                    </label>
                    <div className="relative">
                      <Phone className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[#191919]/40" />
                      <input
                        type="tel"
                        name="officialNumber"
                        value={corporateForm.officialNumber}
                        onChange={handleCorporateChange}
                        className="w-full pl-11 pr-4 py-3 bg-[#F6F6F2] border border-[#191919]/10 rounded-xl focus:ring-2 focus:ring-[#4D5324] focus:border-transparent font-sans text-[#191919] placeholder:text-[#191919]/40 transition-all"
                        placeholder="9876543210"
                        maxLength="10"
                        required
                      />
                    </div>
                  </div>

                  {/* CEO Name */}
                  <div>
                    <label className="block font-sans font-semibold text-[#191919] text-sm mb-2">
                      Name of CEO *
                    </label>
                    <div className="relative">
                      <User className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[#191919]/40" />
                      <input
                        type="text"
                        name="ceoName"
                        value={corporateForm.ceoName}
                        onChange={handleCorporateChange}
                        className="w-full pl-11 pr-4 py-3 bg-[#F6F6F2] border border-[#191919]/10 rounded-xl focus:ring-2 focus:ring-[#4D5324] focus:border-transparent font-sans text-[#191919] placeholder:text-[#191919]/40 transition-all"
                        placeholder="Enter CEO name"
                        required
                      />
                    </div>
                  </div>

                  {/* DUNS */}
                  <div>
                    <label className="block font-sans font-semibold text-[#191919] text-sm mb-2">
                      DUNS (If Applicable)
                    </label>
                    <div className="relative">
                      <Hash className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[#191919]/40" />
                      <input
                        type="text"
                        name="duns"
                        value={corporateForm.duns}
                        onChange={handleCorporateChange}
                        className="w-full pl-11 pr-4 py-3 bg-[#F6F6F2] border border-[#191919]/10 rounded-xl focus:ring-2 focus:ring-[#4D5324] focus:border-transparent font-sans text-[#191919] placeholder:text-[#191919]/40 transition-all"
                        placeholder="Enter DUNS number"
                      />
                    </div>
                  </div>

                  {/* TAN */}
                  <div>
                    <label className="block font-sans font-semibold text-[#191919] text-sm mb-2">
                      TAN (If Applicable)
                    </label>
                    <div className="relative">
                      <FileText className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[#191919]/40" />
                      <input
                        type="text"
                        name="tan"
                        value={corporateForm.tan}
                        onChange={handleCorporateChange}
                        className="w-full pl-11 pr-4 py-3 bg-[#F6F6F2] border border-[#191919]/10 rounded-xl focus:ring-2 focus:ring-[#4D5324] focus:border-transparent font-sans text-[#191919] placeholder:text-[#191919]/40 transition-all"
                        placeholder="Enter TAN"
                      />
                    </div>
                  </div>

                  {/* CIN */}
                  <div>
                    <label className="block font-sans font-semibold text-[#191919] text-sm mb-2">
                      Company Identification Number (CIN)
                    </label>
                    <div className="relative">
                      <BadgeCheck className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[#191919]/40" />
                      <input
                        type="text"
                        name="cin"
                        value={corporateForm.cin}
                        onChange={handleCorporateChange}
                        className="w-full pl-11 pr-4 py-3 bg-[#F6F6F2] border border-[#191919]/10 rounded-xl focus:ring-2 focus:ring-[#4D5324] focus:border-transparent font-sans text-[#191919] placeholder:text-[#191919]/40 transition-all"
                        placeholder="Enter CIN"
                      />
                    </div>
                    <p className="font-sans text-xs text-[#191919]/40 mt-1">
                      * Either DUNS or CIN is required
                    </p>
                  </div>

                  {/* Industry */}
                  <div>
                    <label className="block font-sans font-semibold text-[#191919] text-sm mb-2">
                      Industry *
                    </label>
                    <div className="relative">
                      <Briefcase className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[#191919]/40" />
                      <select
                        name="industry"
                        value={corporateForm.industry}
                        onChange={handleCorporateChange}
                        required
                        className="w-full pl-11 pr-10 py-3 bg-[#F6F6F2] border border-[#191919]/10 rounded-xl focus:ring-2 focus:ring-[#4D5324] focus:border-transparent font-sans text-[#191919] appearance-none transition-all"
                      >
                        <option value="">Select Industry *</option>
                        {Object.keys(industries).map(ind => (
                          <option key={ind} value={ind}>{ind}</option>
                        ))}
                      </select>
                      <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[#191919]/40 pointer-events-none" />
                    </div>
                  </div>

                  {/* Sub-Industry */}
                  <div>
                    <label className="block font-sans font-semibold text-[#191919] text-sm mb-2">
                      Sub-Industry *
                    </label>
                    <div className="relative">
                      <Briefcase className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[#191919]/40" />
                      <select
                        name="subIndustry"
                        value={corporateForm.subIndustry}
                        onChange={handleCorporateChange}
                        required
                        disabled={!corporateForm.industry}
                        className="w-full pl-11 pr-10 py-3 bg-[#F6F6F2] border border-[#191919]/10 rounded-xl focus:ring-2 focus:ring-[#4D5324] focus:border-transparent font-sans text-[#191919] appearance-none transition-all disabled:bg-gray-100 disabled:text-gray-400"
                      >
                        <option value="">
                          {corporateForm.industry ? 'Select Sub-Industry *' : 'Select Industry First *'}
                        </option>
                        {corporateForm.industry && industries[corporateForm.industry]?.map(sub => (
                          <option key={sub} value={sub}>{sub}</option>
                        ))}
                      </select>
                      <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[#191919]/40 pointer-events-none" />
                    </div>
                  </div>

                  {/* Type of Service */}
                  <div>
                    <label className="block font-sans font-semibold text-[#191919] text-sm mb-2">
                      Type of Service *
                    </label>
                    <div className="relative">
                      <Briefcase className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[#191919]/40" />
                      <select
                        name="serviceType"
                        value={corporateForm.serviceType}
                        onChange={handleCorporateChange}
                        required
                        className="w-full pl-11 pr-10 py-3 bg-[#F6F6F2] border border-[#191919]/10 rounded-xl focus:ring-2 focus:ring-[#4D5324] focus:border-transparent font-sans text-[#191919] appearance-none transition-all"
                      >
                        <option value="">Type of Service *</option>
                        {serviceTypes.map(service => (
                          <option key={service} value={service}>{service}</option>
                        ))}
                      </select>
                      <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[#191919]/40 pointer-events-none" />
                    </div>
                  </div>
                </>
              )}

              {/* Privacy & Submit */}
              <div className="bg-[#4D5324]/5 border border-[#4D5324]/10 rounded-xl p-4">
                <div className="flex items-start gap-3">
                  <input
                    type="checkbox"
                    id="privacy"
                    className="mt-1 w-4 h-4 text-[#4D5324] focus:ring-[#4D5324] border-[#191919]/20 rounded"
                    required
                  />
                  <label htmlFor="privacy" className="font-sans text-sm text-[#191919]/60">
                    I confirm that the information provided is accurate and I agree to the 
                    <a href="/privacy" className="text-[#4D5324] font-medium hover:underline ml-1">Privacy Policy</a>
                    . My data will be encrypted and kept confidential.
                  </label>
                </div>
              </div>

              <div className="flex gap-4 flex-wrap">
                <button
                  type="submit"
                  disabled={loading}
                  className="flex-1 bg-[#4D5324] text-white font-sans font-bold py-4 px-8 rounded-xl hover:bg-[#3d421e] transition-all duration-300 hover:shadow-lg disabled:opacity-50 disabled:cursor-not-allowed inline-flex items-center justify-center gap-2"
                >
                  {loading ? (
                    <>
                      <Loader2 className="w-5 h-5 animate-spin" />
                      Submitting...
                    </>
                  ) : (
                    <>
                      {activeTab === 'retail' ? 'Get Started' : 'Submit Corporate Inquiry'}
                      <ArrowRight size={18} />
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => navigate('/')}
                  className="flex-1 bg-[#F6F6F2] hover:bg-[#191919]/5 text-[#191919] font-sans font-bold py-4 px-8 rounded-xl transition-all duration-300 border border-[#191919]/10"
                >
                  Cancel
                </button>
              </div>

              {/* Trust Footer */}
              <div className="text-center font-sans text-[10px] text-[#191919]/40 border-t border-[#191919]/10 pt-4 space-y-1">
                <p>🔒 All data is encrypted using 256-bit AES encryption</p>
                <p>📋 Your information will only be used for advisory purposes</p>
              </div>
            </form>
          </div>
        </div>
      </div>
      <Footer />
    </>
  );
};

export default TryNowPage;