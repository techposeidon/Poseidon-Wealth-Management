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

// Dynamic Years
const currentYear = new Date().getFullYear();
const ALL_YEARS = [
  `${currentYear - 3}A`, `${currentYear - 2}A`, `${currentYear - 1}A`,
  `${currentYear}F`, `${currentYear + 1}F`, `${currentYear + 2}F`, `${currentYear + 3}F`, `${currentYear + 4}F`,
  'Term'
];
const FORECAST_YEARS = [`${currentYear}F`, `${currentYear + 1}F`, `${currentYear + 2}F`, `${currentYear + 3}F`, `${currentYear + 4}F`, 'Term'];

const CorporateProfileForm = ({ mode = 'complete' }) => {
  const navigate = useNavigate();
  const { client, updateClient } = useClientAuth();
  const [loading, setLoading] = useState(false);
  const [step, setStep] = useState(1);
  const [fetching, setFetching] = useState(true);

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
        plantCapacityPerDay: {},
        operationalEfficiency: {},
        pricingIncreases: {},
        unitPrice: {},
        salesVolumeUnits: {},
        revenue: {}
      },
      costs: {
        salesVolume: {},
        inflation: {},
        variable: { materials: {}, packaging: {}, transportation: {} },
        fixed: { labor: {}, utilities: {}, insurance: {} }
      },
      incomeStatement: {
        inflation: {},
        interestExpense: '2520',
        taxRate: '30.0',
        revenue: {},
        cogs: {},
        grossProfit: {},
        sgna: {},
        other: {},
        ebitda: {},
        depreciation: {},
        ebit: {},
        interest: {},
        ebt: {},
        currentTax: {},
        deferredTax: {},
        totalTax: {},
        netIncome: {}
      },
      workingCapital: {
        daysInPeriod: {},
        revenue: {},
        cogs: {},
        arDays: {},
        inventoryDays: {},
        apDays: {},
        arTotal: {},
        inventoryTotal: {},
        apTotal: {},
        currentAssets: {},
        currentLiabilities: {},
        netWorkingCapital: {}
      }
    }
  });

  useEffect(() => {
    if (mode === 'edit' && client?.corporateFinancialData) {
      setFormData(prev => ({
        ...prev,
        companyPAN: client.companyPAN || '',
        cinNumber: client.cinNumber || '',
        companyAddress: client.companyAddress || '',
        website: client.website || '',
        corporateFinancialData: client.corporateFinancialData
      }));
    } else if (client?.companyPAN) {
      setFormData(prev => ({
        ...prev,
        companyPAN: client.companyPAN || '',
        cinNumber: client.cinNumber || '',
        companyAddress: client.companyAddress || '',
        website: client.website || ''
      }));
    }
    setFetching(false);
  }, [client, mode]);

  const getNum = (value) => {
    if (value === undefined || value === null || value === '') return 0;
    const num = Number(value);
    return isNaN(num) ? 0 : num;
  };

  // Calculations
  const calcSalesVolumeUnits = (year) => {
    const days = getNum(formData.corporateFinancialData.revenue.daysInPeriod[year]) || 365;
    const perDay = getNum(formData.corporateFinancialData.revenue.salesVolumePerDay[year]);
    return perDay * days;
  };

  const calcRevenue = (year) => {
    const units = calcSalesVolumeUnits(year);
    const price = getNum(formData.corporateFinancialData.revenue.unitPrice[year]);
    return units * price;
  };

  const calcOperationalEfficiency = (year) => {
    const salesPerDay = getNum(formData.corporateFinancialData.revenue.salesVolumePerDay[year]);
    const capacity = getNum(formData.corporateFinancialData.revenue.plantCapacity);
    if (capacity === 0) return 0;
    return (salesPerDay / capacity) * 100;
  };

  const calcVariableCostPerUnit = (year) => {
    return getNum(formData.corporateFinancialData.costs.variable.materials[year]) +
           getNum(formData.corporateFinancialData.costs.variable.packaging[year]) +
           getNum(formData.corporateFinancialData.costs.variable.transportation[year]);
  };

  const calcFixedCostPerUnit = (year) => {
    return getNum(formData.corporateFinancialData.costs.fixed.labor[year]) +
           getNum(formData.corporateFinancialData.costs.fixed.utilities[year]) +
           getNum(formData.corporateFinancialData.costs.fixed.insurance[year]);
  };

  const calcTotalCostPerUnit = (year) => {
    return calcVariableCostPerUnit(year) + calcFixedCostPerUnit(year);
  };

  const calcCOGS = (year) => {
    const units = calcSalesVolumeUnits(year);
    return calcTotalCostPerUnit(year) * units;
  };

  const calcVariableCostTotal = (year) => {
    const units = calcSalesVolumeUnits(year);
    return calcVariableCostPerUnit(year) * units;
  };

  const calcFixedCostTotal = (year) => {
    const units = calcSalesVolumeUnits(year);
    return calcFixedCostPerUnit(year) * units;
  };

  const calcGrossProfit = (year) => {
    return calcRevenue(year) - calcCOGS(year);
  };

  const calcEBITDA = (year) => {
    return calcGrossProfit(year) - getNum(formData.corporateFinancialData.incomeStatement.sgna[year]) - getNum(formData.corporateFinancialData.incomeStatement.other[year]);
  };

  const calcEBIT = (year) => {
    return calcEBITDA(year) - getNum(formData.corporateFinancialData.incomeStatement.depreciation[year]);
  };

  const calcEBT = (year) => {
    return calcEBIT(year) - getNum(formData.corporateFinancialData.incomeStatement.interest[year]);
  };

  const calcTotalTax = (year) => {
    return getNum(formData.corporateFinancialData.incomeStatement.currentTax[year]) + getNum(formData.corporateFinancialData.incomeStatement.deferredTax[year]);
  };

  const calcNetIncome = (year) => {
    return calcEBT(year) - calcTotalTax(year);
  };

  const calcWorkingCapital = (year) => {
    const days = getNum(formData.corporateFinancialData.workingCapital.daysInPeriod[year]) || 365;
    const revenue = calcRevenue(year);
    const cogs = calcCOGS(year);
    const arDays = getNum(formData.corporateFinancialData.workingCapital.arDays[year]) || getNum(formData.corporateFinancialData.drivers.workingCapital.arDays[year]);
    const invDays = getNum(formData.corporateFinancialData.workingCapital.inventoryDays[year]) || getNum(formData.corporateFinancialData.drivers.workingCapital.inventoryDays[year]);
    const apDays = getNum(formData.corporateFinancialData.workingCapital.apDays[year]) || getNum(formData.corporateFinancialData.drivers.workingCapital.apDays[year]);

    const ar = (revenue * arDays) / days;
    const inventory = (cogs * invDays) / days;
    const ap = (cogs * apDays) / days;
    const currentAssets = ar + inventory;
    const currentLiabilities = ap;
    const netWC = currentAssets - currentLiabilities;

    return { ar, inventory, ap, currentAssets, currentLiabilities, netWC };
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
        [section]: { ...prev.corporateFinancialData[section], [field]: value }
      }
    }));
  };

  // Render helpers
  const renderInput = (section, subSection, row, year, placeholder = '') => (
    <td className="px-1.5 py-1">
      <input
        type="text"
        value={formData.corporateFinancialData[section]?.[subSection]?.[row]?.[year] || ''}
        onChange={(e) => handleCellChange(section, subSection, row, year, e.target.value)}
        className="w-full px-2 py-1.5 text-[10px] bg-white border border-[#191919]/20 rounded focus:ring-1 focus:ring-[#4D5324] focus:border-transparent text-center font-medium"
        placeholder={placeholder}
      />
    </td>
  );

  const renderSimpleInput = (section, row, year, placeholder = '') => (
    <td className="px-1.5 py-1">
      <input
        type="text"
        value={formData.corporateFinancialData[section]?.[row]?.[year] || ''}
        onChange={(e) => handleCellChange(section, null, row, year, e.target.value)}
        className="w-full px-2 py-1.5 text-[10px] bg-white border border-[#191919]/20 rounded focus:ring-1 focus:ring-[#4D5324] focus:border-transparent text-center font-medium"
        placeholder={placeholder}
      />
    </td>
  );

  const renderCalculated = (value) => {
    const display = value !== 0 && !isNaN(value) ? Number(value).toLocaleString(undefined, { maximumFractionDigits: 1 }) : '—';
    return (
      <td className="px-1.5 py-1">
        <div className="w-full px-2 py-1.5 text-[10px] bg-[#4D5324]/8 border border-dashed border-[#4D5324]/25 rounded text-center text-[#4D5324]/70 font-medium italic cursor-not-allowed">
          {display}
        </div>
      </td>
    );
  };

  const renderPercentCalculated = (value) => {
    const display = value !== 0 && !isNaN(value) ? `${value.toFixed(1)}%` : '—';
    return (
      <td className="px-1.5 py-1">
        <div className="w-full px-2 py-1.5 text-[10px] bg-[#4D5324]/8 border border-dashed border-[#4D5324]/25 rounded text-center text-[#4D5324]/70 font-medium italic cursor-not-allowed">
          {display}
        </div>
      </td>
    );
  };

  const AutoLabel = ({ children }) => (
    <span className="inline-flex items-center gap-1">
      {children}
      <span className="px-1.5 py-0.5 bg-[#4D5324]/10 text-[#4D5324] rounded text-[8px] font-bold">AUTO</span>
    </span>
  );

  const validateStep = () => {
    if (step === 1) {
      if (!formData.companyPAN || !formData.companyPAN.match(/^[A-Z]{5}[0-9]{4}[A-Z]{1}$/)) {
        toast.error('Please enter a valid Company PAN');
        return false;
      }
      if (!formData.cinNumber || !formData.cinNumber.trim()) {
        toast.error('CIN is required');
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
      const endpoint = mode === 'edit' 
        ? `${API_URL}/api/client-auth/corporate-profile`
        : `${API_URL}/api/client-auth/corporate-profile/complete`;
      
      const response = await fetch(endpoint, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(formData)
      });

      const result = await response.json();
      
      if (result.success) {
        toast.success(mode === 'edit' ? 'Profile updated successfully!' : 'Corporate profile completed successfully!');
        if (result.data) updateClient(result.data);
        navigate('/client-dashboard');
      } else {
        toast.error(result.message || 'Failed to save');
      }
    } catch (error) {
      console.error('Submission error:', error);
      toast.error('Failed to save');
    } finally {
      setLoading(false);
    }
  };

  if (fetching) {
    return (
      <>
        <Navbar />
        <div className="min-h-screen flex items-center justify-center pt-28 bg-[#F6F6F2]">
          <Loader2 className="w-12 h-12 text-[#4D5324] animate-spin" />
        </div>
        <Footer />
      </>
    );
  }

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
          {/* Progress */}
          <div className="mb-6">
            <div className="flex items-center justify-between flex-wrap gap-2 mb-4">
              {steps.map((s) => {
                const StepIcon = s.icon;
                return (
                  <div key={s.num} className="flex items-center gap-2">
                    <div className={`flex items-center gap-2 px-3 py-2 rounded-full ${step === s.num ? 'bg-[#4D5324] text-white' : step > s.num ? 'bg-[#4D5324]/10 text-[#4D5324]' : 'bg-white text-[#191919]/40'}`}>
                      <StepIcon size={14} />
                      <span className="font-sans text-xs font-semibold hidden sm:inline">{s.label}</span>
                    </div>
                    {s.num < 6 && <ChevronRight size={14} className="text-[#191919]/20" />}
                  </div>
                );
              })}
            </div>
            <div className="h-1.5 bg-[#191919]/10 rounded-full">
              <div className="h-full bg-[#4D5324] rounded-full transition-all" style={{ width: `${(step / 6) * 100}%` }} />
            </div>
          </div>

          <div className="bg-white rounded-2xl shadow-sm border border-[#191919]/5 p-4 md:p-6">
            {/* STEP 1: COMPANY */}
            {step === 1 && (
              <div className="space-y-6 max-w-2xl">
                <h2 className="font-serif text-2xl flex items-center gap-2"><Building2 size={24} className="text-[#4D5324]" />Company Details</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-semibold mb-2">Company PAN *</label>
                    <input type="text" name="companyPAN" value={formData.companyPAN} onChange={handleCompanyChange} maxLength="10" className="w-full px-4 py-3 bg-[#F6F6F2] border rounded-xl uppercase" placeholder="ABCDE1234F" />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold mb-2">CIN *</label>
                    <input type="text" name="cinNumber" value={formData.cinNumber} onChange={handleCompanyChange} className="w-full px-4 py-3 bg-[#F6F6F2] border rounded-xl" placeholder="U12345MH2023PTC123456" />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-semibold mb-2">Company Address</label>
                  <textarea name="companyAddress" value={formData.companyAddress} onChange={handleCompanyChange} rows="3" className="w-full px-4 py-3 bg-[#F6F6F2] border rounded-xl resize-none" placeholder="Enter address" />
                </div>
                <div>
                  <label className="block text-sm font-semibold mb-2">Website (Optional)</label>
                  <input type="url" name="website" value={formData.website} onChange={handleCompanyChange} className="w-full px-4 py-3 bg-[#F6F6F2] border rounded-xl" placeholder="https://www.company.com" />
                </div>
              </div>
            )}

            {/* STEP 2: DRIVERS */}
            {step === 2 && (
              <div className="space-y-6">
                <h2 className="font-serif text-2xl flex items-center gap-2"><TrendingUp size={24} className="text-[#4D5324]" />Drivers</h2>
                
                <div className="max-w-xs">
                  <label className="block text-sm font-semibold mb-2">Driver Switch</label>
                  <select value={formData.corporateFinancialData.drivers.driverSwitch} onChange={(e) => {
                    setFormData(prev => ({
                      ...prev,
                      corporateFinancialData: { ...prev.corporateFinancialData, drivers: { ...prev.corporateFinancialData.drivers, driverSwitch: e.target.value } }
                    }));
                  }} className="w-full px-4 py-3 bg-[#F6F6F2] border rounded-xl">
                    <option value="Best">Best Case</option>
                    <option value="Base">Base Case</option>
                    <option value="Worst">Worst Case</option>
                  </select>
                </div>

                {/* Sales Volume Growth */}
                <div className="overflow-x-auto">
                  <h3 className="font-bold text-sm mb-2">Sales Volume Growth</h3>
                  <table className="w-full min-w-[700px]">
                    <thead>
                      <tr className="bg-[#F6F6F2]">
                        <th className="px-2 py-2 text-left text-[10px] uppercase">Case</th>
                        {FORECAST_YEARS.map(y => <th key={y} className="px-2 py-2 text-[10px]">{y}</th>)}
                      </tr>
                    </thead>
                    <tbody>
                      {['best', 'base', 'worst'].map(caseType => (
                        <tr key={caseType} className="border-t">
                          <td className="px-2 py-2 text-xs font-semibold capitalize">{caseType}</td>
                          {FORECAST_YEARS.map(y => renderInput('drivers', 'salesVolumeGrowth', caseType, y))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* Pricing Increases */}
                <div className="overflow-x-auto">
                  <h3 className="font-bold text-sm mb-2">Pricing Increases</h3>
                  <table className="w-full min-w-[700px]">
                    <thead>
                      <tr className="bg-[#F6F6F2]">
                        <th className="px-2 py-2 text-left text-[10px] uppercase">Case</th>
                        {FORECAST_YEARS.map(y => <th key={y} className="px-2 py-2 text-[10px]">{y}</th>)}
                      </tr>
                    </thead>
                    <tbody>
                      {['best', 'base', 'worst'].map(caseType => (
                        <tr key={caseType} className="border-t">
                          <td className="px-2 py-2 text-xs font-semibold capitalize">{caseType}</td>
                          {FORECAST_YEARS.map(y => renderInput('drivers', 'pricingIncreases', caseType, y))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* Capex */}
                <div className="overflow-x-auto">
                  <h3 className="font-bold text-sm mb-2">Capital Expenditure (USD thousands)</h3>
                  <table className="w-full min-w-[700px]">
                    <thead>
                      <tr className="bg-[#F6F6F2]">
                        <th className="px-2 py-2 text-left text-[10px] uppercase">Case</th>
                        {FORECAST_YEARS.map(y => <th key={y} className="px-2 py-2 text-[10px]">{y}</th>)}
                      </tr>
                    </thead>
                    <tbody>
                      {['best', 'base', 'worst'].map(caseType => (
                        <tr key={caseType} className="border-t">
                          <td className="px-2 py-2 text-xs font-semibold capitalize">{caseType}</td>
                          {FORECAST_YEARS.map(y => renderInput('drivers', 'capex', caseType, y))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* Inflation */}
                <div className="overflow-x-auto">
                  <h3 className="font-bold text-sm mb-2">Inflation Rate (%)</h3>
                  <table className="w-full min-w-[700px]">
                    <thead>
                      <tr className="bg-[#F6F6F2]">
                        {ALL_YEARS.map(y => <th key={y} className="px-2 py-2 text-[10px]">{y}</th>)}
                      </tr>
                    </thead>
                    <tbody>
                      <tr className="border-t">
                        {ALL_YEARS.map(y => renderSimpleInput('drivers', 'inflationRate', y))}
                      </tr>
                    </tbody>
                  </table>
                </div>

                {/* Working Capital */}
                <div className="overflow-x-auto">
                  <h3 className="font-bold text-sm mb-2">Working Capital (Days)</h3>
                  <table className="w-full min-w-[700px]">
                    <thead>
                      <tr className="bg-[#F6F6F2]">
                        <th className="px-2 py-2 text-left text-[10px] uppercase">Item</th>
                        {FORECAST_YEARS.map(y => <th key={y} className="px-2 py-2 text-[10px]">{y}</th>)}
                      </tr>
                    </thead>
                    <tbody>
                      {['arDays', 'inventoryDays', 'apDays'].map(item => (
                        <tr key={item} className="border-t">
                          <td className="px-2 py-2 text-xs font-semibold">{item === 'arDays' ? 'Accounts Receivable' : item === 'inventoryDays' ? 'Inventory' : 'Accounts Payable'}</td>
                          {FORECAST_YEARS.map(y => renderInput('drivers', 'workingCapital', item, y))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <p className="text-[10px] text-[#191919]/40 italic">We have assumed working capital amounts per day in terminal year are equal to the previous year.</p>
              </div>
            )}

            {/* STEP 3: REVENUE SCHEDULE */}
            {step === 3 && (
              <div className="space-y-6">
                <h2 className="font-serif text-2xl flex items-center gap-2"><DollarSign size={24} className="text-[#4D5324]" />Revenue Schedule</h2>
                
                <div className="max-w-xs">
                  <label className="block text-sm font-semibold mb-2">Plant Capacity (Units/Day)</label>
                  <input type="text" value={formData.corporateFinancialData.revenue.plantCapacity} onChange={(e) => handleSingleValueChange('revenue', 'plantCapacity', e.target.value)} className="w-full px-4 py-3 bg-white border rounded-xl" />
                </div>

                <div className="overflow-x-auto">
                  <h3 className="font-bold text-sm mb-2 text-[#4D5324]">OPERATIONS</h3>
                  <table className="w-full min-w-[900px]">
                    <thead>
                      <tr className="bg-[#F6F6F2]">
                        <th className="px-2 py-2 text-left text-[10px] uppercase">Item</th>
                        {ALL_YEARS.map(y => <th key={y} className="px-2 py-2 text-[10px]">{y}</th>)}
                      </tr>
                    </thead>
                    <tbody>
                      <tr className="border-t">
                        <td className="px-2 py-2 text-xs font-semibold">Days in Period</td>
                        {ALL_YEARS.map(y => renderSimpleInput('revenue', 'daysInPeriod', y, '365'))}
                      </tr>
                      <tr className="border-t">
                        <td className="px-2 py-2 text-xs font-semibold">Sales Volume Growth (%)</td>
                        {ALL_YEARS.map(y => renderSimpleInput('revenue', 'salesVolumeGrowth', y))}
                      </tr>
                      <tr className="border-t">
                        <td className="px-2 py-2 text-xs font-semibold">Sales Volume (Units/Day)</td>
                        {ALL_YEARS.map(y => renderSimpleInput('revenue', 'salesVolumePerDay', y))}
                      </tr>
                      <tr className="border-t">
                        <td className="px-2 py-2 text-xs font-semibold">Plant Capacity (Units/Day)</td>
                        {ALL_YEARS.map(y => {
                          const capacity = formData.corporateFinancialData.revenue.plantCapacity;
                          return <td key={y} className="px-1.5 py-1"><div className="w-full px-2 py-1.5 text-[10px] bg-[#F6F6F2] rounded text-center font-medium">{capacity}</div></td>;
                        })}
                      </tr>
                      <tr className="border-t bg-[#F6F6F2]/50">
                        <td className="px-2 py-2 text-xs font-semibold"><AutoLabel>Operational Efficiency</AutoLabel></td>
                        {ALL_YEARS.map(y => renderPercentCalculated(calcOperationalEfficiency(y)))}
                      </tr>
                    </tbody>
                  </table>
                </div>

                <div className="overflow-x-auto">
                  <h3 className="font-bold text-sm mb-2 text-[#4D5324]">PRICING</h3>
                  <table className="w-full min-w-[900px]">
                    <thead>
                      <tr className="bg-[#F6F6F2]">
                        <th className="px-2 py-2 text-left text-[10px] uppercase">Item</th>
                        {ALL_YEARS.map(y => <th key={y} className="px-2 py-2 text-[10px]">{y}</th>)}
                      </tr>
                    </thead>
                    <tbody>
                      <tr className="border-t">
                        <td className="px-2 py-2 text-xs font-semibold">Pricing Increases (%)</td>
                        {ALL_YEARS.map(y => renderSimpleInput('revenue', 'pricingIncreases', y))}
                      </tr>
                      <tr className="border-t">
                        <td className="px-2 py-2 text-xs font-semibold">Unit Price (USD/Unit)</td>
                        {ALL_YEARS.map(y => renderSimpleInput('revenue', 'unitPrice', y))}
                      </tr>
                    </tbody>
                  </table>
                </div>

                <div className="overflow-x-auto">
                  <h3 className="font-bold text-sm mb-2 text-[#4D5324]">REVENUE</h3>
                  <table className="w-full min-w-[900px]">
                    <thead>
                      <tr className="bg-[#F6F6F2]">
                        <th className="px-2 py-2 text-left text-[10px] uppercase">Item</th>
                        {ALL_YEARS.map(y => <th key={y} className="px-2 py-2 text-[10px]">{y}</th>)}
                      </tr>
                    </thead>
                    <tbody>
                      <tr className="border-t bg-[#F6F6F2]/50">
                        <td className="px-2 py-2 text-xs font-semibold"><AutoLabel>Sales Volume (Units)</AutoLabel></td>
                        {ALL_YEARS.map(y => renderCalculated(calcSalesVolumeUnits(y)))}
                      </tr>
                      <tr className="border-t bg-[#F6F6F2]/50">
                        <td className="px-2 py-2 text-xs font-semibold"><AutoLabel>Sales Price (USD/Unit)</AutoLabel></td>
                        {ALL_YEARS.map(y => renderCalculated(getNum(formData.corporateFinancialData.revenue.unitPrice[y])))}
                      </tr>
                      <tr className="border-t bg-[#F6F6F2]/50">
                        <td className="px-2 py-2 text-xs font-semibold"><AutoLabel>Revenue</AutoLabel></td>
                        {ALL_YEARS.map(y => renderCalculated(calcRevenue(y)))}
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* STEP 4: COST SCHEDULE */}
            {step === 4 && (
              <div className="space-y-6">
                <h2 className="font-serif text-2xl flex items-center gap-2"><Calculator size={24} className="text-[#4D5324]" />Cost Schedule</h2>
                
                <div className="overflow-x-auto">
                  <h3 className="font-bold text-sm mb-2 text-[#4D5324]">VARIABLE COSTS (USD/Unit)</h3>
                  <table className="w-full min-w-[900px]">
                    <thead>
                      <tr className="bg-[#F6F6F2]">
                        <th className="px-2 py-2 text-left text-[10px] uppercase">Item</th>
                        {ALL_YEARS.map(y => <th key={y} className="px-2 py-2 text-[10px]">{y}</th>)}
                      </tr>
                    </thead>
                    <tbody>
                      {['materials', 'packaging', 'transportation'].map(item => (
                        <tr key={item} className="border-t">
                          <td className="px-2 py-2 text-xs font-semibold capitalize">{item} (USD/Unit)</td>
                          {ALL_YEARS.map(y => renderInput('costs', 'variable', item, y))}
                        </tr>
                      ))}
                      <tr className="border-t bg-[#F6F6F2]/50">
                        <td className="px-2 py-2 text-xs font-semibold"><AutoLabel>Subtotal (USD/Unit)</AutoLabel></td>
                        {ALL_YEARS.map(y => renderCalculated(calcVariableCostPerUnit(y)))}
                      </tr>
                      {['materials', 'packaging', 'transportation'].map(item => (
                        <tr key={`${item}-total`} className="border-t bg-[#F6F6F2]/30">
                          <td className="px-2 py-2 text-xs font-semibold capitalize">{item} (Total)</td>
                          {ALL_YEARS.map(y => renderCalculated(getNum(formData.corporateFinancialData.costs.variable[item][y]) * calcSalesVolumeUnits(y)))}
                        </tr>
                      ))}
                      <tr className="border-t bg-[#F6F6F2]/50">
                        <td className="px-2 py-2 text-xs font-semibold"><AutoLabel>Subtotal (Total)</AutoLabel></td>
                        {ALL_YEARS.map(y => renderCalculated(calcVariableCostTotal(y)))}
                      </tr>
                    </tbody>
                  </table>
                </div>

                <div className="overflow-x-auto">
                  <h3 className="font-bold text-sm mb-2 text-[#4D5324]">FIXED COSTS (USD/Unit)</h3>
                  <table className="w-full min-w-[900px]">
                    <thead>
                      <tr className="bg-[#F6F6F2]">
                        <th className="px-2 py-2 text-left text-[10px] uppercase">Item</th>
                        {ALL_YEARS.map(y => <th key={y} className="px-2 py-2 text-[10px]">{y}</th>)}
                      </tr>
                    </thead>
                    <tbody>
                      {['labor', 'utilities', 'insurance'].map(item => (
                        <tr key={item} className="border-t">
                          <td className="px-2 py-2 text-xs font-semibold capitalize">{item} (USD/Unit)</td>
                          {ALL_YEARS.map(y => renderInput('costs', 'fixed', item, y))}
                        </tr>
                      ))}
                      <tr className="border-t bg-[#F6F6F2]/50">
                        <td className="px-2 py-2 text-xs font-semibold"><AutoLabel>Subtotal (USD/Unit)</AutoLabel></td>
                        {ALL_YEARS.map(y => renderCalculated(calcFixedCostPerUnit(y)))}
                      </tr>
                      {['labor', 'utilities', 'insurance'].map(item => (
                        <tr key={`${item}-total`} className="border-t bg-[#F6F6F2]/30">
                          <td className="px-2 py-2 text-xs font-semibold capitalize">{item} (Total)</td>
                          {ALL_YEARS.map(y => renderCalculated(getNum(formData.corporateFinancialData.costs.fixed[item][y]) * calcSalesVolumeUnits(y)))}
                        </tr>
                      ))}
                      <tr className="border-t bg-[#F6F6F2]/50">
                        <td className="px-2 py-2 text-xs font-semibold"><AutoLabel>Subtotal (Total)</AutoLabel></td>
                        {ALL_YEARS.map(y => renderCalculated(calcFixedCostTotal(y)))}
                      </tr>
                    </tbody>
                  </table>
                </div>

                <div className="overflow-x-auto">
                  <h3 className="font-bold text-sm mb-2 text-[#4D5324]">SUMMARY</h3>
                  <table className="w-full min-w-[900px]">
                    <thead>
                      <tr className="bg-[#F6F6F2]">
                        <th className="px-2 py-2 text-left text-[10px] uppercase">Item</th>
                        {ALL_YEARS.map(y => <th key={y} className="px-2 py-2 text-[10px]">{y}</th>)}
                      </tr>
                    </thead>
                    <tbody>
                      <tr className="border-t bg-[#F6F6F2]/50">
                        <td className="px-2 py-2 text-xs font-semibold"><AutoLabel>Variable Costs (USD/Unit)</AutoLabel></td>
                        {ALL_YEARS.map(y => renderCalculated(calcVariableCostPerUnit(y)))}
                      </tr>
                      <tr className="border-t bg-[#F6F6F2]/50">
                        <td className="px-2 py-2 text-xs font-semibold"><AutoLabel>Fixed Costs (USD/Unit)</AutoLabel></td>
                        {ALL_YEARS.map(y => renderCalculated(calcFixedCostPerUnit(y)))}
                      </tr>
                      <tr className="border-t bg-[#F6F6F2]/50">
                        <td className="px-2 py-2 text-xs font-semibold"><AutoLabel>Total Costs (USD/Unit)</AutoLabel></td>
                        {ALL_YEARS.map(y => renderCalculated(calcTotalCostPerUnit(y)))}
                      </tr>
                      <tr className="border-t bg-[#F6F6F2]/50">
                        <td className="px-2 py-2 text-xs font-semibold"><AutoLabel>Variable Costs (Total)</AutoLabel></td>
                        {ALL_YEARS.map(y => renderCalculated(calcVariableCostTotal(y)))}
                      </tr>
                      <tr className="border-t bg-[#F6F6F2]/50">
                        <td className="px-2 py-2 text-xs font-semibold"><AutoLabel>Fixed Costs (Total)</AutoLabel></td>
                        {ALL_YEARS.map(y => renderCalculated(calcFixedCostTotal(y)))}
                      </tr>
                      <tr className="border-t bg-[#F6F6F2]/50">
                        <td className="px-2 py-2 text-xs font-semibold"><AutoLabel>Total Costs (Total)</AutoLabel></td>
                        {ALL_YEARS.map(y => renderCalculated(calcCOGS(y)))}
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* STEP 5: INCOME STATEMENT */}
            {step === 5 && (
              <div className="space-y-6">
                <h2 className="font-serif text-2xl flex items-center gap-2"><FileSpreadsheet size={24} className="text-[#4D5324]" />Income Statement</h2>
                
                <div className="grid grid-cols-2 gap-4 max-w-md">
                  <div>
                    <label className="block text-sm font-semibold mb-2">Interest Expense</label>
                    <input type="text" value={formData.corporateFinancialData.incomeStatement.interestExpense} onChange={(e) => handleSingleValueChange('incomeStatement', 'interestExpense', e.target.value)} className="w-full px-4 py-3 bg-white border rounded-xl" />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold mb-2">Tax Rate (%)</label>
                    <input type="text" value={formData.corporateFinancialData.incomeStatement.taxRate} onChange={(e) => handleSingleValueChange('incomeStatement', 'taxRate', e.target.value)} className="w-full px-4 py-3 bg-white border rounded-xl" />
                  </div>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full min-w-[900px]">
                    <thead>
                      <tr className="bg-[#F6F6F2]">
                        <th className="px-2 py-2 text-left text-[10px] uppercase">Item</th>
                        {ALL_YEARS.map(y => <th key={y} className="px-2 py-2 text-[10px]">{y}</th>)}
                      </tr>
                    </thead>
                    <tbody>
                      <tr className="border-t bg-[#F6F6F2]/50">
                        <td className="px-2 py-2 text-xs font-semibold"><AutoLabel>Revenue</AutoLabel></td>
                        {ALL_YEARS.map(y => renderCalculated(calcRevenue(y)))}
                      </tr>
                      <tr className="border-t bg-[#F6F6F2]/50">
                        <td className="px-2 py-2 text-xs font-semibold"><AutoLabel>COGS</AutoLabel></td>
                        {ALL_YEARS.map(y => renderCalculated(calcCOGS(y)))}
                      </tr>
                      <tr className="border-t bg-[#F6F6F2]/50">
                        <td className="px-2 py-2 text-xs font-semibold"><AutoLabel>Gross Profit</AutoLabel></td>
                        {ALL_YEARS.map(y => renderCalculated(calcGrossProfit(y)))}
                      </tr>
                      <tr className="border-t">
                        <td className="px-2 py-2 text-xs font-semibold">SG&A</td>
                        {ALL_YEARS.map(y => renderSimpleInput('incomeStatement', 'sgna', y))}
                      </tr>
                      <tr className="border-t">
                        <td className="px-2 py-2 text-xs font-semibold">Other</td>
                        {ALL_YEARS.map(y => renderSimpleInput('incomeStatement', 'other', y))}
                      </tr>
                      <tr className="border-t bg-[#F6F6F2]/50">
                        <td className="px-2 py-2 text-xs font-semibold"><AutoLabel>EBITDA</AutoLabel></td>
                        {ALL_YEARS.map(y => renderCalculated(calcEBITDA(y)))}
                      </tr>
                      <tr className="border-t">
                        <td className="px-2 py-2 text-xs font-semibold">Depreciation</td>
                        {ALL_YEARS.map(y => renderSimpleInput('incomeStatement', 'depreciation', y))}
                      </tr>
                      <tr className="border-t bg-[#F6F6F2]/50">
                        <td className="px-2 py-2 text-xs font-semibold"><AutoLabel>EBIT</AutoLabel></td>
                        {ALL_YEARS.map(y => renderCalculated(calcEBIT(y)))}
                      </tr>
                      <tr className="border-t">
                        <td className="px-2 py-2 text-xs font-semibold">Interest</td>
                        {ALL_YEARS.map(y => renderSimpleInput('incomeStatement', 'interest', y))}
                      </tr>
                      <tr className="border-t bg-[#F6F6F2]/50">
                        <td className="px-2 py-2 text-xs font-semibold"><AutoLabel>EBT</AutoLabel></td>
                        {ALL_YEARS.map(y => renderCalculated(calcEBT(y)))}
                      </tr>
                      <tr className="border-t">
                        <td className="px-2 py-2 text-xs font-semibold">Current Tax</td>
                        {ALL_YEARS.map(y => renderSimpleInput('incomeStatement', 'currentTax', y))}
                      </tr>
                      <tr className="border-t">
                        <td className="px-2 py-2 text-xs font-semibold">Deferred Tax</td>
                        {ALL_YEARS.map(y => renderSimpleInput('incomeStatement', 'deferredTax', y))}
                      </tr>
                      <tr className="border-t bg-[#F6F6F2]/50">
                        <td className="px-2 py-2 text-xs font-semibold"><AutoLabel>Total Tax</AutoLabel></td>
                        {ALL_YEARS.map(y => renderCalculated(calcTotalTax(y)))}
                      </tr>
                      <tr className="border-t bg-[#F6F6F2]/50">
                        <td className="px-2 py-2 text-xs font-semibold"><AutoLabel>Net Income</AutoLabel></td>
                        {ALL_YEARS.map(y => renderCalculated(calcNetIncome(y)))}
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* STEP 6: WORKING CAPITAL */}
            {step === 6 && (
              <div className="space-y-6">
                <h2 className="font-serif text-2xl flex items-center gap-2"><Wallet size={24} className="text-[#4D5324]" />Working Capital Schedule</h2>
                
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[900px]">
                    <thead>
                      <tr className="bg-[#F6F6F2]">
                        <th className="px-2 py-2 text-left text-[10px] uppercase">Item</th>
                        {ALL_YEARS.map(y => <th key={y} className="px-2 py-2 text-[10px]">{y}</th>)}
                      </tr>
                    </thead>
                    <tbody>
                      <tr className="border-t">
                        <td className="px-2 py-2 text-xs font-semibold">Days in Period</td>
                        {ALL_YEARS.map(y => renderSimpleInput('workingCapital', 'daysInPeriod', y, '365'))}
                      </tr>
                      <tr className="border-t bg-[#F6F6F2]/50">
                        <td className="px-2 py-2 text-xs font-semibold"><AutoLabel>Revenue</AutoLabel></td>
                        {ALL_YEARS.map(y => renderCalculated(calcRevenue(y)))}
                      </tr>
                      <tr className="border-t bg-[#F6F6F2]/50">
                        <td className="px-2 py-2 text-xs font-semibold"><AutoLabel>COGS</AutoLabel></td>
                        {ALL_YEARS.map(y => renderCalculated(calcCOGS(y)))}
                      </tr>
                      <tr className="border-t">
                        <td className="px-2 py-2 text-xs font-semibold">Accounts Receivable (Days)</td>
                        {ALL_YEARS.map(y => renderSimpleInput('workingCapital', 'arDays', y))}
                      </tr>
                      <tr className="border-t">
                        <td className="px-2 py-2 text-xs font-semibold">Inventory (Days)</td>
                        {ALL_YEARS.map(y => renderSimpleInput('workingCapital', 'inventoryDays', y))}
                      </tr>
                      <tr className="border-t">
                        <td className="px-2 py-2 text-xs font-semibold">Accounts Payable (Days)</td>
                        {ALL_YEARS.map(y => renderSimpleInput('workingCapital', 'apDays', y))}
                      </tr>
                      <tr className="border-t bg-[#F6F6F2]/50">
                        <td className="px-2 py-2 text-xs font-semibold"><AutoLabel>Accounts Receivable (Total)</AutoLabel></td>
                        {ALL_YEARS.map(y => renderCalculated(calcWorkingCapital(y).ar))}
                      </tr>
                      <tr className="border-t bg-[#F6F6F2]/50">
                        <td className="px-2 py-2 text-xs font-semibold"><AutoLabel>Inventory (Total)</AutoLabel></td>
                        {ALL_YEARS.map(y => renderCalculated(calcWorkingCapital(y).inventory))}
                      </tr>
                      <tr className="border-t bg-[#F6F6F2]/50">
                        <td className="px-2 py-2 text-xs font-semibold"><AutoLabel>Accounts Payable (Total)</AutoLabel></td>
                        {ALL_YEARS.map(y => renderCalculated(calcWorkingCapital(y).ap))}
                      </tr>
                      <tr className="border-t bg-[#F6F6F2]/50">
                        <td className="px-2 py-2 text-xs font-semibold"><AutoLabel>Current Assets</AutoLabel></td>
                        {ALL_YEARS.map(y => renderCalculated(calcWorkingCapital(y).currentAssets))}
                      </tr>
                      <tr className="border-t bg-[#F6F6F2]/50">
                        <td className="px-2 py-2 text-xs font-semibold"><AutoLabel>Current Liabilities</AutoLabel></td>
                        {ALL_YEARS.map(y => renderCalculated(calcWorkingCapital(y).currentLiabilities))}
                      </tr>
                      <tr className="border-t bg-[#F6F6F2]/50">
                        <td className="px-2 py-2 text-xs font-semibold"><AutoLabel>Net Working Capital</AutoLabel></td>
                        {ALL_YEARS.map(y => renderCalculated(calcWorkingCapital(y).netWC))}
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* Navigation */}
            <div className="flex justify-between gap-4 pt-6 border-t mt-8">
              {step > 1 ? (
                <button type="button" onClick={handleBack} className="px-6 py-3 bg-[#F6F6F2] rounded-xl flex items-center gap-2 font-bold">
                  <ArrowLeft size={16} /> Back
                </button>
              ) : <div />}
              
              {step < 6 ? (
                <button type="button" onClick={handleNext} className="px-6 py-3 bg-[#4D5324] text-white rounded-xl flex items-center gap-2 font-bold">
                  Next <ArrowRight size={16} />
                </button>
              ) : (
                <button type="button" onClick={handleSubmit} disabled={loading} className="px-6 py-3 bg-[#4D5324] text-white rounded-xl flex items-center gap-2 font-bold disabled:opacity-50">
                  {loading ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />}
                  {mode === 'edit' ? 'Update Profile' : 'Submit'}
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