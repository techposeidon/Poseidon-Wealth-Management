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
  TrendingUp,
  DollarSign,
  Calculator,
  Wallet,
  FileSpreadsheet
} from 'lucide-react';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';

const ALL_YEARS = ['2020A', '2021A', '2022A', '2023F', '2024F', '2025F', '2026F', '2027F', 'Term'];
const FORECAST_YEARS = ['2023F', '2024F', '2025F', '2026F', '2027F', 'Term'];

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
        plantCapacity: '1600',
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
        interestExpense: '2520',
        taxRate: '30.0',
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

  // Helper: Get numeric value safely
  const getNum = (value) => {
    if (value === undefined || value === null || value === '') return 0;
    const num = Number(value);
    return isNaN(num) ? 0 : num;
  };

  // Calculate Revenue from Sales Volume and Unit Price
  const calculateRevenue = (year) => {
    const daysInPeriod = getNum(formData.corporateFinancialData.revenue.daysInPeriod[year]) || 365;
    const salesVolumePerDay = getNum(formData.corporateFinancialData.revenue.salesVolumePerDay[year]);
    const unitPrice = getNum(formData.corporateFinancialData.revenue.unitPrice[year]);
    const salesVolumeUnits = salesVolumePerDay * daysInPeriod;
    return salesVolumeUnits * unitPrice;
  };

  // Calculate COGS from costs
  const calculateCOGS = (year) => {
    const daysInPeriod = getNum(formData.corporateFinancialData.revenue.daysInPeriod[year]) || 365;
    const salesVolumePerDay = getNum(formData.corporateFinancialData.revenue.salesVolumePerDay[year]);
    const salesVolumeUnits = salesVolumePerDay * daysInPeriod;

    const varMaterials = getNum(formData.corporateFinancialData.costs.variable.materials[year]);
    const varPackaging = getNum(formData.corporateFinancialData.costs.variable.packaging[year]);
    const varTransport = getNum(formData.corporateFinancialData.costs.variable.transportation[year]);
    const fixLabor = getNum(formData.corporateFinancialData.costs.fixed.labor[year]);
    const fixUtilities = getNum(formData.corporateFinancialData.costs.fixed.utilities[year]);
    const fixInsurance = getNum(formData.corporateFinancialData.costs.fixed.insurance[year]);

    const totalCostPerUnit = varMaterials + varPackaging + varTransport + fixLabor + fixUtilities + fixInsurance;
    return totalCostPerUnit * salesVolumeUnits;
  };

  // Calculate EBITDA
  const calculateEBITDA = (year) => {
    const revenue = calculateRevenue(year);
    const cogs = calculateCOGS(year);
    const grossProfit = revenue - cogs;
    const sgna = getNum(formData.corporateFinancialData.incomeStatement.sgna[year]);
    const other = getNum(formData.corporateFinancialData.incomeStatement.other[year]);
    return grossProfit - sgna - other;
  };

  // Calculate Net Income
  const calculateNetIncome = (year) => {
    const ebitda = calculateEBITDA(year);
    const depreciation = getNum(formData.corporateFinancialData.incomeStatement.depreciation[year]);
    const interest = getNum(formData.corporateFinancialData.incomeStatement.interest[year]);
    const ebit = ebitda - depreciation;
    const ebt = ebit - interest;
    const taxRate = getNum(formData.corporateFinancialData.incomeStatement.taxRate);
    const taxRateDecimal = taxRate > 1 ? taxRate / 100 : taxRate;
    const currentTax = getNum(formData.corporateFinancialData.incomeStatement.currentTax[year]);
    const deferredTax = getNum(formData.corporateFinancialData.incomeStatement.deferredTax[year]);
    return ebt - currentTax - deferredTax;
  };

  // Calculate Working Capital
  const calculateWorkingCapital = (year) => {
    const daysInPeriod = getNum(formData.corporateFinancialData.workingCapital.daysInPeriod[year]) || 365;
    const revenue = calculateRevenue(year);
    const cogs = calculateCOGS(year);
    const arDays = getNum(formData.corporateFinancialData.workingCapital.arDays[year]);
    const inventoryDays = getNum(formData.corporateFinancialData.workingCapital.inventoryDays[year]);
    const apDays = getNum(formData.corporateFinancialData.workingCapital.apDays[year]);

    const ar = (revenue * arDays) / daysInPeriod;
    const inventory = (cogs * inventoryDays) / daysInPeriod;
    const ap = (cogs * apDays) / daysInPeriod;
    const currentAssets = ar + inventory;
    const currentLiabilities = ap;
    const netWorkingCapital = currentAssets - currentLiabilities;

    return { ar, inventory, ap, currentAssets, currentLiabilities, netWorkingCapital };
  };

  const handleCompanyChange = (e) => {
    setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));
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

  const handleSingleValueChange = (section, field, value) => {
    setFormData(prev => ({
      ...prev,
      corporateFinancialData: {
        ...prev.corporateFinancialData,
        [section]: {
          ...prev.corporateFinancialData[section],
          [field]: value
        }
      }
    }));
  };

  // Render input cell
  const renderInput = (section, subSection, row, year, placeholder = '0') => {
    return (
      <td className="px-1.5 py-1.5">
        <input
          type="text"
          value={formData.corporateFinancialData[section]?.[subSection]?.[row]?.[year] || ''}
          onChange={(e) => handleCellChange(section, subSection, row, year, e.target.value)}
          className="w-full px-2 py-1.5 text-[11px] bg-[#F6F6F2] border border-[#191919]/10 rounded focus:ring-1 focus:ring-[#4D5324] focus:border-transparent text-center"
          placeholder={placeholder}
        />
      </td>
    );
  };

  // Render simple input (no subsection)
  const renderSimpleInput = (section, row, year, placeholder = '0') => {
    return (
      <td className="px-1.5 py-1.5">
        <input
          type="text"
          value={formData.corporateFinancialData[section]?.[row]?.[year] || ''}
          onChange={(e) => handleCellChange(section, null, row, year, e.target.value)}
          className="w-full px-2 py-1.5 text-[11px] bg-[#F6F6F2] border border-[#191919]/10 rounded focus:ring-1 focus:ring-[#4D5324] focus:border-transparent text-center"
          placeholder={placeholder}
        />
      </td>
    );
  };

  // Render calculated cell (greyed out)
    const renderCalculated = (value, prefix = '') => {
      const displayValue = value !== 0 && !isNaN(value) ? `${prefix}${Number(value).toLocaleString(undefined, { maximumFractionDigits: 1 })}` : '—';
      return (
        <td className="px-1.5 py-1.5">
          <div className="w-full px-2 py-1.5 text-[10px] bg-[#4D5324]/10 border border-dashed border-[#4D5324]/30 rounded text-center text-[#4D5324] font-medium italic cursor-not-allowed" title="Auto-calculated">
            {displayValue}
          </div>
        </td>
      );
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
    { num: 1, label: 'Company', icon: Building2 },
    { num: 2, label: 'Drivers', icon: TrendingUp },
    { num: 3, label: 'Revenue', icon: DollarSign },
    { num: 4, label: 'Costs', icon: Calculator },
    { num: 5, label: 'Income', icon: FileSpreadsheet },
    { num: 6, label: 'Working Capital', icon: Wallet }
  ];

  return (
    <>
      <Navbar />
      <div className="min-h-screen bg-[#F6F6F2] pt-28 pb-12">
        <div className="container-custom max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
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
              <div className="h-full bg-[#4D5324] rounded-full transition-all duration-500" style={{ width: `${(step / 6) * 100}%` }} />
            </div>
          </div>

          {/* Form Card */}
          <div className="bg-white rounded-2xl shadow-sm border border-[#191919]/5 p-4 md:p-6">
            {/* Step 1: Company Details */}
            {step === 1 && (
              <div className="space-y-6 max-w-2xl">
                <h2 className="font-serif text-2xl text-[#191919] flex items-center gap-2">
                  <Building2 size={24} className="text-[#4D5324]" />
                  Company Details
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block font-sans font-semibold text-sm mb-2">Company PAN *</label>
                    <div className="relative">
                      <BadgeCheck className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[#191919]/40" />
                      <input type="text" name="companyPAN" value={formData.companyPAN} onChange={handleCompanyChange} maxLength="10" className="w-full pl-11 pr-4 py-3 bg-[#F6F6F2] border border-[#191919]/10 rounded-xl uppercase" placeholder="ABCDE1234F" required />
                    </div>
                  </div>
                  <div>
                    <label className="block font-sans font-semibold text-sm mb-2">CIN *</label>
                    <div className="relative">
                      <FileText className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[#191919]/40" />
                      <input type="text" name="cinNumber" value={formData.cinNumber} onChange={handleCompanyChange} className="w-full pl-11 pr-4 py-3 bg-[#F6F6F2] border border-[#191919]/10 rounded-xl" placeholder="U12345MH2023PTC123456" required />
                    </div>
                  </div>
                </div>
                <div>
                  <label className="block font-sans font-semibold text-sm mb-2">Company Address</label>
                  <div className="relative">
                    <MapPin className="absolute left-4 top-4 w-4 h-4 text-[#191919]/40" />
                    <textarea name="companyAddress" value={formData.companyAddress} onChange={handleCompanyChange} rows="3" className="w-full pl-11 pr-4 py-3 bg-[#F6F6F2] border border-[#191919]/10 rounded-xl resize-none" placeholder="Enter company address" />
                  </div>
                </div>
                <div>
                  <label className="block font-sans font-semibold text-sm mb-2">Website (Optional)</label>
                  <div className="relative">
                    <Globe className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[#191919]/40" />
                    <input type="url" name="website" value={formData.website} onChange={handleCompanyChange} className="w-full pl-11 pr-4 py-3 bg-[#F6F6F2] border border-[#191919]/10 rounded-xl" placeholder="https://www.company.com" />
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
                
                <div>
                  <label className="block font-sans font-semibold text-sm mb-2">Model Running:</label>
                  <select
                    value={formData.corporateFinancialData.drivers.driverSwitch}
                    onChange={(e) => {
                      setFormData(prev => ({
                        ...prev,
                        corporateFinancialData: {
                          ...prev.corporateFinancialData,
                          drivers: { ...prev.corporateFinancialData.drivers, driverSwitch: e.target.value }
                        }
                      }));
                    }}
                    className="w-full md:w-64 px-4 py-3 bg-[#F6F6F2] border border-[#191919]/10 rounded-xl font-sans"
                  >
                    <option value="Best">Best Case Drivers</option>
                    <option value="Base">Base Case Drivers</option>
                    <option value="Worst">Worst Case Drivers</option>
                  </select>
                </div>

                {/* Sales Volume Growth - Forecast years only */}
                <div className="overflow-x-auto">
                  <h3 className="font-sans font-bold text-sm mb-2">Sales Volume Growth</h3>
                  <table className="w-full border-collapse min-w-[600px]">
                    <thead>
                      <tr>
                        <th className="px-2 py-2 text-left text-[10px] uppercase tracking-wider text-[#191919]/40 bg-[#F6F6F2]">Case</th>
                        {FORECAST_YEARS.map(y => <th key={y} className="px-2 py-2 text-[10px] text-[#191919]/40 bg-[#F6F6F2]">{y}</th>)}
                      </tr>
                    </thead>
                    <tbody>
                      {['best', 'base', 'worst'].map(caseType => (
                        <tr key={caseType} className="border-t border-[#191919]/5">
                          <td className="px-2 py-2 text-xs font-semibold capitalize">{caseType}</td>
                          {FORECAST_YEARS.map(y => renderInput('drivers', 'salesVolumeGrowth', caseType, y))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* Pricing Increases - Forecast years only */}
                <div className="overflow-x-auto">
                  <h3 className="font-sans font-bold text-sm mb-2">Pricing Increases</h3>
                  <table className="w-full border-collapse min-w-[600px]">
                    <thead>
                      <tr>
                        <th className="px-2 py-2 text-left text-[10px] uppercase tracking-wider text-[#191919]/40 bg-[#F6F6F2]">Case</th>
                        {FORECAST_YEARS.map(y => <th key={y} className="px-2 py-2 text-[10px] text-[#191919]/40 bg-[#F6F6F2]">{y}</th>)}
                      </tr>
                    </thead>
                    <tbody>
                      {['best', 'base', 'worst'].map(caseType => (
                        <tr key={caseType} className="border-t border-[#191919]/5">
                          <td className="px-2 py-2 text-xs font-semibold capitalize">{caseType}</td>
                          {FORECAST_YEARS.map(y => renderInput('drivers', 'pricingIncreases', caseType, y))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* Capex - Forecast years only */}
                <div className="overflow-x-auto">
                  <h3 className="font-sans font-bold text-sm mb-2">Capital Expenditure (USD thousands)</h3>
                  <table className="w-full border-collapse min-w-[600px]">
                    <thead>
                      <tr>
                        <th className="px-2 py-2 text-left text-[10px] uppercase tracking-wider text-[#191919]/40 bg-[#F6F6F2]">Case</th>
                        {FORECAST_YEARS.map(y => <th key={y} className="px-2 py-2 text-[10px] text-[#191919]/40 bg-[#F6F6F2]">{y}</th>)}
                      </tr>
                    </thead>
                    <tbody>
                      {['best', 'base', 'worst'].map(caseType => (
                        <tr key={caseType} className="border-t border-[#191919]/5">
                          <td className="px-2 py-2 text-xs font-semibold capitalize">{caseType}</td>
                          {FORECAST_YEARS.map(y => renderInput('drivers', 'capex', caseType, y))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* Inflation - All years */}
                <div className="overflow-x-auto">
                  <h3 className="font-sans font-bold text-sm mb-2">Inflation Rate (%)</h3>
                  <table className="w-full border-collapse min-w-[600px]">
                    <thead>
                      <tr>
                        {ALL_YEARS.map(y => <th key={y} className="px-2 py-2 text-[10px] text-[#191919]/40 bg-[#F6F6F2]">{y}</th>)}
                      </tr>
                    </thead>
                    <tbody>
                      <tr className="border-t border-[#191919]/5">
                        {ALL_YEARS.map(y => renderSimpleInput('drivers', 'inflationRate', y))}
                      </tr>
                    </tbody>
                  </table>
                </div>

                {/* Working Capital - Forecast years only */}
                <div className="overflow-x-auto">
                  <h3 className="font-sans font-bold text-sm mb-2">Working Capital (Days)</h3>
                  <table className="w-full border-collapse min-w-[600px]">
                    <thead>
                      <tr>
                        <th className="px-2 py-2 text-left text-[10px] uppercase tracking-wider text-[#191919]/40 bg-[#F6F6F2]">Item</th>
                        {FORECAST_YEARS.map(y => <th key={y} className="px-2 py-2 text-[10px] text-[#191919]/40 bg-[#F6F6F2]">{y}</th>)}
                      </tr>
                    </thead>
                    <tbody>
                      {['arDays', 'inventoryDays', 'apDays'].map(item => (
                        <tr key={item} className="border-t border-[#191919]/5">
                          <td className="px-2 py-2 text-xs font-semibold">
                            {item === 'arDays' ? 'Accounts Receivable' : item === 'inventoryDays' ? 'Inventory' : 'Accounts Payable'}
                          </td>
                          {FORECAST_YEARS.map(y => renderInput('drivers', 'workingCapital', item, y))}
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
                
                {/* Plant Capacity - single value */}
                <div className="max-w-xs">
                  <label className="block font-sans font-semibold text-sm mb-2">Plant Capacity (Units/Day)</label>
                  <input
                    type="text"
                    value={formData.corporateFinancialData.revenue.plantCapacity}
                    onChange={(e) => handleSingleValueChange('revenue', 'plantCapacity', e.target.value)}
                    className="w-full px-4 py-3 bg-[#F6F6F2] border border-[#191919]/10 rounded-xl"
                    placeholder="1600"
                  />
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full border-collapse min-w-[700px]">
                    <thead>
                      <tr>
                        <th className="px-2 py-2 text-left text-[10px] uppercase tracking-wider text-[#191919]/40 bg-[#F6F6F2]">Item</th>
                        {ALL_YEARS.map(y => <th key={y} className="px-2 py-2 text-[10px] text-[#191919]/40 bg-[#F6F6F2]">{y}</th>)}
                      </tr>
                    </thead>
                    <tbody>
                      <tr className="border-t border-[#191919]/5">
                        <td className="px-2 py-2 text-xs font-semibold">Days in Period</td>
                        {ALL_YEARS.map(y => renderSimpleInput('revenue', 'daysInPeriod', y, '365'))}
                      </tr>
                      <tr className="border-t border-[#191919]/5">
                        <td className="px-2 py-2 text-xs font-semibold">Sales Volume Growth (%)</td>
                        {ALL_YEARS.map(y => renderSimpleInput('revenue', 'salesVolumeGrowth', y))}
                      </tr>
                      <tr className="border-t border-[#191919]/5">
                        <td className="px-2 py-2 text-xs font-semibold">Sales Volume (Units/Day)</td>
                        {ALL_YEARS.map(y => renderSimpleInput('revenue', 'salesVolumePerDay', y))}
                      </tr>
                      <tr className="border-t border-[#191919]/5">
                        <td className="px-2 py-2 text-xs font-semibold">Pricing Increases (%)</td>
                        {ALL_YEARS.map(y => renderSimpleInput('revenue', 'pricingIncreases', y))}
                      </tr>
                      <tr className="border-t border-[#191919]/5">
                        <td className="px-2 py-2 text-xs font-semibold">Unit Price (USD/Unit)</td>
                        {ALL_YEARS.map(y => renderSimpleInput('revenue', 'unitPrice', y))}
                      </tr>
                      {/* Calculated rows */}
                      <tr className="border-t border-[#191919]/5 bg-[#F6F6F2]/50">
                        <td className="px-2 py-2 text-xs font-semibold text-[#191919]/60">Sales Volume (Units) — Auto</td>
                        {ALL_YEARS.map(y => {
                          const days = getNum(formData.corporateFinancialData.revenue.daysInPeriod[y]) || 365;
                          const perDay = getNum(formData.corporateFinancialData.revenue.salesVolumePerDay[y]);
                          return renderCalculated(perDay * days);
                        })}
                      </tr>
                      <tr className="border-t border-[#191919]/5 bg-[#F6F6F2]/50">
                        <td className="px-2 py-2 text-xs font-semibold text-[#191919]/60">Revenue — Auto</td>
                        {ALL_YEARS.map(y => renderCalculated(calculateRevenue(y)))}
                      </tr>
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
                
                <div className="overflow-x-auto">
                  <h3 className="font-sans font-bold text-sm mb-2">Variable Costs (USD/Unit)</h3>
                  <table className="w-full border-collapse min-w-[700px]">
                    <thead>
                      <tr>
                        <th className="px-2 py-2 text-left text-[10px] uppercase tracking-wider text-[#191919]/40 bg-[#F6F6F2]">Item</th>
                        {ALL_YEARS.map(y => <th key={y} className="px-2 py-2 text-[10px] text-[#191919]/40 bg-[#F6F6F2]">{y}</th>)}
                      </tr>
                    </thead>
                    <tbody>
                      {['materials', 'packaging', 'transportation'].map(item => (
                        <tr key={item} className="border-t border-[#191919]/5">
                          <td className="px-2 py-2 text-xs font-semibold capitalize">{item}</td>
                          {ALL_YEARS.map(y => renderInput('costs', 'variable', item, y))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <div className="overflow-x-auto">
                  <h3 className="font-sans font-bold text-sm mb-2">Fixed Costs (USD/Unit)</h3>
                  <table className="w-full border-collapse min-w-[700px]">
                    <thead>
                      <tr>
                        <th className="px-2 py-2 text-left text-[10px] uppercase tracking-wider text-[#191919]/40 bg-[#F6F6F2]">Item</th>
                        {ALL_YEARS.map(y => <th key={y} className="px-2 py-2 text-[10px] text-[#191919]/40 bg-[#F6F6F2]">{y}</th>)}
                      </tr>
                    </thead>
                    <tbody>
                      {['labor', 'utilities', 'insurance'].map(item => (
                        <tr key={item} className="border-t border-[#191919]/5">
                          <td className="px-2 py-2 text-xs font-semibold capitalize">{item}</td>
                          {ALL_YEARS.map(y => renderInput('costs', 'fixed', item, y))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <div className="overflow-x-auto">
                  <h3 className="font-sans font-bold text-sm mb-2">Inflation Rate (%)</h3>
                  <table className="w-full border-collapse min-w-[700px]">
                    <thead>
                      <tr>
                        {ALL_YEARS.map(y => <th key={y} className="px-2 py-2 text-[10px] text-[#191919]/40 bg-[#F6F6F2]">{y}</th>)}
                      </tr>
                    </thead>
                    <tbody>
                      <tr className="border-t border-[#191919]/5">
                        {ALL_YEARS.map(y => renderSimpleInput('costs', 'inflation', y))}
                      </tr>
                    </tbody>
                  </table>
                </div>

                {/* COGS Auto-calculated */}
                <div className="overflow-x-auto">
                  <h3 className="font-sans font-bold text-sm mb-2">Total COGS — Auto Calculated</h3>
                  <table className="w-full border-collapse min-w-[700px]">
                    <thead>
                      <tr>
                        {ALL_YEARS.map(y => <th key={y} className="px-2 py-2 text-[10px] text-[#191919]/40 bg-[#F6F6F2]">{y}</th>)}
                      </tr>
                    </thead>
                    <tbody>
                      <tr className="border-t border-[#191919]/5">
                        {ALL_YEARS.map(y => renderCalculated(calculateCOGS(y)))}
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
                
                {/* Static values */}
                <div className="grid grid-cols-2 gap-4 max-w-md">
                  <div>
                    <label className="block font-sans font-semibold text-sm mb-2">Interest Expense</label>
                    <input type="text" value={formData.corporateFinancialData.incomeStatement.interestExpense} onChange={(e) => handleSingleValueChange('incomeStatement', 'interestExpense', e.target.value)} className="w-full px-4 py-3 bg-[#F6F6F2] border border-[#191919]/10 rounded-xl" />
                  </div>
                  <div>
                    <label className="block font-sans font-semibold text-sm mb-2">Tax Rate (%)</label>
                    <input type="text" value={formData.corporateFinancialData.incomeStatement.taxRate} onChange={(e) => handleSingleValueChange('incomeStatement', 'taxRate', e.target.value)} className="w-full px-4 py-3 bg-[#F6F6F2] border border-[#191919]/10 rounded-xl" />
                  </div>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full border-collapse min-w-[700px]">
                    <thead>
                      <tr>
                        <th className="px-2 py-2 text-left text-[10px] uppercase tracking-wider text-[#191919]/40 bg-[#F6F6F2]">Item</th>
                        {ALL_YEARS.map(y => <th key={y} className="px-2 py-2 text-[10px] text-[#191919]/40 bg-[#F6F6F2]">{y}</th>)}
                      </tr>
                    </thead>
                    <tbody>
                      {/* Auto-calculated */}
                      <tr className="border-t border-[#191919]/5 bg-[#F6F6F2]/50">
                        <td className="px-2 py-2 text-xs font-semibold text-[#191919]/60">Revenue — Auto</td>
                        {ALL_YEARS.map(y => renderCalculated(calculateRevenue(y)))}
                      </tr>
                      <tr className="border-t border-[#191919]/5 bg-[#F6F6F2]/50">
                        <td className="px-2 py-2 text-xs font-semibold text-[#191919]/60">COGS — Auto</td>
                        {ALL_YEARS.map(y => renderCalculated(calculateCOGS(y)))}
                      </tr>
                      <tr className="border-t border-[#191919]/5 bg-[#F6F6F2]/50">
                        <td className="px-2 py-2 text-xs font-semibold text-[#191919]/60">Gross Profit — Auto</td>
                        {ALL_YEARS.map(y => renderCalculated(calculateRevenue(y) - calculateCOGS(y)))}
                      </tr>
                      {/* Inputs */}
                      <tr className="border-t border-[#191919]/5">
                        <td className="px-2 py-2 text-xs font-semibold">SG&A</td>
                        {ALL_YEARS.map(y => renderSimpleInput('incomeStatement', 'sgna', y))}
                      </tr>
                      <tr className="border-t border-[#191919]/5">
                        <td className="px-2 py-2 text-xs font-semibold">Other</td>
                        {ALL_YEARS.map(y => renderSimpleInput('incomeStatement', 'other', y))}
                      </tr>
                      {/* Auto-calculated */}
                      <tr className="border-t border-[#191919]/5 bg-[#F6F6F2]/50">
                        <td className="px-2 py-2 text-xs font-semibold text-[#191919]/60">EBITDA — Auto</td>
                        {ALL_YEARS.map(y => renderCalculated(calculateEBITDA(y)))}
                      </tr>
                      {/* Inputs */}
                      <tr className="border-t border-[#191919]/5">
                        <td className="px-2 py-2 text-xs font-semibold">Depreciation</td>
                        {ALL_YEARS.map(y => renderSimpleInput('incomeStatement', 'depreciation', y))}
                      </tr>
                      {/* Auto */}
                      <tr className="border-t border-[#191919]/5 bg-[#F6F6F2]/50">
                        <td className="px-2 py-2 text-xs font-semibold text-[#191919]/60">EBIT — Auto</td>
                        {ALL_YEARS.map(y => renderCalculated(calculateEBITDA(y) - getNum(formData.corporateFinancialData.incomeStatement.depreciation[y])))}
                      </tr>
                      {/* Inputs */}
                      <tr className="border-t border-[#191919]/5">
                        <td className="px-2 py-2 text-xs font-semibold">Interest</td>
                        {ALL_YEARS.map(y => renderSimpleInput('incomeStatement', 'interest', y))}
                      </tr>
                      {/* Auto */}
                      <tr className="border-t border-[#191919]/5 bg-[#F6F6F2]/50">
                        <td className="px-2 py-2 text-xs font-semibold text-[#191919]/60">EBT — Auto</td>
                        {ALL_YEARS.map(y => {
                          const ebitda = calculateEBITDA(y);
                          const depreciation = getNum(formData.corporateFinancialData.incomeStatement.depreciation[y]);
                          const interest = getNum(formData.corporateFinancialData.incomeStatement.interest[y]);
                          return renderCalculated(ebitda - depreciation - interest);
                        })}
                      </tr>
                      {/* Inputs */}
                      <tr className="border-t border-[#191919]/5">
                        <td className="px-2 py-2 text-xs font-semibold">Current Tax</td>
                        {ALL_YEARS.map(y => renderSimpleInput('incomeStatement', 'currentTax', y))}
                      </tr>
                      <tr className="border-t border-[#191919]/5">
                        <td className="px-2 py-2 text-xs font-semibold">Deferred Tax</td>
                        {ALL_YEARS.map(y => renderSimpleInput('incomeStatement', 'deferredTax', y))}
                      </tr>
                      {/* Auto */}
                      <tr className="border-t border-[#191919]/5 bg-[#F6F6F2]/50">
                        <td className="px-2 py-2 text-xs font-semibold text-[#191919]/60">Net Income — Auto</td>
                        {ALL_YEARS.map(y => renderCalculated(calculateNetIncome(y)))}
                      </tr>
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
                  <table className="w-full border-collapse min-w-[700px]">
                    <thead>
                      <tr>
                        <th className="px-2 py-2 text-left text-[10px] uppercase tracking-wider text-[#191919]/40 bg-[#F6F6F2]">Item</th>
                        {ALL_YEARS.map(y => <th key={y} className="px-2 py-2 text-[10px] text-[#191919]/40 bg-[#F6F6F2]">{y}</th>)}
                      </tr>
                    </thead>
                    <tbody>
                      <tr className="border-t border-[#191919]/5">
                        <td className="px-2 py-2 text-xs font-semibold">Days in Period</td>
                        {ALL_YEARS.map(y => renderSimpleInput('workingCapital', 'daysInPeriod', y, '365'))}
                      </tr>
                      <tr className="border-t border-[#191919]/5">
                        <td className="px-2 py-2 text-xs font-semibold">Accounts Receivable (Days)</td>
                        {ALL_YEARS.map(y => renderSimpleInput('workingCapital', 'arDays', y))}
                      </tr>
                      <tr className="border-t border-[#191919]/5">
                        <td className="px-2 py-2 text-xs font-semibold">Inventory (Days)</td>
                        {ALL_YEARS.map(y => renderSimpleInput('workingCapital', 'inventoryDays', y))}
                      </tr>
                      <tr className="border-t border-[#191919]/5">
                        <td className="px-2 py-2 text-xs font-semibold">Accounts Payable (Days)</td>
                        {ALL_YEARS.map(y => renderSimpleInput('workingCapital', 'apDays', y))}
                      </tr>
                      {/* Auto-calculated */}
                      <tr className="border-t border-[#191919]/5 bg-[#F6F6F2]/50">
                        <td className="px-2 py-2 text-xs font-semibold text-[#191919]/60">Accounts Receivable — Auto</td>
                        {ALL_YEARS.map(y => renderCalculated(calculateWorkingCapital(y).ar))}
                      </tr>
                      <tr className="border-t border-[#191919]/5 bg-[#F6F6F2]/50">
                        <td className="px-2 py-2 text-xs font-semibold text-[#191919]/60">Inventory — Auto</td>
                        {ALL_YEARS.map(y => renderCalculated(calculateWorkingCapital(y).inventory))}
                      </tr>
                      <tr className="border-t border-[#191919]/5 bg-[#F6F6F2]/50">
                        <td className="px-2 py-2 text-xs font-semibold text-[#191919]/60">Accounts Payable — Auto</td>
                        {ALL_YEARS.map(y => renderCalculated(calculateWorkingCapital(y).ap))}
                      </tr>
                      <tr className="border-t border-[#191919]/5 bg-[#F6F6F2]/50">
                        <td className="px-2 py-2 text-xs font-semibold text-[#191919]/60">Current Assets — Auto</td>
                        {ALL_YEARS.map(y => renderCalculated(calculateWorkingCapital(y).currentAssets))}
                      </tr>
                      <tr className="border-t border-[#191919]/5 bg-[#F6F6F2]/50">
                        <td className="px-2 py-2 text-xs font-semibold text-[#191919]/60">Current Liabilities — Auto</td>
                        {ALL_YEARS.map(y => renderCalculated(calculateWorkingCapital(y).currentLiabilities))}
                      </tr>
                      <tr className="border-t border-[#191919]/5 bg-[#F6F6F2]/50">
                        <td className="px-2 py-2 text-xs font-semibold text-[#191919]/60">Net Working Capital — Auto</td>
                        {ALL_YEARS.map(y => renderCalculated(calculateWorkingCapital(y).netWorkingCapital))}
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* Navigation Buttons */}
            <div className="flex justify-between gap-4 pt-6 border-t border-[#191919]/10 mt-8">
              {step > 1 ? (
                <button type="button" onClick={handleBack} className="px-6 py-3 bg-[#F6F6F2] text-[#191919] font-sans font-bold rounded-xl hover:bg-[#191919]/10 transition-all flex items-center gap-2">
                  <ArrowLeft size={16} />
                  Back
                </button>
              ) : (
                <div />
              )}
              
              {step < 6 ? (
                <button type="button" onClick={handleNext} className="px-6 py-3 bg-[#4D5324] text-white font-sans font-bold rounded-xl hover:bg-[#3d421e] transition-all flex items-center gap-2">
                  Next
                  <ArrowRight size={16} />
                </button>
              ) : (
                <button type="button" onClick={handleSubmit} disabled={loading} className="px-6 py-3 bg-[#4D5324] text-white font-sans font-bold rounded-xl hover:bg-[#3d421e] transition-all flex items-center gap-2 disabled:opacity-50">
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