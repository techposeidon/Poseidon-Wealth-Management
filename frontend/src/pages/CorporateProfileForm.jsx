// import React, { useState, useEffect } from 'react';
// import { useNavigate } from 'react-router-dom';
// import { useClientAuth } from '../context/ClientAuthContext';
// import Navbar from '../components/Layout/Navbar';
// import Footer from '../components/Layout/Footer';
// import { toast } from 'react-hot-toast';
// import {
//   Building2, ArrowLeft, ArrowRight, Save, Loader2, FileText, BadgeCheck, MapPin, Globe,
//   ChevronRight, TrendingUp, DollarSign, Calculator, Wallet, FileSpreadsheet, CheckCircle2
// } from 'lucide-react';

// const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';

// // Dynamic Years
// const currentYear = new Date().getFullYear();
// const ALL_YEARS = [
//   `${currentYear - 3}A`, `${currentYear - 2}A`, `${currentYear - 1}A`,
//   `${currentYear}F`, `${currentYear + 1}F`, `${currentYear + 2}F`, `${currentYear + 3}F`, `${currentYear + 4}F`,
//   'Term'
// ];
// const FORECAST_YEARS = [`${currentYear}F`, `${currentYear + 1}F`, `${currentYear + 2}F`, `${currentYear + 3}F`, `${currentYear + 4}F`, 'Term'];
// const HISTORICAL_YEARS = [`${currentYear - 3}A`, `${currentYear - 2}A`, `${currentYear - 1}A`];

// const CorporateProfileForm = ({ mode = 'complete' }) => {
//   const navigate = useNavigate();
//   const { client, updateClient } = useClientAuth();
//   const [loading, setLoading] = useState(false);
//   const [step, setStep] = useState(1);
//   const [fetching, setFetching] = useState(true);

//   const [formData, setFormData] = useState({
//     companyPAN: '',
//     cinNumber: '',
//     companyAddress: '',
//     website: '',
//     corporateFinancialData: {
//       drivers: {
//         driverSwitch: '2',
//         salesVolumeGrowth: { best: {}, base: {}, worst: {} },
//         pricingIncreases: { best: {}, base: {}, worst: {} },
//         capex: { best: {}, base: {}, worst: {} },
//         inflationRate: {},
//         workingCapital: { arDays: {}, inventoryDays: {}, apDays: {} },
//         wacc: {
//           riskFreeRate: '',
//           marketRiskPremium: '',
//           countryRiskPremium: '',
//           preTaxCostOfDebt: '',
//           taxRate: '',
//           targetDebtRatio: ''
//         },
//         otherInputs: {
//           plantCapacity: '1600',
//           interestExpense: '2520',
//           terminalGrowthRate: '',
//           terminalEbitdaMultiple: '',
//           sharesOutstanding: '',
//           currentStockPrice: '',
//           netDebt: ''
//         }
//       },
//       revenue: {
//         daysInPeriod: {},
//         salesVolumeGrowth: {},
//         salesVolumePerDay: {},
//         operationalEfficiency: {},
//         pricingIncreases: {},
//         unitPrice: {}
//       },
//       costs: {
//         inflation: {},
//         variable: { materials: {}, packaging: {}, transportation: {} },
//         fixed: { labor: {}, utilities: {}, insurance: {} }
//       },
//       incomeStatement: {
//         inflation: {},
//         sgna: {},
//         other: {},
//         depreciation: {},
//         interest: {},
//         currentTax: {},
//         deferredTax: {}
//       },
//       workingCapital: {
//         daysInPeriod: {},
//         arDays: {},
//         inventoryDays: {},
//         apDays: {}
//       }
//     }
//   });

//   useEffect(() => {
//     if (client?.companyPAN) {
//       setFormData(prev => {
//         const existingData = (mode === 'edit' && client?.corporateFinancialData) ? client.corporateFinancialData : {};

//         return {
//           ...prev,
//           companyPAN: client.companyPAN || '',
//           cinNumber: client.cinNumber || '',
//           companyAddress: client.companyAddress || '',
//           website: client.website || '',
//           corporateFinancialData: {
//             ...prev.corporateFinancialData,
//             ...existingData,
//             drivers: {
//               ...prev.corporateFinancialData.drivers,
//               ...(existingData.drivers || {}),
//               wacc: {
//                 ...prev.corporateFinancialData.drivers.wacc,
//                 ...(existingData.drivers?.wacc || {})
//               },
//               otherInputs: {
//                 ...prev.corporateFinancialData.drivers.otherInputs,
//                 ...(existingData.drivers?.otherInputs || {})
//               },
//               salesVolumeGrowth: {
//                 ...prev.corporateFinancialData.drivers.salesVolumeGrowth,
//                 ...(existingData.drivers?.salesVolumeGrowth || {})
//               },
//               pricingIncreases: {
//                 ...prev.corporateFinancialData.drivers.pricingIncreases,
//                 ...(existingData.drivers?.pricingIncreases || {})
//               },
//               capex: {
//                 ...prev.corporateFinancialData.drivers.capex,
//                 ...(existingData.drivers?.capex || {})
//               },
//               inflationRate: {
//                 ...prev.corporateFinancialData.drivers.inflationRate,
//                 ...(existingData.drivers?.inflationRate || {})
//               },
//               workingCapital: {
//                 ...prev.corporateFinancialData.drivers.workingCapital,
//                 ...(existingData.drivers?.workingCapital || {})
//               }
//             },
//             revenue: {
//               ...prev.corporateFinancialData.revenue,
//               ...(existingData.revenue || {})
//             },
//             costs: {
//               ...prev.corporateFinancialData.costs,
//               ...(existingData.costs || {}),
//               variable: {
//                 ...prev.corporateFinancialData.costs.variable,
//                 ...(existingData.costs?.variable || {})
//               },
//               fixed: {
//                 ...prev.corporateFinancialData.costs.fixed,
//                 ...(existingData.costs?.fixed || {})
//               }
//             },
//             incomeStatement: {
//               ...prev.corporateFinancialData.incomeStatement,
//               ...(existingData.incomeStatement || {})
//             },
//             workingCapital: {
//               ...prev.corporateFinancialData.workingCapital,
//               ...(existingData.workingCapital || {})
//             }
//           }
//         };
//       });
//     }
//     setFetching(false);
//   }, [client, mode]);

//   const getNum = (value) => {
//     if (value === undefined || value === null || value === '') return 0;
//     const num = Number(value);
//     return isNaN(num) ? 0 : num;
//   };

//   const handleCompanyChange = (e) => {
//     setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));
//   };

//   const handleCellChange = (section, subSection, row, year, value) => {
//     setFormData(prev => {
//       const updated = { ...prev };
//       const path = updated.corporateFinancialData[section];
//       if (subSection) {
//         if (!path[subSection]) path[subSection] = {};
//         if (!path[subSection][row]) path[subSection][row] = {};
//         path[subSection][row][year] = value;
//       } else {
//         if (!path[row]) path[row] = {};
//         path[row][year] = value;
//       }
//       return updated;
//     });
//   };

//   const handleSingleValueChange = (section, subSection, field, value) => {
//     setFormData(prev => {
//       const updated = { ...prev };
//       if (subSection) {
//         updated.corporateFinancialData[section][subSection][field] = value;
//       } else {
//         updated.corporateFinancialData[section][field] = value;
//       }
//       return updated;
//     });
//   };

//   // ===== CALCULATION HELPERS =====

//   const getRevenue = (year) => {
//     const days = getNum(formData.corporateFinancialData.revenue.daysInPeriod[year]) || 365;
//     const perDay = getNum(formData.corporateFinancialData.revenue.salesVolumePerDay[year]);
//     const price = getNum(formData.corporateFinancialData.revenue.unitPrice[year]);
//     return (perDay * days * price) / 1000;
//   };

//   const getCOGS = (year) => {
//     const varTotal = ['materials', 'packaging', 'transportation'].reduce(
//       (sum, item) => sum + getNum(formData.corporateFinancialData.costs.variable[item][year]), 0
//     );
//     const fixTotal = ['labor', 'utilities', 'insurance'].reduce(
//       (sum, item) => sum + getNum(formData.corporateFinancialData.costs.fixed[item][year]), 0
//     );
//     const days = getNum(formData.corporateFinancialData.revenue.daysInPeriod[year]) || 365;
//     const perDay = getNum(formData.corporateFinancialData.revenue.salesVolumePerDay[year]);
//     const units = perDay * days;
//     return (varTotal * units / 1000) + fixTotal;
//   };

//   const getSalesVolumeUnits = (year) => {
//     const days = getNum(formData.corporateFinancialData.revenue.daysInPeriod[year]) || 365;
//     const perDay = getNum(formData.corporateFinancialData.revenue.salesVolumePerDay[year]);
//     return perDay * days;
//   };

//   const getVariableCostPerUnit = (year) => {
//     return ['materials', 'packaging', 'transportation'].reduce(
//       (sum, item) => sum + getNum(formData.corporateFinancialData.costs.variable[item][year]), 0
//     );
//   };

//   const getFixedCostTotal = (year) => {
//     return ['labor', 'utilities', 'insurance'].reduce(
//       (sum, item) => sum + getNum(formData.corporateFinancialData.costs.fixed[item][year]), 0
//     );
//   };

//   // ===== RENDER HELPERS =====

//   const renderInput = (section, subSection, row, year, placeholder = '') => (
//     <td className="px-1 py-1">
//       <input
//         type="text"
//         value={formData.corporateFinancialData[section]?.[subSection]?.[row]?.[year] || ''}
//         onChange={(e) => handleCellChange(section, subSection, row, year, e.target.value)}
//         className="w-full px-2 py-1.5 text-[10px] bg-white border border-[#191919]/20 rounded focus:ring-1 focus:ring-[#4D5324] focus:border-transparent text-center font-medium"
//         placeholder={placeholder}
//       />
//     </td>
//   );

//   const renderSimpleInput = (section, row, year, placeholder = '') => (
//     <td className="px-1 py-1">
//       <input
//         type="text"
//         value={formData.corporateFinancialData[section]?.[row]?.[year] || ''}
//         onChange={(e) => handleCellChange(section, null, row, year, e.target.value)}
//         className="w-full px-2 py-1.5 text-[10px] bg-white border border-[#191919]/20 rounded focus:ring-1 focus:ring-[#4D5324] focus:border-transparent text-center font-medium"
//         placeholder={placeholder}
//       />
//     </td>
//   );

//   const renderCalculated = (value, isPercent = false) => {
//     const display = value !== 0 && !isNaN(value)
//       ? isPercent ? `${Number(value).toFixed(1)}%` : Number(value).toLocaleString(undefined, { maximumFractionDigits: 1 })
//       : '—';
//     return (
//       <td className="px-1 py-1">
//         <div className="w-full px-2 py-1.5 text-[10px] bg-[#F5F5F5] border border-dashed border-[#191919]/20 rounded text-center text-[#191919]/60 font-medium italic cursor-not-allowed">
//           {display}
//         </div>
//       </td>
//     );
//   };

//   const AutoLabel = ({ children }) => (
//     <span className="inline-flex items-center gap-1">
//       {children}
//       <span className="px-1 py-0.5 bg-[#4D5324]/10 text-[#4D5324] rounded text-[8px] font-bold">AUTO</span>
//     </span>
//   );

//   const validateStep = () => {
//     if (step === 1) {
//       if (!formData.companyPAN || !formData.companyPAN.match(/^[A-Z]{5}[0-9]{4}[A-Z]{1}$/)) {
//         toast.error('Please enter a valid Company PAN');
//         return false;
//       }
//       if (!formData.cinNumber || !formData.cinNumber.trim()) {
//         toast.error('CIN is required');
//         return false;
//       }
//     }
//     return true;
//   };

//   const handleNext = () => {
//     if (!validateStep()) return;
//     setStep(prev => Math.min(prev + 1, 6));
//     window.scrollTo({ top: 0, behavior: 'smooth' });
//   };

//   const handleBack = () => {
//     setStep(prev => Math.max(prev - 1, 1));
//     window.scrollTo({ top: 0, behavior: 'smooth' });
//   };

//   const handleSubmit = async () => {
//     setLoading(true);
//     try {
//       const endpoint = mode === 'edit'
//         ? `${API_URL}/api/client-auth/corporate-profile`
//         : `${API_URL}/api/client-auth/corporate-profile/complete`;

//       const response = await fetch(endpoint, {
//         method: 'PUT',
//         headers: { 'Content-Type': 'application/json' },
//         credentials: 'include',
//         body: JSON.stringify(formData)
//       });

//       const result = await response.json();

//       if (result.success) {
//         toast.success(mode === 'edit' ? 'Profile updated!' : 'Profile completed!');
//         if (result.data) updateClient(result.data);
//         navigate('/client-dashboard');
//       } else {
//         toast.error(result.message || 'Failed to save');
//       }
//     } catch (error) {
//       toast.error('Failed to save');
//     } finally {
//       setLoading(false);
//     }
//   };

//   if (fetching) {
//     return (
//       <>
//         <Navbar />
//         <div className="min-h-screen flex items-center justify-center pt-28 bg-[#F6F6F2]">
//           <Loader2 className="w-12 h-12 text-[#4D5324] animate-spin" />
//         </div>
//         <Footer />
//       </>
//     );
//   }

//   const steps = [
//     { num: 1, label: 'Company', icon: Building2 },
//     { num: 2, label: 'Drivers', icon: TrendingUp },
//     { num: 3, label: 'Revenue', icon: DollarSign },
//     { num: 4, label: 'Costs', icon: Calculator },
//     { num: 5, label: 'Income', icon: FileSpreadsheet },
//     { num: 6, label: 'Working Capital', icon: Wallet }
//   ];

//   return (
//     <>
//       <Navbar />
//       <div className="min-h-screen bg-[#F6F6F2] pt-28 pb-12">
//         <div className="container-custom max-w-7xl mx-auto px-4">
//           {/* Progress */}
//           <div className="mb-6">
//             <div className="flex items-center justify-between flex-wrap gap-2 mb-4">
//               {steps.map((s) => {
//                 const StepIcon = s.icon;
//                 return (
//                   <div key={s.num} className="flex items-center gap-2">
//                     <div className={`flex items-center gap-2 px-3 py-2 rounded-full ${step === s.num ? 'bg-[#4D5324] text-white' : step > s.num ? 'bg-[#4D5324]/10 text-[#4D5324]' : 'bg-white text-[#191919]/40'}`}>
//                       <StepIcon size={14} />
//                       <span className="text-xs font-semibold hidden sm:inline">{s.label}</span>
//                     </div>
//                     {s.num < 6 && <ChevronRight size={14} className="text-[#191919]/20" />}
//                   </div>
//                 );
//               })}
//             </div>
//             <div className="h-1.5 bg-[#191919]/10 rounded-full">
//               <div className="h-full bg-[#4D5324] rounded-full" style={{ width: `${(step / 6) * 100}%` }} />
//             </div>
//           </div>

//           <div className="bg-white rounded-2xl shadow-sm p-4 md:p-6">
//             {/* STEP 1 */}
//             {step === 1 && (
//               <div className="space-y-6 max-w-2xl">
//                 <h2 className="text-2xl font-serif flex items-center gap-2"><Building2 size={24} className="text-[#4D5324]" />Company Details</h2>
//                 <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
//                   <div>
//                     <label className="block text-sm font-semibold mb-2">Company PAN *</label>
//                     <input type="text" name="companyPAN" value={formData.companyPAN} onChange={handleCompanyChange} maxLength="10" className="w-full px-4 py-3 bg-[#F6F6F2] border rounded-xl uppercase" placeholder="ABCDE1234F" />
//                   </div>
//                   <div>
//                     <label className="block text-sm font-semibold mb-2">CIN *</label>
//                     <input type="text" name="cinNumber" value={formData.cinNumber} onChange={handleCompanyChange} className="w-full px-4 py-3 bg-[#F6F6F2] border rounded-xl" placeholder="U12345MH2023PTC123456" />
//                   </div>
//                 </div>
//                 <div>
//                   <label className="block text-sm font-semibold mb-2">Company Address</label>
//                   <textarea name="companyAddress" value={formData.companyAddress} onChange={handleCompanyChange} rows="3" className="w-full px-4 py-3 bg-[#F6F6F2] border rounded-xl resize-none" />
//                 </div>
//                 <div>
//                   <label className="block text-sm font-semibold mb-2">Website</label>
//                   <input type="url" name="website" value={formData.website} onChange={handleCompanyChange} className="w-full px-4 py-3 bg-[#F6F6F2] border rounded-xl" placeholder="https://..." />
//                 </div>
//               </div>
//             )}

//             {/* STEP 2: DRIVERS */}
//             {step === 2 && (
//               <div className="space-y-6">
//                 <h2 className="text-2xl font-serif flex items-center gap-2"><TrendingUp size={24} className="text-[#4D5324]" />Drivers</h2>

//                 <div className="max-w-xs">
//                   <label className="block text-sm font-semibold mb-2">Driver Switch</label>
//                   <select value={formData.corporateFinancialData.drivers.driverSwitch} onChange={(e) => handleSingleValueChange('drivers', null, 'driverSwitch', e.target.value)} className="w-full px-4 py-3 bg-white border rounded-xl">
//                     <option value="1">1 - Best</option>
//                     <option value="2">2 - Base</option>
//                     <option value="3">3 - Worst</option>
//                   </select>
//                 </div>

//                 {/* Sales Volume Growth */}
//                 <div className="overflow-x-auto">
//                   <h3 className="font-bold text-sm mb-2">Sales Volume Growth</h3>
//                   <table className="w-full min-w-[700px]">
//                     <thead>
//                       <tr className="bg-[#F6F6F2]">
//                         <th className="px-2 py-2 text-left text-[10px] uppercase">Case</th>
//                         {FORECAST_YEARS.map(y => <th key={y} className="px-2 py-2 text-[10px]">{y}</th>)}
//                       </tr>
//                     </thead>
//                     <tbody>
//                       {['best', 'base', 'worst'].map(caseType => (
//                         <tr key={caseType} className="border-t">
//                           <td className="px-2 py-2 text-xs font-semibold capitalize">{caseType}</td>
//                           {FORECAST_YEARS.map(y => renderInput('drivers', 'salesVolumeGrowth', caseType, y))}
//                         </tr>
//                       ))}
//                     </tbody>
//                   </table>
//                 </div>

//                 {/* Pricing Increases */}
//                 <div className="overflow-x-auto">
//                   <h3 className="font-bold text-sm mb-2">Pricing Increases</h3>
//                   <table className="w-full min-w-[700px]">
//                     <thead>
//                       <tr className="bg-[#F6F6F2]">
//                         <th className="px-2 py-2 text-left text-[10px] uppercase">Case</th>
//                         {FORECAST_YEARS.map(y => <th key={y} className="px-2 py-2 text-[10px]">{y}</th>)}
//                       </tr>
//                     </thead>
//                     <tbody>
//                       {['best', 'base', 'worst'].map(caseType => (
//                         <tr key={caseType} className="border-t">
//                           <td className="px-2 py-2 text-xs font-semibold capitalize">{caseType}</td>
//                           {FORECAST_YEARS.map(y => renderInput('drivers', 'pricingIncreases', caseType, y))}
//                         </tr>
//                       ))}
//                     </tbody>
//                   </table>
//                 </div>

//                 {/* Capex */}
//                 <div className="overflow-x-auto">
//                   <h3 className="font-bold text-sm mb-2">Capital Expenditure (USD thousands)</h3>
//                   <table className="w-full min-w-[700px]">
//                     <thead>
//                       <tr className="bg-[#F6F6F2]">
//                         <th className="px-2 py-2 text-left text-[10px] uppercase">Case</th>
//                         {FORECAST_YEARS.map(y => <th key={y} className="px-2 py-2 text-[10px]">{y}</th>)}
//                       </tr>
//                     </thead>
//                     <tbody>
//                       {['best', 'base', 'worst'].map(caseType => (
//                         <tr key={caseType} className="border-t">
//                           <td className="px-2 py-2 text-xs font-semibold capitalize">{caseType}</td>
//                           {FORECAST_YEARS.map(y => renderInput('drivers', 'capex', caseType, y))}
//                         </tr>
//                       ))}
//                     </tbody>
//                   </table>
//                 </div>

//                 {/* Inflation */}
//                 <div className="overflow-x-auto">
//                   <h3 className="font-bold text-sm mb-2">Inflation Rate (%)</h3>
//                   <table className="w-full min-w-[700px]">
//                     <thead>
//                       <tr className="bg-[#F6F6F2]">
//                         {ALL_YEARS.map(y => <th key={y} className="px-2 py-2 text-[10px]">{y}</th>)}
//                       </tr>
//                     </thead>
//                     <tbody>
//                       <tr className="border-t">
//                         {ALL_YEARS.map(y => renderSimpleInput('drivers', 'inflationRate', y))}
//                       </tr>
//                     </tbody>
//                   </table>
//                 </div>

//                 {/* Working Capital */}
//                 <div className="overflow-x-auto">
//                   <h3 className="font-bold text-sm mb-2">Working Capital (Days)</h3>
//                   <table className="w-full min-w-[700px]">
//                     <thead>
//                       <tr className="bg-[#F6F6F2]">
//                         <th className="px-2 py-2 text-left text-[10px] uppercase">Item</th>
//                         {FORECAST_YEARS.map(y => <th key={y} className="px-2 py-2 text-[10px]">{y}</th>)}
//                       </tr>
//                     </thead>
//                     <tbody>
//                       {['arDays', 'inventoryDays', 'apDays'].map(item => (
//                         <tr key={item} className="border-t">
//                           <td className="px-2 py-2 text-xs font-semibold">{item === 'arDays' ? 'AR Days' : item === 'inventoryDays' ? 'Inventory Days' : 'AP Days'}</td>
//                           {FORECAST_YEARS.map(y => renderInput('drivers', 'workingCapital', item, y))}
//                         </tr>
//                       ))}
//                     </tbody>
//                   </table>
//                 </div>

//                 {/* WACC */}
//                 <div className="border-t pt-4">
//                   <h3 className="font-bold text-sm mb-2">WACC Components</h3>
//                   <div className="grid grid-cols-2 md:grid-cols-3 gap-4 max-w-2xl">
//                     <div><label className="text-xs font-semibold">Risk Free Rate (%)</label><input type="text" value={formData.corporateFinancialData.drivers.wacc.riskFreeRate} onChange={(e) => handleSingleValueChange('drivers', 'wacc', 'riskFreeRate', e.target.value)} className="w-full px-3 py-2 border rounded text-sm" /></div>
//                     <div><label className="text-xs font-semibold">Market Risk Premium (%)</label><input type="text" value={formData.corporateFinancialData.drivers.wacc.marketRiskPremium} onChange={(e) => handleSingleValueChange('drivers', 'wacc', 'marketRiskPremium', e.target.value)} className="w-full px-3 py-2 border rounded text-sm" /></div>
//                     <div><label className="text-xs font-semibold">Country Risk Premium (%)</label><input type="text" value={formData.corporateFinancialData.drivers.wacc.countryRiskPremium} onChange={(e) => handleSingleValueChange('drivers', 'wacc', 'countryRiskPremium', e.target.value)} className="w-full px-3 py-2 border rounded text-sm" /></div>
//                     <div><label className="text-xs font-semibold">Pre-Tax Cost of Debt (%)</label><input type="text" value={formData.corporateFinancialData.drivers.wacc.preTaxCostOfDebt} onChange={(e) => handleSingleValueChange('drivers', 'wacc', 'preTaxCostOfDebt', e.target.value)} className="w-full px-3 py-2 border rounded text-sm" /></div>
//                     <div><label className="text-xs font-semibold">Tax Rate (%)</label><input type="text" value={formData.corporateFinancialData.drivers.wacc.taxRate} onChange={(e) => handleSingleValueChange('drivers', 'wacc', 'taxRate', e.target.value)} className="w-full px-3 py-2 border rounded text-sm" /></div>
//                     <div><label className="text-xs font-semibold">Target Debt Ratio (%)</label><input type="text" value={formData.corporateFinancialData.drivers.wacc.targetDebtRatio} onChange={(e) => handleSingleValueChange('drivers', 'wacc', 'targetDebtRatio', e.target.value)} className="w-full px-3 py-2 border rounded text-sm" /></div>
//                   </div>
//                 </div>

//                 {/* Other Inputs */}
//                 <div className="border-t pt-4">
//                   <h3 className="font-bold text-sm mb-2">Other Inputs</h3>
//                   <div className="grid grid-cols-2 md:grid-cols-3 gap-4 max-w-2xl">
//                     <div><label className="text-xs font-semibold">Plant Capacity</label><input type="text" value={formData.corporateFinancialData.drivers.otherInputs.plantCapacity} onChange={(e) => handleSingleValueChange('drivers', 'otherInputs', 'plantCapacity', e.target.value)} className="w-full px-3 py-2 border rounded text-sm" /></div>
//                     <div><label className="text-xs font-semibold">Interest Expense</label><input type="text" value={formData.corporateFinancialData.drivers.otherInputs.interestExpense} onChange={(e) => handleSingleValueChange('drivers', 'otherInputs', 'interestExpense', e.target.value)} className="w-full px-3 py-2 border rounded text-sm" /></div>
//                     <div><label className="text-xs font-semibold">Terminal Growth Rate (%)</label><input type="text" value={formData.corporateFinancialData.drivers.otherInputs.terminalGrowthRate} onChange={(e) => handleSingleValueChange('drivers', 'otherInputs', 'terminalGrowthRate', e.target.value)} className="w-full px-3 py-2 border rounded text-sm" /></div>
//                     <div><label className="text-xs font-semibold">Terminal EBITDA Multiple</label><input type="text" value={formData.corporateFinancialData.drivers.otherInputs.terminalEbitdaMultiple} onChange={(e) => handleSingleValueChange('drivers', 'otherInputs', 'terminalEbitdaMultiple', e.target.value)} className="w-full px-3 py-2 border rounded text-sm" /></div>
//                     <div><label className="text-xs font-semibold">Shares Outstanding</label><input type="text" value={formData.corporateFinancialData.drivers.otherInputs.sharesOutstanding} onChange={(e) => handleSingleValueChange('drivers', 'otherInputs', 'sharesOutstanding', e.target.value)} className="w-full px-3 py-2 border rounded text-sm" /></div>
//                     <div><label className="text-xs font-semibold">Current Stock Price</label><input type="text" value={formData.corporateFinancialData.drivers.otherInputs.currentStockPrice} onChange={(e) => handleSingleValueChange('drivers', 'otherInputs', 'currentStockPrice', e.target.value)} className="w-full px-3 py-2 border rounded text-sm" /></div>
//                   </div>
//                 </div>
//               </div>
//             )}

//             {/* STEP 3: REVENUE SCHEDULE */}
//             {step === 3 && (
//               <div className="space-y-6">
//                 <h2 className="text-2xl font-serif flex items-center gap-2"><DollarSign size={24} className="text-[#4D5324]" />Revenue Schedule</h2>

//                 <div className="overflow-x-auto">
//                   <h3 className="font-bold text-sm mb-2 text-[#4D5324]">OPERATIONS</h3>
//                   <table className="w-full min-w-[900px]">
//                     <thead>
//                       <tr className="bg-[#F6F6F2]">
//                         <th className="px-2 py-2 text-left text-[10px] uppercase">Item</th>
//                         {ALL_YEARS.map(y => <th key={y} className="px-2 py-2 text-[10px]">{y}</th>)}
//                       </tr>
//                     </thead>
//                     <tbody>
//                       <tr className="border-t">
//                         <td className="px-2 py-2 text-xs font-semibold">Days in Period</td>
//                         {ALL_YEARS.map(y => renderSimpleInput('revenue', 'daysInPeriod', y, '365'))}
//                       </tr>
//                       <tr className="border-t">
//                         <td className="px-2 py-2 text-xs font-semibold">Sales Volume Growth (%)</td>
//                         {ALL_YEARS.map(y => renderSimpleInput('revenue', 'salesVolumeGrowth', y))}
//                       </tr>
//                       <tr className="border-t">
//                         <td className="px-2 py-2 text-xs font-semibold">Sales Volume (Units/Day)</td>
//                         {ALL_YEARS.map(y => renderSimpleInput('revenue', 'salesVolumePerDay', y))}
//                       </tr>
//                       <tr className="border-t bg-[#F5F5F5]">
//                         <td className="px-2 py-2 text-xs font-semibold"><AutoLabel>Operational Efficiency</AutoLabel></td>
//                         {ALL_YEARS.map(y => {
//                           const sales = getNum(formData.corporateFinancialData.revenue.salesVolumePerDay[y]);
//                           const capacity = getNum(formData.corporateFinancialData.drivers.otherInputs.plantCapacity);
//                           const eff = capacity > 0 ? (sales / capacity) * 100 : 0;
//                           return renderCalculated(eff, true);
//                         })}
//                       </tr>
//                     </tbody>
//                   </table>
//                 </div>

//                 <div className="overflow-x-auto">
//                   <h3 className="font-bold text-sm mb-2 text-[#4D5324]">VOLUME</h3>
//                   <table className="w-full min-w-[900px]">
//                     <thead>
//                       <tr className="bg-[#F6F6F2]">
//                         <th className="px-2 py-2 text-left text-[10px] uppercase">Item</th>
//                         {ALL_YEARS.map(y => <th key={y} className="px-2 py-2 text-[10px]">{y}</th>)}
//                       </tr>
//                     </thead>
//                     <tbody>
//                       <tr className="border-t">
//                         <td className="px-2 py-2 text-xs font-semibold">Days in Period</td>
//                         {ALL_YEARS.map(y => renderSimpleInput('revenue', 'daysInPeriod', y, '365'))}
//                       </tr>
//                       <tr className="border-t">
//                         <td className="px-2 py-2 text-xs font-semibold">Sales Volume (Units/Day)</td>
//                         {ALL_YEARS.map(y => renderSimpleInput('revenue', 'salesVolumePerDay', y))}
//                       </tr>
//                       <tr className="border-t bg-[#F5F5F5]">
//                         <td className="px-2 py-2 text-xs font-semibold"><AutoLabel>Sales Volume (Units)</AutoLabel></td>
//                         {ALL_YEARS.map(y => renderCalculated(getSalesVolumeUnits(y)))}
//                       </tr>
//                     </tbody>
//                   </table>
//                 </div>

//                 <div className="overflow-x-auto">
//                   <h3 className="font-bold text-sm mb-2 text-[#4D5324]">PRICING</h3>
//                   <table className="w-full min-w-[900px]">
//                     <thead>
//                       <tr className="bg-[#F6F6F2]">
//                         <th className="px-2 py-2 text-left text-[10px] uppercase">Item</th>
//                         {ALL_YEARS.map(y => <th key={y} className="px-2 py-2 text-[10px]">{y}</th>)}
//                       </tr>
//                     </thead>
//                     <tbody>
//                       <tr className="border-t">
//                         <td className="px-2 py-2 text-xs font-semibold">Pricing Increases (%)</td>
//                         {ALL_YEARS.map(y => renderSimpleInput('revenue', 'pricingIncreases', y))}
//                       </tr>
//                       <tr className="border-t">
//                         <td className="px-2 py-2 text-xs font-semibold">Unit Price (USD/Unit)</td>
//                         {ALL_YEARS.map(y => renderSimpleInput('revenue', 'unitPrice', y))}
//                       </tr>
//                     </tbody>
//                   </table>
//                 </div>

//                 <div className="overflow-x-auto">
//                   <h3 className="font-bold text-sm mb-2 text-[#4D5324]">REVENUE</h3>
//                   <table className="w-full min-w-[900px]">
//                     <thead>
//                       <tr className="bg-[#F6F6F2]">
//                         <th className="px-2 py-2 text-left text-[10px] uppercase">Item</th>
//                         {ALL_YEARS.map(y => <th key={y} className="px-2 py-2 text-[10px]">{y}</th>)}
//                       </tr>
//                     </thead>
//                     <tbody>
//                       <tr className="border-t bg-[#F5F5F5]">
//                         <td className="px-2 py-2 text-xs font-semibold"><AutoLabel>Sales Volume (Units)</AutoLabel></td>
//                         {ALL_YEARS.map(y => renderCalculated(getSalesVolumeUnits(y)))}
//                       </tr>
//                       <tr className="border-t">
//                         <td className="px-2 py-2 text-xs font-semibold">Sales Price (USD/Unit)</td>
//                         {ALL_YEARS.map(y => renderSimpleInput('revenue', 'unitPrice', y))}
//                       </tr>
//                       <tr className="border-t bg-[#F5F5F5]">
//                         <td className="px-2 py-2 text-xs font-semibold"><AutoLabel>Revenue (USD thousands)</AutoLabel></td>
//                         {ALL_YEARS.map(y => renderCalculated(getRevenue(y)))}
//                       </tr>
//                     </tbody>
//                   </table>
//                 </div>

//                 <div className="overflow-x-auto">
//                   <h3 className="font-bold text-sm mb-2 text-[#4D5324]">CAPACITY CHECK</h3>
//                   <table className="w-full min-w-[900px]">
//                     <thead>
//                       <tr className="bg-[#F6F6F2]">
//                         <th className="px-2 py-2 text-left text-[10px] uppercase">Item</th>
//                         {ALL_YEARS.map(y => <th key={y} className="px-2 py-2 text-[10px]">{y}</th>)}
//                       </tr>
//                     </thead>
//                     <tbody>
//                       <tr className="border-t bg-[#F5F5F5]">
//                         <td className="px-2 py-2 text-xs font-semibold"><AutoLabel>Operational Capacity Exceeded?</AutoLabel></td>
//                         {ALL_YEARS.map(y => {
//                           const sales = getNum(formData.corporateFinancialData.revenue.salesVolumePerDay[y]);
//                           const capacity = getNum(formData.corporateFinancialData.drivers.otherInputs.plantCapacity);
//                           return renderCalculated(capacity > 0 ? (sales / capacity >= 1 ? 1 : 0) : 0);
//                         })}
//                       </tr>
//                     </tbody>
//                   </table>
//                 </div>
//               </div>
//             )}

//             {/* STEP 4: COST SCHEDULE - UPDATED */}
//             {step === 4 && (
//               <div className="space-y-6">
//                 <h2 className="text-2xl font-serif flex items-center gap-2"><Calculator size={24} className="text-[#4D5324]" />Cost Schedule</h2>

//                 {/* VARIABLE COSTS */}
//                 <div className="overflow-x-auto">
//                   <h3 className="font-bold text-sm mb-2 text-[#4D5324]">VARIABLE COSTS</h3>
//                   <table className="w-full min-w-[900px]">
//                     <thead>
//                       <tr className="bg-[#F6F6F2]">
//                         <th className="px-2 py-2 text-left text-[10px] uppercase">Item</th>
//                         {ALL_YEARS.map(y => <th key={y} className="px-2 py-2 text-[10px]">{y}</th>)}
//                       </tr>
//                     </thead>
//                     <tbody>
//                       {['materials', 'packaging', 'transportation'].map(item => (
//                         <tr key={item} className="border-t">
//                           <td className="px-2 py-2 text-xs font-semibold capitalize">{item} (USD/Unit)</td>
//                           {ALL_YEARS.map(y => renderInput('costs', 'variable', item, y))}
//                         </tr>
//                       ))}
//                       <tr className="border-t bg-[#F5F5F5]">
//                         <td className="px-2 py-2 text-xs font-semibold"><AutoLabel>Subtotal (USD/Unit)</AutoLabel></td>
//                         {ALL_YEARS.map(y => renderCalculated(getVariableCostPerUnit(y)))}
//                       </tr>
//                       <tr className="border-t bg-[#F5F5F5]">
//                         <td className="px-2 py-2 text-xs font-semibold"><AutoLabel>Subtotal (Total USD thousands)</AutoLabel></td>
//                         {ALL_YEARS.map(y => {
//                           const units = getSalesVolumeUnits(y);
//                           return renderCalculated((getVariableCostPerUnit(y) * units) / 1000);
//                         })}
//                       </tr>
//                     </tbody>
//                   </table>
//                 </div>

//                 {/* FIXED COSTS - Updated with per-unit and total rows */}
//                 <div className="overflow-x-auto">
//                   <h3 className="font-bold text-sm mb-2 text-[#4D5324]">FIXED COSTS</h3>
//                   <table className="w-full min-w-[900px]">
//                     <thead>
//                       <tr className="bg-[#F6F6F2]">
//                         <th className="px-2 py-2 text-left text-[10px] uppercase">Item</th>
//                         {ALL_YEARS.map(y => <th key={y} className="px-2 py-2 text-[10px]">{y}</th>)}
//                       </tr>
//                     </thead>
//                     <tbody>
//                       {/* Per Unit rows - Auto-calculated */}
//                       <tr className="border-t bg-[#F5F5F5]">
//                         <td className="px-2 py-2 text-xs font-semibold"><AutoLabel>Labor (USD/Unit)</AutoLabel></td>
//                         {ALL_YEARS.map(y => {
//                           const laborTotal = getNum(formData.corporateFinancialData.costs.fixed.labor[y]);
//                           const units = getSalesVolumeUnits(y);
//                           return renderCalculated(units > 0 ? (laborTotal * 1000) / units : 0);
//                         })}
//                       </tr>
//                       <tr className="border-t bg-[#F5F5F5]">
//                         <td className="px-2 py-2 text-xs font-semibold"><AutoLabel>Utilities (USD/Unit)</AutoLabel></td>
//                         {ALL_YEARS.map(y => {
//                           const utilitiesTotal = getNum(formData.corporateFinancialData.costs.fixed.utilities[y]);
//                           const units = getSalesVolumeUnits(y);
//                           return renderCalculated(units > 0 ? (utilitiesTotal * 1000) / units : 0);
//                         })}
//                       </tr>
//                       <tr className="border-t bg-[#F5F5F5]">
//                         <td className="px-2 py-2 text-xs font-semibold"><AutoLabel>Insurance (USD/Unit)</AutoLabel></td>
//                         {ALL_YEARS.map(y => {
//                           const insuranceTotal = getNum(formData.corporateFinancialData.costs.fixed.insurance[y]);
//                           const units = getSalesVolumeUnits(y);
//                           return renderCalculated(units > 0 ? (insuranceTotal * 1000) / units : 0);
//                         })}
//                       </tr>
//                       <tr className="border-t bg-[#F5F5F5]">
//                         <td className="px-2 py-2 text-xs font-semibold"><AutoLabel>Subtotal (USD/Unit)</AutoLabel></td>
//                         {ALL_YEARS.map(y => {
//                           const fixTotal = getFixedCostTotal(y);
//                           const units = getSalesVolumeUnits(y);
//                           return renderCalculated(units > 0 ? (fixTotal * 1000) / units : 0);
//                         })}
//                       </tr>

//                       {/* Total rows - Input fields for fixed costs */}
//                       <tr className="border-t">
//                         <td className="px-2 py-2 text-xs font-semibold">Labor (Total USD thousands)</td>
//                         {ALL_YEARS.map(y => renderInput('costs', 'fixed', 'labor', y))}
//                       </tr>
//                       <tr className="border-t">
//                         <td className="px-2 py-2 text-xs font-semibold">Utilities (Total USD thousands)</td>
//                         {ALL_YEARS.map(y => renderInput('costs', 'fixed', 'utilities', y))}
//                       </tr>
//                       <tr className="border-t">
//                         <td className="px-2 py-2 text-xs font-semibold">Insurance (Total USD thousands)</td>
//                         {ALL_YEARS.map(y => renderInput('costs', 'fixed', 'insurance', y))}
//                       </tr>
//                       <tr className="border-t bg-[#F5F5F5]">
//                         <td className="px-2 py-2 text-xs font-semibold"><AutoLabel>Subtotal (Total USD thousands)</AutoLabel></td>
//                         {ALL_YEARS.map(y => renderCalculated(getFixedCostTotal(y)))}
//                       </tr>
//                     </tbody>
//                   </table>
//                 </div>

//                 {/* SUMMARY - Updated with all rows */}
//                 <div className="overflow-x-auto">
//                   <h3 className="font-bold text-sm mb-2 text-[#4D5324]">SUMMARY</h3>
//                   <table className="w-full min-w-[900px]">
//                     <thead>
//                       <tr className="bg-[#F6F6F2]">
//                         <th className="px-2 py-2 text-left text-[10px] uppercase">Item</th>
//                         {ALL_YEARS.map(y => <th key={y} className="px-2 py-2 text-[10px]">{y}</th>)}
//                       </tr>
//                     </thead>
//                     <tbody>
//                       {/* Per Unit rows - Auto-calculated */}
//                       <tr className="border-t bg-[#F5F5F5]">
//                         <td className="px-2 py-2 text-xs font-semibold"><AutoLabel>Variable Costs (USD/Unit)</AutoLabel></td>
//                         {ALL_YEARS.map(y => renderCalculated(getVariableCostPerUnit(y)))}
//                       </tr>
//                       <tr className="border-t bg-[#F5F5F5]">
//                         <td className="px-2 py-2 text-xs font-semibold"><AutoLabel>Fixed Costs (USD/Unit)</AutoLabel></td>
//                         {ALL_YEARS.map(y => {
//                           const fixTotal = getFixedCostTotal(y);
//                           const units = getSalesVolumeUnits(y);
//                           return renderCalculated(units > 0 ? (fixTotal * 1000) / units : 0);
//                         })}
//                       </tr>
//                       <tr className="border-t bg-[#F5F5F5]">
//                         <td className="px-2 py-2 text-xs font-semibold"><AutoLabel>Total Costs (USD/Unit)</AutoLabel></td>
//                         {ALL_YEARS.map(y => {
//                           const varTotal = getVariableCostPerUnit(y);
//                           const fixTotal = getFixedCostTotal(y);
//                           const units = getSalesVolumeUnits(y);
//                           const fixPerUnit = units > 0 ? (fixTotal * 1000) / units : 0;
//                           return renderCalculated(varTotal + fixPerUnit);
//                         })}
//                       </tr>

//                       {/* Total rows - Auto-calculated */}
//                       <tr className="border-t bg-[#F5F5F5]">
//                         <td className="px-2 py-2 text-xs font-semibold"><AutoLabel>Variable Costs (Total USD thousands)</AutoLabel></td>
//                         {ALL_YEARS.map(y => {
//                           const units = getSalesVolumeUnits(y);
//                           return renderCalculated((getVariableCostPerUnit(y) * units) / 1000);
//                         })}
//                       </tr>
//                       <tr className="border-t bg-[#F5F5F5]">
//                         <td className="px-2 py-2 text-xs font-semibold"><AutoLabel>Fixed Costs (Total USD thousands)</AutoLabel></td>
//                         {ALL_YEARS.map(y => renderCalculated(getFixedCostTotal(y)))}
//                       </tr>
//                       <tr className="border-t bg-[#F5F5F5]">
//                         <td className="px-2 py-2 text-xs font-semibold"><AutoLabel>Total Costs (Total USD thousands)</AutoLabel></td>
//                         {ALL_YEARS.map(y => renderCalculated(getCOGS(y)))}
//                       </tr>
//                     </tbody>
//                   </table>
//                 </div>
//               </div>
//             )}

//             {/* STEP 5: INCOME STATEMENT - UPDATED */}
//             {step === 5 && (
//               <div className="space-y-6">
//                 <h2 className="text-2xl font-serif flex items-center gap-2"><FileSpreadsheet size={24} className="text-[#4D5324]" />Income Statement</h2>

//                 <div className="overflow-x-auto">
//                   <table className="w-full min-w-[900px]">
//                     <thead>
//                       <tr className="bg-[#F6F6F2]">
//                         <th className="px-2 py-2 text-left text-[10px] uppercase">Item</th>
//                         {ALL_YEARS.map(y => <th key={y} className="px-2 py-2 text-[10px]">{y}</th>)}
//                       </tr>
//                     </thead>
//                     <tbody>
//                       {/* Revenue - Auto */}
//                       <tr className="border-t bg-[#F5F5F5]">
//                         <td className="px-2 py-2 text-xs font-semibold"><AutoLabel>Revenue</AutoLabel></td>
//                         {ALL_YEARS.map(y => renderCalculated(getRevenue(y)))}
//                       </tr>

//                       {/* COGS - Auto */}
//                       <tr className="border-t bg-[#F5F5F5]">
//                         <td className="px-2 py-2 text-xs font-semibold"><AutoLabel>COGS</AutoLabel></td>
//                         {ALL_YEARS.map(y => renderCalculated(getCOGS(y)))}
//                       </tr>

//                       {/* Gross Profit - Auto */}
//                       <tr className="border-t bg-[#F5F5F5]">
//                         <td className="px-2 py-2 text-xs font-semibold"><AutoLabel>Gross Profit</AutoLabel></td>
//                         {ALL_YEARS.map(y => renderCalculated(getRevenue(y) - getCOGS(y)))}
//                       </tr>

//                       {/* SG&A - Input */}
//                       <tr className="border-t">
//                         <td className="px-2 py-2 text-xs font-semibold">SG&A</td>
//                         {ALL_YEARS.map(y => renderSimpleInput('incomeStatement', 'sgna', y))}
//                       </tr>

//                       {/* Other - Input */}
//                       <tr className="border-t">
//                         <td className="px-2 py-2 text-xs font-semibold">Other</td>
//                         {ALL_YEARS.map(y => renderSimpleInput('incomeStatement', 'other', y))}
//                       </tr>

//                       {/* EBITDA - Auto */}
//                       <tr className="border-t bg-[#F5F5F5]">
//                         <td className="px-2 py-2 text-xs font-semibold"><AutoLabel>EBITDA</AutoLabel></td>
//                         {ALL_YEARS.map(y => {
//                           const grossProfit = getRevenue(y) - getCOGS(y);
//                           const sgna = getNum(formData.corporateFinancialData.incomeStatement.sgna[y]);
//                           const other = getNum(formData.corporateFinancialData.incomeStatement.other[y]);
//                           return renderCalculated(grossProfit - sgna - other);
//                         })}
//                       </tr>

//                       {/* Depreciation - Input */}
//                       <tr className="border-t">
//                         <td className="px-2 py-2 text-xs font-semibold">Depreciation</td>
//                         {ALL_YEARS.map(y => renderSimpleInput('incomeStatement', 'depreciation', y))}
//                       </tr>

//                       {/* EBIT - Auto (NEW) */}
//                       <tr className="border-t bg-[#F5F5F5]">
//                         <td className="px-2 py-2 text-xs font-semibold"><AutoLabel>EBIT</AutoLabel></td>
//                         {ALL_YEARS.map(y => {
//                           const grossProfit = getRevenue(y) - getCOGS(y);
//                           const sgna = getNum(formData.corporateFinancialData.incomeStatement.sgna[y]);
//                           const other = getNum(formData.corporateFinancialData.incomeStatement.other[y]);
//                           const depreciation = getNum(formData.corporateFinancialData.incomeStatement.depreciation[y]);
//                           return renderCalculated(grossProfit - sgna - other - depreciation);
//                         })}
//                       </tr>

//                       {/* Interest - Input */}
//                       <tr className="border-t">
//                         <td className="px-2 py-2 text-xs font-semibold">Interest</td>
//                         {ALL_YEARS.map(y => renderSimpleInput('incomeStatement', 'interest', y))}
//                       </tr>

//                       {/* EBT - Auto (NEW) */}
//                       <tr className="border-t bg-[#F5F5F5]">
//                         <td className="px-2 py-2 text-xs font-semibold"><AutoLabel>EBT</AutoLabel></td>
//                         {ALL_YEARS.map(y => {
//                           const grossProfit = getRevenue(y) - getCOGS(y);
//                           const sgna = getNum(formData.corporateFinancialData.incomeStatement.sgna[y]);
//                           const other = getNum(formData.corporateFinancialData.incomeStatement.other[y]);
//                           const depreciation = getNum(formData.corporateFinancialData.incomeStatement.depreciation[y]);
//                           const interest = getNum(formData.corporateFinancialData.incomeStatement.interest[y]);
//                           return renderCalculated(grossProfit - sgna - other - depreciation - interest);
//                         })}
//                       </tr>

//                       {/* Current Tax - Input */}
//                       <tr className="border-t">
//                         <td className="px-2 py-2 text-xs font-semibold">Current Tax</td>
//                         {ALL_YEARS.map(y => renderSimpleInput('incomeStatement', 'currentTax', y))}
//                       </tr>

//                       {/* Deferred Tax - Input */}
//                       <tr className="border-t">
//                         <td className="px-2 py-2 text-xs font-semibold">Deferred Tax</td>
//                         {ALL_YEARS.map(y => renderSimpleInput('incomeStatement', 'deferredTax', y))}
//                       </tr>

//                       {/* Total Tax - Auto (NEW) */}
//                       <tr className="border-t bg-[#F5F5F5]">
//                         <td className="px-2 py-2 text-xs font-semibold"><AutoLabel>Total Tax</AutoLabel></td>
//                         {ALL_YEARS.map(y => {
//                           const currentTax = getNum(formData.corporateFinancialData.incomeStatement.currentTax[y]);
//                           const deferredTax = getNum(formData.corporateFinancialData.incomeStatement.deferredTax[y]);
//                           return renderCalculated(currentTax + deferredTax);
//                         })}
//                       </tr>

//                       {/* Net Income - Auto */}
//                       <tr className="border-t bg-[#F5F5F5]">
//                         <td className="px-2 py-2 text-xs font-semibold"><AutoLabel>Net Income</AutoLabel></td>
//                         {ALL_YEARS.map(y => {
//                           const grossProfit = getRevenue(y) - getCOGS(y);
//                           const sgna = getNum(formData.corporateFinancialData.incomeStatement.sgna[y]);
//                           const other = getNum(formData.corporateFinancialData.incomeStatement.other[y]);
//                           const depreciation = getNum(formData.corporateFinancialData.incomeStatement.depreciation[y]);
//                           const interest = getNum(formData.corporateFinancialData.incomeStatement.interest[y]);
//                           const currentTax = getNum(formData.corporateFinancialData.incomeStatement.currentTax[y]);
//                           const deferredTax = getNum(formData.corporateFinancialData.incomeStatement.deferredTax[y]);
//                           const ebt = grossProfit - sgna - other - depreciation - interest;
//                           return renderCalculated(ebt - currentTax - deferredTax);
//                         })}
//                       </tr>
//                     </tbody>
//                   </table>
//                 </div>
//               </div>
//             )}

//             {/* STEP 6: WORKING CAPITAL */}
//             {step === 6 && (
//               <div className="space-y-6">
//                 <h2 className="text-2xl font-serif flex items-center gap-2"><Wallet size={24} className="text-[#4D5324]" />Working Capital Schedule</h2>

//                 <div className="overflow-x-auto">
//                   <table className="w-full min-w-[900px]">
//                     <thead>
//                       <tr className="bg-[#F6F6F2]">
//                         <th className="px-2 py-2 text-left text-[10px] uppercase">Item</th>
//                         {ALL_YEARS.map(y => <th key={y} className="px-2 py-2 text-[10px]">{y}</th>)}
//                       </tr>
//                     </thead>
//                     <tbody>
//                       <tr className="border-t">
//                         <td className="px-2 py-2 text-xs font-semibold">Days in Period</td>
//                         {ALL_YEARS.map(y => renderSimpleInput('workingCapital', 'daysInPeriod', y, '365'))}
//                       </tr>

//                       {/* Auto-calculated Revenue and COGS from Income Statement */}
//                       <tr className="border-t bg-[#F5F5F5]">
//                         <td className="px-2 py-2 text-xs font-semibold"><AutoLabel>Revenue</AutoLabel></td>
//                         {ALL_YEARS.map(y => renderCalculated(getRevenue(y)))}
//                       </tr>
//                       <tr className="border-t bg-[#F5F5F5]">
//                         <td className="px-2 py-2 text-xs font-semibold"><AutoLabel>COGS</AutoLabel></td>
//                         {ALL_YEARS.map(y => renderCalculated(getCOGS(y)))}
//                       </tr>

//                       <tr className="border-t">
//                         <td className="px-2 py-2 text-xs font-semibold">AR Days</td>
//                         {ALL_YEARS.map(y => renderSimpleInput('workingCapital', 'arDays', y))}
//                       </tr>
//                       <tr className="border-t">
//                         <td className="px-2 py-2 text-xs font-semibold">Inventory Days</td>
//                         {ALL_YEARS.map(y => renderSimpleInput('workingCapital', 'inventoryDays', y))}
//                       </tr>
//                       <tr className="border-t">
//                         <td className="px-2 py-2 text-xs font-semibold">AP Days</td>
//                         {ALL_YEARS.map(y => renderSimpleInput('workingCapital', 'apDays', y))}
//                       </tr>

//                       {/* AR Total - Auto */}
//                       <tr className="border-t bg-[#F5F5F5]">
//                         <td className="px-2 py-2 text-xs font-semibold"><AutoLabel>AR Total</AutoLabel></td>
//                         {ALL_YEARS.map(y => {
//                           const arDays = getNum(formData.corporateFinancialData.workingCapital.arDays[y]);
//                           const days = getNum(formData.corporateFinancialData.workingCapital.daysInPeriod[y]) || 365;
//                           return renderCalculated((arDays * getRevenue(y)) / days);
//                         })}
//                       </tr>

//                       {/* Inventory Total - Auto */}
//                       <tr className="border-t bg-[#F5F5F5]">
//                         <td className="px-2 py-2 text-xs font-semibold"><AutoLabel>Inventory Total</AutoLabel></td>
//                         {ALL_YEARS.map(y => {
//                           const inventoryDays = getNum(formData.corporateFinancialData.workingCapital.inventoryDays[y]);
//                           const days = getNum(formData.corporateFinancialData.workingCapital.daysInPeriod[y]) || 365;
//                           return renderCalculated((inventoryDays * getCOGS(y)) / days);
//                         })}
//                       </tr>

//                       {/* AP Total - Auto */}
//                       <tr className="border-t bg-[#F5F5F5]">
//                         <td className="px-2 py-2 text-xs font-semibold"><AutoLabel>AP Total</AutoLabel></td>
//                         {ALL_YEARS.map(y => {
//                           const apDays = getNum(formData.corporateFinancialData.workingCapital.apDays[y]);
//                           const days = getNum(formData.corporateFinancialData.workingCapital.daysInPeriod[y]) || 365;
//                           return renderCalculated((apDays * getCOGS(y)) / days);
//                         })}
//                       </tr>

//                       {/* Current Assets - Auto */}
//                       <tr className="border-t bg-[#F5F5F5]">
//                         <td className="px-2 py-2 text-xs font-semibold"><AutoLabel>Current Assets</AutoLabel></td>
//                         {ALL_YEARS.map(y => {
//                           const ar = (getNum(formData.corporateFinancialData.workingCapital.arDays[y]) * getRevenue(y)) / (getNum(formData.corporateFinancialData.workingCapital.daysInPeriod[y]) || 365);
//                           const inventory = (getNum(formData.corporateFinancialData.workingCapital.inventoryDays[y]) * getCOGS(y)) / (getNum(formData.corporateFinancialData.workingCapital.daysInPeriod[y]) || 365);
//                           return renderCalculated(ar + inventory);
//                         })}
//                       </tr>

//                       {/* Current Liabilities - Auto */}
//                       <tr className="border-t bg-[#F5F5F5]">
//                         <td className="px-2 py-2 text-xs font-semibold"><AutoLabel>Current Liabilities</AutoLabel></td>
//                         {ALL_YEARS.map(y => {
//                           const ap = (getNum(formData.corporateFinancialData.workingCapital.apDays[y]) * getCOGS(y)) / (getNum(formData.corporateFinancialData.workingCapital.daysInPeriod[y]) || 365);
//                           return renderCalculated(ap);
//                         })}
//                       </tr>

//                       {/* Net Working Capital - Auto */}
//                       <tr className="border-t bg-[#F5F5F5]">
//                         <td className="px-2 py-2 text-xs font-semibold"><AutoLabel>Net Working Capital</AutoLabel></td>
//                         {ALL_YEARS.map(y => {
//                           const ar = (getNum(formData.corporateFinancialData.workingCapital.arDays[y]) * getRevenue(y)) / (getNum(formData.corporateFinancialData.workingCapital.daysInPeriod[y]) || 365);
//                           const inventory = (getNum(formData.corporateFinancialData.workingCapital.inventoryDays[y]) * getCOGS(y)) / (getNum(formData.corporateFinancialData.workingCapital.daysInPeriod[y]) || 365);
//                           const ap = (getNum(formData.corporateFinancialData.workingCapital.apDays[y]) * getCOGS(y)) / (getNum(formData.corporateFinancialData.workingCapital.daysInPeriod[y]) || 365);
//                           return renderCalculated(ar + inventory - ap);
//                         })}
//                       </tr>

//                       {/* Cash from Working Capital Items - Auto */}
//                       <tr className="border-t bg-[#F5F5F5]">
//                         <td className="px-2 py-2 text-xs font-semibold"><AutoLabel>Cash from WC Items</AutoLabel></td>
//                         {ALL_YEARS.map((y, index) => {
//                           if (index === 0) return renderCalculated(0);
//                           const prevYear = ALL_YEARS[index - 1];
//                           const currentNWC = (() => {
//                             const ar = (getNum(formData.corporateFinancialData.workingCapital.arDays[y]) * getRevenue(y)) / (getNum(formData.corporateFinancialData.workingCapital.daysInPeriod[y]) || 365);
//                             const inventory = (getNum(formData.corporateFinancialData.workingCapital.inventoryDays[y]) * getCOGS(y)) / (getNum(formData.corporateFinancialData.workingCapital.daysInPeriod[y]) || 365);
//                             const ap = (getNum(formData.corporateFinancialData.workingCapital.apDays[y]) * getCOGS(y)) / (getNum(formData.corporateFinancialData.workingCapital.daysInPeriod[y]) || 365);
//                             return ar + inventory - ap;
//                           })();
//                           const prevNWC = (() => {
//                             const ar = (getNum(formData.corporateFinancialData.workingCapital.arDays[prevYear]) * getRevenue(prevYear)) / (getNum(formData.corporateFinancialData.workingCapital.daysInPeriod[prevYear]) || 365);
//                             const inventory = (getNum(formData.corporateFinancialData.workingCapital.inventoryDays[prevYear]) * getCOGS(prevYear)) / (getNum(formData.corporateFinancialData.workingCapital.daysInPeriod[prevYear]) || 365);
//                             const ap = (getNum(formData.corporateFinancialData.workingCapital.apDays[prevYear]) * getCOGS(prevYear)) / (getNum(formData.corporateFinancialData.workingCapital.daysInPeriod[prevYear]) || 365);
//                             return ar + inventory - ap;
//                           })();
//                           return renderCalculated(prevNWC - currentNWC);
//                         })}
//                       </tr>
//                     </tbody>
//                   </table>
//                 </div>
//               </div>
//             )}

//             {/* Navigation */}
//             <div className="flex justify-between gap-4 pt-6 border-t mt-8">
//               {step > 1 ? (
//                 <button type="button" onClick={handleBack} className="px-6 py-3 bg-[#F6F6F2] rounded-xl flex items-center gap-2 font-bold">
//                   <ArrowLeft size={16} /> Back
//                 </button>
//               ) : <div />}

//               {step < 6 ? (
//                 <button type="button" onClick={handleNext} className="px-6 py-3 bg-[#4D5324] text-white rounded-xl flex items-center gap-2 font-bold">
//                   Next <ArrowRight size={16} />
//                 </button>
//               ) : (
//                 <button type="button" onClick={handleSubmit} disabled={loading} className="px-6 py-3 bg-[#4D5324] text-white rounded-xl flex items-center gap-2 font-bold disabled:opacity-50">
//                   {loading ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />}
//                   {mode === 'edit' ? 'Update Profile' : 'Submit'}
//                 </button>
//               )}
//             </div>
//           </div>
//         </div>
//       </div>
//       <Footer />
//     </>
//   );
// };

// export default CorporateProfileForm;





import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useClientAuth } from '../context/ClientAuthContext';
import Navbar from '../components/Layout/Navbar';
import Footer from '../components/Layout/Footer';
import { toast } from 'react-hot-toast';
import {
  Building2, ArrowLeft, ArrowRight, Save, Loader2, ChevronRight,
  TrendingUp, DollarSign, Calculator, Wallet, FileSpreadsheet
} from 'lucide-react';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';

// ============================================================
// YEAR CONFIGURATION
// ============================================================

const currentYear = new Date().getFullYear();

const FIRST_YEAR = 2021;
const HISTORICAL_END_YEAR = 2023;
const WINDOW_SIZE = 6;

const yearLabel = (year) =>
  `${year}${year <= HISTORICAL_END_YEAR ? 'A' : 'F'}`;

const ALL_MODEL_YEARS = Array.from(
  {
    length: Math.max(
      currentYear - FIRST_YEAR + 1,
      WINDOW_SIZE
    )
  },
  (_, index) => yearLabel(FIRST_YEAR + index)
);

const CorporateProfileForm = ({ mode = 'complete' }) => {
  const navigate = useNavigate();
  const { client, updateClient } = useClientAuth();

  const [loading, setLoading] = useState(false);
  const [step, setStep] = useState(1);
  const [fetching, setFetching] = useState(true);

  // ============================================================
  // GLOBAL YEAR WINDOW
  // ============================================================

  const [yearStartIndex, setYearStartIndex] = useState(
    Math.max(0, ALL_MODEL_YEARS.length - WINDOW_SIZE)
  );

  const VISIBLE_YEARS = ALL_MODEL_YEARS.slice(
    yearStartIndex,
    yearStartIndex + WINDOW_SIZE
  );

  const FORECAST_YEARS = VISIBLE_YEARS.filter(
    (year) => year.endsWith('F')
  );

  const canGoLeft = yearStartIndex > 0;

  const canGoRight =
    yearStartIndex + WINDOW_SIZE < ALL_MODEL_YEARS.length;

  const goToPreviousYears = () => {
    setYearStartIndex((prev) => Math.max(0, prev - 1));
  };

  const goToNextYears = () => {
    setYearStartIndex((prev) =>
      Math.min(
        prev + 1,
        Math.max(0, ALL_MODEL_YEARS.length - WINDOW_SIZE)
      )
    );
  };

  // IMPORTANT:
  // Previous year is always taken from the COMPLETE model-year
  // universe, NOT from the currently visible six years.
  const getPreviousYear = (year) => {
    const index = ALL_MODEL_YEARS.indexOf(year);

    if (index <= 0) {
      return null;
    }

    return ALL_MODEL_YEARS[index - 1];
  };

  // ============================================================
  // FORM DATA
  // ============================================================

  const [formData, setFormData] = useState({
    companyPAN: '',
    cinNumber: '',
    companyAddress: '',
    website: '',

    corporateFinancialData: {
      drivers: {
        driverSwitch: '2',

        salesVolumeGrowth: {
          best: {},
          base: {},
          worst: {}
        },

        pricingIncreases: {
          best: {},
          base: {},
          worst: {}
        },

        capex: {
          best: {},
          base: {},
          worst: {}
        },

        inflationRate: {},

        workingCapital: {
          arDays: {},
          inventoryDays: {},
          apDays: {}
        },

        wacc: {
          riskFreeRate: '',
          marketRiskPremium: '',
          countryRiskPremium: '',
          preTaxCostOfDebt: '',
          taxRate: '',
          targetDebtRatio: ''
        },

        otherInputs: {
          plantCapacity: '1600',
          interestExpense: '2520',
          terminalGrowthRate: '',
          terminalEbitdaMultiple: '',
          sharesOutstanding: '',
          currentStockPrice: '',
          netDebt: ''
        }
      },

      revenue: {
        daysInPeriod: {},
        salesVolumeGrowth: {},
        salesVolumePerDay: {},
        operationalEfficiency: {},
        pricingIncreases: {},
        unitPrice: {}
      },

      costs: {
        inflation: {},

        variable: {
          materials: {},
          packaging: {},
          transportation: {}
        },

        fixed: {
          labor: {},
          utilities: {},
          insurance: {}
        }
      },

      incomeStatement: {
        inflation: {},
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

  // ============================================================
  // LOAD EXISTING CLIENT DATA
  // ============================================================

  useEffect(() => {
    if (client?.companyPAN) {
      setFormData((prev) => {
        const existingData =
          mode === 'edit' && client?.corporateFinancialData
            ? client.corporateFinancialData
            : {};

        return {
          ...prev,

          companyPAN: client.companyPAN || '',
          cinNumber: client.cinNumber || '',
          companyAddress: client.companyAddress || '',
          website: client.website || '',

          corporateFinancialData: {
            ...prev.corporateFinancialData,
            ...existingData,

            drivers: {
              ...prev.corporateFinancialData.drivers,
              ...(existingData.drivers || {}),

              wacc: {
                ...prev.corporateFinancialData.drivers.wacc,
                ...(existingData.drivers?.wacc || {})
              },

              otherInputs: {
                ...prev.corporateFinancialData.drivers.otherInputs,
                ...(existingData.drivers?.otherInputs || {})
              },

              salesVolumeGrowth: {
                ...prev.corporateFinancialData.drivers.salesVolumeGrowth,
                ...(existingData.drivers?.salesVolumeGrowth || {})
              },

              pricingIncreases: {
                ...prev.corporateFinancialData.drivers.pricingIncreases,
                ...(existingData.drivers?.pricingIncreases || {})
              },

              capex: {
                ...prev.corporateFinancialData.drivers.capex,
                ...(existingData.drivers?.capex || {})
              },

              inflationRate: {
                ...prev.corporateFinancialData.drivers.inflationRate,
                ...(existingData.drivers?.inflationRate || {})
              },

              workingCapital: {
                ...prev.corporateFinancialData.drivers.workingCapital,
                ...(existingData.drivers?.workingCapital || {})
              }
            },

            revenue: {
              ...prev.corporateFinancialData.revenue,
              ...(existingData.revenue || {})
            },

            costs: {
              ...prev.corporateFinancialData.costs,
              ...(existingData.costs || {}),

              variable: {
                ...prev.corporateFinancialData.costs.variable,
                ...(existingData.costs?.variable || {})
              },

              fixed: {
                ...prev.corporateFinancialData.costs.fixed,
                ...(existingData.costs?.fixed || {})
              }
            },

            incomeStatement: {
              ...prev.corporateFinancialData.incomeStatement,
              ...(existingData.incomeStatement || {})
            },

            workingCapital: {
              ...prev.corporateFinancialData.workingCapital,
              ...(existingData.workingCapital || {})
            }
          }
        };
      });
    }

    setFetching(false);
  }, [client, mode]);

  // ============================================================
  // GENERAL HELPERS
  // ============================================================

  const getNum = (value) => {
    if (
      value === undefined ||
      value === null ||
      value === ''
    ) {
      return 0;
    }

    const num = Number(value);

    return isNaN(num) ? 0 : num;
  };

  const handleCompanyChange = (e) => {
    setFormData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value
    }));
  };

  const handleCellChange = (
    section,
    subSection,
    row,
    year,
    value
  ) => {
    setFormData((prev) => {
      const updated = {
        ...prev,
        corporateFinancialData: {
          ...prev.corporateFinancialData
        }
      };

      const sectionData = {
        ...updated.corporateFinancialData[section]
      };

      updated.corporateFinancialData[section] = sectionData;

      if (subSection) {
        sectionData[subSection] = {
          ...(sectionData[subSection] || {})
        };

        sectionData[subSection][row] = {
          ...(sectionData[subSection][row] || {})
        };

        sectionData[subSection][row][year] = value;
      } else {
        sectionData[row] = {
          ...(sectionData[row] || {})
        };

        sectionData[row][year] = value;
      }

      return updated;
    });
  };

  const handleSingleValueChange = (
    section,
    subSection,
    field,
    value
  ) => {
    setFormData((prev) => {
      const updated = {
        ...prev,
        corporateFinancialData: {
          ...prev.corporateFinancialData
        }
      };

      if (subSection) {
        updated.corporateFinancialData[section] = {
          ...updated.corporateFinancialData[section],

          [subSection]: {
            ...updated.corporateFinancialData[section][subSection],

            [field]: value
          }
        };
      } else {
        updated.corporateFinancialData[section] = {
          ...updated.corporateFinancialData[section],
          [field]: value
        };
      }

      return updated;
    });
  };

  // ============================================================
  // CALCULATION HELPERS
  // ============================================================

  const getRevenue = (year) => {
    const days =
      getNum(
        formData.corporateFinancialData.revenue.daysInPeriod[year]
      ) || 365;

    const perDay = getNum(
      formData.corporateFinancialData.revenue.salesVolumePerDay[year]
    );

    const price = getNum(
      formData.corporateFinancialData.revenue.unitPrice[year]
    );

    return (perDay * days * price) / 1000;
  };

  const getCOGS = (year) => {
    const varTotal = [
      'materials',
      'packaging',
      'transportation'
    ].reduce(
      (sum, item) =>
        sum +
        getNum(
          formData.corporateFinancialData.costs.variable[item][year]
        ),
      0
    );

    const fixTotal = [
      'labor',
      'utilities',
      'insurance'
    ].reduce(
      (sum, item) =>
        sum +
        getNum(
          formData.corporateFinancialData.costs.fixed[item][year]
        ),
      0
    );

    const days =
      getNum(
        formData.corporateFinancialData.revenue.daysInPeriod[year]
      ) || 365;

    const perDay = getNum(
      formData.corporateFinancialData.revenue.salesVolumePerDay[year]
    );

    const units = perDay * days;

    return (varTotal * units) / 1000 + fixTotal;
  };

  const getSalesVolumeUnits = (year) => {
    const days =
      getNum(
        formData.corporateFinancialData.revenue.daysInPeriod[year]
      ) || 365;

    const perDay = getNum(
      formData.corporateFinancialData.revenue.salesVolumePerDay[year]
    );

    return perDay * days;
  };

  const getVariableCostPerUnit = (year) => {
    return [
      'materials',
      'packaging',
      'transportation'
    ].reduce(
      (sum, item) =>
        sum +
        getNum(
          formData.corporateFinancialData.costs.variable[item][year]
        ),
      0
    );
  };

  const getFixedCostTotal = (year) => {
    return [
      'labor',
      'utilities',
      'insurance'
    ].reduce(
      (sum, item) =>
        sum +
        getNum(
          formData.corporateFinancialData.costs.fixed[item][year]
        ),
      0
    );
  };

  // ============================================================
  // RENDER HELPERS
  // ============================================================

  const renderInput = (
    section,
    subSection,
    row,
    year,
    placeholder = ''
  ) => (
    <td
      key={`${section}-${subSection}-${row}-${year}`}
      className="px-1 py-1"
    >
      <input
        type="text"
        value={
          formData.corporateFinancialData[section]?.[subSection]?.[
          row
          ]?.[year] || ''
        }
        onChange={(e) =>
          handleCellChange(
            section,
            subSection,
            row,
            year,
            e.target.value
          )
        }
        className="w-full px-2 py-1.5 text-[10px] bg-white border border-[#191919]/20 rounded focus:ring-1 focus:ring-[#4D5324] focus:border-transparent text-center font-medium"
        placeholder={placeholder}
      />
    </td>
  );


  // =========================================================
  // PERCENTAGE INPUT VALIDATION
  // Allows:
  // 0
  // 10
  // 4.7
  // 10%
  // 4.7%
  // 100%
  //
  // Internally stores the value WITHOUT % so calculations
  // continue to work correctly.
  // Range: 0% to 100%
  // =========================================================

  const handlePercentageChange = (
    section,
    subsection,
    key,
    year,
    value
  ) => {
    // Remove % if user types it
    let cleanedValue = value.replace(/%/g, "");

    // Allow empty input while editing
    if (cleanedValue === "") {
      if (subsection === null) {
        handleSingleValueChange(
          section,
          null,
          key,
          ""
        );
      } else {
        handleSingleValueChange(
          section,
          subsection,
          key,
          ""
        );
      }
      return;
    }

    // Only numbers and ONE decimal point
    if (!/^\d*\.?\d*$/.test(cleanedValue)) {
      return;
    }

    // Prevent values greater than 100
    const numericValue = Number(cleanedValue);

    if (!Number.isNaN(numericValue) && numericValue > 100) {
      return;
    }

    if (year !== undefined) {
      setFormData((prev) => {
        const updated = structuredClone(prev);

        if (
          section === "drivers" &&
          subsection === "salesVolumeGrowth"
        ) {
          if (!updated.corporateFinancialData.drivers.salesVolumeGrowth[key]) {
            updated.corporateFinancialData.drivers.salesVolumeGrowth[key] = {};
          }

          updated.corporateFinancialData.drivers.salesVolumeGrowth[key][year] =
            cleanedValue;
        }

        else if (
          section === "drivers" &&
          subsection === "pricingIncreases"
        ) {
          if (!updated.corporateFinancialData.drivers.pricingIncreases[key]) {
            updated.corporateFinancialData.drivers.pricingIncreases[key] = {};
          }

          updated.corporateFinancialData.drivers.pricingIncreases[key][year] =
            cleanedValue;
        }

        else if (
          section === "drivers" &&
          subsection === "inflationRate"
        ) {
          if (!updated.corporateFinancialData.drivers.inflationRate) {
            updated.corporateFinancialData.drivers.inflationRate = {};
          }

          updated.corporateFinancialData.drivers.inflationRate[year] =
            cleanedValue;
        }

        return updated;
      });

      return;
    }

    handleSingleValueChange(
      section,
      subsection,
      key,
      cleanedValue
    );
  };


  // =========================================================
  // PERCENTAGE TABLE INPUT
  // =========================================================

  const renderPercentageInput = (
    section,
    subsection,
    key,
    year
  ) => {
    let value = "";

    if (
      subsection === "salesVolumeGrowth"
    ) {
      value =
        formData.corporateFinancialData.drivers
          .salesVolumeGrowth?.[key]?.[year] ?? "";
    }

    else if (
      subsection === "pricingIncreases"
    ) {
      value =
        formData.corporateFinancialData.drivers
          .pricingIncreases?.[key]?.[year] ?? "";
    }

    else if (
      subsection === "inflationRate"
    ) {
      value =
        formData.corporateFinancialData.drivers
          .inflationRate?.[year] ?? "";
    }

    return (
      <td
        key={`${subsection}-${key}-${year}`}
        className="px-2 py-2"
      >
        <input
          type="text"
          inputMode="decimal"
          value={value}
          placeholder="0%"
          onChange={(e) =>
            handlePercentageChange(
              section,
              subsection,
              key,
              year,
              e.target.value
            )
          }
          className="w-full min-w-[90px] px-2 py-1.5 border rounded text-sm text-center"
        />
      </td>
    );
  };


  // =========================================================
  // SINGLE PERCENTAGE INPUT
  // Used for WACC / Other Inputs
  // =========================================================

  const renderSinglePercentageInput = (
    section,
    subsection,
    key
  ) => {
    const value =
      formData.corporateFinancialData[section]?.[subsection]?.[key] ?? "";

    return (
      <input
        type="text"
        inputMode="decimal"
        value={value}
        placeholder="0%"
        onChange={(e) =>
          handlePercentageChange(
            section,
            subsection,
            key,
            undefined,
            e.target.value
          )
        }
        className="w-full px-3 py-2 border rounded text-sm"
      />
    );
  };


  const renderSimpleInput = (
    section,
    row,
    year,
    placeholder = ''
  ) => (
    <td
      key={`${section}-${row}-${year}`}
      className="px-1 py-1"
    >
      <input
        type="text"
        value={
          formData.corporateFinancialData[section]?.[row]?.[year] ||
          ''
        }
        onChange={(e) =>
          handleCellChange(
            section,
            null,
            row,
            year,
            e.target.value
          )
        }
        className="w-full px-2 py-1.5 text-[10px] bg-white border border-[#191919]/20 rounded focus:ring-1 focus:ring-[#4D5324] focus:border-transparent text-center font-medium"
        placeholder={placeholder}
      />
    </td>
  );

  const renderCalculated = (
    value,
    isPercent = false
  ) => {
    const display =
      value !== 0 && !isNaN(value)
        ? isPercent
          ? `${Number(value).toFixed(1)}%`
          : Number(value).toLocaleString(undefined, {
            maximumFractionDigits: 1
          })
        : '—';

    return (
      <td className="px-1 py-1">
        <div className="w-full px-2 py-1.5 text-[10px] bg-[#F5F5F5] border border-dashed border-[#191919]/20 rounded text-center text-[#191919]/60 font-medium italic cursor-not-allowed">
          {display}
        </div>
      </td>
    );
  };

  const AutoLabel = ({ children }) => (
    <span className="inline-flex items-center gap-1">
      {children}
      <span className="px-1 py-0.5 bg-[#4D5324]/10 text-[#4D5324] rounded text-[8px] font-bold">
        AUTO
      </span>
    </span>
  );

  // ============================================================
  // VALIDATION
  // ============================================================

  const validateStep = () => {
    if (step === 1) {
      if (
        !formData.companyPAN ||
        !formData.companyPAN.match(
          /^[A-Z]{5}[0-9]{4}[A-Z]{1}$/
        )
      ) {
        toast.error('Please enter a valid Company PAN');
        return false;
      }

      if (
        !formData.cinNumber ||
        !formData.cinNumber.trim()
      ) {
        toast.error('CIN is required');
        return false;
      }
    }

    return true;
  };

  const handleNext = () => {
    if (!validateStep()) return;

    setStep((prev) => Math.min(prev + 1, 6));

    window.scrollTo({
      top: 0,
      behavior: 'smooth'
    });
  };

  const handleBack = () => {
    setStep((prev) => Math.max(prev - 1, 1));

    window.scrollTo({
      top: 0,
      behavior: 'smooth'
    });
  };

  // ============================================================
  // SUBMIT
  // ============================================================

  const handleSubmit = async () => {
    setLoading(true);

    try {
      const endpoint =
        mode === 'edit'
          ? `${API_URL}/api/client-auth/corporate-profile`
          : `${API_URL}/api/client-auth/corporate-profile/complete`;

      const response = await fetch(endpoint, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json'
        },
        credentials: 'include',
        body: JSON.stringify(formData)
      });

      const result = await response.json();

      if (result.success) {
        toast.success(
          mode === 'edit'
            ? 'Profile updated!'
            : 'Profile completed!'
        );

        if (result.data) {
          updateClient(result.data);
        }

        navigate('/client-dashboard');
      } else {
        toast.error(
          result.message || 'Failed to save'
        );
      }
    } catch (error) {
      toast.error('Failed to save');
    } finally {
      setLoading(false);
    }
  };

  // ============================================================
  // LOADING
  // ============================================================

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

  // ============================================================
  // STEPS
  // ============================================================

  const steps = [
    {
      num: 1,
      label: 'Company',
      icon: Building2
    },
    {
      num: 2,
      label: 'Drivers',
      icon: TrendingUp
    },
    {
      num: 3,
      label: 'Revenue',
      icon: DollarSign
    },
    {
      num: 4,
      label: 'Costs',
      icon: Calculator
    },
    {
      num: 5,
      label: 'Income',
      icon: FileSpreadsheet
    },
    {
      num: 6,
      label: 'Working Capital',
      icon: Wallet
    }
  ];
  const renderYearHeaders = (firstColumnLabel) => (
    <tr className="bg-[#F6F6F2]">
      <th className="px-2 py-2 text-left text-[10px] uppercase whitespace-nowrap">
        {firstColumnLabel}
      </th>

      {VISIBLE_YEARS.map((year) => (
        <th
          key={year}
          className={`px-2 py-2 text-[10px] whitespace-nowrap ${year.endsWith('A')
            ? 'text-[#191919]/70'
            : 'text-[#4D5324]'
            }`}
        >
          {year}
        </th>
      ))}
    </tr>
  );



  return (
    <>
      <Navbar />

      <div className="min-h-screen bg-[#F6F6F2] pt-28 pb-12">
        <div className="container-custom max-w-7xl mx-auto px-4">


          <div className="mb-6">
            <div className="flex items-center justify-between flex-wrap gap-2 mb-4">
              {steps.map((s) => {
                const StepIcon = s.icon;

                return (
                  <div
                    key={s.num}
                    className="flex items-center gap-2"
                  >
                    <div
                      className={`flex items-center gap-2 px-3 py-2 rounded-full ${step === s.num
                        ? 'bg-[#4D5324] text-white'
                        : step > s.num
                          ? 'bg-[#4D5324]/10 text-[#4D5324]'
                          : 'bg-white text-[#191919]/40'
                        }`}
                    >
                      <StepIcon size={14} />

                      <span className="text-xs font-semibold hidden sm:inline">
                        {s.label}
                      </span>
                    </div>

                    {s.num < 6 && (
                      <ChevronRight
                        size={14}
                        className="text-[#191919]/20"
                      />
                    )}
                  </div>
                );
              })}
            </div>

            <div className="h-1.5 bg-[#191919]/10 rounded-full">
              <div
                className="h-full bg-[#4D5324] rounded-full"
                style={{
                  width: `${(step / 6) * 100}%`
                }}
              />
            </div>
          </div>



          <div className="flex items-center justify-between mb-4">
            <div className="w-10 flex justify-start">
              {canGoLeft && (
                <button
                  type="button"
                  onClick={goToPreviousYears}
                  aria-label="Show previous years"
                  className="w-9 h-9 flex items-center justify-center rounded-lg bg-white text-[#4D5324] shadow-sm hover:bg-[#4D5324] hover:text-white transition-colors"
                >
                  <ArrowLeft size={18} />
                </button>
              )}
            </div>

            <div className="text-[10px] text-[#191919]/40 text-center">
              Showing {VISIBLE_YEARS[0]} –{' '}
              {VISIBLE_YEARS[VISIBLE_YEARS.length - 1]}
            </div>

            <div className="w-10 flex justify-end">
              {canGoRight && (
                <button
                  type="button"
                  onClick={goToNextYears}
                  aria-label="Show next years"
                  className="w-9 h-9 flex items-center justify-center rounded-lg bg-white text-[#4D5324] shadow-sm hover:bg-[#4D5324] hover:text-white transition-colors"
                >
                  <ArrowRight size={18} />
                </button>
              )}
            </div>
          </div>

          {/* ======================================================
              MAIN CARD
          ====================================================== */}

          <div className="bg-white rounded-2xl shadow-sm p-4 md:p-6">

            {/* ====================================================
                STEP 1
            ==================================================== */}

            {step === 1 && (
              <div className="space-y-6 max-w-2xl">

                <h2 className="text-2xl font-serif flex items-center gap-2">
                  <Building2
                    size={24}
                    className="text-[#4D5324]"
                  />
                  Company Details
                </h2>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">

                  <div>
                    <label className="block text-sm font-semibold mb-2">
                      Company PAN *
                    </label>

                    <input
                      type="text"
                      name="companyPAN"
                      value={formData.companyPAN}
                      onChange={handleCompanyChange}
                      maxLength="10"
                      className="w-full px-4 py-3 bg-[#F6F6F2] border rounded-xl uppercase"
                      placeholder="ABCDE1234F"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-semibold mb-2">
                      CIN *
                    </label>

                    <input
                      type="text"
                      name="cinNumber"
                      value={formData.cinNumber}
                      onChange={handleCompanyChange}
                      className="w-full px-4 py-3 bg-[#F6F6F2] border rounded-xl"
                      placeholder="U12345MH2023PTC123456"
                    />
                  </div>

                </div>

                <div>
                  <label className="block text-sm font-semibold mb-2">
                    Company Address
                  </label>

                  <textarea
                    name="companyAddress"
                    value={formData.companyAddress}
                    onChange={handleCompanyChange}
                    rows="3"
                    className="w-full px-4 py-3 bg-[#F6F6F2] border rounded-xl resize-none"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold mb-2">
                    Website
                  </label>

                  <input
                    type="url"
                    name="website"
                    value={formData.website}
                    onChange={handleCompanyChange}
                    className="w-full px-4 py-3 bg-[#F6F6F2] border rounded-xl"
                    placeholder="https://..."
                  />
                </div>

              </div>
            )}

            {/* ====================================================
                STEP 2: DRIVERS
            ==================================================== */}

            {step === 2 && (
              <div className="space-y-6">

                {/* =========================================================
        DRIVER HEADER
    ========================================================= */}

                <h2 className="text-2xl font-serif flex items-center gap-2">
                  <TrendingUp
                    size={24}
                    className="text-[#4D5324]"
                  />
                  Drivers
                </h2>


                {/* =========================================================
        DRIVER SWITCH
    ========================================================= */}

                <div className="max-w-xs">
                  <label className="block text-sm font-semibold mb-2">
                    Driver Switch
                  </label>

                  <select
                    value={
                      formData.corporateFinancialData.drivers.driverSwitch
                    }
                    onChange={(e) =>
                      handleSingleValueChange(
                        "drivers",
                        null,
                        "driverSwitch",
                        e.target.value
                      )
                    }
                    className="w-full px-4 py-3 bg-white border rounded-xl"
                  >
                    <option value="1">
                      1 - Best
                    </option>

                    <option value="2">
                      2 - Base
                    </option>

                    <option value="3">
                      3 - Worst
                    </option>
                  </select>
                </div>


                {/* =========================================================
        SALES VOLUME GROWTH
    ========================================================= */}

                <div className="overflow-x-auto">

                  <h3 className="font-bold text-sm mb-2">
                    Sales Volume Growth
                  </h3>

                  <table className="w-full min-w-[950px]">

                    <thead>
                      {renderYearHeaders("Case")}
                    </thead>

                    <tbody>

                      {/* SELECTED VALUE */}

                      <tr className="border-t bg-[#F8F8F4]">

                        <td className="px-2 py-2 text-xs font-bold">
                          Selected
                        </td>

                        {VISIBLE_YEARS.map((y) => {

                          const selectedCase =
                            formData.corporateFinancialData.drivers.driverSwitch === "1"
                              ? "best"
                              : formData.corporateFinancialData.drivers.driverSwitch === "2"
                                ? "base"
                                : "worst";

                          const value =
                            formData.corporateFinancialData.drivers
                              .salesVolumeGrowth?.[selectedCase]?.[y] ?? "";

                          return (
                            <td
                              key={y}
                              className="px-2 py-2 text-center text-sm font-bold"
                            >
                              {value !== "" ? `${value}%` : ""}
                            </td>
                          );
                        })}

                      </tr>


                      {/* BEST / BASE / WORST */}

                      {["best", "base", "worst"].map(
                        (caseType) => (
                          <tr
                            key={caseType}
                            className="border-t"
                          >

                            <td className="px-2 py-2 text-xs font-semibold capitalize">
                              {caseType} Case
                            </td>

                            {VISIBLE_YEARS.map((y) =>
                              renderPercentageInput(
                                "drivers",
                                "salesVolumeGrowth",
                                caseType,
                                y
                              )
                            )}

                          </tr>
                        )
                      )}

                    </tbody>
                  </table>
                </div>


                {/* =========================================================
        PRICING INCREASES
    ========================================================= */}

                <div className="overflow-x-auto">

                  <h3 className="font-bold text-sm mb-2">
                    Pricing Increases
                  </h3>

                  <table className="w-full min-w-[950px]">

                    <thead>
                      {renderYearHeaders("Case")}
                    </thead>

                    <tbody>

                      {/* SELECTED VALUE */}

                      <tr className="border-t bg-[#F8F8F4]">

                        <td className="px-2 py-2 text-xs font-bold">
                          Selected
                        </td>

                        {VISIBLE_YEARS.map((y) => {

                          const selectedCase =
                            formData.corporateFinancialData.drivers.driverSwitch === "1"
                              ? "best"
                              : formData.corporateFinancialData.drivers.driverSwitch === "2"
                                ? "base"
                                : "worst";

                          const value =
                            formData.corporateFinancialData.drivers
                              .pricingIncreases?.[selectedCase]?.[y] ?? "";

                          return (
                            <td
                              key={y}
                              className="px-2 py-2 text-center text-sm font-bold"
                            >
                              {value !== "" ? `${value}%` : ""}
                            </td>
                          );
                        })}

                      </tr>


                      {/* BEST / BASE / WORST */}

                      {["best", "base", "worst"].map(
                        (caseType) => (
                          <tr
                            key={caseType}
                            className="border-t"
                          >

                            <td className="px-2 py-2 text-xs font-semibold capitalize">
                              {caseType} Case
                            </td>

                            {VISIBLE_YEARS.map((y) =>
                              renderPercentageInput(
                                "drivers",
                                "pricingIncreases",
                                caseType,
                                y
                              )
                            )}

                          </tr>
                        )
                      )}

                    </tbody>
                  </table>
                </div>


                {/* =========================================================
        CAPITAL EXPENDITURE
        NOT PERCENTAGE
    ========================================================= */}

                <div className="overflow-x-auto">

                  <h3 className="font-bold text-sm mb-2">
                    Capital Expenditure (USD thousands)
                  </h3>

                  <table className="w-full min-w-[950px]">

                    <thead>
                      {renderYearHeaders("Case")}
                    </thead>

                    <tbody>

                      {/* SELECTED VALUE */}

                      <tr className="border-t bg-[#F8F8F4]">

                        <td className="px-2 py-2 text-xs font-bold">
                          Selected
                        </td>

                        {VISIBLE_YEARS.map((y) => {

                          const selectedCase =
                            formData.corporateFinancialData.drivers.driverSwitch === "1"
                              ? "best"
                              : formData.corporateFinancialData.drivers.driverSwitch === "2"
                                ? "base"
                                : "worst";

                          const value =
                            formData.corporateFinancialData.drivers
                              .capex?.[selectedCase]?.[y] ?? "";

                          return (
                            <td
                              key={y}
                              className="px-2 py-2 text-center text-sm font-bold"
                            >
                              {value !== "" ? value : ""}
                            </td>
                          );
                        })}

                      </tr>


                      {/* BEST / BASE / WORST */}

                      {["best", "base", "worst"].map(
                        (caseType) => (
                          <tr
                            key={caseType}
                            className="border-t"
                          >

                            <td className="px-2 py-2 text-xs font-semibold capitalize">
                              {caseType} Case
                            </td>

                            {VISIBLE_YEARS.map((y) =>
                              renderInput(
                                "drivers",
                                "capex",
                                caseType,
                                y
                              )
                            )}

                          </tr>
                        )
                      )}

                    </tbody>
                  </table>
                </div>


                {/* =========================================================
        INFLATION RATE
        0% - 100%
    ========================================================= */}

                {/* <div className="overflow-x-auto">

                  <h3 className="font-bold text-sm mb-2">
                    Inflation Rate (%)
                  </h3>

                  <table className="w-full min-w-[950px]">

                    <thead>
                      {renderYearHeaders("Item")}
                    </thead>

                    <tbody>

                      <tr className="border-t">

                        <td className="px-2 py-2 text-xs font-semibold">
                          Inflation Rate
                        </td>

                        {VISIBLE_YEARS.map((y) =>
                          renderPercentageInput(
                            "drivers",
                            "inflationRate",
                            null,
                            y
                          )
                        )}

                      </tr>

                    </tbody>
                  </table>
                </div> */}

                <div className="overflow-x-auto">
                  <h3 className="font-bold text-sm mb-2">Inflation Rate (%)</h3>

                  <table className="w-full min-w-[950px]">
                    <thead>{renderYearHeaders("Item")}</thead>

                    <tbody>
                      <tr className="border-t">
                        <td className="px-2 py-2 text-xs font-semibold">
                          Inflation Rate
                        </td>

                        {VISIBLE_YEARS.map((y) => {
                          const inflationValue =
                            formData.corporateFinancialData?.drivers?.inflationRate?.[y] ?? "";

                          return (
                            <td key={y} className="px-2 py-2">
                              <div className="relative">
                                <input
                                  type="text"
                                  inputMode="decimal"
                                  value={inflationValue}
                                  onChange={(e) => {
                                    let value = e.target.value;

                                    // Allow the input to become completely empty
                                    if (value === "") {
                                      handleSingleValueChange(
                                        "drivers",
                                        "inflationRate",
                                        y,
                                        ""
                                      );
                                      return;
                                    }

                                    // Remove % if user types it
                                    value = value.replace(/%/g, "");

                                    // Allow only numbers and one decimal point
                                    if (!/^\d*\.?\d*$/.test(value)) {
                                      return;
                                    }

                                    // Allow only 0 to 100
                                    const numericValue = Number(value);

                                    if (numericValue > 100) {
                                      return;
                                    }

                                    // Save the value
                                    handleSingleValueChange(
                                      "drivers",
                                      "inflationRate",
                                      y,
                                      value
                                    );
                                  }}
                                  className="w-full px-3 py-2 border rounded text-sm pr-8 text-center"
                                  placeholder="0"
                                />

                                <span className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 text-sm pointer-events-none">
                                  %
                                </span>
                              </div>
                            </td>
                          );
                        })}
                      </tr>
                    </tbody>
                  </table>
                </div>


                {/* =========================================================
        WORKING CAPITAL
        NOT PERCENTAGE
    ========================================================= */}

                <div className="overflow-x-auto">

                  <h3 className="font-bold text-sm mb-2">
                    Working Capital (Days)
                  </h3>

                  <table className="w-full min-w-[950px]">

                    <thead>
                      {renderYearHeaders("Item")}
                    </thead>

                    <tbody>

                      {[
                        "arDays",
                        "inventoryDays",
                        "apDays",
                      ].map((item) => (

                        <tr
                          key={item}
                          className="border-t"
                        >

                          <td className="px-2 py-2 text-xs font-semibold">

                            {item === "arDays"
                              ? "AR Days"
                              : item === "inventoryDays"
                                ? "Inventory Days"
                                : "AP Days"}

                          </td>

                          {VISIBLE_YEARS.map((y) =>
                            renderInput(
                              "drivers",
                              "workingCapital",
                              item,
                              y
                            )
                          )}

                        </tr>

                      ))}

                    </tbody>
                  </table>
                </div>


                {/* =========================================================
        WACC COMPONENTS
        PERCENTAGE FIELDS = 0% TO 100%
    ========================================================= */}

                <div className="border-t pt-4">

                  <h3 className="font-bold text-sm mb-2">
                    WACC Components
                  </h3>

                  <div className="grid grid-cols-2 md:grid-cols-3 gap-4 max-w-2xl">


                    {/* Risk Free Rate */}

                    <div>

                      <label className="text-xs font-semibold">
                        Risk Free Rate (%)
                      </label>

                      {renderSinglePercentageInput(
                        "drivers",
                        "wacc",
                        "riskFreeRate"
                      )}

                    </div>


                    {/* Market Risk Premium */}

                    <div>

                      <label className="text-xs font-semibold">
                        Market Risk Premium (%)
                      </label>

                      {renderSinglePercentageInput(
                        "drivers",
                        "wacc",
                        "marketRiskPremium"
                      )}

                    </div>


                    {/* Country Risk Premium */}

                    <div>

                      <label className="text-xs font-semibold">
                        Country Risk Premium (%)
                      </label>

                      {renderSinglePercentageInput(
                        "drivers",
                        "wacc",
                        "countryRiskPremium"
                      )}

                    </div>


                    {/* Pre-Tax Cost of Debt */}

                    <div>

                      <label className="text-xs font-semibold">
                        Pre-Tax Cost of Debt (%)
                      </label>

                      {renderSinglePercentageInput(
                        "drivers",
                        "wacc",
                        "preTaxCostOfDebt"
                      )}

                    </div>


                    {/* Tax Rate */}

                    <div>

                      <label className="text-xs font-semibold">
                        Tax Rate (%)
                      </label>

                      {renderSinglePercentageInput(
                        "drivers",
                        "wacc",
                        "taxRate"
                      )}

                    </div>


                    {/* Target Debt Ratio */}

                    <div>

                      <label className="text-xs font-semibold">
                        Target Debt Ratio (%)
                      </label>

                      {renderSinglePercentageInput(
                        "drivers",
                        "wacc",
                        "targetDebtRatio"
                      )}

                    </div>

                  </div>
                </div>


                {/* =========================================================
        OTHER INPUTS
    ========================================================= */}

                <div className="border-t pt-4">

                  <h3 className="font-bold text-sm mb-2">
                    Other Inputs
                  </h3>

                  <div className="grid grid-cols-2 md:grid-cols-3 gap-4 max-w-2xl">


                    {/* Plant Capacity */}

                    <div>

                      <label className="text-xs font-semibold">
                        Plant Capacity
                      </label>

                      <input
                        type="text"
                        inputMode="decimal"
                        value={
                          formData.corporateFinancialData
                            .drivers.otherInputs.plantCapacity
                        }
                        onChange={(e) =>
                          handleSingleValueChange(
                            "drivers",
                            "otherInputs",
                            "plantCapacity",
                            e.target.value
                          )
                        }
                        className="w-full px-3 py-2 border rounded text-sm"
                      />

                    </div>


                    {/* Interest Expense */}

                    <div>

                      <label className="text-xs font-semibold">
                        Interest Expense
                      </label>

                      <input
                        type="text"
                        inputMode="decimal"
                        value={
                          formData.corporateFinancialData
                            .drivers.otherInputs.interestExpense
                        }
                        onChange={(e) =>
                          handleSingleValueChange(
                            "drivers",
                            "otherInputs",
                            "interestExpense",
                            e.target.value
                          )
                        }
                        className="w-full px-3 py-2 border rounded text-sm"
                      />

                    </div>


                    {/* Terminal Growth Rate */}

                    <div>

                      <label className="text-xs font-semibold">
                        Terminal Growth Rate (%)
                      </label>

                      {renderSinglePercentageInput(
                        "drivers",
                        "otherInputs",
                        "terminalGrowthRate"
                      )}

                    </div>


                    {/* Terminal EBITDA Multiple */}

                    <div>

                      <label className="text-xs font-semibold">
                        Terminal EBITDA Multiple
                      </label>

                      <input
                        type="text"
                        inputMode="decimal"
                        value={
                          formData.corporateFinancialData
                            .drivers.otherInputs.terminalEbitdaMultiple
                        }
                        onChange={(e) =>
                          handleSingleValueChange(
                            "drivers",
                            "otherInputs",
                            "terminalEbitdaMultiple",
                            e.target.value
                          )
                        }
                        className="w-full px-3 py-2 border rounded text-sm"
                      />

                    </div>


                    {/* Shares Outstanding */}

                    <div>

                      <label className="text-xs font-semibold">
                        Shares Outstanding
                      </label>

                      <input
                        type="text"
                        inputMode="decimal"
                        value={
                          formData.corporateFinancialData
                            .drivers.otherInputs.sharesOutstanding
                        }
                        onChange={(e) =>
                          handleSingleValueChange(
                            "drivers",
                            "otherInputs",
                            "sharesOutstanding",
                            e.target.value
                          )
                        }
                        className="w-full px-3 py-2 border rounded text-sm"
                      />

                    </div>


                    {/* Current Stock Price */}

                    <div>

                      <label className="text-xs font-semibold">
                        Current Stock Price
                      </label>

                      <input
                        type="text"
                        inputMode="decimal"
                        value={
                          formData.corporateFinancialData
                            .drivers.otherInputs.currentStockPrice
                        }
                        onChange={(e) =>
                          handleSingleValueChange(
                            "drivers",
                            "otherInputs",
                            "currentStockPrice",
                            e.target.value
                          )
                        }
                        className="w-full px-3 py-2 border rounded text-sm"
                      />

                    </div>

                  </div>
                </div>


                {/* =========================================================
        BOTTOM NAVIGATION
    ========================================================= */}

                <div className="flex justify-between items-center pt-6 border-t">

                  <button
                    type="button"
                    onClick={() => setStep(1)}
                    className="px-6 py-3 border rounded-xl font-semibold hover:bg-gray-50"
                  >
                    Back
                  </button>

                  <button
                    type="button"
                    onClick={() => setStep(3)}
                    className="px-6 py-3 bg-[#4D5324] text-white rounded-xl font-semibold hover:opacity-90"
                  >
                    Next
                  </button>

                </div>

              </div>
            )}

            {/* ====================================================
                STEP 3: REVENUE SCHEDULE
            ==================================================== */}

            {step === 3 && (
              <div className="space-y-6">

                <h2 className="text-2xl font-serif flex items-center gap-2">
                  <DollarSign
                    size={24}
                    className="text-[#4D5324]"
                  />
                  Revenue Schedule
                </h2>

                {/* OPERATIONS */}

                <div className="overflow-x-auto">
                  <h3 className="font-bold text-sm mb-2 text-[#4D5324]">
                    OPERATIONS
                  </h3>

                  <table className="w-full min-w-[900px]">
                    <thead>
                      {renderYearHeaders('Item')}
                    </thead>

                    <tbody>

                      <tr className="border-t">
                        <td className="px-2 py-2 text-xs font-semibold">
                          Days in Period
                        </td>

                        {VISIBLE_YEARS.map((y) =>
                          renderSimpleInput(
                            'revenue',
                            'daysInPeriod',
                            y,
                            '365'
                          )
                        )}
                      </tr>

                      <tr className="border-t">
                        <td className="px-2 py-2 text-xs font-semibold">
                          Sales Volume Growth (%)
                        </td>

                        {VISIBLE_YEARS.map((y) =>
                          renderSimpleInput(
                            'revenue',
                            'salesVolumeGrowth',
                            y
                          )
                        )}
                      </tr>

                      <tr className="border-t">
                        <td className="px-2 py-2 text-xs font-semibold">
                          Sales Volume (Units/Day)
                        </td>

                        {VISIBLE_YEARS.map((y) =>
                          renderSimpleInput(
                            'revenue',
                            'salesVolumePerDay',
                            y
                          )
                        )}
                      </tr>

                      <tr className="border-t bg-[#F5F5F5]">
                        <td className="px-2 py-2 text-xs font-semibold">
                          <AutoLabel>
                            Operational Efficiency
                          </AutoLabel>
                        </td>

                        {VISIBLE_YEARS.map((y) => {
                          const sales = getNum(
                            formData.corporateFinancialData.revenue
                              .salesVolumePerDay[y]
                          );

                          const capacity = getNum(
                            formData.corporateFinancialData.drivers
                              .otherInputs.plantCapacity
                          );

                          const eff =
                            capacity > 0
                              ? (sales / capacity) * 100
                              : 0;

                          return renderCalculated(
                            eff,
                            true
                          );
                        })}
                      </tr>

                    </tbody>
                  </table>
                </div>

                {/* VOLUME */}

                <div className="overflow-x-auto">
                  <h3 className="font-bold text-sm mb-2 text-[#4D5324]">
                    VOLUME
                  </h3>

                  <table className="w-full min-w-[900px]">
                    <thead>
                      {renderYearHeaders('Item')}
                    </thead>

                    <tbody>

                      <tr className="border-t">
                        <td className="px-2 py-2 text-xs font-semibold">
                          Days in Period
                        </td>

                        {VISIBLE_YEARS.map((y) =>
                          renderSimpleInput(
                            'revenue',
                            'daysInPeriod',
                            y,
                            '365'
                          )
                        )}
                      </tr>

                      <tr className="border-t">
                        <td className="px-2 py-2 text-xs font-semibold">
                          Sales Volume (Units/Day)
                        </td>

                        {VISIBLE_YEARS.map((y) =>
                          renderSimpleInput(
                            'revenue',
                            'salesVolumePerDay',
                            y
                          )
                        )}
                      </tr>

                      <tr className="border-t bg-[#F5F5F5]">
                        <td className="px-2 py-2 text-xs font-semibold">
                          <AutoLabel>
                            Sales Volume (Units)
                          </AutoLabel>
                        </td>

                        {VISIBLE_YEARS.map((y) =>
                          renderCalculated(
                            getSalesVolumeUnits(y)
                          )
                        )}
                      </tr>

                    </tbody>
                  </table>
                </div>

                {/* PRICING */}

                <div className="overflow-x-auto">
                  <h3 className="font-bold text-sm mb-2 text-[#4D5324]">
                    PRICING
                  </h3>

                  <table className="w-full min-w-[900px]">
                    <thead>
                      {renderYearHeaders('Item')}
                    </thead>

                    <tbody>

                      <tr className="border-t">
                        <td className="px-2 py-2 text-xs font-semibold">
                          Pricing Increases (%)
                        </td>

                        {VISIBLE_YEARS.map((y) =>
                          renderSimpleInput(
                            'revenue',
                            'pricingIncreases',
                            y
                          )
                        )}
                      </tr>

                      <tr className="border-t">
                        <td className="px-2 py-2 text-xs font-semibold">
                          Unit Price (USD/Unit)
                        </td>

                        {VISIBLE_YEARS.map((y) =>
                          renderSimpleInput(
                            'revenue',
                            'unitPrice',
                            y
                          )
                        )}
                      </tr>

                    </tbody>
                  </table>
                </div>

                {/* REVENUE */}

                <div className="overflow-x-auto">
                  <h3 className="font-bold text-sm mb-2 text-[#4D5324]">
                    REVENUE
                  </h3>

                  <table className="w-full min-w-[900px]">
                    <thead>
                      {renderYearHeaders('Item')}
                    </thead>

                    <tbody>

                      <tr className="border-t bg-[#F5F5F5]">
                        <td className="px-2 py-2 text-xs font-semibold">
                          <AutoLabel>
                            Sales Volume (Units)
                          </AutoLabel>
                        </td>

                        {VISIBLE_YEARS.map((y) =>
                          renderCalculated(
                            getSalesVolumeUnits(y)
                          )
                        )}
                      </tr>

                      <tr className="border-t">
                        <td className="px-2 py-2 text-xs font-semibold">
                          Sales Price (USD/Unit)
                        </td>

                        {VISIBLE_YEARS.map((y) =>
                          renderSimpleInput(
                            'revenue',
                            'unitPrice',
                            y
                          )
                        )}
                      </tr>

                      <tr className="border-t bg-[#F5F5F5]">
                        <td className="px-2 py-2 text-xs font-semibold">
                          <AutoLabel>
                            Revenue (USD thousands)
                          </AutoLabel>
                        </td>

                        {VISIBLE_YEARS.map((y) =>
                          renderCalculated(
                            getRevenue(y)
                          )
                        )}
                      </tr>

                    </tbody>
                  </table>
                </div>

                {/* CAPACITY CHECK */}

                <div className="overflow-x-auto">
                  <h3 className="font-bold text-sm mb-2 text-[#4D5324]">
                    CAPACITY CHECK
                  </h3>

                  <table className="w-full min-w-[900px]">
                    <thead>
                      {renderYearHeaders('Item')}
                    </thead>

                    <tbody>

                      <tr className="border-t bg-[#F5F5F5]">
                        <td className="px-2 py-2 text-xs font-semibold">
                          <AutoLabel>
                            Operational Capacity Exceeded?
                          </AutoLabel>
                        </td>

                        {VISIBLE_YEARS.map((y) => {
                          const sales = getNum(
                            formData.corporateFinancialData.revenue
                              .salesVolumePerDay[y]
                          );

                          const capacity = getNum(
                            formData.corporateFinancialData.drivers
                              .otherInputs.plantCapacity
                          );

                          return renderCalculated(
                            capacity > 0
                              ? sales / capacity >= 1
                                ? 1
                                : 0
                              : 0
                          );
                        })}
                      </tr>

                    </tbody>
                  </table>
                </div>

              </div>
            )}

            {/* ====================================================
                STEP 4: COST SCHEDULE
            ==================================================== */}

            {step === 4 && (
              <div className="space-y-6">

                <h2 className="text-2xl font-serif flex items-center gap-2">
                  <Calculator
                    size={24}
                    className="text-[#4D5324]"
                  />
                  Cost Schedule
                </h2>

                {/* VARIABLE COSTS */}

                <div className="overflow-x-auto">
                  <h3 className="font-bold text-sm mb-2 text-[#4D5324]">
                    VARIABLE COSTS
                  </h3>

                  <table className="w-full min-w-[900px]">
                    <thead>
                      {renderYearHeaders('Item')}
                    </thead>

                    <tbody>

                      {[
                        'materials',
                        'packaging',
                        'transportation'
                      ].map((item) => (
                        <tr
                          key={item}
                          className="border-t"
                        >
                          <td className="px-2 py-2 text-xs font-semibold capitalize">
                            {item} (USD/Unit)
                          </td>

                          {VISIBLE_YEARS.map((y) =>
                            renderInput(
                              'costs',
                              'variable',
                              item,
                              y
                            )
                          )}
                        </tr>
                      ))}

                      <tr className="border-t bg-[#F5F5F5]">
                        <td className="px-2 py-2 text-xs font-semibold">
                          <AutoLabel>
                            Subtotal (USD/Unit)
                          </AutoLabel>
                        </td>

                        {VISIBLE_YEARS.map((y) =>
                          renderCalculated(
                            getVariableCostPerUnit(y)
                          )
                        )}
                      </tr>

                      <tr className="border-t bg-[#F5F5F5]">
                        <td className="px-2 py-2 text-xs font-semibold">
                          <AutoLabel>
                            Subtotal (Total USD thousands)
                          </AutoLabel>
                        </td>

                        {VISIBLE_YEARS.map((y) => {
                          const units =
                            getSalesVolumeUnits(y);

                          return renderCalculated(
                            (getVariableCostPerUnit(y) *
                              units) /
                            1000
                          );
                        })}
                      </tr>

                    </tbody>
                  </table>
                </div>

                {/* FIXED COSTS */}

                <div className="overflow-x-auto">
                  <h3 className="font-bold text-sm mb-2 text-[#4D5324]">
                    FIXED COSTS
                  </h3>

                  <table className="w-full min-w-[900px]">
                    <thead>
                      {renderYearHeaders('Item')}
                    </thead>

                    <tbody>

                      <tr className="border-t bg-[#F5F5F5]">
                        <td className="px-2 py-2 text-xs font-semibold">
                          <AutoLabel>
                            Labor (USD/Unit)
                          </AutoLabel>
                        </td>

                        {VISIBLE_YEARS.map((y) => {
                          const laborTotal =
                            getNum(
                              formData.corporateFinancialData
                                .costs.fixed.labor[y]
                            );

                          const units =
                            getSalesVolumeUnits(y);

                          return renderCalculated(
                            units > 0
                              ? (laborTotal * 1000) /
                              units
                              : 0
                          );
                        })}
                      </tr>

                      <tr className="border-t bg-[#F5F5F5]">
                        <td className="px-2 py-2 text-xs font-semibold">
                          <AutoLabel>
                            Utilities (USD/Unit)
                          </AutoLabel>
                        </td>

                        {VISIBLE_YEARS.map((y) => {
                          const utilitiesTotal =
                            getNum(
                              formData.corporateFinancialData
                                .costs.fixed.utilities[y]
                            );

                          const units =
                            getSalesVolumeUnits(y);

                          return renderCalculated(
                            units > 0
                              ? (utilitiesTotal * 1000) /
                              units
                              : 0
                          );
                        })}
                      </tr>

                      <tr className="border-t bg-[#F5F5F5]">
                        <td className="px-2 py-2 text-xs font-semibold">
                          <AutoLabel>
                            Insurance (USD/Unit)
                          </AutoLabel>
                        </td>

                        {VISIBLE_YEARS.map((y) => {
                          const insuranceTotal =
                            getNum(
                              formData.corporateFinancialData
                                .costs.fixed.insurance[y]
                            );

                          const units =
                            getSalesVolumeUnits(y);

                          return renderCalculated(
                            units > 0
                              ? (insuranceTotal * 1000) /
                              units
                              : 0
                          );
                        })}
                      </tr>

                      <tr className="border-t bg-[#F5F5F5]">
                        <td className="px-2 py-2 text-xs font-semibold">
                          <AutoLabel>
                            Subtotal (USD/Unit)
                          </AutoLabel>
                        </td>

                        {VISIBLE_YEARS.map((y) => {
                          const fixTotal =
                            getFixedCostTotal(y);

                          const units =
                            getSalesVolumeUnits(y);

                          return renderCalculated(
                            units > 0
                              ? (fixTotal * 1000) /
                              units
                              : 0
                          );
                        })}
                      </tr>

                      <tr className="border-t">
                        <td className="px-2 py-2 text-xs font-semibold">
                          Labor (Total USD thousands)
                        </td>

                        {VISIBLE_YEARS.map((y) =>
                          renderInput(
                            'costs',
                            'fixed',
                            'labor',
                            y
                          )
                        )}
                      </tr>

                      <tr className="border-t">
                        <td className="px-2 py-2 text-xs font-semibold">
                          Utilities (Total USD thousands)
                        </td>

                        {VISIBLE_YEARS.map((y) =>
                          renderInput(
                            'costs',
                            'fixed',
                            'utilities',
                            y
                          )
                        )}
                      </tr>

                      <tr className="border-t">
                        <td className="px-2 py-2 text-xs font-semibold">
                          Insurance (Total USD thousands)
                        </td>

                        {VISIBLE_YEARS.map((y) =>
                          renderInput(
                            'costs',
                            'fixed',
                            'insurance',
                            y
                          )
                        )}
                      </tr>

                      <tr className="border-t bg-[#F5F5F5]">
                        <td className="px-2 py-2 text-xs font-semibold">
                          <AutoLabel>
                            Subtotal (Total USD thousands)
                          </AutoLabel>
                        </td>

                        {VISIBLE_YEARS.map((y) =>
                          renderCalculated(
                            getFixedCostTotal(y)
                          )
                        )}
                      </tr>

                    </tbody>
                  </table>
                </div>

                {/* SUMMARY */}

                <div className="overflow-x-auto">
                  <h3 className="font-bold text-sm mb-2 text-[#4D5324]">
                    SUMMARY
                  </h3>

                  <table className="w-full min-w-[900px]">
                    <thead>
                      {renderYearHeaders('Item')}
                    </thead>

                    <tbody>

                      <tr className="border-t bg-[#F5F5F5]">
                        <td className="px-2 py-2 text-xs font-semibold">
                          <AutoLabel>
                            Variable Costs (USD/Unit)
                          </AutoLabel>
                        </td>

                        {VISIBLE_YEARS.map((y) =>
                          renderCalculated(
                            getVariableCostPerUnit(y)
                          )
                        )}
                      </tr>

                      <tr className="border-t bg-[#F5F5F5]">
                        <td className="px-2 py-2 text-xs font-semibold">
                          <AutoLabel>
                            Fixed Costs (USD/Unit)
                          </AutoLabel>
                        </td>

                        {VISIBLE_YEARS.map((y) => {
                          const fixTotal =
                            getFixedCostTotal(y);

                          const units =
                            getSalesVolumeUnits(y);

                          return renderCalculated(
                            units > 0
                              ? (fixTotal * 1000) /
                              units
                              : 0
                          );
                        })}
                      </tr>

                      <tr className="border-t bg-[#F5F5F5]">
                        <td className="px-2 py-2 text-xs font-semibold">
                          <AutoLabel>
                            Total Costs (USD/Unit)
                          </AutoLabel>
                        </td>

                        {VISIBLE_YEARS.map((y) => {
                          const varTotal =
                            getVariableCostPerUnit(y);

                          const fixTotal =
                            getFixedCostTotal(y);

                          const units =
                            getSalesVolumeUnits(y);

                          const fixPerUnit =
                            units > 0
                              ? (fixTotal * 1000) /
                              units
                              : 0;

                          return renderCalculated(
                            varTotal + fixPerUnit
                          );
                        })}
                      </tr>

                      <tr className="border-t bg-[#F5F5F5]">
                        <td className="px-2 py-2 text-xs font-semibold">
                          <AutoLabel>
                            Variable Costs (Total USD thousands)
                          </AutoLabel>
                        </td>

                        {VISIBLE_YEARS.map((y) => {
                          const units =
                            getSalesVolumeUnits(y);

                          return renderCalculated(
                            (getVariableCostPerUnit(y) *
                              units) /
                            1000
                          );
                        })}
                      </tr>

                      <tr className="border-t bg-[#F5F5F5]">
                        <td className="px-2 py-2 text-xs font-semibold">
                          <AutoLabel>
                            Fixed Costs (Total USD thousands)
                          </AutoLabel>
                        </td>

                        {VISIBLE_YEARS.map((y) =>
                          renderCalculated(
                            getFixedCostTotal(y)
                          )
                        )}
                      </tr>

                      <tr className="border-t bg-[#F5F5F5]">
                        <td className="px-2 py-2 text-xs font-semibold">
                          <AutoLabel>
                            Total Costs (Total USD thousands)
                          </AutoLabel>
                        </td>

                        {VISIBLE_YEARS.map((y) =>
                          renderCalculated(
                            getCOGS(y)
                          )
                        )}
                      </tr>

                    </tbody>
                  </table>
                </div>

              </div>
            )}

            {/* ====================================================
                STEP 5: INCOME STATEMENT
            ==================================================== */}

            {step === 5 && (
              <div className="space-y-6">

                <h2 className="text-2xl font-serif flex items-center gap-2">
                  <FileSpreadsheet
                    size={24}
                    className="text-[#4D5324]"
                  />
                  Income Statement
                </h2>

                <div className="overflow-x-auto">

                  <table className="w-full min-w-[900px]">

                    <thead>
                      {renderYearHeaders('Item')}
                    </thead>

                    <tbody>

                      {/* Revenue */}

                      <tr className="border-t bg-[#F5F5F5]">
                        <td className="px-2 py-2 text-xs font-semibold">
                          <AutoLabel>
                            Revenue
                          </AutoLabel>
                        </td>

                        {VISIBLE_YEARS.map((y) =>
                          renderCalculated(
                            getRevenue(y)
                          )
                        )}
                      </tr>

                      {/* COGS */}

                      <tr className="border-t bg-[#F5F5F5]">
                        <td className="px-2 py-2 text-xs font-semibold">
                          <AutoLabel>
                            COGS
                          </AutoLabel>
                        </td>

                        {VISIBLE_YEARS.map((y) =>
                          renderCalculated(
                            getCOGS(y)
                          )
                        )}
                      </tr>

                      {/* Gross Profit */}

                      <tr className="border-t bg-[#F5F5F5]">
                        <td className="px-2 py-2 text-xs font-semibold">
                          <AutoLabel>
                            Gross Profit
                          </AutoLabel>
                        </td>

                        {VISIBLE_YEARS.map((y) =>
                          renderCalculated(
                            getRevenue(y) -
                            getCOGS(y)
                          )
                        )}
                      </tr>

                      {/* SG&A */}

                      <tr className="border-t">
                        <td className="px-2 py-2 text-xs font-semibold">
                          SG&A
                        </td>

                        {VISIBLE_YEARS.map((y) =>
                          renderSimpleInput(
                            'incomeStatement',
                            'sgna',
                            y
                          )
                        )}
                      </tr>

                      {/* Other */}

                      <tr className="border-t">
                        <td className="px-2 py-2 text-xs font-semibold">
                          Other
                        </td>

                        {VISIBLE_YEARS.map((y) =>
                          renderSimpleInput(
                            'incomeStatement',
                            'other',
                            y
                          )
                        )}
                      </tr>

                      {/* EBITDA */}

                      <tr className="border-t bg-[#F5F5F5]">
                        <td className="px-2 py-2 text-xs font-semibold">
                          <AutoLabel>
                            EBITDA
                          </AutoLabel>
                        </td>

                        {VISIBLE_YEARS.map((y) => {
                          const grossProfit =
                            getRevenue(y) -
                            getCOGS(y);

                          const sgna =
                            getNum(
                              formData.corporateFinancialData
                                .incomeStatement.sgna[y]
                            );

                          const other =
                            getNum(
                              formData.corporateFinancialData
                                .incomeStatement.other[y]
                            );

                          return renderCalculated(
                            grossProfit -
                            sgna -
                            other
                          );
                        })}
                      </tr>

                      {/* Depreciation */}

                      <tr className="border-t">
                        <td className="px-2 py-2 text-xs font-semibold">
                          Depreciation
                        </td>

                        {VISIBLE_YEARS.map((y) =>
                          renderSimpleInput(
                            'incomeStatement',
                            'depreciation',
                            y
                          )
                        )}
                      </tr>

                      {/* EBIT */}

                      <tr className="border-t bg-[#F5F5F5]">
                        <td className="px-2 py-2 text-xs font-semibold">
                          <AutoLabel>
                            EBIT
                          </AutoLabel>
                        </td>

                        {VISIBLE_YEARS.map((y) => {
                          const grossProfit =
                            getRevenue(y) -
                            getCOGS(y);

                          const sgna =
                            getNum(
                              formData.corporateFinancialData
                                .incomeStatement.sgna[y]
                            );

                          const other =
                            getNum(
                              formData.corporateFinancialData
                                .incomeStatement.other[y]
                            );

                          const depreciation =
                            getNum(
                              formData.corporateFinancialData
                                .incomeStatement
                                .depreciation[y]
                            );

                          return renderCalculated(
                            grossProfit -
                            sgna -
                            other -
                            depreciation
                          );
                        })}
                      </tr>

                      {/* Interest */}

                      <tr className="border-t">
                        <td className="px-2 py-2 text-xs font-semibold">
                          Interest
                        </td>

                        {VISIBLE_YEARS.map((y) =>
                          renderSimpleInput(
                            'incomeStatement',
                            'interest',
                            y
                          )
                        )}
                      </tr>

                      {/* EBT */}

                      <tr className="border-t bg-[#F5F5F5]">
                        <td className="px-2 py-2 text-xs font-semibold">
                          <AutoLabel>
                            EBT
                          </AutoLabel>
                        </td>

                        {VISIBLE_YEARS.map((y) => {
                          const grossProfit =
                            getRevenue(y) -
                            getCOGS(y);

                          const sgna =
                            getNum(
                              formData.corporateFinancialData
                                .incomeStatement.sgna[y]
                            );

                          const other =
                            getNum(
                              formData.corporateFinancialData
                                .incomeStatement.other[y]
                            );

                          const depreciation =
                            getNum(
                              formData.corporateFinancialData
                                .incomeStatement
                                .depreciation[y]
                            );

                          const interest =
                            getNum(
                              formData.corporateFinancialData
                                .incomeStatement.interest[y]
                            );

                          return renderCalculated(
                            grossProfit -
                            sgna -
                            other -
                            depreciation -
                            interest
                          );
                        })}
                      </tr>

                      {/* Current Tax */}

                      <tr className="border-t">
                        <td className="px-2 py-2 text-xs font-semibold">
                          Current Tax
                        </td>

                        {VISIBLE_YEARS.map((y) =>
                          renderSimpleInput(
                            'incomeStatement',
                            'currentTax',
                            y
                          )
                        )}
                      </tr>

                      {/* Deferred Tax */}

                      <tr className="border-t">
                        <td className="px-2 py-2 text-xs font-semibold">
                          Deferred Tax
                        </td>

                        {VISIBLE_YEARS.map((y) =>
                          renderSimpleInput(
                            'incomeStatement',
                            'deferredTax',
                            y
                          )
                        )}
                      </tr>

                      {/* Total Tax */}

                      <tr className="border-t bg-[#F5F5F5]">
                        <td className="px-2 py-2 text-xs font-semibold">
                          <AutoLabel>
                            Total Tax
                          </AutoLabel>
                        </td>

                        {VISIBLE_YEARS.map((y) => {
                          const currentTax =
                            getNum(
                              formData.corporateFinancialData
                                .incomeStatement
                                .currentTax[y]
                            );

                          const deferredTax =
                            getNum(
                              formData.corporateFinancialData
                                .incomeStatement
                                .deferredTax[y]
                            );

                          return renderCalculated(
                            currentTax +
                            deferredTax
                          );
                        })}
                      </tr>

                      {/* Net Income */}

                      <tr className="border-t bg-[#F5F5F5]">
                        <td className="px-2 py-2 text-xs font-semibold">
                          <AutoLabel>
                            Net Income
                          </AutoLabel>
                        </td>

                        {VISIBLE_YEARS.map((y) => {
                          const grossProfit =
                            getRevenue(y) -
                            getCOGS(y);

                          const sgna =
                            getNum(
                              formData.corporateFinancialData
                                .incomeStatement.sgna[y]
                            );

                          const other =
                            getNum(
                              formData.corporateFinancialData
                                .incomeStatement.other[y]
                            );

                          const depreciation =
                            getNum(
                              formData.corporateFinancialData
                                .incomeStatement
                                .depreciation[y]
                            );

                          const interest =
                            getNum(
                              formData.corporateFinancialData
                                .incomeStatement.interest[y]
                            );

                          const currentTax =
                            getNum(
                              formData.corporateFinancialData
                                .incomeStatement
                                .currentTax[y]
                            );

                          const deferredTax =
                            getNum(
                              formData.corporateFinancialData
                                .incomeStatement
                                .deferredTax[y]
                            );

                          const ebt =
                            grossProfit -
                            sgna -
                            other -
                            depreciation -
                            interest;

                          return renderCalculated(
                            ebt -
                            currentTax -
                            deferredTax
                          );
                        })}
                      </tr>

                    </tbody>
                  </table>

                </div>
              </div>
            )}

            {/* ====================================================
                STEP 6: WORKING CAPITAL
            ==================================================== */}

            {step === 6 && (
              <div className="space-y-6">

                <h2 className="text-2xl font-serif flex items-center gap-2">
                  <Wallet
                    size={24}
                    className="text-[#4D5324]"
                  />
                  Working Capital Schedule
                </h2>

                <div className="overflow-x-auto">

                  <table className="w-full min-w-[900px]">

                    <thead>
                      {renderYearHeaders('Item')}
                    </thead>

                    <tbody>

                      {/* Days */}

                      <tr className="border-t">
                        <td className="px-2 py-2 text-xs font-semibold">
                          Days in Period
                        </td>

                        {VISIBLE_YEARS.map((y) =>
                          renderSimpleInput(
                            'workingCapital',
                            'daysInPeriod',
                            y,
                            '365'
                          )
                        )}
                      </tr>

                      {/* Revenue */}

                      <tr className="border-t bg-[#F5F5F5]">
                        <td className="px-2 py-2 text-xs font-semibold">
                          <AutoLabel>
                            Revenue
                          </AutoLabel>
                        </td>

                        {VISIBLE_YEARS.map((y) =>
                          renderCalculated(
                            getRevenue(y)
                          )
                        )}
                      </tr>

                      {/* COGS */}

                      <tr className="border-t bg-[#F5F5F5]">
                        <td className="px-2 py-2 text-xs font-semibold">
                          <AutoLabel>
                            COGS
                          </AutoLabel>
                        </td>

                        {VISIBLE_YEARS.map((y) =>
                          renderCalculated(
                            getCOGS(y)
                          )
                        )}
                      </tr>

                      {/* AR Days */}

                      <tr className="border-t">
                        <td className="px-2 py-2 text-xs font-semibold">
                          AR Days
                        </td>

                        {VISIBLE_YEARS.map((y) =>
                          renderSimpleInput(
                            'workingCapital',
                            'arDays',
                            y
                          )
                        )}
                      </tr>

                      {/* Inventory Days */}

                      <tr className="border-t">
                        <td className="px-2 py-2 text-xs font-semibold">
                          Inventory Days
                        </td>

                        {VISIBLE_YEARS.map((y) =>
                          renderSimpleInput(
                            'workingCapital',
                            'inventoryDays',
                            y
                          )
                        )}
                      </tr>

                      {/* AP Days */}

                      <tr className="border-t">
                        <td className="px-2 py-2 text-xs font-semibold">
                          AP Days
                        </td>

                        {VISIBLE_YEARS.map((y) =>
                          renderSimpleInput(
                            'workingCapital',
                            'apDays',
                            y
                          )
                        )}
                      </tr>

                      {/* AR Total */}

                      <tr className="border-t bg-[#F5F5F5]">
                        <td className="px-2 py-2 text-xs font-semibold">
                          <AutoLabel>
                            AR Total
                          </AutoLabel>
                        </td>

                        {VISIBLE_YEARS.map((y) => {
                          const arDays =
                            getNum(
                              formData.corporateFinancialData
                                .workingCapital.arDays[y]
                            );

                          const days =
                            getNum(
                              formData.corporateFinancialData
                                .workingCapital
                                .daysInPeriod[y]
                            ) || 365;

                          return renderCalculated(
                            (arDays *
                              getRevenue(y)) /
                            days
                          );
                        })}
                      </tr>

                      {/* Inventory Total */}

                      <tr className="border-t bg-[#F5F5F5]">
                        <td className="px-2 py-2 text-xs font-semibold">
                          <AutoLabel>
                            Inventory Total
                          </AutoLabel>
                        </td>

                        {VISIBLE_YEARS.map((y) => {
                          const inventoryDays =
                            getNum(
                              formData.corporateFinancialData
                                .workingCapital
                                .inventoryDays[y]
                            );

                          const days =
                            getNum(
                              formData.corporateFinancialData
                                .workingCapital
                                .daysInPeriod[y]
                            ) || 365;

                          return renderCalculated(
                            (inventoryDays *
                              getCOGS(y)) /
                            days
                          );
                        })}
                      </tr>

                      {/* AP Total */}

                      <tr className="border-t bg-[#F5F5F5]">
                        <td className="px-2 py-2 text-xs font-semibold">
                          <AutoLabel>
                            AP Total
                          </AutoLabel>
                        </td>

                        {VISIBLE_YEARS.map((y) => {
                          const apDays =
                            getNum(
                              formData.corporateFinancialData
                                .workingCapital.apDays[y]
                            );

                          const days =
                            getNum(
                              formData.corporateFinancialData
                                .workingCapital
                                .daysInPeriod[y]
                            ) || 365;

                          return renderCalculated(
                            (apDays *
                              getCOGS(y)) /
                            days
                          );
                        })}
                      </tr>

                      {/* Current Assets */}

                      <tr className="border-t bg-[#F5F5F5]">
                        <td className="px-2 py-2 text-xs font-semibold">
                          <AutoLabel>
                            Current Assets
                          </AutoLabel>
                        </td>

                        {VISIBLE_YEARS.map((y) => {
                          const days =
                            getNum(
                              formData.corporateFinancialData
                                .workingCapital
                                .daysInPeriod[y]
                            ) || 365;

                          const ar =
                            (getNum(
                              formData.corporateFinancialData
                                .workingCapital.arDays[y]
                            ) *
                              getRevenue(y)) /
                            days;

                          const inventory =
                            (getNum(
                              formData.corporateFinancialData
                                .workingCapital
                                .inventoryDays[y]
                            ) *
                              getCOGS(y)) /
                            days;

                          return renderCalculated(
                            ar + inventory
                          );
                        })}
                      </tr>

                      {/* Current Liabilities */}

                      <tr className="border-t bg-[#F5F5F5]">
                        <td className="px-2 py-2 text-xs font-semibold">
                          <AutoLabel>
                            Current Liabilities
                          </AutoLabel>
                        </td>

                        {VISIBLE_YEARS.map((y) => {
                          const days =
                            getNum(
                              formData.corporateFinancialData
                                .workingCapital
                                .daysInPeriod[y]
                            ) || 365;

                          const ap =
                            (getNum(
                              formData.corporateFinancialData
                                .workingCapital.apDays[y]
                            ) *
                              getCOGS(y)) /
                            days;

                          return renderCalculated(
                            ap
                          );
                        })}
                      </tr>

                      {/* Net Working Capital */}

                      <tr className="border-t bg-[#F5F5F5]">
                        <td className="px-2 py-2 text-xs font-semibold">
                          <AutoLabel>
                            Net Working Capital
                          </AutoLabel>
                        </td>

                        {VISIBLE_YEARS.map((y) => {
                          const days =
                            getNum(
                              formData.corporateFinancialData
                                .workingCapital
                                .daysInPeriod[y]
                            ) || 365;

                          const ar =
                            (getNum(
                              formData.corporateFinancialData
                                .workingCapital.arDays[y]
                            ) *
                              getRevenue(y)) /
                            days;

                          const inventory =
                            (getNum(
                              formData.corporateFinancialData
                                .workingCapital
                                .inventoryDays[y]
                            ) *
                              getCOGS(y)) /
                            days;

                          const ap =
                            (getNum(
                              formData.corporateFinancialData
                                .workingCapital.apDays[y]
                            ) *
                              getCOGS(y)) /
                            days;

                          return renderCalculated(
                            ar + inventory - ap
                          );
                        })}
                      </tr>

                      {/* =================================================
                          CASH FROM WC ITEMS

                          IMPORTANT:
                          Previous year comes from ALL_MODEL_YEARS,
                          not VISIBLE_YEARS.

                          Example:
                          Visible = 2022A-2027F

                          For 2022A:
                          previous = 2021A

                          Even though 2021A is hidden, it is still
                          used for the calculation.
                      ================================================= */}

                      <tr className="border-t bg-[#F5F5F5]">
                        <td className="px-2 py-2 text-xs font-semibold">
                          <AutoLabel>
                            Cash from WC Items
                          </AutoLabel>
                        </td>

                        {VISIBLE_YEARS.map((y) => {

                          const prevYear =
                            getPreviousYear(y);

                          // First model year has no previous year.
                          if (!prevYear) {
                            return renderCalculated(0);
                          }

                          const currentDays =
                            getNum(
                              formData.corporateFinancialData
                                .workingCapital
                                .daysInPeriod[y]
                            ) || 365;

                          const currentAR =
                            (getNum(
                              formData.corporateFinancialData
                                .workingCapital.arDays[y]
                            ) *
                              getRevenue(y)) /
                            currentDays;

                          const currentInventory =
                            (getNum(
                              formData.corporateFinancialData
                                .workingCapital
                                .inventoryDays[y]
                            ) *
                              getCOGS(y)) /
                            currentDays;

                          const currentAP =
                            (getNum(
                              formData.corporateFinancialData
                                .workingCapital.apDays[y]
                            ) *
                              getCOGS(y)) /
                            currentDays;

                          const currentNWC =
                            currentAR +
                            currentInventory -
                            currentAP;

                          const previousDays =
                            getNum(
                              formData.corporateFinancialData
                                .workingCapital
                                .daysInPeriod[
                              prevYear
                              ]
                            ) || 365;

                          const previousAR =
                            (getNum(
                              formData.corporateFinancialData
                                .workingCapital.arDays[
                              prevYear
                              ]
                            ) *
                              getRevenue(prevYear)) /
                            previousDays;

                          const previousInventory =
                            (getNum(
                              formData.corporateFinancialData
                                .workingCapital
                                .inventoryDays[
                              prevYear
                              ]
                            ) *
                              getCOGS(prevYear)) /
                            previousDays;

                          const previousAP =
                            (getNum(
                              formData.corporateFinancialData
                                .workingCapital.apDays[
                              prevYear
                              ]
                            ) *
                              getCOGS(prevYear)) /
                            previousDays;

                          const previousNWC =
                            previousAR +
                            previousInventory -
                            previousAP;

                          return renderCalculated(
                            previousNWC -
                            currentNWC
                          );
                        })}
                      </tr>

                    </tbody>
                  </table>

                </div>
              </div>
            )}

            {/* ====================================================
                BOTTOM NAVIGATION
            ==================================================== */}

            <div className="flex justify-between gap-4 pt-6 border-t mt-8">

              {step > 1 ? (
                <button
                  type="button"
                  onClick={handleBack}
                  className="px-6 py-3 bg-[#F6F6F2] rounded-xl flex items-center gap-2 font-bold"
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
                  className="px-6 py-3 bg-[#4D5324] text-white rounded-xl flex items-center gap-2 font-bold"
                >
                  Next
                  <ArrowRight size={16} />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleSubmit}
                  disabled={loading}
                  className="px-6 py-3 bg-[#4D5324] text-white rounded-xl flex items-center gap-2 font-bold disabled:opacity-50"
                >
                  {loading ? (
                    <Loader2
                      size={16}
                      className="animate-spin"
                    />
                  ) : (
                    <Save size={16} />
                  )}

                  {mode === 'edit'
                    ? 'Update Profile'
                    : 'Submit'}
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
