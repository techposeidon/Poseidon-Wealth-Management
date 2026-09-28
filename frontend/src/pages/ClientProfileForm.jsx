import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useClientAuth } from '../context/ClientAuthContext';
import { completeClientProfile, updateClientProfile, getClientProfile } from '../services/api';
import Navbar from '../components/Layout/Navbar';
import Footer from '../components/Layout/Footer';
import { toast } from 'react-hot-toast';
import {
  User,
  Phone,
  Clock,
  Calendar,
  GraduationCap,
  Briefcase,
  Users,
  Wallet,
  TrendingUp,
  Home,
  Building2,
  Coins,
  Landmark,
  ShieldCheck,
  ArrowLeft,
  Save,
  Loader2,
  CheckCircle2,
  DollarSign,
  PiggyBank,
  ChartBar,
  CreditCard
} from 'lucide-react';

const ClientProfileForm = ({ mode = 'complete' }) => {
  const navigate = useNavigate();
  const { client, updateClient } = useClientAuth();
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);
  const [formData, setFormData] = useState({
    // Personal
    name: '',
    phone: '',
    preferredContactTime: '',
    age: '',
    // Education & Occupation
    educationLevel: '',
    professionalQualification: '',
    occupation: '',
    clientType: 'Retail',
    // Financial
    debtLoanAmount: '',
    investmentAmount: '',
    incomeTypes: [],
    annualIncome: '',
    activeIncome: '',
    passiveIncome: '',
    totalNetWorth: '',
    cashFlowStatus: '',
    // Assets
    assets: {
      realEstate: '',
      equity: '',
      alternatives: '',
      fixedIncomeAndCash: ''
    }
  });

  const educationOptions = [
    'Primary School',
    'Secondary School',
    'Undergraduate',
    'Graduate',
    'Post Graduate',
    'Doctorate',
    'Other'
  ];

  const incomeTypeOptions = ['Salary', 'Business', 'Investments', 'Rental', 'Pension', 'Other'];

  const cashFlowOptions = [
    { value: 'positive', label: 'Positive', icon: '💰' },
    { value: 'neutral', label: 'Neutral', icon: '⚖️' },
    { value: 'negative', label: 'Negative', icon: '📉' }
  ];

  useEffect(() => {
    loadProfile();
  }, []);

  const loadProfile = async () => {
    try {
      const data = await getClientProfile();
      if (data) {
        setFormData({
          name: data.name || '',
          phone: data.phone || '',
          preferredContactTime: data.preferredContactTime || '',
          age: data.age || '',
          educationLevel: data.educationLevel || '',
          professionalQualification: data.professionalQualification || '',
          occupation: data.occupation || '',
          clientType: data.clientType || 'Retail',
          debtLoanAmount: data.debtLoanAmount || '',
          investmentAmount: data.investmentAmount || '',
          incomeTypes: data.incomeTypes || [],
          annualIncome: data.annualIncome || '',
          activeIncome: data.activeIncome || '',
          passiveIncome: data.passiveIncome || '',
          totalNetWorth: data.totalNetWorth || '',
          cashFlowStatus: data.cashFlowStatus || '',
          assets: {
            realEstate: data.assets?.realEstate || '',
            equity: data.assets?.equity || '',
            alternatives: data.assets?.alternatives || '',
            fixedIncomeAndCash: data.assets?.fixedIncomeAndCash || ''
          }
        });
      }
    } catch (error) {
      console.error('Error loading profile:', error);
      toast.error('Failed to load profile data');
    } finally {
      setFetching(false);
    }
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;

    if (name.includes('.')) {
      const [parent, child] = name.split('.');
      setFormData(prev => ({
        ...prev,
        [parent]: {
          ...prev[parent],
          [child]: value
        }
      }));
    } else if (type === 'checkbox') {
      setFormData(prev => ({
        ...prev,
        incomeTypes: checked
          ? [...prev.incomeTypes, value]
          : prev.incomeTypes.filter(item => item !== value)
      }));
    } else {
      setFormData(prev => ({
        ...prev,
        [name]: value
      }));
    }
  };

  const validateForm = () => {
    if (mode === 'edit') {
      return true;
    }

    const required = [
      'age', 'educationLevel', 'clientType',
      'investmentAmount', 'totalNetWorth', 'cashFlowStatus'
    ];

    for (let field of required) {
      if (!formData[field]) {
        toast.error(`Please fill in ${field.replace(/([A-Z])/g, ' $1').toLowerCase()}`);
        return false;
      }
    }

    if (!formData.panCardNumber) {
      toast.error('PAN Card number is required');
      return false;
    }
    if (!formData.aadharNumber) {
      toast.error('Aadhar number is required');
      return false;
    }

    if (parseInt(formData.age) < 18 || parseInt(formData.age) > 120) {
      toast.error('Age must be between 18 and 120');
      return false;
    }

    const panRegex = /^[A-Z]{5}[0-9]{4}[A-Z]{1}$/;
    if (!panRegex.test(formData.panCardNumber.toUpperCase())) {
      toast.error('Please enter a valid PAN card number (e.g., ABCDE1234F)');
      return false;
    }

    const aadharRegex = /^[0-9]{12}$/;
    if (!aadharRegex.test(formData.aadharNumber)) {
      toast.error('Please enter a valid 12-digit Aadhar number');
      return false;
    }

    return true;
  };

  // ============================================================
  // BUILD COMPLETE CORPORATE REPORT SNAPSHOT
  // ============================================================


  const handleSubmit = async () => {
    setLoading(true);

    try {
      const endpoint =
        mode === 'edit'
          ? `${API_URL}/api/client-auth/corporate-profile`
          : `${API_URL}/api/client-auth/corporate-profile/complete`;

      // ============================================================
      // BUILD EXACT REPORT FROM THIS FORM
      // ============================================================
      console.log("before this report snapshot::")
      const reportSnapshot =
        buildCorporateReportSnapshot();

      console.log("HandleSubmit goes through it ");
      console.log("after this report snapshot::")

      // ============================================================
      // SAVE BOTH FORM DATA + EXACT REPORT SNAPSHOT
      // ============================================================

      const payload = {
        ...formData,

        corporateFinancialData: {
          ...formData.corporateFinancialData,

          reportSnapshot
        }
      };

      console.log(
        'REPORT SNAPSHOT BEFORE SAVE:',
        payload.corporateFinancialData?.reportSnapshot
      );

      const response = await fetch(endpoint, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json'
        },
        credentials: 'include',
        body: JSON.stringify(payload)
      });

      const result = await response.json();
      console.log("the result is from the handleSubmit", result);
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
      console.error(
        'Corporate profile submit error:',
        error
      );

      toast.error(
        error.message || 'Failed to save'
      );
    } finally {
      setLoading(false);
    }
  };



  if (fetching) {
    return (
      <>
        <Navbar />
        <div className="min-h-screen flex items-center justify-center pt-[80px] bg-[#F6F6F2]">
          <div className="text-center">
            <div className="w-12 h-12 border-4 border-[#4D5324] border-t-transparent rounded-full animate-spin mx-auto"></div>
            <p className="mt-4 text-[#191919]/60 font-sans">Loading profile...</p>
          </div>
        </div>
        {/* <Footer /> */}
      </>
    );
  }

  const isCompleteMode = mode === 'complete';
  const title = isCompleteMode ? 'Complete Your Profile' : 'Edit Profile';
  const subtitle = isCompleteMode
    ? 'Fill in your financial details to complete your profile'
    : 'Update your personal and financial information';





  const buildCorporateReportSnapshot = () => {
    const years = [...VISIBLE_YEARS];
    const cfd = formData.corporateFinancialData || {};
    const drivers = cfd.drivers || {};
    const revenue = cfd.revenue || {};
    const costs = cfd.costs || {};
    const income = cfd.incomeStatement || {};
    const wc = cfd.workingCapital || {};
    const dep = cfd.depreciationSchedule || {};
    const dcf = cfd.dcfSchedule || {};

    const yearTable = (title, rows) => ({
      title,
      columns: ['Item', ...years],
      rows: rows.map(([label, values]) => [label, ...values])
    });

    const twoColumnTable = (title, rows) => ({
      title,
      columns: ['Item', 'Value'],
      rows
    });

    const peerTable = {
      title: 'WACC Peer Comparison',
      columns: [
        'Name', 'Region', 'Debt', 'Equity', 'Average Tax Rate',
        'Debt / Equity', 'Debt / Capital', 'Levered Beta', 'Unlevered Beta'
      ],
      rows: [
        ...(drivers.waccPeers || []).map((peer) => {
          const debt = Number(peer.debt) || 0;
          const equity = Number(peer.equity) || 0;
          const taxRate = Number(peer.taxRate) || 0;
          const leveredBeta = Number(peer.leveredBeta) || 0;
          const debtEquity = equity !== 0 ? (debt / equity) * 100 : 0;
          const debtCapital = debt + equity !== 0 ? (debt / (debt + equity)) * 100 : 0;
          const unleveredBeta = equity !== 0
            ? leveredBeta / (1 + (1 - taxRate / 100) * (debt / equity))
            : 0;
          return [
            peer.name ?? '', peer.region ?? '', peer.debt ?? '', peer.equity ?? '', peer.taxRate ?? '',
            equity !== 0 ? debtEquity : '',
            debt + equity !== 0 ? debtCapital : '',
            peer.leveredBeta ?? '',
            peer.leveredBeta !== '' && peer.debt !== '' && peer.equity !== '' && peer.taxRate !== '' ? unleveredBeta : ''
          ];
        }),
        ['Average', '', '', '', '',
          (() => {
            const values = (drivers.waccPeers || []).map(p => {
              const debt = Number(p.debt) || 0;
              const equity = Number(p.equity) || 0;
              return equity !== 0 ? (debt / equity) * 100 : null;
            }).filter(v => v !== null);
            return values.length ? values.reduce((a, b) => a + b, 0) / values.length : '';
          })(),
          (() => {
            const values = (drivers.waccPeers || []).map(p => {
              const debt = Number(p.debt) || 0;
              const equity = Number(p.equity) || 0;
              return debt + equity !== 0 ? (debt / (debt + equity)) * 100 : null;
            }).filter(v => v !== null);
            return values.length ? values.reduce((a, b) => a + b, 0) / values.length : '';
          })(),
          (() => {
            const values = (drivers.waccPeers || []).map(p => Number(p.leveredBeta)).filter(Number.isFinite);
            return values.length ? values.reduce((a, b) => a + b, 0) / values.length : '';
          })(),
          getAverageUnleveredBeta() !== 0 ? getAverageUnleveredBeta() : ''
        ],
        ['Median', '', '', '', '',
          (() => {
            const values = (drivers.waccPeers || []).map(p => {
              const debt = Number(p.debt) || 0;
              const equity = Number(p.equity) || 0;
              return equity !== 0 ? (debt / equity) * 100 : null;
            }).filter(v => v !== null).sort((a, b) => a - b);
            if (!values.length) return '';
            const mid = Math.floor(values.length / 2);
            return values.length % 2 ? values[mid] : (values[mid - 1] + values[mid]) / 2;
          })(),
          (() => {
            const values = (drivers.waccPeers || []).map(p => {
              const debt = Number(p.debt) || 0;
              const equity = Number(p.equity) || 0;
              return debt + equity !== 0 ? (debt / (debt + equity)) * 100 : null;
            }).filter(v => v !== null).sort((a, b) => a - b);
            if (!values.length) return '';
            const mid = Math.floor(values.length / 2);
            return values.length % 2 ? values[mid] : (values[mid - 1] + values[mid]) / 2;
          })(),
          (() => {
            const values = (drivers.waccPeers || []).map(p => Number(p.leveredBeta)).filter(Number.isFinite).sort((a, b) => a - b);
            if (!values.length) return '';
            const mid = Math.floor(values.length / 2);
            return values.length % 2 ? values[mid] : (values[mid - 1] + values[mid]) / 2;
          })(),
          (() => {
            const values = (drivers.waccPeers || []).map(p => {
              const debt = Number(p.debt) || 0;
              const equity = Number(p.equity) || 0;
              const taxRate = Number(p.taxRate) || 0;
              const leveredBeta = Number(p.leveredBeta) || 0;
              if (equity === 0 || p.leveredBeta === '' || p.taxRate === '') return null;
              return leveredBeta / (1 + (1 - taxRate / 100) * (debt / equity));
            }).filter(v => v !== null).sort((a, b) => a - b);
            if (!values.length) return '';
            const mid = Math.floor(values.length / 2);
            return values.length % 2 ? values[mid] : (values[mid - 1] + values[mid]) / 2;
          })()
        ]
      ]
    };

    const step2 = {
      step: 2,
      title: 'STEP 2 - DRIVERS',
      tables: [
        twoColumnTable('Driver Switch', [['Driver Switch', drivers.driverSwitch ?? '']]),
        {
          title: 'Sales Volume Growth',
          columns: ['Case', ...years],
          rows: [
            ['Selected', ...years.map(y => {
              const selected = getSelectedCase();
              return drivers.salesVolumeGrowth?.[selected]?.[y] ?? '';
            })],
            ...['best', 'base', 'worst'].map(c => [c + ' Case', ...years.map(y => drivers.salesVolumeGrowth?.[c]?.[y] ?? '')])
          ]
        },
        {
          title: 'Pricing Increases',
          columns: ['Case', ...years],
          rows: [
            ['Selected', ...years.map(y => {
              const selected = getSelectedCase();
              return drivers.pricingIncreases?.[selected]?.[y] ?? '';
            })],
            ...['best', 'base', 'worst'].map(c => [c + ' Case', ...years.map(y => drivers.pricingIncreases?.[c]?.[y] ?? '')])
          ]
        },
        {
          title: 'Capital Expenditure (USD thousands)',
          columns: ['Case', ...years],
          rows: [
            ['Selected', ...years.map(y => drivers.capex?.[getSelectedCase()]?.[y] ?? '')],
            ...['best', 'base', 'worst'].map(c => [c + ' Case', ...years.map(y => drivers.capex?.[c]?.[y] ?? '')])
          ]
        },
        yearTable('Inflation Rate (%)', [['Inflation Rate', years.map(y => drivers.inflationRate?.[y] ?? '')]]),
        yearTable('Working Capital (Days)', [
          ['AR Days', years.map(y => drivers.workingCapital?.arDays?.[y] ?? '')],
          ['Inventory Days', years.map(y => drivers.workingCapital?.inventoryDays?.[y] ?? '')],
          ['AP Days', years.map(y => drivers.workingCapital?.apDays?.[y] ?? '')]
        ]),
        peerTable,
        twoColumnTable('Risk Premium for Equity', [
          ['Market Risk Premium', drivers.wacc?.marketRiskPremium ?? ''],
          ['Average Unlevered Beta', getAverageUnleveredBeta() !== 0 ? getAverageUnleveredBeta() : ''],
          ['Levered Beta 4', getLeveredBeta4() !== 0 ? getLeveredBeta4() : ''],
          ['Equity Risk Premium', getEquityRiskPremium() !== 0 ? getEquityRiskPremium() : '']
        ]),
        twoColumnTable('Cost of Equity', [
          ['Risk Free Rate', drivers.wacc?.riskFreeRate ?? ''],
          ['Equity Risk Premium', getEquityRiskPremium() !== 0 ? getEquityRiskPremium() : ''],
          ['Country Risk Premium', drivers.wacc?.countryRiskPremium ?? ''],
          ['Cost of Equity', getCostOfEquity() !== 0 ? getCostOfEquity() : '']
        ]),
        {
          title: 'Capital Structure',
          columns: ['Item', '', 'Current', 'Target'],
          rows: [
            ['Total Debt', drivers.wacc?.totalDebt ?? '', getTotalCapitalization() > 0 ? getCurrentDebtWeight() : '', drivers.wacc?.targetDebtRatio !== '' && drivers.wacc?.targetDebtRatio !== undefined ? drivers.wacc.targetDebtRatio : ''],
            ['Market Capitalization', drivers.wacc?.marketCapitalization ?? '', getTotalCapitalization() > 0 ? getCurrentEquityWeight() : '', drivers.wacc?.targetDebtRatio !== '' && drivers.wacc?.targetDebtRatio !== undefined ? 100 - getNum(drivers.wacc.targetDebtRatio) : ''],
            ['Total Capitalization', getTotalCapitalization() > 0 ? getTotalCapitalization() : '', getTotalCapitalization() > 0 ? 100 : '', drivers.wacc?.targetDebtRatio !== '' && drivers.wacc?.targetDebtRatio !== undefined ? 100 : ''],
            ['Debt / Equity', '', getTotalCapitalization() > 0 ? getCurrentDebtEquityPercent() : '', drivers.wacc?.targetDebtRatio !== '' && drivers.wacc?.targetDebtRatio !== undefined ? getTargetDebtEquity() : '']
          ]
        },
        twoColumnTable('Cost of Debt', [
          ['Pre-Tax Cost of Debt', drivers.wacc?.preTaxCostOfDebt ?? ''],
          ['Tax Rate', drivers.wacc?.taxRate ?? ''],
          ['After-Tax Cost of Debt', getAfterTaxCostOfDebt() !== 0 ? getAfterTaxCostOfDebt() : '']
        ]),
        {
          title: 'Weighted Average Cost of Capital',
          columns: ['', 'Weight', 'Cost'],
          rows: [
            ['Debt Capital', getTargetDebtWeight() !== 0 ? getTargetDebtWeight() : '', getAfterTaxCostOfDebt() !== 0 ? getAfterTaxCostOfDebt() : ''],
            ['Equity Capital', getTargetEquityWeight(), getCostOfEquity() !== 0 ? getCostOfEquity() : ''],
            ['Weighted Average Cost of Capital', '', getWACC() !== 0 ? getWACC() : '']
          ]
        },
        twoColumnTable('Other Inputs', [
          ['Plant Capacity', drivers.otherInputs?.plantCapacity ?? ''],
          ['Interest Expense', drivers.otherInputs?.interestExpense ?? ''],
          ['Terminal Growth Rate (%)', drivers.otherInputs?.terminalGrowthRate ?? ''],
          ['Terminal EBITDA Multiple', drivers.otherInputs?.terminalEbitdaMultiple ?? ''],
          ['Net Debt', drivers.otherInputs?.netDebt ?? ''],
          ['Shares Outstanding', drivers.otherInputs?.sharesOutstanding ?? ''],
          ['Current Stock Price', drivers.otherInputs?.currentStockPrice ?? '']
        ])
      ]
    };

    const step3 = {
      step: 3,
      title: 'STEP 3 - REVENUE SCHEDULE',
      tables: [
        twoColumnTable('Revenue Inputs', [
          ['Days in Period', revenue.daysInPeriod?.[years[0]] ?? ''],
          ['Plant Capacity (Units/Day)', drivers.otherInputs?.plantCapacity ?? '']
        ]),
        yearTable('OPERATIONS', [
          ['Days in Period', years.map(y => revenue.daysInPeriod?.[y] ?? '')],
          ['Sales Volume Growth (%)', years.map(y => getSalesVolumeGrowth(y) ?? '')],
          ['Sales Volume (Units/Day)', years.map(y => getSalesVolumePerDay(y))],
          ['Plant Capacity (Units/Day)', years.map(() => drivers.otherInputs?.plantCapacity ?? '')],
          ['Operational Efficiency', years.map(y => {
            const capacity = getNum(drivers.otherInputs?.plantCapacity);
            return capacity > 0 ? (getSalesVolumePerDay(y) / capacity) * 100 : 0;
          })]
        ]),
        yearTable('VOLUME', [
          ['Days in Period', years.map(y => revenue.daysInPeriod?.[y] ?? '')],
          ['Sales Volume (Units/Day)', years.map(y => getSalesVolumePerDay(y))],
          ['Sales Volume (Units)', years.map(y => getSalesVolumeUnits(y))]
        ]),
        yearTable('PRICING', [
          ['Pricing Increases (%)', years.map(y => getPricingIncrease(y) ?? '')],
          ['Unit Price', years.map(y => getUnitPrice(y))]
        ]),
        yearTable('REVENUE', [
          ['Sales Volume (Units)', years.map(y => getSalesVolumeUnits(y))],
          ['Sales Price (USD/Unit)', years.map(y => getUnitPrice(y))],
          ['Revenue (USD thousands)', years.map(y => getRevenue(y))]
        ]),
        yearTable('CAPACITY CHECK', [
          ['Operational Capacity Exceeded? (Y/N)', years.map(y => {
            const capacity = getNum(drivers.otherInputs?.plantCapacity);
            return capacity > 0 && getSalesVolumePerDay(y) / capacity >= 1 ? 'YES' : 'NO';
          })]
        ])
      ]
    };

    const step4 = {
      step: 4,
      title: 'STEP 4 - COST SCHEDULE',
      tables: [
        yearTable('Cost Schedule Drivers', [
          ['Sales Volume (Units)', years.map(y => getCostScheduleSalesVolume(y))],
          ['Inflation (%)', years.map(y => getCostScheduleInflation(y))]
        ]),
        yearTable('VARIABLE COSTS - USD/UNIT', [
          ['Materials (USD/Unit)', years.map(y => getVariableCostPerUnitByItem('materials', y))],
          ['Packaging (USD/Unit)', years.map(y => getVariableCostPerUnitByItem('packaging', y))],
          ['Transportation (USD/Unit)', years.map(y => getVariableCostPerUnitByItem('transportation', y))],
          ['Subtotal (USD/Unit)', years.map(y => getVariableCostPerUnit(y))]
        ]),
        yearTable('VARIABLE COSTS - TOTAL USD THOUSANDS', [
          ['Materials (Total USD thousands)', years.map(y => getVariableCostTotal('materials', y))],
          ['Packaging (Total USD thousands)', years.map(y => getVariableCostTotal('packaging', y))],
          ['Transportation (Total USD thousands)', years.map(y => getVariableCostTotal('transportation', y))],
          ['Subtotal (Total USD thousands)', years.map(y => getVariableCostTotalAll(y))]
        ]),
        yearTable('FIXED COSTS', [
          ['Labor (USD/Unit)', years.map(y => getFixedCostPerUnit('labor', y))],
          ['Utilities (USD/Unit)', years.map(y => getFixedCostPerUnit('utilities', y))],
          ['Insurance (USD/Unit)', years.map(y => getFixedCostPerUnit('insurance', y))],
          ['Subtotal (USD/Unit)', years.map(y => getFixedCostTotalPerUnit(y))],
          ['Labor (Total USD thousands)', years.map(y => getFixedCostByItem('labor', y))],
          ['Utilities (Total USD thousands)', years.map(y => getFixedCostByItem('utilities', y))],
          ['Insurance (Total USD thousands)', years.map(y => getFixedCostByItem('insurance', y))],
          ['Subtotal (Total USD thousands)', years.map(y => getFixedCostTotal(y))]
        ]),
        yearTable('SUMMARY', [
          ['Variable Costs (USD/Unit)', years.map(y => getVariableCostPerUnit(y))],
          ['Fixed Costs (USD/Unit)', years.map(y => getFixedCostTotalPerUnit(y))],
          ['Total Costs (USD/Unit)', years.map(y => getVariableCostPerUnit(y) + getFixedCostTotalPerUnit(y))],
          ['Variable Costs (Total USD thousands)', years.map(y => (getVariableCostPerUnit(y) * getSalesVolumeUnits(y)) / 1000)],
          ['Fixed Costs (Total USD thousands)', years.map(y => getFixedCostTotal(y))],
          ['Total Costs (Total USD thousands)', years.map(y => getCOGS(y))]
        ])
      ]
    };

    const step5 = {
      step: 5,
      title: 'STEP 5 - INCOME STATEMENT',
      tables: []
    };

    step5.tables.push(
      {
        title: 'Depreciation Schedule - Capital Expenditure',
        columns: ['Item', ...years],
        rows: [['Capital Expenditure', ...years.map(y => {
          const i = ALL_MODEL_YEARS.indexOf(y);
          return i <= 1 ? dep.capex?.[y] ?? '' : getSelectedCapex(y);
        })]]
      },
      twoColumnTable('EXISTING ASSET DEPRECIATION 1', [
        ['Useful Life: Existing Assets', dep.existingAsset?.usefulLife ?? ''],
        ['PP&E at End of 2022', dep.existingAsset?.ppeEndOf2022 ?? '']
      ]),
      yearTable('EXISTING ASSET DEPRECIATION 1 - Percent of Full Year', [
        ['Percent of Full Year', years.map(y => getExistingAssetPercent(y) * 100)]
      ]),
      twoColumnTable('NEW ASSET DEPRECIATION 1', [
        ['Useful Life: New Assets', dep.newAsset?.usefulLife ?? ''],
        ['First Year Accounting Depreciation', dep.newAsset?.firstYearAccountingDepreciation ?? '']
      ]),
      yearTable('NEW ASSET DEPRECIATION 1 - Percent of Full Year', [
        ['Percent of Full Year', years.map((y, i) => i === 0 ? getNum(dep.newAsset?.firstYearAccountingDepreciation) : getNewAssetPercent(years[0], y) * 100)]
      ])
    );

    step5.tables.push({
      title: 'NEW ASSET - YEAR / LIFE / PERCENT OF FULL YEAR',
      columns: ['Year', 'Life', ...years],
      rows: years.slice(2).map(cohortYear => [
        cohortYear,
        getNum(dep.newAsset?.usefulLife) > 0 ? getNum(dep.newAsset.usefulLife) : '',
        ...years.map(y => getNewAssetPercent(cohortYear, y) * 100)
      ])
    });

    step5.tables.push({
      title: 'AMOUNTS FOR DEPRECIATION',
      columns: ['Year', 'Capex', 'Per Yr', ...years],
      rows: years.slice(2).map(cohortYear => {
        const capex = getDepreciationScheduleCapex(cohortYear);
        const usefulLife = getNum(dep.newAsset?.usefulLife);
        const perYear = usefulLife > 0 ? capex / usefulLife : 0;
        return [cohortYear, capex, perYear, ...years.map(y => getNewAssetDepreciation(cohortYear, y))];
      })
    });

    step5.tables.push(
      yearTable('Total Asset Depreciation 2', [
        ['Existing Assets', years.map(y => getExistingAssetDepreciation(y))],
        ['Total Assets', years.map(y => getTotalNewAssetDepreciation(y))],
        ['Total Depreciation', years.map(y => getTotalAssetDepreciation(y))]
      ]),
      twoColumnTable('Tax Depreciation', [
        ['First Year Tax Depreciation', dep.taxDepreciation?.firstYearTaxDepreciation ?? ''],
        ['Blended Tax Depreciation Rate', dep.taxDepreciation?.blendedTaxDepreciationRate ?? ''],
        ['Tax Basis for PP&E', dep.taxDepreciation?.taxBasisForPPE ?? '']
      ]),
      yearTable('PROPERTY PLANT & EQUIPMENT 1', [
        ['Beginning', years.map(y => getPPEBeginning(y))],
        ['Capital Expenditure', years.map(y => getPPECapitalExpenditure(y))],
        ['Accounting Depreciation', years.map(y => {
          const v = getPPEAccountingDepreciation(y);
          return v === 0 ? 0 : -Math.abs(v);
        })],
        ['Ending', years.map(y => getPPEEnding(y))]
      ]),
      yearTable('TAX BASIS 1', [
        ['Beginning', years.map(y => getTaxBasisBeginning(y))],
        ['Capital Expenditure', years.map(y => getTaxBasisCapitalExpenditure(y))],
        ['Tax Depreciation', years.map(y => {
          const v = getTaxDepreciation(y);
          return v === 0 ? 0 : -Math.abs(v);
        })],
        ['Ending', years.map(y => getTaxBasisEnding(y))]
      ]),
      twoColumnTable('Income Tax Schedule (Levered) Inputs', [
        ['Tax Losses', dep.taxLosses ?? ''],
        ['Tax Rate', getIncomeTaxRate() !== 0 ? getIncomeTaxRate() : '']
      ]),
      yearTable('Income Tax Schedule (Levered)', [
        ['Earnings Before Tax (EBT)', years.map(y => getIncomeTaxEBT(y))],
        ['Profitable Before Taxes?', years.map(y => getProfitableBeforeTaxes(y) === 1 ? 'Yes' : 'No')]
      ]),
      yearTable('ADJUSTMENT FOR DEPRECIATION', [
        ['EBT', years.map(y => getIncomeTaxEBT(y))],
        ['Add: Accounting Depreciation', years.map(y => getPPEAccountingDepreciation(y))],
        ['Less: Tax Depreciation', years.map(y => { const v = getTaxDepreciation(y); return v === 0 ? 0 : -Math.abs(v); })],
        ['EBT After Adjustment', years.map(y => getEBTAfterDepreciationAdjustment(y))]
      ]),
      yearTable('ADJUSTMENT FOR TAX LOSSES', [
        ['EBT After Adjustment', years.map(y => getTaxLossAdjustmentEBT(y))],
        ['Less: Use of Tax Losses', years.map(y => getTaxLossAdjustmentUsed(y))],
        ['Taxable Income', years.map(y => getTaxableIncome(y))]
      ]),
      yearTable('TAX LOSSES', [
        ['Beginning', years.map(y => getTaxLossBeginning(y))],
        ['Add: New Losses', years.map(y => getNewTaxLosses(y))],
        ['Less: Use of Tax Losses', years.map(y => { const v = getTaxLossUsed(y); return v === 0 ? 0 : -Math.abs(v); })],
        ['Ending', years.map(y => getTaxLossEnding(y))]
      ]),
      yearTable('TAXES', [
        ['Current Taxes', years.map(y => getIncomeTaxCurrentTax(y))],
        ['Deferred Taxes', years.map(y => getIncomeTaxDeferredTax(y))],
        ['Total Taxes', years.map(y => getIncomeTaxTotalTax(y))]
      ]),
      twoColumnTable('Income Tax Schedule (Unlevered) Inputs', [
        ['Tax Rate', getUnleveredTaxRate() !== 0 ? getUnleveredTaxRate() : ''],
        ['Tax Losses', getUnleveredTaxLossInput() !== 0 ? getUnleveredTaxLossInput() : '']
      ]),
      yearTable('INCOME TAX SCHEDULE', [
        ['Earnings Before Interest and Tax (EBIT)', years.map(y => getUnleveredEBIT(y))],
        ['Profitable Before Taxes', years.map(y => getUnleveredProfitableBeforeTaxes(y) === 1 ? 'Yes' : 'No')]
      ]),
      yearTable('ADJUSTMENT FOR DEPRECIATION - UNLEVERED', [
        ['EBIT', years.map(y => getUnleveredAdjustmentEBIT(y))],
        ['Add: Accounting Depreciation', years.map(y => getUnleveredAccountingDepreciation(y))],
        ['Less: Tax Depreciation', years.map(y => { const v = getUnleveredTaxDepreciation(y); return v === 0 ? 0 : -Math.abs(v); })],
        ['EBIT After Adjustment', years.map(y => getUnleveredEBITAfterAdjustment(y))]
      ]),
      yearTable('ADJUSTMENT FOR TAX LOSSES - UNLEVERED', [
        ['EBIT After Adjustment', years.map(y => getUnleveredTaxLossAdjustmentEBIT(y))],
        ['Less: Use of Tax Losses', years.map(y => getUnleveredUseOfTaxLosses(y))],
        ['Taxable Income', years.map(y => getUnleveredTaxableIncome(y))]
      ]),
      yearTable('TAX LOSSES - UNLEVERED', [
        ['Beginning', years.map(y => getUnleveredTaxLossBeginning(y))],
        ['Add: New Losses', years.map(y => getUnleveredNewTaxLosses(y))],
        ['Less: Use of Tax Losses', years.map(y => getUnleveredTaxLossUse(y))],
        ['Ending', years.map(y => getUnleveredTaxLossEnding(y))]
      ]),
      yearTable('TAXES - UNLEVERED', [
        ['Current Taxes', years.map(y => getUnleveredCurrentTax(y))],
        ['Deferred Taxes', years.map(y => getUnleveredDeferredTax(y))],
        ['Total Taxes', years.map(y => getUnleveredTotalTax(y))]
      ])
    );

    step5.tables.push(
      twoColumnTable('Income Statement Inputs', [
        ['Interest Expense', drivers.otherInputs?.interestExpense ?? ''],
        ['Tax Rate (%)', drivers.wacc?.taxRate ?? '']
      ]),
      yearTable('Income Statement', [
        ['Inflation (%)', years.map(y => drivers.inflationRate?.[y] ?? '')],
        ['Revenue', years.map(y => { const i = ALL_MODEL_YEARS.indexOf(y); return i <= 1 ? (revenue.salesVolumePerDay?.[y] ?? '') : getRevenue(y); })],
        ['COGS', years.map(y => { const i = ALL_MODEL_YEARS.indexOf(y); return i <= 1 ? (costs.cogs?.[y] ?? '') : getCOGS(y); })],
        ['Gross Profit', years.map(y => getRevenue(y) - getCOGS(y))],
        ['SG&A', years.map(y => getSGNA(y))],
        ['Other', years.map(y => getOther(y))],
        ['EBITDA', years.map(y => getRevenue(y) - getCOGS(y) - getSGNA(y) - getOther(y))],
        ['Depreciation', years.map(y => getDepreciation(y))],
        ['EBIT', years.map(y => getRevenue(y) - getCOGS(y) - getSGNA(y) - getOther(y) - getNum(getDepreciation(y)))],
        ['Interest', years.map(y => getInterest(y))],
        ['EBT', years.map(y => getEBT(y))],
        ['Current Tax', years.map(y => getIncomeTaxCurrentTax(y))],
        ['Deferred Tax', years.map(y => getIncomeTaxDeferredTax(y))],
        ['Total Tax', years.map(y => getIncomeTaxTotalTax(y))],
        ['Net Income', years.map(y => getEBT(y) - getNum(getCurrentTax(y)) - getNum(getDeferredTax(y)))]
      ]),
      yearTable('TAX SHIELD FROM INTEREST', [
        ['Current Taxes (Unlevered)', years.map(y => getUFCFCurrentTaxUnlevered(y))],
        ['Current Taxes (Levered)', years.map(y => getUFCFCurrentTaxLevered(y))],
        ['Total Tax Shield', years.map(y => getUFCFTaxShield(y))]
      ]),
      yearTable('EBITDA METHOD', [
        ['EBITDA', years.map(y => getUFCF_EBITDA(y))],
        ['Current Taxes', years.map(y => getUFCF_EBITDACurrentTax(y))],
        ['Capital Expenditure', years.map(y => getUFCFCapitalExpenditure(y))],
        ['Change in Working Capital', years.map(y => getUFCFChangeInWorkingCapital(y))],
        ['Unlevered Free Cash Flow', years.map(y => getUFCF_EBITDAMethod(y))]
      ]),
      yearTable('NET INCOME METHOD', [
        ['Net Income', years.map(y => getUFCFNetIncome(y))],
        ['Depreciation 1', years.map(y => getUFCFDepreciation(y))],
        ['Deferred Tax 2', years.map(y => getUFCFDeferredTax(y))],
        ['Interest Expense', years.map(y => getUFCFInterestExpense(y))],
        ['Tax Shield From Interest', years.map(y => getUFCFNetIncomeTaxShield(y))],
        ['Capital Expenditure', years.map(y => getUFCFCapitalExpenditure(y))],
        ['Change in Working Capital', years.map(y => getUFCFChangeInWorkingCapital(y))],
        ['Unlevered Free Cash Flow', years.map(y => getUFCFNetIncomeMethod(y))]
      ])
    );

    const dcfColumns = ['Item', 'Valuation', ...years];
    const dcfTable = (title, rows) => ({ title, columns: dcfColumns, rows });

    step5.tables.push(
      twoColumnTable('Discounted Cash Flow Schedule: Perpetuity Method - Inputs', [
        ['Valuation Date', dcf.valuationDate ?? ''],
        ['First Expected Cash Flow', dcf.firstExpectedCashFlow ?? ''],
        ['First Fiscal Year', dcf.firstFiscalYear ?? ''],
        ['Terminal Growth', getDCFTerminalGrowthRate() !== 0 ? getDCFTerminalGrowthRate() : ''],
        ['WACC', getDCFWACC() !== 0 ? getDCFWACC() : '']
      ]),
      dcfTable('MAIN DCF DATE / UFCF TABLE', [
        ['Fiscal Year End', getDCFValuationDateValue(), ...years.map((_, i) => getDCFFiscalYearEnd(i))],
        ['Cash Flow Timing', getDCFValuationDateValue(), ...years.map((_, i) => getDCFCashFlowTiming(i))],
        ['Unlevered Free Cash Flow', '', ...years.map((y, i) => getDCFUFCF(y, i))]
      ]),
      dcfTable('UNADJUSTED CASH FLOW', [
        ['Discrete Forecast', '', ...years.map((y, i) => getDCFUnadjustedDiscreteForecast(y, i))],
        ['Terminal Value', '', ...years.map((y, i) => getDCFUserTerminalValue(y, i))],
        ['Total Cash Flow', '', ...years.map((y, i) => getDCFUnadjustedTotalCashFlow(y, i))]
      ]),
      dcfTable('ADJUSTED CASH FLOW', [
        ['Partial Period Adjustment', '', ...years.map((_, i) => getDCFPartialPeriodAdjustment(i) * 100)],
        ['Discrete Forecast', '', ...years.map((y, i) => getDCFAdjustedDiscreteForecast(y, i))],
        ['Terminal Value', '', ...years.map((y, i) => getDCFAdjustedTerminalValue(y, i))],
        ['Total Cash Flow', '', ...years.map((y, i) => getDCFAdjustedTotalCashFlow(y, i))]
      ]),
      dcfTable('DISCOUNTED CASH FLOW', [
        ['Years for Discounting', 0, ...years.map((_, i) => getDCFYearsOfDiscounting(i))],
        ['Discrete Forecast', '', ...years.map((y, i) => getDCFDiscountedDiscreteForecast(y, i))],
        ['Terminal Value', '', ...years.map((y, i) => getDCFDiscountedTerminalValue(y, i))],
        ['Total Cash Flow', '', ...years.map((y, i) => getDCFDiscountedTotalCashFlow(y, i))]
      ]),
      twoColumnTable('ENTERPRISE VALUE - MANUAL / XNPV', [
        ['Manual Method', getDCFManualEnterpriseValue()],
        ['XNPV Function 1', getDCFXNPV()]
      ]),
      twoColumnTable('ENTERPRISE VALUE - BREAKDOWN', [
        ['PV of Discrete', getDCFDiscretePV()],
        ['PV of Terminal', getDCFTerminalPV()],
        ['Enterprise Value', getDCFEnterpriseValue()]
      ]),
      twoColumnTable('EQUITY VALUE', [
        ['Enterprise Value', getDCFXNPV()],
        ['Less: Net Debt', -getDCFNetDebt()],
        ['Equity Value', getDCFEquityValue()]
      ]),
      twoColumnTable('EQUITY VALUE PER SHARE', [
        ['Equity Value', getDCFEquityValue()],
        ['Shares Outstanding', getDSharesOutstanding()],
        ['Equity Value Per Share', getDCFEquityValuePerShare()]
      ]),
      twoColumnTable('Discounted Cash Flow Schedule: Multiple Method - Inputs', [
        ['Terminal Multiple', getDCFMultipleTerminalMultiple() !== 0 ? getDCFMultipleTerminalMultiple() : ''],
        ['WACC', getDCFMultipleWACC() !== 0 ? getDCFMultipleWACC() : '']
      ]),
      dcfTable('MAIN DCF DATE / UFCF / EBITDA TABLE - MULTIPLE METHOD', [
        ['Fiscal Year End', getDCFValuationDateValue(), ...years.map((_, i) => getDCFFiscalYearEnd(i))],
        ['Cash Flow Timing', getDCFValuationDateValue(), ...years.map((_, i) => getDCFCashFlowTiming(i))],
        ['Unlevered Free Cash Flow', '', ...years.map((y, i) => getDCFMultipleUFCF(y, i))],
        ['EBITDA', '', ...years.map((y, i) => i === years.length - 1 ? getDCFMultipleEBITDA(y) : '')]
      ]),
      twoColumnTable('Terminal Adjustment', [
        ['Terminal Adjustment', getDCFMultipleTerminalAdjustment()]
      ]),
      dcfTable('UNADJUSTED CASH FLOW - MULTIPLE METHOD', [
        ['Discrete Forecast', '', ...years.map((y, i) => getDCFMultipleDiscreteForecast(y, i))],
        ['Terminal Value', '', ...years.map((y, i) => getDCFMultipleUnadjustedTerminalValue(y, i))],
        ['Total Cash Flow', '', ...years.map((y, i) => getDCFMultipleUnadjustedTotalCashFlow(y, i))]
      ]),
      dcfTable('ADJUSTED CASH FLOW - MULTIPLE METHOD', [
        ['Partial Period Adjustment', '', ...years.map((_, i) => getDCFMultiplePartialPeriodAdjustment(i) * 100)],
        ['Discrete Forecast', '', ...years.map((y, i) => getDCFMultipleAdjustedDiscreteForecast(y, i))],
        ['Terminal Value', '', ...years.map((y, i) => getDCFMultipleAdjustedTerminalValue(y, i))],
        ['Total Cash Flow', '', ...years.map((y, i) => getDCFMultipleAdjustedTotalCashFlow(y, i))]
      ]),
      dcfTable('DISCOUNTED CASH FLOW - MULTIPLE METHOD', [
        ['Years for Discounting', 0, ...years.map((_, i) => getDCFMultipleYearsOfDiscounting(i))],
        ['Discrete Forecast', '', ...years.map((y, i) => getDCFMultipleDiscountedDiscreteForecast(y, i))],
        ['Terminal Value', '', ...years.map((y, i) => getDCFMultipleDiscountedTerminalValue(y, i))],
        ['Total Cash Flow', '', ...years.map((y, i) => getDCFMultipleDiscountedTotalCashFlow(y, i))]
      ]),
      twoColumnTable('ENTERPRISE VALUE - MULTIPLE METHOD', [
        ['Manual Method', getDCFMultipleManualEnterpriseValue()],
        ['XNPV Function 1', getDCFMultipleXNPV()],
        ['PV of Discrete', getDCFMultiplePVOfDiscrete()],
        ['PV of Terminal', getDCFMultiplePVOfTerminal()],
        ['Enterprise Value', getDCFMultipleEnterpriseValue()]
      ]),
      twoColumnTable('EQUITY VALUE - MULTIPLE METHOD', [
        ['Enterprise Value', getDCFMultipleXNPV()],
        ['Less: Net Debt', -getDCFMultipleNetDebt()],
        ['Equity Value', getDCFMultipleEquityValue()]
      ]),
      twoColumnTable('EQUITY VALUE PER SHARE - MULTIPLE METHOD', [
        ['Equity Value', getDCFMultipleEquityValue()],
        ['Shares Outstanding', getDCFMultipleSharesOutstanding()],
        ['Equity Value Per Share', getDCFMultipleEquityValuePerShare()]
      ])
    );

    const step6 = {
      step: 6,
      title: 'STEP 6 - WORKING CAPITAL / VALUATION / RATIO ANALYSIS',
      tables: [
        yearTable('Working Capital Schedule', [
          ['Days in Period', years.map(y => wc.daysInPeriod?.[y] ?? '')],
          ['Revenue', years.map(y => getRevenue(y))],
          ['COGS', years.map(y => getCOGS(y))],
          ['AR Days', years.map(y => getNum(drivers.workingCapital?.arDays?.[y]))],
          ['Inventory Days', years.map(y => getNum(drivers.workingCapital?.inventoryDays?.[y]))],
          ['AP Days', years.map(y => getNum(drivers.workingCapital?.apDays?.[y]))],
          ['AR Total', years.map(y => {
            const days = getNum(wc.daysInPeriod?.[y]) || 365;
            return (getNum(drivers.workingCapital?.arDays?.[y]) / days) * getRevenue(y);
          })],
          ['Inventory Total', years.map(y => {
            const days = getNum(wc.daysInPeriod?.[y]) || 365;
            return (getNum(drivers.workingCapital?.inventoryDays?.[y]) / days) * getCOGS(y);
          })],
          ['AP Total', years.map(y => {
            const days = getNum(wc.daysInPeriod?.[y]) || 365;
            return (getNum(drivers.workingCapital?.apDays?.[y]) / days) * getCOGS(y);
          })],
          ['Current Assets', years.map(y => {
            const days = getNum(wc.daysInPeriod?.[y]) || 365;
            const ar = (getNum(drivers.workingCapital?.arDays?.[y]) / days) * getRevenue(y);
            const inv = (getNum(drivers.workingCapital?.inventoryDays?.[y]) / days) * getCOGS(y);
            return ar + inv;
          })],
          ['Current Liabilities', years.map(y => {
            const days = getNum(wc.daysInPeriod?.[y]) || 365;
            return (getNum(drivers.workingCapital?.apDays?.[y]) / days) * getCOGS(y);
          })],
          ['Net Working Capital', years.map(y => {
            const days = getNum(wc.daysInPeriod?.[y]) || 365;
            const ar = (getNum(drivers.workingCapital?.arDays?.[y]) / days) * getRevenue(y);
            const inv = (getNum(drivers.workingCapital?.inventoryDays?.[y]) / days) * getCOGS(y);
            const ap = (getNum(drivers.workingCapital?.apDays?.[y]) / days) * getCOGS(y);
            return ar + inv - ap;
          })],
          ['Cash from WC Items', years.map(y => {
            const prevYear = getPreviousYear(y);
            if (!prevYear) return 0;
            const currentDays = getNum(wc.daysInPeriod?.[y]) || 365;
            const currentAR = (getNum(drivers.workingCapital?.arDays?.[y]) / currentDays) * getRevenue(y);
            const currentInv = (getNum(drivers.workingCapital?.inventoryDays?.[y]) / currentDays) * getCOGS(y);
            const currentAP = (getNum(drivers.workingCapital?.apDays?.[y]) / currentDays) * getCOGS(y);
            const currentNWC = currentAR + currentInv - currentAP;
            const previousDays = getNum(wc.daysInPeriod?.[prevYear]) || 365;
            const previousAR = (getNum(drivers.workingCapital?.arDays?.[prevYear]) / previousDays) * getRevenue(prevYear);
            const previousInv = (getNum(drivers.workingCapital?.inventoryDays?.[prevYear]) / previousDays) * getCOGS(prevYear);
            const previousAP = (getNum(drivers.workingCapital?.apDays?.[prevYear]) / previousDays) * getCOGS(prevYear);
            const previousNWC = previousAR + previousInv - previousAP;
            return currentNWC - previousNWC;
          })]
        ]),
        twoColumnTable('VALUATION BASIS (Current Scenario)', [
          ['Enterprise Value – Perpetuity Method', getStep6PerpetuityEnterpriseValue()],
          ['Enterprise Value – Exit Multiple', getStep6MultipleEnterpriseValue()],
          ['Net Debt', getStep6NetDebt()],
          ['Total Debt', getStep6TotalDebt()],
          ['Market Capitalization (Equity Value)', getStep6MarketCapitalization()]
        ]),
        {
          title: 'RATIO ANALYSIS (Forecast Period)',
          columns: ['Year', 'EV', 'Net Debt', 'Quick Ratio', 'EV/EBITDA', 'Debt/EBITDA', 'ROE', 'Gross Margin', 'EBITDA Margin'],
          rows: years.map((year, index) => [
            index === years.length - 1 ? 'Term' : year,
            getStep6PerpetuityEnterpriseValue(),
            getStep6NetDebt(),
            getStep6QuickRatio(year),
            getStep6EVEBITDA(year),
            getStep6DebtEBITDA(year),
            getStep6ROE(year),
            getStep6GrossMargin(year),
            getStep6EBITDAMargin(year)
          ])
        }
      ]
    };

    return {
      version: 1,
      years,
      steps: [
        {
          step: 1,
          title: 'STEP 1 - COMPANY DETAILS',
          tables: [
            twoColumnTable('Company Details', [
              ['Company PAN', formData.companyPAN ?? ''],
              ['CIN', formData.cinNumber ?? ''],
              ['Company Address', formData.companyAddress ?? ''],
              ['Website', formData.website ?? '']
            ])
          ]
        },
        step2,
        step3,
        step4,
        step5,
        step6
      ]
    };
  };


  return (
    <>
      <Navbar />
      <div className="min-h-screen bg-[#F6F6F2] pt-20 pb-12">
        <div className="container-custom max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Header */}
          <div className="mb-8">
            <button
              onClick={() => navigate('/client-dashboard')}
              className="inline-flex items-center gap-2 text-[#191919]/60 hover:text-[#191919] font-sans text-sm transition-colors mb-4"
            >
              <ArrowLeft size={16} />
              Back to Dashboard
            </button>

            <div className="bg-white rounded-2xl shadow-sm border border-[#191919]/5 p-6 md:p-10">
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 rounded-xl bg-[#4D5324]/10 flex items-center justify-center shrink-0">
                  <ShieldCheck className="w-6 h-6 text-[#4D5324]" />
                </div>
                <div>
                  <h1 className="font-serif text-3xl md:text-4xl text-[#191919] tracking-tight">
                    {title}
                  </h1>
                  <p className="font-sans text-[#191919]/60 mt-1">{subtitle}</p>
                </div>
              </div>
            </div>
          </div>

          {/* Form */}
          <form

            onSubmit={(e) => {
              e.preventDefault();
              console.log("FORM SUBMIT FIRED");
              console.log("HANDLE SUBMIT FUNCTION:", handleSubmit);
              handleSubmit();
            }}
            className="bg-white rounded-2xl shadow-sm border border-[#191919]/5 p-6 md:p-10 space-y-8">
            {/* Client Type Selection - Only in complete mode */}
            {isCompleteMode && (
              <div className="bg-[#4D5324]/5 rounded-xl p-6 border border-[#4D5324]/10">
                <label className="block font-sans font-semibold text-[#191919] mb-3">
                  I am a *
                </label>
                <div className="flex gap-4 flex-wrap">
                  {['Retail', 'Corporate'].map((type) => (
                    <label key={type} className="flex items-center gap-2 cursor-pointer group">
                      <input
                        type="radio"
                        name="clientType"
                        value={type}
                        checked={formData.clientType === type}
                        onChange={handleChange}
                        className="w-4 h-4 text-[#4D5324] focus:ring-[#4D5324] border-[#191919]/20"
                      />
                      <span className="font-sans font-medium text-[#191919] group-hover:text-[#4D5324] transition-colors">
                        {type} Client
                      </span>
                    </label>
                  ))}
                </div>
              </div>
            )}

            {/* Personal Information Section */}
            <div>
              <h2 className="font-serif text-xl text-[#191919] mb-4 flex items-center gap-2">
                <User size={20} className="text-[#4D5324]" />
                Personal Information
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block font-sans font-semibold text-[#191919] text-sm mb-2">
                    Full Name *
                  </label>
                  <input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    className="w-full px-4 py-3 bg-[#F6F6F2] border border-[#191919]/10 rounded-xl focus:ring-2 focus:ring-[#4D5324] focus:border-transparent font-sans text-[#191919] placeholder:text-[#191919]/40 transition-all"
                    placeholder="Enter your full name"
                    required
                  />
                </div>
                <div>
                  <label className="block font-sans font-semibold text-[#191919] text-sm mb-2">
                    Phone Number *
                  </label>
                  <div className="relative">
                    <Phone className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[#191919]/40" />
                    <input
                      type="tel"
                      name="phone"
                      value={formData.phone}
                      onChange={handleChange}
                      className="w-full pl-11 pr-4 py-3 bg-[#F6F6F2] border border-[#191919]/10 rounded-xl focus:ring-2 focus:ring-[#4D5324] focus:border-transparent font-sans text-[#191919] placeholder:text-[#191919]/40 transition-all"
                      placeholder="9876543210"
                      maxLength="10"
                      required
                    />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
                <div>
                  <label className="block font-sans font-semibold text-[#191919] text-sm mb-2">
                    Preferred Contact Time
                  </label>
                  <div className="relative">
                    <Clock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[#191919]/40" />
                    <input
                      type="text"
                      name="preferredContactTime"
                      value={formData.preferredContactTime}
                      onChange={handleChange}
                      className="w-full pl-11 pr-4 py-3 bg-[#F6F6F2] border border-[#191919]/10 rounded-xl focus:ring-2 focus:ring-[#4D5324] focus:border-transparent font-sans text-[#191919] placeholder:text-[#191919]/40 transition-all"
                      placeholder="e.g., Weekday evenings"
                    />
                  </div>
                </div>
                <div>
                  <label className="block font-sans font-semibold text-[#191919] text-sm mb-2">
                    Age {isCompleteMode && '*'}
                  </label>
                  <div className="relative">
                    <Calendar className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[#191919]/40" />
                    <input
                      type="number"
                      name="age"
                      value={formData.age}
                      onChange={handleChange}
                      className="w-full pl-11 pr-4 py-3 bg-[#F6F6F2] border border-[#191919]/10 rounded-xl focus:ring-2 focus:ring-[#4D5324] focus:border-transparent font-sans text-[#191919] placeholder:text-[#191919]/40 transition-all"
                      placeholder="Enter your age"
                      min="18"
                      max="120"
                      required={isCompleteMode}
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* PAN & Aadhar - Only in complete mode */}
            {isCompleteMode && (
              <div className="border-t border-[#191919]/10 pt-6">
                <h2 className="font-serif text-xl text-[#191919] mb-4 flex items-center gap-2">
                  <ShieldCheck size={20} className="text-[#4D5324]" />
                  Identity Verification
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block font-sans font-semibold text-[#191919] text-sm mb-2">
                      PAN Card Number *
                    </label>
                    <input
                      type="text"
                      name="panCardNumber"
                      value={formData.panCardNumber || ''}
                      onChange={handleChange}
                      className="w-full px-4 py-3 bg-[#F6F6F2] border border-[#191919]/10 rounded-xl focus:ring-2 focus:ring-[#4D5324] focus:border-transparent font-sans text-[#191919] uppercase placeholder:text-[#191919]/40 transition-all"
                      placeholder="ABCDE1234F"
                      maxLength="10"
                      required
                    />
                    <p className="text-xs font-sans text-[#4D5324] mt-1 flex items-center gap-1">
                      <ShieldCheck size={12} /> Encrypted for security
                    </p>
                  </div>
                  <div>
                    <label className="block font-sans font-semibold text-[#191919] text-sm mb-2">
                      Aadhar Number *
                    </label>
                    <input
                      type="text"
                      name="aadharNumber"
                      value={formData.aadharNumber || ''}
                      onChange={handleChange}
                      className="w-full px-4 py-3 bg-[#F6F6F2] border border-[#191919]/10 rounded-xl focus:ring-2 focus:ring-[#4D5324] focus:border-transparent font-sans text-[#191919] placeholder:text-[#191919]/40 transition-all"
                      placeholder="Enter 12-digit Aadhar number"
                      maxLength="12"
                      required
                    />
                    <p className="text-xs font-sans text-[#4D5324] mt-1 flex items-center gap-1">
                      <ShieldCheck size={12} /> Encrypted for security
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* Education & Occupation */}
            <div className="border-t border-[#191919]/10 pt-6">
              <h2 className="font-serif text-xl text-[#191919] mb-4 flex items-center gap-2">
                <GraduationCap size={20} className="text-[#4D5324]" />
                Education & Career
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block font-sans font-semibold text-[#191919] text-sm mb-2">
                    Education Level {isCompleteMode && '*'}
                  </label>
                  <select
                    name="educationLevel"
                    value={formData.educationLevel}
                    onChange={handleChange}
                    className="w-full px-4 py-3 bg-[#F6F6F2] border border-[#191919]/10 rounded-xl focus:ring-2 focus:ring-[#4D5324] focus:border-transparent font-sans text-[#191919] transition-all"
                    required={isCompleteMode}
                  >
                    <option value="">Select education level</option>
                    {educationOptions.map(opt => (
                      <option key={opt} value={opt}>{opt}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block font-sans font-semibold text-[#191919] text-sm mb-2">
                    Occupation {isCompleteMode && '*'}
                  </label>
                  <div className="relative">
                    <Briefcase className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[#191919]/40" />
                    <input
                      type="text"
                      name="occupation"
                      value={formData.occupation}
                      onChange={handleChange}
                      className="w-full pl-11 pr-4 py-3 bg-[#F6F6F2] border border-[#191919]/10 rounded-xl focus:ring-2 focus:ring-[#4D5324] focus:border-transparent font-sans text-[#191919] placeholder:text-[#191919]/40 transition-all"
                      placeholder="e.g., Software Engineer, Business Owner"
                      required={isCompleteMode}
                    />
                  </div>
                </div>
              </div>
              <div className="mt-4">
                <label className="block font-sans font-semibold text-[#191919] text-sm mb-2">
                  Professional Qualification
                </label>
                <input
                  type="text"
                  name="professionalQualification"
                  value={formData.professionalQualification}
                  onChange={handleChange}
                  className="w-full px-4 py-3 bg-[#F6F6F2] border border-[#191919]/10 rounded-xl focus:ring-2 focus:ring-[#4D5324] focus:border-transparent font-sans text-[#191919] placeholder:text-[#191919]/40 transition-all"
                  placeholder="e.g., CA, MBA, B.Tech"
                />
              </div>
            </div>

            {/* Financial Information */}
            <div className="border-t border-[#191919]/10 pt-6">
              <h2 className="font-serif text-xl text-[#191919] mb-4 flex items-center gap-2">
                <Wallet size={20} className="text-[#4D5324]" />
                Financial Information
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block font-sans font-semibold text-[#191919] text-sm mb-2">
                    Debt/Loan Amount (₹)
                  </label>
                  <div className="relative">
                    <DollarSign className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[#191919]/40" />
                    <input
                      type="number"
                      name="debtLoanAmount"
                      value={formData.debtLoanAmount}
                      onChange={handleChange}
                      className="w-full pl-11 pr-4 py-3 bg-[#F6F6F2] border border-[#191919]/10 rounded-xl focus:ring-2 focus:ring-[#4D5324] focus:border-transparent font-sans text-[#191919] placeholder:text-[#191919]/40 transition-all"
                      placeholder="0"
                      min="0"
                    />
                  </div>
                </div>
                <div>
                  <label className="block font-sans font-semibold text-[#191919] text-sm mb-2">
                    Amount for Investments (₹) {isCompleteMode && '*'}
                  </label>
                  <div className="relative">
                    <TrendingUp className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[#191919]/40" />
                    <input
                      type="number"
                      name="investmentAmount"
                      value={formData.investmentAmount}
                      onChange={handleChange}
                      className="w-full pl-11 pr-4 py-3 bg-[#F6F6F2] border border-[#191919]/10 rounded-xl focus:ring-2 focus:ring-[#4D5324] focus:border-transparent font-sans text-[#191919] placeholder:text-[#191919]/40 transition-all"
                      placeholder="Enter investment amount"
                      min="0"
                      required={isCompleteMode}
                    />
                  </div>
                </div>
              </div>

              <div className="mt-4">
                <label className="block font-sans font-semibold text-[#191919] text-sm mb-2">
                  Income Type/s
                </label>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                  {incomeTypeOptions.map(type => (
                    <label key={type} className="flex items-center gap-2 cursor-pointer group">
                      <input
                        type="checkbox"
                        value={type}
                        checked={formData.incomeTypes.includes(type)}
                        onChange={handleChange}
                        className="w-4 h-4 text-[#4D5324] focus:ring-[#4D5324] border-[#191919]/20 rounded"
                      />
                      <span className="font-sans text-sm text-[#191919] group-hover:text-[#4D5324] transition-colors">{type}</span>
                    </label>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-4">
                <div>
                  <label className="block font-sans font-semibold text-[#191919] text-sm mb-2">
                    Active Income (₹) {isCompleteMode && '*'}
                  </label>
                  <div className="relative">
                    <Briefcase className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[#191919]/40" />
                    <input
                      type="number"
                      name="activeIncome"
                      value={formData.activeIncome}
                      onChange={handleChange}
                      className="w-full pl-11 pr-4 py-3 bg-[#F6F6F2] border border-[#191919]/10 rounded-xl focus:ring-2 focus:ring-[#4D5324] focus:border-transparent font-sans text-[#191919] placeholder:text-[#191919]/40 transition-all"
                      placeholder="Salary, business income"
                      min="0"
                      required={isCompleteMode}
                    />
                  </div>
                  <p className="text-xs font-sans text-[#191919]/50 mt-1">💼 Salary, business, freelance</p>
                </div>
                <div>
                  <label className="block font-sans font-semibold text-[#191919] text-sm mb-2">
                    Passive Income (₹) {isCompleteMode && '*'}
                  </label>
                  <div className="relative">
                    <PiggyBank className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[#191919]/40" />
                    <input
                      type="number"
                      name="passiveIncome"
                      value={formData.passiveIncome}
                      onChange={handleChange}
                      className="w-full pl-11 pr-4 py-3 bg-[#F6F6F2] border border-[#191919]/10 rounded-xl focus:ring-2 focus:ring-[#4D5324] focus:border-transparent font-sans text-[#191919] placeholder:text-[#191919]/40 transition-all"
                      placeholder="Rental, investment income"
                      min="0"
                      required={isCompleteMode}
                    />
                  </div>
                  <p className="text-xs font-sans text-[#191919]/50 mt-1">🏠 Rent, investments, pension</p>
                </div>
                <div>
                  <label className="block font-sans font-semibold text-[#191919] text-sm mb-2">
                    Total Annual Income
                  </label>
                  <div className="relative">
                    <ChartBar className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[#191919]/40" />
                    <input
                      type="number"
                      name="annualIncome"
                      value={formData.annualIncome}
                      onChange={handleChange}
                      className="w-full pl-11 pr-4 py-3 bg-[#F6F6F2]/50 border border-[#191919]/10 rounded-xl font-sans text-[#191919] cursor-not-allowed"
                      placeholder="Auto-calculated"
                      readOnly
                    />
                  </div>
                  <p className="text-xs font-sans text-[#191919]/50 mt-1">📊 Active + Passive income</p>
                </div>
              </div>
            </div>

            {/* Cash Flow Status */}
            <div className="border-t border-[#191919]/10 pt-6">
              <h2 className="font-serif text-xl text-[#191919] mb-4 flex items-center gap-2">
                <CreditCard size={20} className="text-[#4D5324]" />
                Cash Flow Status {isCompleteMode && '*'}
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                {cashFlowOptions.map(option => (
                  <label
                    key={option.value}
                    className={`flex items-center gap-3 p-4 rounded-xl border-2 cursor-pointer transition-all ${formData.cashFlowStatus === option.value
                      ? 'border-[#4D5324] bg-[#4D5324]/5'
                      : 'border-[#191919]/10 hover:border-[#191919]/20 bg-[#F6F6F2]'
                      }`}
                  >
                    <input
                      type="radio"
                      name="cashFlowStatus"
                      value={option.value}
                      checked={formData.cashFlowStatus === option.value}
                      onChange={handleChange}
                      className="w-4 h-4 text-[#4D5324] focus:ring-[#4D5324] border-[#191919]/20"
                      required={isCompleteMode}
                    />
                    <span className="font-sans text-sm text-[#191919]">
                      {option.icon} {option.label}
                    </span>
                  </label>
                ))}
              </div>
              <p className="text-xs font-sans text-[#191919]/50 mt-2">
                💰 Positive: Income &gt; Expenses • Neutral: Income ≈ Expenses • Negative: Income &lt; Expenses
              </p>
            </div>

            {/* Net Worth */}
            <div className="border-t border-[#191919]/10 pt-6">
              <h2 className="font-serif text-xl text-[#191919] mb-4 flex items-center gap-2">
                <ChartBar size={20} className="text-[#4D5324]" />
                Net Worth {isCompleteMode && '*'}
              </h2>
              <div className="relative">
                <DollarSign className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[#191919]/40" />
                <input
                  type="number"
                  name="totalNetWorth"
                  value={formData.totalNetWorth}
                  onChange={handleChange}
                  className="w-full pl-11 pr-4 py-3 bg-[#F6F6F2] border border-[#191919]/10 rounded-xl focus:ring-2 focus:ring-[#4D5324] focus:border-transparent font-sans text-[#191919] placeholder:text-[#191919]/40 transition-all"
                  placeholder="Enter total net worth"
                  min="0"
                  required={isCompleteMode}
                />
              </div>
            </div>

            {/* Asset Classes */}
            <div className="border-t border-[#191919]/10 pt-6">
              <h2 className="font-serif text-xl text-[#191919] mb-4 flex items-center gap-2">
                <Building2 size={20} className="text-[#4D5324]" />
                Asset Allocation
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block font-sans font-semibold text-[#191919] text-sm mb-2">
                    <Home className="inline w-4 h-4 mr-1 text-[#191919]/60" /> Real Estate (₹)
                  </label>
                  <input
                    type="number"
                    name="assets.realEstate"
                    value={formData.assets.realEstate}
                    onChange={handleChange}
                    className="w-full px-4 py-3 bg-[#F6F6F2] border border-[#191919]/10 rounded-xl focus:ring-2 focus:ring-[#4D5324] focus:border-transparent font-sans text-[#191919] placeholder:text-[#191919]/40 transition-all"
                    placeholder="0"
                    min="0"
                  />
                </div>
                <div>
                  <label className="block font-sans font-semibold text-[#191919] text-sm mb-2">
                    <TrendingUp className="inline w-4 h-4 mr-1 text-[#191919]/60" /> Equity (₹)
                  </label>
                  <input
                    type="number"
                    name="assets.equity"
                    value={formData.assets.equity}
                    onChange={handleChange}
                    className="w-full px-4 py-3 bg-[#F6F6F2] border border-[#191919]/10 rounded-xl focus:ring-2 focus:ring-[#4D5324] focus:border-transparent font-sans text-[#191919] placeholder:text-[#191919]/40 transition-all"
                    placeholder="0"
                    min="0"
                  />
                </div>
                <div>
                  <label className="block font-sans font-semibold text-[#191919] text-sm mb-2">
                    <Coins className="inline w-4 h-4 mr-1 text-[#191919]/60" /> Alternatives (₹)
                  </label>
                  <input
                    type="number"
                    name="assets.alternatives"
                    value={formData.assets.alternatives}
                    onChange={handleChange}
                    className="w-full px-4 py-3 bg-[#F6F6F2] border border-[#191919]/10 rounded-xl focus:ring-2 focus:ring-[#4D5324] focus:border-transparent font-sans text-[#191919] placeholder:text-[#191919]/40 transition-all"
                    placeholder="0"
                    min="0"
                  />
                </div>
                <div>
                  <label className="block font-sans font-semibold text-[#191919] text-sm mb-2">
                    <Landmark className="inline w-4 h-4 mr-1 text-[#191919]/60" /> Fixed Income & Cash (₹)
                  </label>
                  <input
                    type="number"
                    name="assets.fixedIncomeAndCash"
                    value={formData.assets.fixedIncomeAndCash}
                    onChange={handleChange}
                    className="w-full px-4 py-3 bg-[#F6F6F2] border border-[#191919]/10 rounded-xl focus:ring-2 focus:ring-[#4D5324] focus:border-transparent font-sans text-[#191919] placeholder:text-[#191919]/40 transition-all"
                    placeholder="0"
                    min="0"
                  />
                </div>
              </div>
            </div>

            {/* Submit Button */}
            <div className="flex gap-4 flex-wrap pt-4 border-t border-[#191919]/10">
              {/* <button
                type="submit"
                disabled={loading}
                className="flex-1 bg-[#4D5324] text-white font-sans font-bold py-4 px-8 rounded-xl hover:bg-[#3d421e] transition-all duration-300 hover:shadow-lg disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    Saving...
                  </>
                ) : (
                  <>
                    <Save size={20} />
                    {isCompleteMode ? 'Complete Profile' : 'Update Profile'}
                  </>
                )}
              </button> */}

              <button
                type="submit"
                disabled={loading}
                onClick={() => {
                  console.log("UPDATE BUTTON CLICKED");
                  console.log("HANDLE SUBMIT:", handleSubmit);
                  handleSubmit();
                }}
                className="flex-1 bg-[#4D5324] text-white font-sans font-bold py-4 px-8 rounded-xl hover:bg-[#3d421e] transition-all duration-300 hover:shadow-lg disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    Saving...
                  </>
                ) : (
                  <>
                    <Save size={20} />
                    {isCompleteMode ? 'Complete Profile' : 'Update Profile'}
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={() => navigate('/client-dashboard')}
                className="flex-1 bg-[#191919]/5 text-[#191919] font-sans font-bold py-4 px-8 rounded-xl hover:bg-[#191919]/10 transition-all duration-300"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      </div>

    </>
  );
};

export default ClientProfileForm;