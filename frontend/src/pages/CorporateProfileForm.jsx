import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useClientAuth } from '../context/ClientAuthContext';
import Navbar from '../components/Layout/Navbar';
import Footer from '../components/Layout/Footer';
import { toast } from 'react-hot-toast';
import {
  Building2,
  ArrowLeft,
  ArrowRight,
  Save,
  Loader2,
  FileText,
  ShieldCheck,
  BadgeCheck,
  MapPin,
  Globe,
  ChevronRight,
  CheckCircle2,
  Table,
  TrendingUp,
  DollarSign,
  Calculator,
  Wallet,
  FileSpreadsheet,
  Briefcase,
  Users,
  Calendar
} from 'lucide-react';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';

const YEARS = ['2020A', '2021A', '2022A', '2023F', '2024F', '2025F', '2026F', '2027F', 'Term'];

const CorporateProfileForm = () => {
  const navigate = useNavigate();
  const { client, updateClient } = useClientAuth();
  const [loading, setLoading] = useState(false);
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState({
    companyPAN: '',
    cinNumber: '',
    companyAddress: '',
    website: '',
    corporateFinancialData: {
      drivers: {
        driverSwitch: 'Base',
        salesVolumeGrowth: { best: {}, base: {}, worst: {} },
        pricingIncreases: { best: {}, base: {}, worst: {} },
        capex: { best: {}, base: {}, worst: {} },
        inflationRate: {},
        workingCapital: { arDays: {}, inventoryDays: {}, apDays: {} }
      },
      revenue: {
        daysInPeriod: {},
        plantCapacity: {},
        salesVolumeGrowth: {},
        salesVolumePerDay: {},
        pricingIncreases: {},
        unitPrice: {}
      },
      costs: {
        variable: { materials: {}, packaging: {}, transportation: {} },
        fixed: { labor: {}, utilities: {}, insurance: {} },
        inflation: {}
      },
      incomeStatement: {
        interestExpense: {},
        taxRate: {},
        sgna: {},
        other: {},
        depreciation: {},
        interest: {},
        currentTax: {},
        deferredTax: {}
      },
      workingCapital: {
        daysInPeriod: {},
        arDays: {},
        inventoryDays: {},
        apDays: {}
      }
    }
  });

  useEffect(() => {
    if (client?.companyPAN) {
      setFormData(prev => ({
        ...prev,
        companyPAN: client.companyPAN || '',
        cinNumber: client.cinNumber || '',
        companyAddress: client.companyAddress || '',
        website: client.website || ''
      }));
    }
  }, [client]);

  const handleCompanyChange = (e) => {
    setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleDriverSwitchChange = (value) => {
    setFormData(prev => ({
      ...prev,
      corporateFinancialData: {
        ...prev.corporateFinancialData,
        drivers: { ...prev.corporateFinancialData.drivers, driverSwitch: value }
      }
    }));
  };

  const handleCellChange = (section, subSection, row, year, value) => {
    setFormData(prev => {
      const updated = { ...prev };
      const path = updated.corporateFinancialData[section];
      
      if (subSection) {
        if (!path[subSection]) path[subSection] = {};
        if (!path[subSection][row]) path[subSection][row] = {};
        path[subSection][row][year] = value;
      } else {
        if (!path[row]) path[row] = {};
        path[row][year] = value;
      }
      
      return updated;
    });
  };

  const renderYearInputs = (section, subSection, row, prefix = '') => {
    return YEARS.map(year => (
      <td key={year} className="px-2 py-2">
        <input
          type="text"
          value={formData.corporateFinancialData[section]?.[subSection]?.[row]?.[year] || ''}
          onChange={(e) => handleCellChange(section, subSection, row, year, e.target.value)}
          className="w-full px-2 py-1.5 text-xs bg-[#F6F6F2] border border-[#191919]/10 rounded focus:ring-1 focus:ring-[#4D5324] focus:border-transparent text-center"
          placeholder="0"
        />
      </td>
    ));
  };

  const renderSimpleYearInputs = (section, row) => {
    return YEARS.map(year => (
      <td key={year} className="px-2 py-2">
        <input
          type="text"
          value={formData.corporateFinancialData[section]?.[row]?.[year] || ''}
          onChange={(e) => handleCellChange(section, null, row, year, e.target.value)}
          className="w-full px-2 py-1.5 text-xs bg-[#F6F6F2] border border-[#191919]/10 rounded focus:ring-1 focus:ring-[#4D5324] focus:border-transparent text-center"
          placeholder="0"
        />
      </td>
    ));
  };

  const validateStep = () => {
    if (step === 1) {
      if (!formData.companyPAN || !formData.companyPAN.match(/^[A-Z]{5}[0-9]{4}[A-Z]{1}$/)) {
        toast.error('Please enter a valid Company PAN (e.g., ABCDE1234F)');
        return false;
      }
      if (!formData.cinNumber || !formData.cinNumber.trim()) {
        toast.error('Company Registration Number (CIN) is required');
        return false;
      }
    }
    return true;
  };

  const handleNext = () => {
    if (!validateStep()) return;
    setStep(prev => Math.min(prev + 1, 6));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleBack = () => {
    setStep(prev => Math.max(prev - 1, 1));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSubmit = async () => {
    setLoading(true);
    try {
      const response = await fetch(`${API_URL}/api/client-auth/corporate-profile/complete`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(formData)
      });

      const result = await response.json();
      
      if (result.success) {
        toast.success('Corporate profile completed successfully!');
        if (result.data) updateClient(result.data);
        navigate('/client-dashboard');
      } else {
        toast.error(result.message || 'Failed to save profile');
      }
    } catch (error) {
      console.error('Submission error:', error);
      toast.error('Failed to save profile');
    } finally {
      setLoading(false);
    }
  };

  const steps = [
    { num: 1, label: 'Company Details', icon: Building2 },
    { num: 2, label: 'Drivers', icon: TrendingUp },
    { num: 3, label: 'Revenue', icon: DollarSign },
    { num: 4, label: 'Costs', icon: Calculator },
    { num: 5, label: 'Income Statement', icon: FileSpreadsheet },
    { num: 6, label: 'Working Capital', icon: Wallet }
  ];

  return (
    <>
      <Navbar />
      <div className="min-h-screen bg-[#F6F6F2] pt-20 pb-12">
        <div className="container-custom max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Progress Bar */}
          <div className="mb-8">
            <div className="flex items-center justify-between flex-wrap gap-2 mb-6">
              {steps.map((s) => {
                const StepIcon = s.icon;
                const isActive = step === s.num;
                const isComplete = step > s.num;
                return (
                  <div key={s.num} className="flex items-center gap-2">
                    <div className={`flex items-center gap-2 px-3 py-2 rounded-full ${
                      isActive ? 'bg-[#4D5324] text-white' : isComplete ? 'bg-[#4D5324]/10 text-[#4D5324]' : 'bg-white text-[#191919]/40'
                    }`}>
                      <StepIcon size={14} />
                      <span className="font-sans text-xs font-semibold hidden sm:inline">{s.label}</span>
                    </div>
                    {s.num < 6 && <ChevronRight size={14} className="text-[#191919]/20" />}
                  </div>
                );
              })}
            </div>
            <div className="h-1.5 bg-[#191919]/10 rounded-full overflow-hidden">
              <div 
                className="h-full bg-[#4D5324] rounded-full transition-all duration-500"
                style={{ width: `${(step / 6) * 100}%` }}
              />
            </div>
          </div>

          {/* Form Card */}
          <div className="bg-white rounded-2xl shadow-sm border border-[#191919]/5 p-6 md:p-8">
            {/* Step 1: Company Details */}
            {step === 1 && (
              <div className="space-y-6">
                <h2 className="font-serif text-2xl text-[#191919] flex items-center gap-2">
                  <Building2 size={24} className="text-[#4D5324]" />
                  Company Details
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block font-sans font-semibold text-sm mb-2">Company PAN *</label>
                    <div className="relative">
                      <BadgeCheck className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[#191919]/40" />
                      <input
                        type="text" name="companyPAN" value={formData.companyPAN}
                        onChange={handleCompanyChange} maxLength="10"
                        className="w-full pl-11 pr-4 py-3 bg-[#F6F6F2] border border-[#191919]/10 rounded-xl uppercase"
                        placeholder="ABCDE1234F" required
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block font-sans font-semibold text-sm mb-2">CIN *</label>
                    <div className="relative">
                      <FileText className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[#191919]/40" />
                      <input
                        type="text" name="cinNumber" value={formData.cinNumber}
                        onChange={handleCompanyChange}
                        className="w-full pl-11 pr-4 py-3 bg-[#F6F6F2] border border-[#191919]/10 rounded-xl"
                        placeholder="U12345MH2023PTC123456" required
                      />
                    </div>
                  </div>
                </div>
                <div>
                  <label className="block font-sans font-semibold text-sm mb-2">Company Address</label>
                  <div className="relative">
                    <MapPin className="absolute left-4 top-4 w-4 h-4 text-[#191919]/40" />
                    <textarea
                      name="companyAddress" value={formData.companyAddress}
                      onChange={handleCompanyChange} rows="3"
                      className="w-full pl-11 pr-4 py-3 bg-[#F6F6F2] border border-[#191919]/10 rounded-xl resize-none"
                      placeholder="Enter company address"
                    />
                  </div>
                </div>
                <div>
                  <label className="block font-sans font-semibold text-sm mb-2">Website (Optional)</label>
                  <div className="relative">
                    <Globe className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[#191919]/40" />
                    <input
                      type="url" name="website" value={formData.website}
                      onChange={handleCompanyChange}
                      className="w-full pl-11 pr-4 py-3 bg-[#F6F6F2] border border-[#191919]/10 rounded-xl"
                      placeholder="https://www.company.com"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* Step 2: Drivers */}
            {step === 2 && (
              <div className="space-y-6">
                <h2 className="font-serif text-2xl text-[#191919] flex items-center gap-2">
                  <TrendingUp size={24} className="text-[#4D5324]" />
                  Drivers
                </h2>
                
                {/* Driver Switch */}
                <div>
                  <label className="block font-sans font-semibold text-sm mb-2">Model Running:</label>
                  <select
                    value={formData.corporateFinancialData.drivers.driverSwitch}
                    onChange={(e) => handleDriverSwitchChange(e.target.value)}
                    className="w-full md:w-64 px-4 py-3 bg-[#F6F6F2] border border-[#191919]/10 rounded-xl font-sans"
                  >
                    <option value="Best">Best Case Drivers</option>
                    <option value="Base">Base Case Drivers</option>
                    <option value="Worst">Worst Case Drivers</option>
                  </select>
                </div>

                {/* Sales Volume Growth */}
                <div className="overflow-x-auto">
                  <h3 className="font-sans font-bold text-sm mb-2">Sales Volume Growth</h3>
                  <table className="w-full border-collapse">
                    <thead>
                      <tr>
                        <th className="px-2 py-2 text-left text-[10px] uppercase tracking-wider text-[#191919]/40">Case</th>
                        {YEARS.map(y => <th key={y} className="px-2 py-2 text-[10px] text-[#191919]/40">{y}</th>)}
                      </tr>
                    </thead>
                    <tbody>
                      {['best', 'base', 'worst'].map(caseType => (
                        <tr key={caseType} className="border-t border-[#191919]/5">
                          <td className="px-2 py-2 text-xs font-semibold capitalize">{caseType}</td>
                          {renderYearInputs('drivers', 'salesVolumeGrowth', caseType)}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* Pricing Increases */}
                <div className="overflow-x-auto">
                  <h3 className="font-sans font-bold text-sm mb-2">Pricing Increases</h3>
                  <table className="w-full border-collapse">
                    <thead>
                      <tr>
                        <th className="px-2 py-2 text-left text-[10px] uppercase tracking-wider text-[#191919]/40">Case</th>
                        {YEARS.map(y => <th key={y} className="px-2 py-2 text-[10px] text-[#191919]/40">{y}</th>)}
                      </tr>
                    </thead>
                    <tbody>
                      {['best', 'base', 'worst'].map(caseType => (
                        <tr key={caseType} className="border-t border-[#191919]/5">
                          <td className="px-2 py-2 text-xs font-semibold capitalize">{caseType}</td>
                          {renderYearInputs('drivers', 'pricingIncreases', caseType)}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* Capex */}
                <div className="overflow-x-auto">
                  <h3 className="font-sans font-bold text-sm mb-2">Capital Expenditure (USD thousands)</h3>
                  <table className="w-full border-collapse">
                    <thead>
                      <tr>
                        <th className="px-2 py-2 text-left text-[10px] uppercase tracking-wider text-[#191919]/40">Case</th>
                        {YEARS.map(y => <th key={y} className="px-2 py-2 text-[10px] text-[#191919]/40">{y}</th>)}
                      </tr>
                    </thead>
                    <tbody>
                      {['best', 'base', 'worst'].map(caseType => (
                        <tr key={caseType} className="border-t border-[#191919]/5">
                          <td className="px-2 py-2 text-xs font-semibold capitalize">{caseType}</td>
                          {renderYearInputs('drivers', 'capex', caseType)}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* Inflation */}
                <div className="overflow-x-auto">
                  <h3 className="font-sans font-bold text-sm mb-2">Inflation Rate (%)</h3>
                  <table className="w-full border-collapse">
                    <thead>
                      <tr>
                        {YEARS.map(y => <th key={y} className="px-2 py-2 text-[10px] text-[#191919]/40">{y}</th>)}
                      </tr>
                    </thead>
                    <tbody>
                      <tr className="border-t border-[#191919]/5">
                        {renderSimpleYearInputs('drivers', 'inflationRate')}
                      </tr>
                    </tbody>
                  </table>
                </div>

                {/* Working Capital */}
                <div className="overflow-x-auto">
                  <h3 className="font-sans font-bold text-sm mb-2">Working Capital (Days)</h3>
                  <table className="w-full border-collapse">
                    <thead>
                      <tr>
                        <th className="px-2 py-2 text-left text-[10px] uppercase tracking-wider text-[#191919]/40">Item</th>
                        {YEARS.map(y => <th key={y} className="px-2 py-2 text-[10px] text-[#191919]/40">{y}</th>)}
                      </tr>
                    </thead>
                    <tbody>
                      {['arDays', 'inventoryDays', 'apDays'].map(item => (
                        <tr key={item} className="border-t border-[#191919]/5">
                          <td className="px-2 py-2 text-xs font-semibold">
                            {item === 'arDays' ? 'Accounts Receivable' : item === 'inventoryDays' ? 'Inventory' : 'Accounts Payable'}
                          </td>
                          {renderYearInputs('drivers', 'workingCapital', item)}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* Step 3: Revenue Schedule */}
            {step === 3 && (
              <div className="space-y-6">
                <h2 className="font-serif text-2xl text-[#191919] flex items-center gap-2">
                  <DollarSign size={24} className="text-[#4D5324]" />
                  Revenue Schedule
                </h2>
                <div className="overflow-x-auto">
                  <table className="w-full border-collapse">
                    <thead>
                      <tr>
                        <th className="px-2 py-2 text-left text-[10px] uppercase tracking-wider text-[#191919]/40">Item</th>
                        {YEARS.map(y => <th key={y} className="px-2 py-2 text-[10px] text-[#191919]/40">{y}</th>)}
                      </tr>
                    </thead>
                    <tbody>
                      {[
                        ['daysInPeriod', 'Days in Period'],
                        ['plantCapacity', 'Plant Capacity (Units/Day)'],
                        ['salesVolumeGrowth', 'Sales Volume Growth (%)'],
                        ['salesVolumePerDay', 'Sales Volume (Units/Day)'],
                        ['pricingIncreases', 'Pricing Increases (%)'],
                        ['unitPrice', 'Unit Price (USD/Unit)']
                      ].map(([row, label]) => (
                        <tr key={row} className="border-t border-[#191919]/5">
                          <td className="px-2 py-2 text-xs font-semibold">{label}</td>
                          {renderSimpleYearInputs('revenue', row)}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* Step 4: Cost Schedule */}
            {step === 4 && (
              <div className="space-y-6">
                <h2 className="font-serif text-2xl text-[#191919] flex items-center gap-2">
                  <Calculator size={24} className="text-[#4D5324]" />
                  Cost Schedule
                </h2>
                
                {/* Variable Costs */}
                <div className="overflow-x-auto">
                  <h3 className="font-sans font-bold text-sm mb-2">Variable Costs (USD/Unit)</h3>
                  <table className="w-full border-collapse">
                    <thead>
                      <tr>
                        <th className="px-2 py-2 text-left text-[10px] uppercase tracking-wider text-[#191919]/40">Item</th>
                        {YEARS.map(y => <th key={y} className="px-2 py-2 text-[10px] text-[#191919]/40">{y}</th>)}
                      </tr>
                    </thead>
                    <tbody>
                      {['materials', 'packaging', 'transportation'].map(item => (
                        <tr key={item} className="border-t border-[#191919]/5">
                          <td className="px-2 py-2 text-xs font-semibold capitalize">{item}</td>
                          {renderYearInputs('costs', 'variable', item)}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* Fixed Costs */}
                <div className="overflow-x-auto">
                  <h3 className="font-sans font-bold text-sm mb-2">Fixed Costs (USD/Unit)</h3>
                  <table className="w-full border-collapse">
                    <thead>
                      <tr>
                        <th className="px-2 py-2 text-left text-[10px] uppercase tracking-wider text-[#191919]/40">Item</th>
                        {YEARS.map(y => <th key={y} className="px-2 py-2 text-[10px] text-[#191919]/40">{y}</th>)}
                      </tr>
                    </thead>
                    <tbody>
                      {['labor', 'utilities', 'insurance'].map(item => (
                        <tr key={item} className="border-t border-[#191919]/5">
                          <td className="px-2 py-2 text-xs font-semibold capitalize">{item}</td>
                          {renderYearInputs('costs', 'fixed', item)}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* Inflation */}
                <div className="overflow-x-auto">
                  <h3 className="font-sans font-bold text-sm mb-2">Inflation Rate (%)</h3>
                  <table className="w-full border-collapse">
                    <thead>
                      <tr>
                        {YEARS.map(y => <th key={y} className="px-2 py-2 text-[10px] text-[#191919]/40">{y}</th>)}
                      </tr>
                    </thead>
                    <tbody>
                      <tr className="border-t border-[#191919]/5">
                        {renderSimpleYearInputs('costs', 'inflation')}
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* Step 5: Income Statement */}
            {step === 5 && (
              <div className="space-y-6">
                <h2 className="font-serif text-2xl text-[#191919] flex items-center gap-2">
                  <FileSpreadsheet size={24} className="text-[#4D5324]" />
                  Income Statement
                </h2>
                <div className="overflow-x-auto">
                  <table className="w-full border-collapse">
                    <thead>
                      <tr>
                        <th className="px-2 py-2 text-left text-[10px] uppercase tracking-wider text-[#191919]/40">Item</th>
                        {YEARS.map(y => <th key={y} className="px-2 py-2 text-[10px] text-[#191919]/40">{y}</th>)}
                      </tr>
                    </thead>
                    <tbody>
                      {[
                        ['interestExpense', 'Interest Expense'],
                        ['taxRate', 'Tax Rate (%)'],
                        ['sgna', 'SG&A'],
                        ['other', 'Other'],
                        ['depreciation', 'Depreciation'],
                        ['interest', 'Interest'],
                        ['currentTax', 'Current Tax'],
                        ['deferredTax', 'Deferred Tax']
                      ].map(([row, label]) => (
                        <tr key={row} className="border-t border-[#191919]/5">
                          <td className="px-2 py-2 text-xs font-semibold">{label}</td>
                          {renderSimpleYearInputs('incomeStatement', row)}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* Step 6: Working Capital */}
            {step === 6 && (
              <div className="space-y-6">
                <h2 className="font-serif text-2xl text-[#191919] flex items-center gap-2">
                  <Wallet size={24} className="text-[#4D5324]" />
                  Working Capital Schedule
                </h2>
                <div className="overflow-x-auto">
                  <table className="w-full border-collapse">
                    <thead>
                      <tr>
                        <th className="px-2 py-2 text-left text-[10px] uppercase tracking-wider text-[#191919]/40">Item</th>
                        {YEARS.map(y => <th key={y} className="px-2 py-2 text-[10px] text-[#191919]/40">{y}</th>)}
                      </tr>
                    </thead>
                    <tbody>
                      {[
                        ['daysInPeriod', 'Days in Period'],
                        ['arDays', 'Accounts Receivable (Days)'],
                        ['inventoryDays', 'Inventory (Days)'],
                        ['apDays', 'Accounts Payable (Days)']
                      ].map(([row, label]) => (
                        <tr key={row} className="border-t border-[#191919]/5">
                          <td className="px-2 py-2 text-xs font-semibold">{label}</td>
                          {renderSimpleYearInputs('workingCapital', row)}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* Navigation Buttons */}
            <div className="flex justify-between gap-4 pt-6 border-t border-[#191919]/10 mt-8">
              {step > 1 ? (
                <button
                  type="button"
                  onClick={handleBack}
                  className="px-6 py-3 bg-[#F6F6F2] text-[#191919] font-sans font-bold rounded-xl hover:bg-[#191919]/10 transition-all flex items-center gap-2"
                >
                  <ArrowLeft size={16} />
                  Back
                </button>
              ) : (
                <div />
              )}
              
              {step < 6 ? (
                <button
                  type="button"
                  onClick={handleNext}
                  className="px-6 py-3 bg-[#4D5324] text-white font-sans font-bold rounded-xl hover:bg-[#3d421e] transition-all flex items-center gap-2"
                >
                  Next
                  <ArrowRight size={16} />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleSubmit}
                  disabled={loading}
                  className="px-6 py-3 bg-[#4D5324] text-white font-sans font-bold rounded-xl hover:bg-[#3d421e] transition-all flex items-center gap-2 disabled:opacity-50"
                >
                  {loading ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />}
                  Submit
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
      <Footer />
    </>
  );
};

export default CorporateProfileForm;