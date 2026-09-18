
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

const FIRST_YEAR = 2023;
const WINDOW_SIZE = 6;

const ALL_MODEL_YEARS = Array.from(
  { length: WINDOW_SIZE },
  (_, index) => String(FIRST_YEAR + index)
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
          targetDebtRatio: '',

          // Capital Structure
          totalDebt: '',
          marketCapitalization: ''
        },

        waccPeers: [
          {
            name: '',
            region: '',
            debt: '',
            equity: '',
            taxRate: '',
            leveredBeta: ''
          },
          {
            name: '',
            region: '',
            debt: '',
            equity: '',
            taxRate: '',
            leveredBeta: ''
          },
          {
            name: '',
            region: '',
            debt: '',
            equity: '',
            taxRate: '',
            leveredBeta: ''
          },
          {
            name: '',
            region: '',
            debt: '',
            equity: '',
            taxRate: '',
            leveredBeta: ''
          },
          {
            name: '',
            region: '',
            debt: '',
            equity: '',
            taxRate: '',
            leveredBeta: ''
          }
        ],

        otherInputs: {
          plantCapacity: '',
          interestExpense: '',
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




  // HELPERS FOR THE WACC 

  // =========================================================
  // WACC CALCULATIONS
  // =========================================================

  const getWaccPeers = () =>
    formData.corporateFinancialData?.drivers?.waccPeers || [];


  // Average Unlevered Beta from WACC Peer Comparison
  const getAverageUnleveredBeta = () => {

    const values = getWaccPeers()
      .map((peer) => {

        const debt = Number(peer.debt);
        const equity = Number(peer.equity);
        const taxRate = Number(peer.taxRate);
        const leveredBeta = Number(peer.leveredBeta);

        if (
          !Number.isFinite(debt) ||
          !Number.isFinite(equity) ||
          !Number.isFinite(taxRate) ||
          !Number.isFinite(leveredBeta) ||
          equity === 0
        ) {
          return null;
        }

        const debtEquity = debt / equity;

        // Unlevered Beta
        return (
          leveredBeta /
          (
            1 +
            (1 - taxRate / 100) * debtEquity
          )
        );

      })
      .filter((value) => value !== null);

    if (!values.length) return 0;

    return (
      values.reduce((sum, value) => sum + value, 0) /
      values.length
    );
  };


  // Current Debt / Equity
  const getCurrentDebtEquity = () => {

    const debt =
      Number(
        formData.corporateFinancialData?.drivers?.wacc?.totalDebt
      ) || 0;

    const equity =
      Number(
        formData.corporateFinancialData?.drivers?.wacc
          ?.marketCapitalization
      ) || 0;

    if (equity === 0) return 0;

    return debt / equity;
  };


  // Levered Beta 4
  const getLeveredBeta4 = () => {

    const averageUnleveredBeta =
      getAverageUnleveredBeta();

    const taxRate =
      Number(
        formData.corporateFinancialData?.drivers?.wacc?.taxRate
      ) || 0;

    const debtEquity =
      getCurrentDebtEquity();

    return (
      averageUnleveredBeta *
      (
        1 +
        (1 - taxRate / 100) *
        debtEquity
      )
    );
  };


  // Equity Risk Premium
  const getEquityRiskPremium = () => {

    const marketRiskPremium =
      Number(
        formData.corporateFinancialData?.drivers?.wacc
          ?.marketRiskPremium
      ) || 0;

    const leveredBeta =
      getLeveredBeta4();

    return (
      marketRiskPremium *
      leveredBeta
    );
  };


  // Cost of Equity
  const getCostOfEquity = () => {

    const riskFreeRate =
      Number(
        formData.corporateFinancialData?.drivers?.wacc
          ?.riskFreeRate
      ) || 0;

    const equityRiskPremium =
      getEquityRiskPremium();

    const countryRiskPremium =
      Number(
        formData.corporateFinancialData?.drivers?.wacc
          ?.countryRiskPremium
      ) || 0;

    return (
      riskFreeRate +
      equityRiskPremium +
      countryRiskPremium
    );
  };


  // Total Capitalization
  const getTotalCapitalization = () => {
    const debt = getNum(
      formData.corporateFinancialData?.drivers?.wacc?.totalDebt
    );

    const equity = getNum(
      formData.corporateFinancialData?.drivers?.wacc?.marketCapitalization
    );

    if (debt === 0 && equity === 0) {
      return 0;
    }

    return debt + equity;
  };


  // Current Debt Weight
  const getCurrentDebtWeight = () => {
    const debt = getNum(
      formData.corporateFinancialData?.drivers?.wacc?.totalDebt
    );

    const totalCapital = getTotalCapitalization();

    if (totalCapital === 0) {
      return 0;
    }

    return (debt / totalCapital) * 100;
  };

  // Current Equity Weight
  const getCurrentEquityWeight = () => {
    const equity = getNum(
      formData.corporateFinancialData?.drivers?.wacc?.marketCapitalization
    );

    const totalCapital = getTotalCapitalization();

    if (totalCapital === 0) {
      return 0;
    }

    return (equity / totalCapital) * 100;
  };


  // Target Debt Weight
  const getTargetDebtWeight = () => {
    const value =
      formData.corporateFinancialData?.drivers?.wacc?.targetDebtRatio;

    if (value === "" || value === undefined || value === null) {
      return 0;
    }

    return Number(value) || 0;
  };


  // Target Equity Weight
  const getTargetEquityWeight = () => {
    const targetDebt = getTargetDebtWeight();

    if (targetDebt === 0) {
      return 0;
    }

    return 100 - targetDebt;
  };


  // Current Debt / Equity
  const getCurrentDebtEquityPercent = () => {
    const debt = getNum(
      formData.corporateFinancialData?.drivers?.wacc?.totalDebt
    );

    const equity = getNum(
      formData.corporateFinancialData?.drivers?.wacc?.marketCapitalization
    );

    if (equity === 0) {
      return 0;
    }

    return (debt / equity) * 100;
  };


  // Target Debt / Equity
  const getTargetDebtEquity = () => {
    const targetDebt = getTargetDebtWeight();

    const targetEquity = getTargetEquityWeight();

    if (targetEquity === 0) {
      return 0;
    }

    return (targetDebt / targetEquity) * 100;
  };


  // After-Tax Cost of Debt
  const getAfterTaxCostOfDebt = () => {

    const preTaxCostOfDebt =
      Number(
        formData.corporateFinancialData?.drivers?.wacc
          ?.preTaxCostOfDebt
      ) || 0;

    const taxRate =
      Number(
        formData.corporateFinancialData?.drivers?.wacc
          ?.taxRate
      ) || 0;

    return (
      preTaxCostOfDebt *
      (1 - taxRate / 100)
    );
  };


  // WACC
  const getWACC = () => {

    const targetDebtWeight =
      getTargetDebtWeight() / 100;

    const targetEquityWeight =
      getTargetEquityWeight() / 100;

    const afterTaxCostOfDebt =
      getAfterTaxCostOfDebt();

    const costOfEquity =
      getCostOfEquity();

    return (
      targetDebtWeight * afterTaxCostOfDebt +
      targetEquityWeight * costOfEquity
    );
  };


  // Numeric-only handler
  const handleWaccNumericChange = (
    field,
    value
  ) => {

    if (!/^\d*\.?\d*$/.test(value)) {
      return;
    }

    handleSingleValueChange(
      "drivers",
      "wacc",
      field,
      value
    );
  };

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
  // STEP 3 CALCULATION HELPERS
  // ============================================================

  const getSelectedCase = () => {
    const switchValue =
      formData.corporateFinancialData?.drivers?.driverSwitch;

    if (switchValue === "1") return "best";
    if (switchValue === "3") return "worst";

    return "base";
  };


  // ============================================================
  // SALES VOLUME DRIVER
  // ============================================================

  const getSelectedSalesVolumeGrowth = (year) => {
    const selectedCase = getSelectedCase();

    return getNum(
      formData.corporateFinancialData?.drivers
        ?.salesVolumeGrowth?.[selectedCase]?.[year]
    );
  };


  // ============================================================
  // PRICING DRIVER
  // ============================================================

  const getSelectedPricingIncrease = (year) => {
    const selectedCase = getSelectedCase();

    return getNum(
      formData.corporateFinancialData?.drivers
        ?.pricingIncreases?.[selectedCase]?.[year]
    );
  };


  // ============================================================
  // SALES VOLUME GROWTH
  //
  // 2021A = blank
  // 2022A = calculated from actual volumes
  // 2023A onward = selected Step 2 driver
  // ============================================================

  const getSalesVolumeGrowth = (year) => {
    const yearIndex = ALL_MODEL_YEARS.indexOf(year);

    if (yearIndex === -1) return null;

    // 2021A has no previous year
    if (yearIndex === 0) {
      return null;
    }

    const previousYear =
      ALL_MODEL_YEARS[yearIndex - 1];

    // 2022A = actual historical growth
    if (yearIndex === 1) {
      const previousVolume =
        getNum(
          formData.corporateFinancialData.revenue
            ?.salesVolumePerDay?.[previousYear]
        );

      const currentVolume =
        getNum(
          formData.corporateFinancialData.revenue
            ?.salesVolumePerDay?.[year]
        );

      if (previousVolume === 0) {
        return null;
      }

      return (
        (currentVolume / previousVolume - 1) * 100
      );
    }

    // 2023A onward = selected driver
    return getSelectedSalesVolumeGrowth(year);
  };


  // ============================================================
  // SALES VOLUME PER DAY
  //
  // 2021A = manual
  // 2022A = manual
  // 2023A onward = previous year × (1 + growth)
  // ============================================================

  const getSalesVolumePerDay = (year) => {
    const yearIndex =
      ALL_MODEL_YEARS.indexOf(year);

    if (yearIndex === -1) {
      return 0;
    }

    // 2021A and 2022A are historical inputs
    if (yearIndex <= 1) {
      return getNum(
        formData.corporateFinancialData.revenue
          ?.salesVolumePerDay?.[year]
      );
    }

    const previousYear =
      ALL_MODEL_YEARS[yearIndex - 1];

    const previousVolume =
      getSalesVolumePerDay(previousYear);

    const growth =
      getSelectedSalesVolumeGrowth(year);

    return (
      previousVolume *
      (1 + growth / 100)
    );
  };


  // ============================================================
  // SALES VOLUME IN UNITS
  //
  // Sales Volume/Day × Days in Period
  // ============================================================

  const getSalesVolumeUnits = (year) => {
    const days =
      getNum(
        formData.corporateFinancialData.revenue
          ?.daysInPeriod?.[year]
      ) || 365;

    return (
      getSalesVolumePerDay(year) *
      days
    );
  };


  // ============================================================
  // PRICING INCREASE
  //
  // 2021A = blank
  // 2022A = actual price growth
  // 2023A = actual price growth
  // 2024F onward = selected Step 2 driver
  // ============================================================

  // ============================================================
  // PRICING INCREASE
  //
  // 2021A = blank
  // 2022A = calculated from actual 2021A and 2022A prices
  // 2023A onward = selected Step 2 pricing driver
  // ============================================================

  const getPricingIncrease = (year) => {
    const yearIndex = ALL_MODEL_YEARS.indexOf(year);

    if (yearIndex === -1) {
      return null;
    }

    // 2021A has no previous year
    if (yearIndex === 0) {
      return null;
    }

    const previousYear = ALL_MODEL_YEARS[yearIndex - 1];

    // 2022A = actual historical pricing growth
    if (yearIndex === 1) {
      const previousPrice =
        getNum(
          formData.corporateFinancialData.revenue
            ?.unitPrice?.[previousYear]
        );

      const currentPrice =
        getNum(
          formData.corporateFinancialData.revenue
            ?.unitPrice?.[year]
        );

      if (
        previousPrice === 0 ||
        currentPrice === 0
      ) {
        return null;
      }

      return (
        (currentPrice / previousPrice - 1) * 100
      );
    }

    // 2023A onward = selected Step 2 pricing driver
    return getSelectedPricingIncrease(year);
  };




  const getUnitPrice = (year) => {
    const yearIndex = ALL_MODEL_YEARS.indexOf(year);

    if (yearIndex === -1) {
      return 0;
    }

    // ONLY 2021A and 2022A are user inputs
    if (yearIndex <= 1) {
      return getNum(
        formData.corporateFinancialData.revenue
          ?.unitPrice?.[year]
      );
    }

    // 2023A onward is automatically calculated
    const previousYear =
      ALL_MODEL_YEARS[yearIndex - 1];

    const previousPrice =
      getUnitPrice(previousYear);

    const pricingIncrease =
      getSelectedPricingIncrease(year);

    return (
      previousPrice *
      (1 + pricingIncrease / 100)
    );
  };
  // Sales Volume × Unit Price
  // Result shown in USD thousands
  // ============================================================

  const getRevenue = (year) => {
    const units =
      getSalesVolumeUnits(year);

    const price =
      getUnitPrice(year);

    return (
      (units * price) / 1000
    );
  };


  // ============================================================
  // COGS
  // ============================================================



  const getCOGS = (year) => {
    const variableCosts =
      getVariableCostTotalAll(year);

    const fixedCosts =
      getFixedCostTotal(year);

    return variableCosts + fixedCosts;
  };


  // ============================================================
  // GLOBAL REVENUE INPUT
  // ============================================================

  const handleGlobalRevenueInputChange = (
    field,
    value
  ) => {
    if (value !== "" && !/^\d*\.?\d*$/.test(value)) {
      return;
    }

    if (
      value !== "" &&
      (value.match(/\./g) || []).length > 1
    ) {
      return;
    }

    setFormData((prev) => {
      const updated = {
        ...prev,
        corporateFinancialData: {
          ...prev.corporateFinancialData,

          revenue: {
            ...prev.corporateFinancialData.revenue
          },

          drivers: {
            ...prev.corporateFinancialData.drivers,

            otherInputs: {
              ...prev.corporateFinancialData.drivers
                .otherInputs
            }
          }
        }
      };

      // ========================================================
      // DAYS IN PERIOD
      // ========================================================

      if (field === "daysInPeriod") {
        updated.corporateFinancialData.revenue.daysInPeriod =
          Object.fromEntries(
            ALL_MODEL_YEARS.map((year) => [
              year,
              value
            ])
          );

        updated.corporateFinancialData.workingCapital.daysInPeriod =
          Object.fromEntries(
            ALL_MODEL_YEARS.map((year) => [
              year,
              value
            ])
          );
      }

      // ========================================================
      // PLANT CAPACITY
      // ========================================================

      if (field === "plantCapacity") {
        updated.corporateFinancialData.revenue.plantCapacity =
          Object.fromEntries(
            ALL_MODEL_YEARS.map((year) => [
              year,
              value
            ])
          );

        updated.corporateFinancialData.drivers.otherInputs.plantCapacity =
          value;
      }

      return updated;
    });
  };


  // ============================================================
  // REVENUE NUMERIC INPUT
  // ============================================================

  const renderRevenueNumericInput = (
    section,
    field,
    year,
    maxValue = null
  ) => {
    const currentValue =
      formData.corporateFinancialData
        ?.revenue?.[field]?.[year] ?? "";

    const handleNumericChange = (e) => {
      const value = e.target.value;

      if (value === "") {
        handleSingleValueChange(
          "revenue",
          field,
          year,
          ""
        );
        return;
      }

      if (!/^\d*\.?\d*$/.test(value)) {
        return;
      }

      if (
        (value.match(/\./g) || []).length > 1
      ) {
        return;
      }

      if (maxValue !== null) {
        const numericValue = Number(value);

        if (
          !Number.isNaN(numericValue) &&
          numericValue > maxValue
        ) {
          return;
        }
      }

      handleSingleValueChange(
        "revenue",
        field,
        year,
        value
      );
    };

    return (
      <td
        key={`revenue-${field}-${year}`}
        className="px-2 py-2"
      >
        <input
          type="text"
          inputMode="decimal"
          value={currentValue}
          onChange={handleNumericChange}
          className="w-full px-2 py-1 border rounded text-sm text-center"
          placeholder="0"
        />
      </td>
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



  const handlePercentageChange = (
    section,
    subsection,
    key,
    year,
    value
  ) => {
    // Only numbers and decimal point allowed
    if (!/^\d*\.?\d*$/.test(value)) {
      return;
    }

    // Only one decimal point allowed
    if ((value.match(/\./g) || []).length > 1) {
      return;
    }

    setFormData((prev) => {
      const updated = structuredClone(prev);

      if (year !== undefined) {

        // Step 4 - Costs Inflation
        if (
          section === "costs" &&
          subsection === null &&
          key === "inflation"
        ) {
          updated.corporateFinancialData.costs.inflation[year] =
            value;
        }

        // Step 2 - Sales Volume Growth / Pricing / Capex
        else if (
          subsection === "salesVolumeGrowth" ||
          subsection === "pricingIncreases" ||
          subsection === "capex"
        ) {
          if (
            !updated.corporateFinancialData.drivers[subsection][key]
          ) {
            updated.corporateFinancialData.drivers[subsection][key] = {};
          }

          updated.corporateFinancialData.drivers[subsection][key][year] =
            value;
        }

        // Step 2 - Drivers Inflation Rate
        else if (subsection === "inflationRate") {
          updated.corporateFinancialData.drivers.inflationRate[year] =
            value;
        }
      }

      return updated;
    });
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

    if (subsection === "salesVolumeGrowth") {
      value =
        formData.corporateFinancialData.drivers
          .salesVolumeGrowth?.[key]?.[year] ?? "";
    }

    else if (subsection === "pricingIncreases") {
      value =
        formData.corporateFinancialData.drivers
          .pricingIncreases?.[key]?.[year] ?? "";
    }

    else if (subsection === "inflationRate") {
      value =
        formData.corporateFinancialData.drivers
          .inflationRate?.[year] ?? "";
    }

    else if (
      section === "costs" &&
      subsection === null &&
      key === "inflation"
    ) {
      value =
        formData.corporateFinancialData.costs
          ?.inflation?.[year] ?? "";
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


  const renderSinglePercentageInput = (
    section,
    subsection,
    field
  ) => {
    const value =
      formData.corporateFinancialData?.[section]?.[subsection]?.[field] ?? "";

    return (
      <div className="relative">
        <input
          type="text"
          inputMode="decimal"
          value={value}
          onChange={(e) => {
            const newValue = e.target.value;

            if (!/^\d*\.?\d*$/.test(newValue)) {
              return;
            }

            handleSingleValueChange(
              section,
              subsection,
              field,
              newValue
            );
          }}
          className="w-full px-3 py-2 pr-7 border rounded text-sm text-center"
          placeholder="Enter value"
        />

        <span className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-500 text-xs pointer-events-none">
          %
        </span>
      </div>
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



  const validateStep = () => {

    // ============================================================
    // STEP 1 - COMPANY
    // ============================================================
    if (step === 1) {

      if (
        !formData.companyPAN ||
        !formData.companyPAN.match(
          /^[A-Z]{5}[0-9]{4}[A-Z]{1}$/
        )
      ) {
        toast.error("Please enter a valid Company PAN");
        return false;
      }

      if (
        !formData.cinNumber ||
        !formData.cinNumber.trim()
      ) {
        toast.error("CIN is required");
        return false;
      }

      if (
        !formData.companyAddress ||
        !formData.companyAddress.trim()
      ) {
        toast.error("Company Address is required");
        return false;
      }
    }


    // ============================================================
    // STEP 2 - DRIVERS
    // ============================================================
    if (step === 2) {

      const drivers =
        formData.corporateFinancialData?.drivers;

      const wacc =
        drivers?.wacc;

      const otherInputs =
        drivers?.otherInputs;

      const waccPeers =
        drivers?.waccPeers || [];


      // ----------------------------------------------------------
      // DRIVER SWITCH
      // ----------------------------------------------------------
      if (
        drivers?.driverSwitch === "" ||
        drivers?.driverSwitch === undefined ||
        drivers?.driverSwitch === null
      ) {
        toast.error("Please select a Driver Case");
        return false;
      }


      // ----------------------------------------------------------
      // SALES VOLUME GROWTH
      // ----------------------------------------------------------
      const cases = ["best", "base", "worst"];

      for (const caseType of cases) {

        for (const year of VISIBLE_YEARS) {

          const value =
            drivers?.salesVolumeGrowth?.[caseType]?.[year];

          if (
            value === "" ||
            value === undefined ||
            value === null
          ) {
            toast.error(
              `Sales Volume Growth is required for ${caseType} Case - ${year}`
            );
            return false;
          }
        }
      }


      // ----------------------------------------------------------
      // PRICING INCREASES
      // ----------------------------------------------------------
      for (const caseType of cases) {

        for (const year of VISIBLE_YEARS) {

          const value =
            drivers?.pricingIncreases?.[caseType]?.[year];

          if (
            value === "" ||
            value === undefined ||
            value === null
          ) {
            toast.error(
              `Pricing Increase is required for ${caseType} Case - ${year}`
            );
            return false;
          }
        }
      }


      // ----------------------------------------------------------
      // CAPEX
      // ----------------------------------------------------------
      for (const caseType of cases) {

        for (const year of VISIBLE_YEARS) {

          const value =
            drivers?.capex?.[caseType]?.[year];

          if (
            value === "" ||
            value === undefined ||
            value === null
          ) {
            toast.error(
              `Capex is required for ${caseType} Case - ${year}`
            );
            return false;
          }
        }
      }


      // ----------------------------------------------------------
      // INFLATION RATE
      // ----------------------------------------------------------
      for (const year of VISIBLE_YEARS) {

        const value =
          drivers?.inflationRate?.[year];

        if (
          value === "" ||
          value === undefined ||
          value === null
        ) {
          toast.error(
            `Inflation Rate is required for ${year}`
          );
          return false;
        }
      }


      // ----------------------------------------------------------
      // WORKING CAPITAL DAYS
      // ----------------------------------------------------------
      for (const year of VISIBLE_YEARS) {

        const arDays =
          drivers?.workingCapital?.arDays?.[year];

        const inventoryDays =
          drivers?.workingCapital?.inventoryDays?.[year];

        const apDays =
          drivers?.workingCapital?.apDays?.[year];


        if (
          arDays === "" ||
          arDays === undefined ||
          arDays === null
        ) {
          toast.error(
            `AR Days is required for ${year}`
          );
          return false;
        }


        if (
          inventoryDays === "" ||
          inventoryDays === undefined ||
          inventoryDays === null
        ) {
          toast.error(
            `Inventory Days is required for ${year}`
          );
          return false;
        }


        if (
          apDays === "" ||
          apDays === undefined ||
          apDays === null
        ) {
          toast.error(
            `AP Days is required for ${year}`
          );
          return false;
        }
      }


      // ==========================================================
      // WACC INPUTS
      // ==========================================================

      const waccFields = [
        ["riskFreeRate", "Risk Free Rate"],
        ["marketRiskPremium", "Market Risk Premium"],
        ["countryRiskPremium", "Country Risk Premium"],
        ["preTaxCostOfDebt", "Pre-Tax Cost of Debt"],
        ["taxRate", "Tax Rate"],
        ["targetDebtRatio", "Target Debt Ratio"],
        ["totalDebt", "Total Debt"],
        ["marketCapitalization", "Market Capitalization"]
      ];


      for (const [field, label] of waccFields) {

        const value =
          wacc?.[field];

        if (
          value === "" ||
          value === undefined ||
          value === null
        ) {
          toast.error(
            `${label} is required`
          );
          return false;
        }
      }


      // ==========================================================
      // WACC PEER VALIDATION
      // ==========================================================

      for (let i = 0; i < waccPeers.length; i++) {

        const peer = waccPeers[i];


        // NAME
        if (!peer.name?.trim()) {

          toast.error(
            `WACC Peer ${i + 1}: Name is required`
          );

          return false;
        }


        // REGION
        if (!peer.region?.trim()) {

          toast.error(
            `WACC Peer ${i + 1}: Region is required`
          );

          return false;
        }


        // DEBT
        if (
          peer.debt === "" ||
          peer.debt === undefined ||
          peer.debt === null
        ) {

          toast.error(
            `WACC Peer ${i + 1}: Debt is required`
          );

          return false;
        }


        // EQUITY
        if (
          peer.equity === "" ||
          peer.equity === undefined ||
          peer.equity === null
        ) {

          toast.error(
            `WACC Peer ${i + 1}: Equity is required`
          );

          return false;
        }


        // AVERAGE TAX RATE
        if (
          peer.taxRate === "" ||
          peer.taxRate === undefined ||
          peer.taxRate === null
        ) {

          toast.error(
            `WACC Peer ${i + 1}: Average Tax Rate is required`
          );

          return false;
        }


        // LEVERED BETA
        if (
          peer.leveredBeta === "" ||
          peer.leveredBeta === undefined ||
          peer.leveredBeta === null
        ) {

          toast.error(
            `WACC Peer ${i + 1}: Levered Beta is required`
          );

          return false;
        }
      }


      // ==========================================================
      // OTHER INPUTS
      // ==========================================================

      const otherFields = [
        ["plantCapacity", "Plant Capacity"],
        ["interestExpense", "Interest Expense"],
        ["terminalGrowthRate", "Terminal Growth Rate"],
        ["terminalEbitdaMultiple", "Terminal EBITDA Multiple"],
        ["sharesOutstanding", "Shares Outstanding"],
        ["currentStockPrice", "Current Stock Price"],
        ["netDebt", "Net Debt"]
      ];


      for (const [field, label] of otherFields) {

        const value =
          otherInputs?.[field];

        if (
          value === "" ||
          value === undefined ||
          value === null
        ) {

          toast.error(
            `${label} is required`
          );

          return false;
        }
      }
    }


    // ============================================================
    // STEP 3 - REVENUE
    // ============================================================
    if (step === 3) {

      const revenue =
        formData.corporateFinancialData?.revenue;


      // Days in Period
      for (const year of VISIBLE_YEARS) {

        const days =
          revenue?.daysInPeriod?.[year];

        if (
          days === "" ||
          days === undefined ||
          days === null
        ) {
          toast.error(
            `Days in Period is required for ${year}`
          );
          return false;
        }
      }


      const historicalYears =
        ALL_MODEL_YEARS.slice(0, 2);


      for (const year of historicalYears) {

        const salesVolume =
          revenue?.salesVolumePerDay?.[year];

        if (
          salesVolume === "" ||
          salesVolume === undefined ||
          salesVolume === null
        ) {
          toast.error(
            `Sales Volume per Day is required for ${year}`
          );
          return false;
        }


        const unitPrice =
          revenue?.unitPrice?.[year];

        if (
          unitPrice === "" ||
          unitPrice === undefined ||
          unitPrice === null
        ) {
          toast.error(
            `Unit Price is required for ${year}`
          );
          return false;
        }
      }
    }


    // ============================================================
    // STEP 4 - COSTS
    // ============================================================
    if (step === 4) {

      const costs =
        formData.corporateFinancialData?.costs;

      const historicalYears =
        ALL_MODEL_YEARS.slice(0, 2);


      // COST INFLATION
      for (const year of historicalYears) {

        const value =
          costs?.inflation?.[year];

        if (
          value === "" ||
          value === undefined ||
          value === null
        ) {
          toast.error(
            `Cost Inflation is required for ${year}`
          );
          return false;
        }
      }


      // VARIABLE COSTS
      const variableItems = [
        ["materials", "Materials"],
        ["packaging", "Packaging"],
        ["transportation", "Transportation"]
      ];


      for (const year of historicalYears) {

        for (const [item, label] of variableItems) {

          const value =
            costs?.variable?.[item]?.[year];

          if (
            value === "" ||
            value === undefined ||
            value === null
          ) {
            toast.error(
              `${label} cost is required for ${year}`
            );
            return false;
          }
        }
      }


      // FIXED COSTS
      const fixedItems = [
        ["labor", "Labor"],
        ["utilities", "Utilities"],
        ["insurance", "Insurance"]
      ];


      for (const year of historicalYears) {

        for (const [item, label] of fixedItems) {

          const value =
            costs?.fixed?.[item]?.[year];

          if (
            value === "" ||
            value === undefined ||
            value === null
          ) {
            toast.error(
              `${label} cost is required for ${year}`
            );
            return false;
          }
        }
      }
    }


    // ============================================================
    // STEP 5 - INCOME STATEMENT
    // ============================================================
    if (step === 5) {

      const incomeStatement =
        formData.corporateFinancialData?.incomeStatement;

      const historicalYears =
        ALL_MODEL_YEARS.slice(0, 2);


      const fields = [
        ["sgna", "SG&A"],
        ["other", "Other"],
        ["depreciation", "Depreciation"],
        ["interest", "Interest"],
        ["currentTax", "Current Tax"],
        ["deferredTax", "Deferred Tax"]
      ];


      for (const year of historicalYears) {

        for (const [field, label] of fields) {

          const value =
            incomeStatement?.[field]?.[year];

          if (
            value === "" ||
            value === undefined ||
            value === null
          ) {
            toast.error(
              `${label} is required for ${year}`
            );
            return false;
          }
        }
      }
    }


    // ============================================================
    // STEP 6 - WORKING CAPITAL
    // ============================================================
    if (step === 6) {

      const workingCapital =
        formData.corporateFinancialData?.workingCapital;


      // Days in Period is manual
      for (const year of VISIBLE_YEARS) {

        const days =
          workingCapital?.daysInPeriod?.[year];

        if (
          days === "" ||
          days === undefined ||
          days === null
        ) {
          toast.error(
            `Days in Period is required for ${year}`
          );
          return false;
        }
      }


      // AR Days, Inventory Days and AP Days
      // come automatically from Step 2.
      // Therefore DO NOT validate them here.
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





  // ===============================
  // STEP 4 - COST SCHEDULE HELPERS
  // ===============================

  // Sales Volume comes directly from Step 3
  const getCostScheduleSalesVolume = (year) => {
    return getSalesVolumeUnits(year);
  };


  const getCostScheduleInflation = (year) => {
    const yearIndex = ALL_MODEL_YEARS.indexOf(year);

    if (yearIndex === -1) return 0;


    if (yearIndex <= 1) {
      return getNum(
        formData.corporateFinancialData?.costs
          ?.inflation?.[year]
      );
    }

    return getNum(
      formData.corporateFinancialData?.drivers
        ?.inflationRate?.[year]
    );
  };

  const renderCostInflationInput = (year) => {
    const currentValue =
      formData.corporateFinancialData?.costs?.inflation?.[year] ?? "";

    const handleInflationChange = (e) => {
      const value = e.target.value;

      // Allow blank
      if (value === "") {
        handleCellChange(
          "costs",
          null,
          "inflation",
          year,
          ""
        );
        return;
      }

      // Only numbers and decimal
      if (!/^\d*\.?\d*$/.test(value)) return;

      // Only one decimal point
      if ((value.match(/\./g) || []).length > 1) return;

      // Maximum 100%
      const numericValue = Number(value);

      if (
        !Number.isNaN(numericValue) &&
        numericValue > 100
      ) {
        return;
      }

      handleCellChange(
        "costs",
        null,
        "inflation",
        year,
        value
      );
    };

    return (
      <td
        key={`cost-inflation-${year}`}
        className="px-2 py-2"
      >
        <input
          type="text"
          inputMode="decimal"
          value={currentValue}
          onChange={handleInflationChange}
          className="w-full px-2 py-1 border rounded text-sm text-center"
          placeholder="0"
        />
      </td>
    );
  };


  // ==========================================
  // VARIABLE COSTS - STEP 4
  // ==========================================

  // Get inflation used by Cost Schedule
  const getCostInflation = (year) => {
    const yearIndex = ALL_MODEL_YEARS.indexOf(year);

    if (yearIndex === -1) return 0;

    // 2021A and 2022A = user input
    if (yearIndex <= 1) {
      return getNum(
        formData.corporateFinancialData?.costs
          ?.inflation?.[year]
      );
    }

    // 2023A onward = Step 2 Drivers
    return getNum(
      formData.corporateFinancialData?.drivers
        ?.inflationRate?.[year]
    );
  };


  // Get individual variable cost per unit
  const getVariableCostPerUnitByItem = (item, year) => {
    const yearIndex = ALL_MODEL_YEARS.indexOf(year);

    if (yearIndex === -1) return 0;

    // ------------------------------------------
    // 2021A & 2022A = USER INPUT
    // ------------------------------------------
    if (yearIndex <= 1) {
      return getNum(
        formData.corporateFinancialData?.costs
          ?.variable?.[item]?.[year]
      );
    }

    // ------------------------------------------
    // 2023A onward = AUTO CALCULATED
    // Previous year value × (1 + inflation)
    // ------------------------------------------
    const previousYear =
      ALL_MODEL_YEARS[yearIndex - 1];

    const previousValue =
      getVariableCostPerUnitByItem(
        item,
        previousYear
      );

    const inflation =
      getCostInflation(year);

    return previousValue * (1 + inflation / 100);
  };


  // Total variable cost per unit
  const getVariableCostPerUnit = (year) => {
    const materials =
      getVariableCostPerUnitByItem(
        'materials',
        year
      );

    const packaging =
      getVariableCostPerUnitByItem(
        'packaging',
        year
      );

    const transportation =
      getVariableCostPerUnitByItem(
        'transportation',
        year
      );

    return (
      materials +
      packaging +
      transportation
    );
  };


  // Total variable cost for each item
  const getVariableCostTotal = (item, year) => {
    const costPerUnit =
      getVariableCostPerUnitByItem(
        item,
        year
      );

    const salesVolume =
      getSalesVolumeUnits(year);

    return (
      costPerUnit * salesVolume
    ) / 1000;
  };


  // Total variable costs
  const getVariableCostTotalAll = (year) => {
    return (
      getVariableCostTotal('materials', year) +
      getVariableCostTotal('packaging', year) +
      getVariableCostTotal('transportation', year)
    );
  };

  // ==========================================
  // FIXED COSTS - STEP 4
  // ==========================================

  // Get individual fixed cost total
  // 2021A & 2022A = user input
  // 2023A onward = previous year × (1 + inflation)
  const getFixedCostByItem = (item, year) => {
    const yearIndex = ALL_MODEL_YEARS.indexOf(year);

    if (yearIndex === -1) return 0;

    // 2021A and 2022A = USER INPUT
    if (yearIndex <= 1) {
      return getNum(
        formData.corporateFinancialData?.costs
          ?.fixed?.[item]?.[year]
      );
    }

    // 2023A onward = AUTO CALCULATION
    const previousYear =
      ALL_MODEL_YEARS[yearIndex - 1];

    const previousValue =
      getFixedCostByItem(item, previousYear);

    const inflation =
      getCostInflation(year);

    return previousValue * (1 + inflation / 100);
  };


  // Total fixed costs for a year
  const getFixedCostTotal = (year) => {
    const labor =
      getFixedCostByItem('labor', year);

    const utilities =
      getFixedCostByItem('utilities', year);

    const insurance =
      getFixedCostByItem('insurance', year);

    return labor + utilities + insurance;
  };


  // Fixed cost per unit
  // Lower table value × 1000 / Sales Volume
  const getFixedCostPerUnit = (item, year) => {
    const fixedCost =
      getFixedCostByItem(item, year);

    const salesVolume =
      getSalesVolumeUnits(year);

    return salesVolume > 0
      ? (fixedCost * 1000) / salesVolume
      : 0;
  };


  // Total fixed cost per unit
  const getFixedCostTotalPerUnit = (year) => {
    return (
      getFixedCostPerUnit('labor', year) +
      getFixedCostPerUnit('utilities', year) +
      getFixedCostPerUnit('insurance', year)
    );
  };


  // step 5 helpers fucntions /

  const getSGNA = (year) => {
    const yearIndex = ALL_MODEL_YEARS.indexOf(year);

    if (yearIndex === -1) return 0;

    // 2021A and 2022A = user input
    if (yearIndex <= 1) {
      return getNum(
        formData.corporateFinancialData
          ?.incomeStatement
          ?.sgna?.[year]
      );
    }

    // 2023F onward = previous year × (1 + inflation)
    const previousYear =
      ALL_MODEL_YEARS[yearIndex - 1];

    const previousSGNA =
      getSGNA(previousYear);

    const inflation =
      getNum(
        formData.corporateFinancialData
          ?.drivers
          ?.inflationRate?.[year]
      );

    return previousSGNA * (1 + inflation / 100);
  };


  const getOther = (year) => {
    const yearIndex = ALL_MODEL_YEARS.indexOf(year);

    if (yearIndex === -1) return 0;

    // 2021A and 2022A = user input
    if (yearIndex <= 1) {
      return getNum(
        formData.corporateFinancialData
          ?.incomeStatement
          ?.other?.[year]
      );
    }

    // 2023F onward = previous year × (1 + inflation)
    const previousYear =
      ALL_MODEL_YEARS[yearIndex - 1];

    const previousOther =
      getOther(previousYear);

    const inflation =
      getNum(
        formData.corporateFinancialData
          ?.drivers
          ?.inflationRate?.[year]
      );

    return previousOther * (1 + inflation / 100);
  };


  const getInterest = (year) => {
    const yearIndex = ALL_MODEL_YEARS.indexOf(year);

    if (yearIndex === -1) return 0;

    // 2021A and 2022A = user input
    if (yearIndex <= 1) {
      return getNum(
        formData.corporateFinancialData
          ?.incomeStatement
          ?.interest?.[year]
      );
    }

    // 2023F onward = Step 2 Interest Expense
    return getNum(
      formData.corporateFinancialData
        ?.drivers
        ?.otherInputs
        ?.interestExpense
    );
  };

  const getDepreciation = (year) => {
    return getNum(
      formData.corporateFinancialData
        ?.incomeStatement
        ?.depreciation?.[year]
    );
  };

  const getCurrentTax = (year) => {
    return getNum(
      formData.corporateFinancialData
        ?.incomeStatement
        ?.currentTax?.[year]
    );
  };

  const getDeferredTax = (year) => {
    return getNum(
      formData.corporateFinancialData
        ?.incomeStatement
        ?.deferredTax?.[year]
    );
  };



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
                    placeholder="Add Any Social Link of Company "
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
                  <TrendingUp size={24} className="text-[#4D5324]" />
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
                    <option value="1">1 - Best</option>
                    <option value="2">2 - Base</option>
                    <option value="3">3 - Worst</option>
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


                      {["best", "base", "worst"].map((caseType) => (

                        <tr key={caseType} className="border-t">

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

                      ))}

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


                      {["best", "base", "worst"].map((caseType) => (

                        <tr key={caseType} className="border-t">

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

                      ))}

                    </tbody>

                  </table>

                </div>


                {/* =========================================================
        CAPITAL EXPENDITURE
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


                      {["best", "base", "worst"].map((caseType) => (

                        <tr key={caseType} className="border-t">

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

                      ))}

                    </tbody>

                  </table>

                </div>


                {/* =========================================================
        INFLATION RATE
    ========================================================= */}

                <div className="overflow-x-auto">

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

                        {VISIBLE_YEARS.map((y) => {

                          const inflationValue =
                            formData.corporateFinancialData?.drivers
                              ?.inflationRate?.[y] ?? "";

                          return (
                            <td key={y} className="px-2 py-2">

                              <div className="relative">

                                <input
                                  type="text"
                                  inputMode="decimal"
                                  value={inflationValue}
                                  onChange={(e) => {

                                    let value = e.target.value;

                                    if (value === "") {
                                      handleSingleValueChange(
                                        "drivers",
                                        "inflationRate",
                                        y,
                                        ""
                                      );
                                      return;
                                    }

                                    value = value.replace(/%/g, "");

                                    if (!/^\d*\.?\d*$/.test(value)) {
                                      return;
                                    }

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

                        <tr key={item} className="border-t">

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
        WACC ANALYSIS
    ========================================================= */}

                <div className="border-t pt-4">

                  <h3 className="font-bold text-sm mb-4">
                    WACC Analysis
                  </h3>


                  {/* =========================================================
          WACC PEER COMPARISON
      ========================================================= */}

                  <div className="overflow-x-auto mb-6">

                    <h4 className="font-bold text-sm mb-2">
                      WACC Peer Comparison
                    </h4>

                    <table className="w-full min-w-[1200px] border-collapse">

                      <thead>

                        <tr className="border-b border-[#4D5324]">

                          <th className="px-2 py-2 text-xs font-semibold text-left">
                            Name
                          </th>

                          <th className="px-2 py-2 text-xs font-semibold text-left">
                            Region
                          </th>

                          <th className="px-2 py-2 text-xs font-semibold text-center">
                            Debt
                          </th>

                          <th className="px-2 py-2 text-xs font-semibold text-center">
                            Equity
                          </th>

                          <th className="px-2 py-2 text-xs font-semibold text-center">
                            Average Tax Rate
                          </th>

                          <th className="px-2 py-2 text-xs font-semibold text-center">
                            Debt / Equity
                          </th>

                          <th className="px-2 py-2 text-xs font-semibold text-center">
                            Debt / Capital
                          </th>

                          <th className="px-2 py-2 text-xs font-semibold text-center">
                            Levered Beta
                          </th>

                          <th className="px-2 py-2 text-xs font-semibold text-center">
                            Unlevered Beta
                          </th>

                        </tr>

                      </thead>


                      <tbody>

                        {formData.corporateFinancialData?.drivers?.waccPeers?.map(
                          (peer, index) => {

                            const debt = Number(peer.debt) || 0;
                            const equity = Number(peer.equity) || 0;
                            const taxRate = Number(peer.taxRate) || 0;
                            const leveredBeta = Number(peer.leveredBeta) || 0;

                            const debtEquity =
                              equity !== 0
                                ? (debt / equity) * 100
                                : 0;

                            const debtCapital =
                              debt + equity !== 0
                                ? (debt / (debt + equity)) * 100
                                : 0;

                            const unleveredBeta =
                              equity !== 0
                                ? leveredBeta /
                                (
                                  1 +
                                  (1 - taxRate / 100) *
                                  (debt / equity)
                                )
                                : 0;

                            const updatePeer = (field, value) => {

                              setFormData((prev) => {

                                const updated = structuredClone(prev);

                                updated
                                  .corporateFinancialData
                                  .drivers
                                  .waccPeers[index][field] = value;

                                return updated;

                              });

                            };

                            return (

                              <tr
                                key={index}
                                className="border-t"
                              >

                                <td className="px-2 py-2">

                                  <input
                                    type="text"
                                    value={peer.name}
                                    onChange={(e) =>
                                      updatePeer(
                                        "name",
                                        e.target.value
                                      )
                                    }
                                    className="w-full min-w-[150px] px-2 py-1.5 border rounded text-sm"
                                    placeholder="Company name"
                                  />

                                </td>


                                <td className="px-2 py-2">

                                  <input
                                    type="text"
                                    value={peer.region}
                                    onChange={(e) =>
                                      updatePeer(
                                        "region",
                                        e.target.value
                                      )
                                    }
                                    className="w-full min-w-[120px] px-2 py-1.5 border rounded text-sm"
                                    placeholder="Region"
                                  />

                                </td>


                                <td className="px-2 py-2">

                                  <input
                                    type="text"
                                    inputMode="decimal"
                                    value={peer.debt}
                                    onChange={(e) => {

                                      const value = e.target.value;

                                      if (!/^\d*\.?\d*$/.test(value)) {
                                        return;
                                      }

                                      updatePeer("debt", value);

                                    }}
                                    className="w-full min-w-[110px] px-2 py-1.5 border rounded text-sm text-center"
                                    placeholder="0"
                                  />

                                </td>


                                <td className="px-2 py-2">

                                  <input
                                    type="text"
                                    inputMode="decimal"
                                    value={peer.equity}
                                    onChange={(e) => {

                                      const value = e.target.value;

                                      if (!/^\d*\.?\d*$/.test(value)) {
                                        return;
                                      }

                                      updatePeer("equity", value);

                                    }}
                                    className="w-full min-w-[110px] px-2 py-1.5 border rounded text-sm text-center"
                                    placeholder="0"
                                  />

                                </td>


                                <td className="px-2 py-2">

                                  <div className="relative">

                                    <input
                                      type="text"
                                      inputMode="decimal"
                                      value={peer.taxRate}
                                      onChange={(e) => {

                                        const value = e.target.value;

                                        if (!/^\d*\.?\d*$/.test(value)) {
                                          return;
                                        }

                                        updatePeer(
                                          "taxRate",
                                          value
                                        );

                                      }}
                                      className="w-full min-w-[110px] px-2 py-1.5 pr-7 border rounded text-sm text-center"
                                      placeholder="0"
                                    />

                                    <span className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-500 text-xs">
                                      %
                                    </span>

                                  </div>

                                </td>


                                {/* CALCULATED */}

                                <td className="px-2 py-2">

                                  <div className="px-2 py-1.5 bg-[#F5F5F5] border border-dashed rounded text-sm text-center font-medium italic">

                                    {equity !== 0
                                      ? `${debtEquity.toFixed(2)}%`
                                      : "—"}

                                  </div>

                                </td>


                                {/* CALCULATED */}

                                <td className="px-2 py-2">

                                  <div className="px-2 py-1.5 bg-[#F5F5F5] border border-dashed rounded text-sm text-center font-medium italic">

                                    {debt + equity !== 0
                                      ? `${debtCapital.toFixed(2)}%`
                                      : "—"}

                                  </div>

                                </td>


                                {/* USER INPUT */}

                                <td className="px-2 py-2">

                                  <input
                                    type="text"
                                    inputMode="decimal"
                                    value={peer.leveredBeta}
                                    onChange={(e) => {

                                      const value = e.target.value;

                                      if (!/^\d*\.?\d*$/.test(value)) {
                                        return;
                                      }

                                      updatePeer(
                                        "leveredBeta",
                                        value
                                      );

                                    }}
                                    className="w-full min-w-[110px] px-2 py-1.5 border rounded text-sm text-center"
                                    placeholder="0"
                                  />

                                </td>


                                {/* CALCULATED */}

                                <td className="px-2 py-2">

                                  <div className="px-2 py-1.5 bg-[#F5F5F5] border border-dashed rounded text-sm text-center font-medium italic">

                                    {peer.leveredBeta !== "" &&
                                      peer.debt !== "" &&
                                      peer.equity !== "" &&
                                      peer.taxRate !== ""
                                      ? unleveredBeta.toFixed(2)
                                      : "—"}

                                  </div>

                                </td>

                              </tr>

                            );

                          }
                        )}


                        {/* AVERAGE */}

                        <tr className="border-t-2 border-[#4D5324]">

                          <td colSpan={4} />

                          <td className="px-2 py-2 text-sm font-bold">
                            Average
                          </td>

                          <td className="px-2 py-2 text-sm font-semibold text-center">
                            {(() => {

                              const values =
                                getWaccPeers()
                                  .map((p) => {

                                    const debt =
                                      Number(p.debt) || 0;

                                    const equity =
                                      Number(p.equity) || 0;

                                    return equity !== 0
                                      ? (debt / equity) * 100
                                      : null;

                                  })
                                  .filter((v) => v !== null);

                              return values.length
                                ? `${(
                                  values.reduce(
                                    (a, b) => a + b,
                                    0
                                  ) / values.length
                                ).toFixed(2)}%`
                                : "—";

                            })()}
                          </td>

                          <td className="px-2 py-2 text-sm font-semibold text-center">
                            {(() => {

                              const values =
                                getWaccPeers()
                                  .map((p) => {

                                    const debt =
                                      Number(p.debt) || 0;

                                    const equity =
                                      Number(p.equity) || 0;

                                    return debt + equity !== 0
                                      ? (
                                        debt /
                                        (debt + equity)
                                      ) * 100
                                      : null;

                                  })
                                  .filter((v) => v !== null);

                              return values.length
                                ? `${(
                                  values.reduce(
                                    (a, b) => a + b,
                                    0
                                  ) / values.length
                                ).toFixed(2)}%`
                                : "—";

                            })()}
                          </td>

                          <td className="px-2 py-2 text-sm font-semibold text-center">
                            {(() => {

                              const values =
                                getWaccPeers()
                                  .map((p) =>
                                    Number(p.leveredBeta)
                                  )
                                  .filter(
                                    (v) => Number.isFinite(v)
                                  );

                              return values.length
                                ? (
                                  values.reduce(
                                    (a, b) => a + b,
                                    0
                                  ) / values.length
                                ).toFixed(2)
                                : "—";

                            })()}
                          </td>

                          <td className="px-2 py-2 text-sm font-semibold text-center">

                            {getAverageUnleveredBeta() !== 0
                              ? getAverageUnleveredBeta().toFixed(2)
                              : "—"}

                          </td>

                        </tr>


                        {/* MEDIAN */}

                        <tr>

                          <td colSpan={4} />

                          <td className="px-2 py-2 text-sm font-bold">
                            Median
                          </td>

                          <td className="px-2 py-2 text-sm font-semibold text-center">

                            {(() => {

                              const values =
                                getWaccPeers()
                                  .map((p) => {

                                    const debt =
                                      Number(p.debt) || 0;

                                    const equity =
                                      Number(p.equity) || 0;

                                    return equity !== 0
                                      ? (debt / equity) * 100
                                      : null;

                                  })
                                  .filter((v) => v !== null)
                                  .sort((a, b) => a - b);

                              if (!values.length) return "—";

                              const mid =
                                Math.floor(values.length / 2);

                              return values.length % 2
                                ? `${values[mid].toFixed(2)}%`
                                : `${(
                                  (
                                    values[mid - 1] +
                                    values[mid]
                                  ) / 2
                                ).toFixed(2)}%`;

                            })()}

                          </td>

                          <td className="px-2 py-2 text-sm font-semibold text-center">

                            {(() => {

                              const values =
                                getWaccPeers()
                                  .map((p) => {

                                    const debt =
                                      Number(p.debt) || 0;

                                    const equity =
                                      Number(p.equity) || 0;

                                    return debt + equity !== 0
                                      ? (
                                        debt /
                                        (debt + equity)
                                      ) * 100
                                      : null;

                                  })
                                  .filter((v) => v !== null)
                                  .sort((a, b) => a - b);

                              if (!values.length) return "—";

                              const mid =
                                Math.floor(values.length / 2);

                              return values.length % 2
                                ? `${values[mid].toFixed(2)}%`
                                : `${(
                                  (
                                    values[mid - 1] +
                                    values[mid]
                                  ) / 2
                                ).toFixed(2)}%`;

                            })()}

                          </td>

                          <td className="px-2 py-2 text-sm font-semibold text-center">

                            {(() => {

                              const values =
                                getWaccPeers()
                                  .map((p) =>
                                    Number(p.leveredBeta)
                                  )
                                  .filter(
                                    (v) => Number.isFinite(v)
                                  )
                                  .sort((a, b) => a - b);

                              if (!values.length) return "—";

                              const mid =
                                Math.floor(values.length / 2);

                              return values.length % 2
                                ? values[mid].toFixed(2)
                                : (
                                  (
                                    values[mid - 1] +
                                    values[mid]
                                  ) / 2
                                ).toFixed(2);

                            })()}

                          </td>

                          <td className="px-2 py-2 text-sm font-semibold text-center">

                            {(() => {

                              const values =
                                getWaccPeers()
                                  .map((p) => {

                                    const debt =
                                      Number(p.debt) || 0;

                                    const equity =
                                      Number(p.equity) || 0;

                                    const taxRate =
                                      Number(p.taxRate) || 0;

                                    const leveredBeta =
                                      Number(p.leveredBeta) || 0;

                                    if (
                                      equity === 0 ||
                                      p.leveredBeta === "" ||
                                      p.taxRate === ""
                                    ) {
                                      return null;
                                    }

                                    return (
                                      leveredBeta /
                                      (
                                        1 +
                                        (1 - taxRate / 100) *
                                        (debt / equity)
                                      )
                                    );

                                  })
                                  .filter((v) => v !== null)
                                  .sort((a, b) => a - b);

                              if (!values.length) return "—";

                              const mid =
                                Math.floor(values.length / 2);

                              return values.length % 2
                                ? values[mid].toFixed(2)
                                : (
                                  (
                                    values[mid - 1] +
                                    values[mid]
                                  ) / 2
                                ).toFixed(2);

                            })()}

                          </td>

                        </tr>

                      </tbody>

                    </table>

                  </div>


                  {/* =========================================================
          RISK PREMIUM + COST OF EQUITY
      ========================================================= */}

                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">


                    {/* =======================================================
            RISK PREMIUM FOR EQUITY
        ======================================================= */}

                    <div>

                      <h4 className="font-bold text-sm mb-2">
                        Risk Premium for Equity
                      </h4>

                      <div className="border rounded-lg p-3">

                        <div className="space-y-3">


                          {/* USER INPUT */}

                          <div className="grid grid-cols-2 gap-4 items-center">

                            <label className="text-xs font-semibold">
                              Market Risk Premium
                            </label>

                            {renderSinglePercentageInput(
                              "drivers",
                              "wacc",
                              "marketRiskPremium"
                            )}

                          </div>


                          {/* CALCULATED */}

                          <div className="grid grid-cols-2 gap-4 items-center">

                            <label className="text-xs font-semibold">
                              Average Unlevered Beta
                            </label>

                            <div className="px-3 py-2 bg-[#F5F5F5] border border-dashed rounded text-sm text-center font-medium italic">

                              {getAverageUnleveredBeta() !== 0
                                ? getAverageUnleveredBeta().toFixed(2)
                                : "—"}

                            </div>

                          </div>


                          {/* CALCULATED */}

                          <div className="grid grid-cols-2 gap-4 items-center">

                            <label className="text-xs font-semibold">
                              Levered Beta 4
                            </label>

                            <div className="px-3 py-2 bg-[#F5F5F5] border border-dashed rounded text-sm text-center font-medium italic">

                              {getLeveredBeta4() !== 0
                                ? getLeveredBeta4().toFixed(2)
                                : "—"}

                            </div>

                          </div>


                          {/* CALCULATED */}

                          <div className="grid grid-cols-2 gap-4 items-center">

                            <label className="text-xs font-semibold">
                              Equity Risk Premium
                            </label>

                            <div className="px-3 py-2 bg-[#F5F5F5] border border-dashed rounded text-sm text-center font-medium italic">

                              {getEquityRiskPremium() !== 0
                                ? `${getEquityRiskPremium().toFixed(1)}%`
                                : "—"}

                            </div>

                          </div>

                        </div>

                      </div>

                    </div>


                    {/* =======================================================
            COST OF EQUITY
        ======================================================= */}

                    <div>

                      <h4 className="font-bold text-sm mb-2">
                        Cost of Equity
                      </h4>

                      <div className="border rounded-lg p-3">

                        <div className="space-y-3">


                          {/* USER INPUT */}

                          <div className="grid grid-cols-2 gap-4 items-center">

                            <label className="text-xs font-semibold">
                              Risk Free Rate
                            </label>

                            {renderSinglePercentageInput(
                              "drivers",
                              "wacc",
                              "riskFreeRate"
                            )}

                          </div>


                          {/* CALCULATED */}

                          <div className="grid grid-cols-2 gap-4 items-center">

                            <label className="text-xs font-semibold">
                              Equity Risk Premium
                            </label>

                            <div className="px-3 py-2 bg-[#F5F5F5] border border-dashed rounded text-sm text-center font-medium italic">

                              {getEquityRiskPremium() !== 0
                                ? `${getEquityRiskPremium().toFixed(1)}%`
                                : "—"}

                            </div>

                          </div>


                          {/* USER INPUT */}

                          <div className="grid grid-cols-2 gap-4 items-center">

                            <label className="text-xs font-semibold">
                              Country Risk Premium
                            </label>

                            {renderSinglePercentageInput(
                              "drivers",
                              "wacc",
                              "countryRiskPremium"
                            )}

                          </div>


                          {/* CALCULATED */}

                          <div className="grid grid-cols-2 gap-4 items-center">

                            <label className="text-xs font-semibold">
                              Cost of Equity
                            </label>

                            <div className="px-3 py-2 bg-[#F5F5F5] border border-dashed rounded text-sm text-center font-medium italic">

                              {getCostOfEquity() !== 0
                                ? `${getCostOfEquity().toFixed(1)}%`
                                : "—"}

                            </div>

                          </div>

                        </div>

                      </div>

                    </div>

                  </div>


                  {/* =========================================================
          CAPITAL STRUCTURE + COST OF DEBT
      ========================================================= */}

                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">


                    {/* =======================================================
            CAPITAL STRUCTURE
        ======================================================= */}

                    {/* =======================================================
        CAPITAL STRUCTURE
    ======================================================= */}

                    <div>

                      <h4 className="font-bold text-sm mb-2">
                        Capital Structure
                      </h4>

                      <div className="border rounded-lg p-3">

                        <table className="w-full">

                          <thead>
                            <tr className="border-b border-[#4D5324]">

                              <th className="text-left text-xs px-2 py-2">
                              </th>

                              <th className="text-center text-xs px-2 py-2">
                              </th>

                              <th className="text-center text-xs px-2 py-2">
                                Current
                              </th>

                              <th className="text-center text-xs px-2 py-2">
                                Target
                              </th>

                            </tr>
                          </thead>


                          <tbody>

                            {/* =================================================
            TOTAL DEBT
        ================================================= */}

                            <tr className="border-t">

                              <td className="px-2 py-2 text-xs font-semibold">
                                Total Debt
                              </td>

                              {/* USER INPUT */}
                              <td className="px-2 py-2">

                                <input
                                  type="text"
                                  inputMode="decimal"
                                  value={
                                    formData.corporateFinancialData
                                      ?.drivers?.wacc?.totalDebt ?? ""
                                  }
                                  onChange={(e) => {

                                    const value = e.target.value;

                                    if (!/^\d*\.?\d*$/.test(value)) {
                                      return;
                                    }

                                    handleWaccNumericChange(
                                      "totalDebt",
                                      value
                                    );

                                  }}
                                  className="w-full px-2 py-1.5 border rounded text-sm text-center"
                                  placeholder="Enter value"
                                />

                              </td>


                              {/* CURRENT DEBT / CAPITAL */}

                              <td className="px-2 py-2">

                                <div className="px-2 py-1.5 bg-[#F5F5F5] border border-dashed rounded text-sm text-center font-medium italic">

                                  {getTotalCapitalization() > 0
                                    ? `${getCurrentDebtWeight().toFixed(1)}%`
                                    : "—"}

                                </div>

                              </td>


                              {/* TARGET DEBT RATIO - USER INPUT */}

                              <td className="px-2 py-2">

                                {renderSinglePercentageInput(
                                  "drivers",
                                  "wacc",
                                  "targetDebtRatio"
                                )}

                              </td>

                            </tr>


                            {/* =================================================
            MARKET CAPITALIZATION
        ================================================= */}

                            <tr className="border-t">

                              <td className="px-2 py-2 text-xs font-semibold">
                                Market Capitalization
                              </td>


                              {/* USER INPUT */}

                              <td className="px-2 py-2">

                                <input
                                  type="text"
                                  inputMode="decimal"
                                  value={
                                    formData.corporateFinancialData
                                      ?.drivers?.wacc?.marketCapitalization ?? ""
                                  }
                                  onChange={(e) => {

                                    const value = e.target.value;

                                    if (!/^\d*\.?\d*$/.test(value)) {
                                      return;
                                    }

                                    handleWaccNumericChange(
                                      "marketCapitalization",
                                      value
                                    );

                                  }}
                                  className="w-full px-2 py-1.5 border rounded text-sm text-center"
                                  placeholder="Enter value"
                                />

                              </td>


                              {/* CURRENT EQUITY / CAPITAL */}

                              <td className="px-2 py-2">

                                <div className="px-2 py-1.5 bg-[#F5F5F5] border border-dashed rounded text-sm text-center font-medium italic">

                                  {getTotalCapitalization() > 0
                                    ? `${getCurrentEquityWeight().toFixed(1)}%`
                                    : "—"}

                                </div>

                              </td>


                              {/* TARGET EQUITY RATIO */}

                              <td className="px-2 py-2">

                                <div className="px-2 py-1.5 bg-[#F5F5F5] border border-dashed rounded text-sm text-center font-medium italic">

                                  {formData.corporateFinancialData
                                    ?.drivers?.wacc?.targetDebtRatio !== "" &&
                                    formData.corporateFinancialData
                                      ?.drivers?.wacc?.targetDebtRatio !== undefined
                                    ? `${(
                                      100 -
                                      getNum(
                                        formData.corporateFinancialData
                                          ?.drivers?.wacc?.targetDebtRatio
                                      )
                                    ).toFixed(1)}%`
                                    : "—"}

                                </div>

                              </td>

                            </tr>


                            {/* =================================================
            TOTAL CAPITALIZATION
        ================================================= */}

                            <tr className="border-t">

                              <td className="px-2 py-2 text-xs font-semibold">
                                Total Capitalization
                              </td>

                              <td className="px-2 py-2">

                                <div className="px-2 py-1.5 bg-[#F5F5F5] border border-dashed rounded text-sm text-center font-medium italic">

                                  {getTotalCapitalization() > 0
                                    ? getTotalCapitalization().toLocaleString()
                                    : "—"}

                                </div>

                              </td>


                              {/* CURRENT */}

                              <td className="px-2 py-2">

                                <div className="px-2 py-1.5 bg-[#F5F5F5] border border-dashed rounded text-sm text-center font-medium italic">

                                  {getTotalCapitalization() > 0
                                    ? "100.0%"
                                    : "—"}

                                </div>

                              </td>


                              {/* TARGET */}

                              <td className="px-2 py-2">

                                <div className="px-2 py-1.5 bg-[#F5F5F5] border border-dashed rounded text-sm text-center font-medium italic">

                                  {formData.corporateFinancialData
                                    ?.drivers?.wacc?.targetDebtRatio !== "" &&
                                    formData.corporateFinancialData
                                      ?.drivers?.wacc?.targetDebtRatio !== undefined
                                    ? "100.0%"
                                    : "—"}

                                </div>

                              </td>

                            </tr>


                            {/* =================================================
            DEBT / EQUITY
        ================================================= */}

                            <tr className="border-t">

                              <td className="px-2 py-3 text-xs font-semibold italic">
                                Debt / Equity
                              </td>

                              <td></td>


                              {/* CURRENT */}

                              <td className="px-2 py-3">

                                <div className="px-2 py-1.5 text-sm text-center font-medium italic">

                                  {getTotalCapitalization() > 0
                                    ? `${getCurrentDebtEquityPercent().toFixed(1)}%`
                                    : "—"}

                                </div>

                              </td>


                              {/* TARGET */}

                              <td className="px-2 py-3">

                                <div className="px-2 py-1.5 text-sm text-center font-medium italic">

                                  {formData.corporateFinancialData
                                    ?.drivers?.wacc?.targetDebtRatio !== "" &&
                                    formData.corporateFinancialData
                                      ?.drivers?.wacc?.targetDebtRatio !== undefined
                                    ? `${getTargetDebtEquity().toFixed(1)}%`
                                    : "—"}

                                </div>

                              </td>

                            </tr>

                          </tbody>

                        </table>

                      </div>

                    </div>

                    {/* =======================================================
            COST OF DEBT
        ======================================================= */}

                    <div>

                      <h4 className="font-bold text-sm mb-2">
                        Cost of Debt
                      </h4>

                      <div className="border rounded-lg p-3">

                        <div className="space-y-3">


                          {/* USER INPUT */}

                          <div className="grid grid-cols-2 gap-4 items-center">

                            <label className="text-xs font-semibold">
                              Pre-Tax Cost of Debt
                            </label>

                            {renderSinglePercentageInput(
                              "drivers",
                              "wacc",
                              "preTaxCostOfDebt"
                            )}

                          </div>


                          {/* USER INPUT */}

                          <div className="grid grid-cols-2 gap-4 items-center">

                            <label className="text-xs font-semibold">
                              Tax Rate
                            </label>

                            {renderSinglePercentageInput(
                              "drivers",
                              "wacc",
                              "taxRate"
                            )}

                          </div>


                          {/* CALCULATED */}

                          <div className="grid grid-cols-2 gap-4 items-center">

                            <label className="text-xs font-semibold">
                              After-Tax Cost of Debt
                            </label>

                            <div className="px-3 py-2 bg-[#F5F5F5] border border-dashed rounded text-sm text-center font-medium italic">

                              {getAfterTaxCostOfDebt() !== 0
                                ? `${getAfterTaxCostOfDebt().toFixed(1)}%`
                                : "—"}

                            </div>

                          </div>

                        </div>

                      </div>

                    </div>

                  </div>


                  {/* =========================================================
          DEBT / EQUITY
      ========================================================= */}

                  <div className="mb-6">

                    <h4 className="font-bold text-sm mb-2">
                      Debt / Equity
                    </h4>

                    <div className="grid grid-cols-2 gap-4 max-w-md">


                      <div>

                        <label className="block text-xs font-semibold mb-1">
                          Current
                        </label>

                        <div className="px-3 py-2 bg-[#F5F5F5] border border-dashed rounded text-sm text-center font-medium italic">

                          {getCurrentDebtEquityPercent() !== 0
                            ? `${getCurrentDebtEquityPercent().toFixed(1)}%`
                            : "—"}

                        </div>

                      </div>


                      <div>

                        <label className="block text-xs font-semibold mb-1">
                          Target
                        </label>

                        <div className="px-3 py-2 bg-[#F5F5F5] border border-dashed rounded text-sm text-center font-medium italic">

                          {getTargetDebtEquity() !== 0
                            ? `${getTargetDebtEquity().toFixed(1)}%`
                            : "—"}

                        </div>

                      </div>

                    </div>

                  </div>


                  {/* =========================================================
          WEIGHTED AVERAGE COST OF CAPITAL
      ========================================================= */}

                  <div>

                    <h4 className="font-bold text-sm mb-2">
                      Weighted Average Cost of Capital
                    </h4>

                    <div className="max-w-xl">

                      <table className="w-full">

                        <thead>

                          <tr className="border-b">

                            <th className="text-left px-2 py-2 text-xs font-semibold">
                            </th>

                            <th className="text-center px-2 py-2 text-xs font-semibold">
                              Weight
                            </th>

                            <th className="text-center px-2 py-2 text-xs font-semibold">
                              Cost
                            </th>

                          </tr>

                        </thead>

                        <tbody>


                          {/* DEBT CAPITAL */}

                          <tr className="border-t">

                            <td className="px-2 py-2 text-xs font-semibold">
                              Debt Capital
                            </td>

                            <td className="px-2 py-2">

                              <div className="px-2 py-1.5 bg-[#F5F5F5] border border-dashed rounded text-sm text-center font-medium italic">

                                {getTargetDebtWeight() !== 0
                                  ? `${getTargetDebtWeight().toFixed(1)}%`
                                  : "—"}

                              </div>

                            </td>

                            <td className="px-2 py-2">

                              <div className="px-2 py-1.5 bg-[#F5F5F5] border border-dashed rounded text-sm text-center font-medium italic">

                                {getAfterTaxCostOfDebt() !== 0
                                  ? `${getAfterTaxCostOfDebt().toFixed(1)}%`
                                  : "—"}

                              </div>

                            </td>

                          </tr>


                          {/* EQUITY CAPITAL */}

                          <tr className="border-t">

                            <td className="px-2 py-2 text-xs font-semibold">
                              Equity Capital
                            </td>

                            <td className="px-2 py-2">

                              <div className="px-2 py-1.5 bg-[#F5F5F5] border border-dashed rounded text-sm text-center font-medium italic">

                                {getTargetEquityWeight().toFixed(1)}%

                              </div>

                            </td>

                            <td className="px-2 py-2">

                              <div className="px-2 py-1.5 bg-[#F5F5F5] border border-dashed rounded text-sm text-center font-medium italic">

                                {getCostOfEquity() !== 0
                                  ? `${getCostOfEquity().toFixed(1)}%`
                                  : "—"}

                              </div>

                            </td>

                          </tr>


                          {/* WACC */}

                          <tr className="border-t-2 border-[#4D5324]">

                            <td className="px-2 py-3 text-sm font-bold">
                              Weighted Average Cost of Capital
                            </td>

                            <td></td>

                            <td className="px-2 py-3">

                              <div className="px-2 py-1.5 bg-[#F5F5F5] border-b-2 border-[#4D5324] text-sm text-center font-bold">

                                {getWACC() !== 0
                                  ? `${getWACC().toFixed(1)}%`
                                  : "—"}

                              </div>

                            </td>

                          </tr>

                        </tbody>

                      </table>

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


                    {/* PLANT CAPACITY */}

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
                        onChange={(e) => {

                          const value = e.target.value;

                          if (!/^\d*\.?\d*$/.test(value)) {
                            return;
                          }

                          handleSingleValueChange(
                            "drivers",
                            "otherInputs",
                            "plantCapacity",
                            value
                          );

                        }}
                        className="w-full px-3 py-2 border rounded text-sm"
                        placeholder="0"
                      />

                    </div>


                    {/* INTEREST EXPENSE */}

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
                        onChange={(e) => {

                          const value = e.target.value;

                          if (!/^\d*\.?\d*$/.test(value)) {
                            return;
                          }

                          handleSingleValueChange(
                            "drivers",
                            "otherInputs",
                            "interestExpense",
                            value
                          );

                        }}
                        className="w-full px-3 py-2 border rounded text-sm"
                        placeholder="0"
                      />

                    </div>


                    {/* TERMINAL GROWTH RATE */}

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


                    {/* TERMINAL EBITDA MULTIPLE */}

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
                        onChange={(e) => {

                          const value = e.target.value;

                          if (!/^\d*\.?\d*$/.test(value)) {
                            return;
                          }

                          handleSingleValueChange(
                            "drivers",
                            "otherInputs",
                            "terminalEbitdaMultiple",
                            value
                          );

                        }}
                        className="w-full px-3 py-2 border rounded text-sm"
                        placeholder="0"
                      />

                    </div>


                    <div>

                      <label className="text-xs font-semibold">
                        Net Debt
                      </label>

                      <input
                        type="text"
                        inputMode="decimal"
                        value={
                          formData.corporateFinancialData
                            .drivers.otherInputs.netDebt
                        }
                        onChange={(e) => {

                          const value = e.target.value;

                          if (!/^\d*\.?\d*$/.test(value)) {
                            return;
                          }

                          handleSingleValueChange(
                            "drivers",
                            "otherInputs",
                            "netDebt",
                            value
                          );

                        }}
                        className="w-full px-3 py-2 border rounded text-sm"
                        placeholder="0"
                      />

                    </div>


                    {/* SHARES OUTSTANDING */}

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
                        onChange={(e) => {

                          const value = e.target.value;

                          if (!/^\d*\.?\d*$/.test(value)) {
                            return;
                          }

                          handleSingleValueChange(
                            "drivers",
                            "otherInputs",
                            "sharesOutstanding",
                            value
                          );

                        }}
                        className="w-full px-3 py-2 border rounded text-sm"
                        placeholder="0"
                      />

                    </div>


                    {/* CURRENT STOCK PRICE */}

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
                        onChange={(e) => {

                          const value = e.target.value;

                          if (!/^\d*\.?\d*$/.test(value)) {
                            return;
                          }

                          handleSingleValueChange(
                            "drivers",
                            "otherInputs",
                            "currentStockPrice",
                            value
                          );

                        }}
                        className="w-full px-3 py-2 border rounded text-sm"
                        placeholder="0"
                      />

                    </div>

                  </div>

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


                {/* ======================================================
        GLOBAL REVENUE INPUTS
    ====================================================== */}

                <div className="border rounded-xl p-4 bg-[#F8F8F4]">

                  <h3 className="font-bold text-sm mb-3 text-[#4D5324]">
                    Revenue Inputs
                  </h3>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-w-2xl">

                    {/* DAYS IN PERIOD */}

                    <div>
                      <label className="block text-sm font-semibold mb-1">
                        Days in Period
                      </label>

                      <input
                        type="text"
                        inputMode="decimal"
                        value={
                          formData.corporateFinancialData
                            .revenue?.daysInPeriod?.[
                          ALL_MODEL_YEARS[0]
                          ] ?? ""
                        }
                        onChange={(e) =>
                          handleGlobalRevenueInputChange(
                            "daysInPeriod",
                            e.target.value
                          )
                        }
                        className="w-full px-3 py-2 border rounded text-sm"
                        placeholder="365"
                      />
                    </div>


                    {/* PLANT CAPACITY */}

                    <div>
                      <label className="block text-sm font-semibold mb-1">
                        Plant Capacity (Units/Day)
                      </label>

                      <input
                        type="text"
                        inputMode="decimal"
                        value={
                          formData.corporateFinancialData
                            .drivers?.otherInputs
                            ?.plantCapacity ?? ""
                        }
                        // onChange={(e) =>
                        //   handleGlobalRevenueInputChange(
                        //     "plantCapacity",
                        //     e.target.value
                        //   )
                        // }
                        className="w-full px-3 py-2 border rounded text-sm"
                        placeholder="1600"
                      />
                    </div>

                  </div>
                </div>


                {/* ======================================================
        OPERATIONS
    ====================================================== */}

                <div className="overflow-x-auto">

                  <h3 className="font-bold text-sm mb-2 text-[#4D5324]">
                    OPERATIONS
                  </h3>

                  <table className="w-full min-w-[900px]">

                    <thead>
                      {renderYearHeaders("Item")}
                    </thead>

                    <tbody>

                      {/* DAYS IN PERIOD */}

                      <tr className="border-t">

                        <td className="px-2 py-2 text-xs font-semibold">
                          Days in Period
                        </td>

                        {VISIBLE_YEARS.map((y) => (
                          <td
                            key={y}
                            className="px-2 py-2"
                          >
                            <input
                              type="text"
                              value={
                                formData.corporateFinancialData
                                  .revenue?.daysInPeriod?.[y] ?? ""
                              }
                              readOnly
                              className="w-full px-2 py-1.5 border rounded text-sm text-center bg-gray-50"
                            />
                          </td>
                        ))}

                      </tr>


                      {/* SALES VOLUME GROWTH */}

                      <tr className="border-t">

                        <td className="px-2 py-2 text-xs font-semibold">
                          Sales Volume Growth (%)
                        </td>

                        {VISIBLE_YEARS.map((y) => {

                          const growth =
                            getSalesVolumeGrowth(y);

                          return (
                            <td
                              key={y}
                              className="px-2 py-2"
                            >
                              <div className="text-center text-sm">

                                {growth === null ||
                                  growth === undefined
                                  ? ""
                                  : `${Number(growth).toFixed(1)}%`}

                              </div>
                            </td>
                          );
                        })}

                      </tr>


                      {/* SALES VOLUME PER DAY */}

                      <tr className="border-t">

                        <td className="px-2 py-2 text-xs font-semibold">
                          Sales Volume (Units/Day)
                        </td>

                        {VISIBLE_YEARS.map((y) => {

                          const yearIndex =
                            ALL_MODEL_YEARS.indexOf(y);

                          // Historical 2021A / 2022A
                          if (yearIndex <= 1) {

                            return (
                              <td
                                key={y}
                                className="px-2 py-2"
                              >
                                <input
                                  type="text"
                                  inputMode="decimal"
                                  value={
                                    formData.corporateFinancialData
                                      .revenue
                                      ?.salesVolumePerDay?.[y] ?? ""
                                  }
                                  onChange={(e) => {

                                    const value =
                                      e.target.value;

                                    if (
                                      value !== "" &&
                                      !/^\d*\.?\d*$/.test(value)
                                    ) {
                                      return;
                                    }

                                    handleSingleValueChange(
                                      "revenue",
                                      null,
                                      "salesVolumePerDay",
                                      {
                                        ...formData.corporateFinancialData
                                          .revenue
                                          .salesVolumePerDay,
                                        [y]: value
                                      }
                                    );

                                  }}
                                  className="w-full px-2 py-1.5 border rounded text-sm text-center text-[#2563EB]"
                                  placeholder="0"
                                />
                              </td>
                            );
                          }

                          // 2023A onward calculated
                          return (
                            <td
                              key={y}
                              className="px-2 py-2 text-center text-sm"
                            >
                              {getSalesVolumePerDay(y) !== 0
                                ? Number(
                                  getSalesVolumePerDay(y)
                                ).toLocaleString(
                                  undefined,
                                  {
                                    maximumFractionDigits: 0
                                  }
                                )
                                : ""}
                            </td>
                          );
                        })}

                      </tr>


                      {/* PLANT CAPACITY */}

                      <tr className="border-t">

                        <td className="px-2 py-2 text-xs font-semibold">
                          Plant Capacity (Units/Day)
                        </td>

                        {VISIBLE_YEARS.map((y) => (
                          <td
                            key={y}
                            className="px-2 py-2"
                          >
                            <input
                              type="text"
                              // value={
                              //   formData.corporateFinancialData
                              //     .revenue?.plantCapacity?.[y] ?? ""
                              // }

                              value={
                                formData.corporateFinancialData
                                  .drivers?.otherInputs
                                  ?.plantCapacity ?? ""
                              }

                              readOnly
                              className="w-full px-2 py-1.5 border rounded text-sm text-center bg-gray-50 cursor-not-allowed"
                            />
                          </td>
                        ))}

                      </tr>


                      {/* OPERATIONAL EFFICIENCY */}

                      <tr className="border-t bg-[#F5F5F5]">

                        <td className="px-2 py-2 text-xs font-semibold">
                          <AutoLabel>
                            Operational Efficiency
                          </AutoLabel>
                        </td>

                        {VISIBLE_YEARS.map((y) => {

                          const sales =
                            getSalesVolumePerDay(y);

                          const capacity =
                            getNum(
                              formData.corporateFinancialData
                                .drivers?.otherInputs
                                ?.plantCapacity
                            );

                          const efficiency =
                            capacity > 0
                              ? (sales / capacity) * 100
                              : 0;

                          return renderCalculated(
                            efficiency,
                            true
                          );
                        })}

                      </tr>

                    </tbody>
                  </table>
                </div>


                {/* ======================================================
        VOLUME
    ====================================================== */}

                <div className="overflow-x-auto">

                  <h3 className="font-bold text-sm mb-2 text-[#4D5324]">
                    VOLUME
                  </h3>

                  <table className="w-full min-w-[900px]">

                    <thead>
                      {renderYearHeaders("Item")}
                    </thead>

                    <tbody>

                      {/* DAYS */}

                      <tr className="border-t">

                        <td className="px-2 py-2 text-xs font-semibold">
                          Days in Period
                        </td>

                        {VISIBLE_YEARS.map((y) => (
                          <td
                            key={y}
                            className="px-2 py-2 text-center text-sm"
                          >
                            {formData.corporateFinancialData
                              .revenue?.daysInPeriod?.[y] ?? ""}
                          </td>
                        ))}

                      </tr>


                      {/* SALES VOLUME PER DAY */}

                      <tr className="border-t">

                        <td className="px-2 py-2 text-xs font-semibold">
                          Sales Volume (Units/Day)
                        </td>

                        {VISIBLE_YEARS.map((y) => {

                          const yearIndex =
                            ALL_MODEL_YEARS.indexOf(y);

                          if (yearIndex <= 1) {

                            return (
                              <td
                                key={y}
                                className="px-2 py-2 text-center text-sm text-[#2563EB]"
                              >
                                {formData.corporateFinancialData
                                  .revenue
                                  ?.salesVolumePerDay?.[y] ?? ""}
                              </td>
                            );
                          }

                          return (
                            <td
                              key={y}
                              className="px-2 py-2 text-center text-sm"
                            >
                              {Number(
                                getSalesVolumePerDay(y)
                              ).toLocaleString(
                                undefined,
                                {
                                  maximumFractionDigits: 0
                                }
                              )}
                            </td>
                          );
                        })}

                      </tr>


                      {/* SALES VOLUME */}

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


                {/* ======================================================
        PRICING
    ====================================================== */}

                <div className="overflow-x-auto">

                  <h3 className="font-bold text-sm mb-2 text-[#4D5324]">
                    PRICING
                  </h3>

                  <table className="w-full min-w-[900px]">

                    <thead>
                      {renderYearHeaders("Item")}
                    </thead>

                    <tbody>

                      {/* PRICING INCREASES */}

                      <tr className="border-t">

                        <td className="px-2 py-2 text-xs font-semibold">
                          Pricing Increases (%)
                        </td>

                        {VISIBLE_YEARS.map((y) => {

                          const increase =
                            getPricingIncrease(y);

                          return (
                            <td
                              key={y}
                              className="px-2 py-2 text-center text-sm"
                            >
                              {increase === null ||
                                increase === undefined
                                ? ""
                                : `${Number(
                                  increase
                                ).toFixed(1)}%`}
                            </td>
                          );
                        })}

                      </tr>


                      {/* UNIT PRICE */}

                      {/* UNIT PRICE */}

                      <tr className="border-t">

                        <td className="px-2 py-2 text-xs font-semibold">
                          Unit Price
                          <span className="block text-[10px] italic font-normal text-gray-500">
                            (USD/Unit)
                          </span>
                        </td>

                        {VISIBLE_YEARS.map((y) => {

                          const yearIndex =
                            ALL_MODEL_YEARS.indexOf(y);

                          // ========================================================
                          // 2021A and 2022A = USER INPUT
                          // ========================================================

                          if (yearIndex <= 1) {

                            return (
                              <td
                                key={y}
                                className="px-2 py-2"
                              >
                                <input
                                  type="text"
                                  inputMode="decimal"
                                  value={
                                    formData.corporateFinancialData
                                      .revenue
                                      ?.unitPrice?.[y] ?? ""
                                  }
                                  onChange={(e) => {

                                    const value =
                                      e.target.value;

                                    // Allow empty while editing
                                    if (value === "") {
                                      handleSingleValueChange(
                                        "revenue",
                                        null,
                                        "unitPrice",
                                        {
                                          ...formData
                                            .corporateFinancialData
                                            .revenue
                                            .unitPrice,
                                          [y]: ""
                                        }
                                      );
                                      return;
                                    }

                                    // Numbers + one decimal only
                                    if (
                                      !/^\d*\.?\d*$/.test(value)
                                    ) {
                                      return;
                                    }

                                    handleSingleValueChange(
                                      "revenue",
                                      null,
                                      "unitPrice",
                                      {
                                        ...formData
                                          .corporateFinancialData
                                          .revenue
                                          .unitPrice,
                                        [y]: value
                                      }
                                    );
                                  }}
                                  className="w-full px-2 py-1.5 border-0 text-sm text-center text-[#2563EB] bg-transparent focus:ring-1 focus:ring-[#4D5324]"
                                  placeholder="0.00"
                                />
                              </td>
                            );
                          }

                          // ========================================================
                          // 2023A ONWARD = AUTO CALCULATED
                          // ========================================================

                          const calculatedPrice =
                            getUnitPrice(y);

                          return (
                            <td
                              key={y}
                              className="px-2 py-2"
                            >
                              <div className="w-full px-2 py-1.5 text-sm text-center bg-[#F5F5F5] border border-dashed border-[#191919]/20 rounded text-[#191919]/70 font-medium">
                                {calculatedPrice !== 0
                                  ? Number(calculatedPrice).toFixed(2)
                                  : ""}
                              </div>
                            </td>
                          );
                        })}

                      </tr>

                    </tbody>
                  </table>
                </div>


                {/* ======================================================
        REVENUE
    ====================================================== */}

                <div className="overflow-x-auto">

                  <h3 className="font-bold text-sm mb-2 text-[#4D5324]">
                    REVENUE
                  </h3>

                  <table className="w-full min-w-[900px]">

                    <thead>
                      {renderYearHeaders("Item")}
                    </thead>

                    <tbody>

                      {/* SALES VOLUME */}

                      <tr className="border-t">

                        <td className="px-2 py-2 text-xs font-semibold">
                          Sales Volume
                          <span className="block text-[10px] italic font-normal text-gray-500">
                            (Units)
                          </span>
                        </td>

                        {VISIBLE_YEARS.map((y) =>
                          renderCalculated(
                            getSalesVolumeUnits(y)
                          )
                        )}

                      </tr>


                      {/* SALES PRICE */}

                      <tr className="border-t">

                        <td className="px-2 py-2 text-xs font-semibold">
                          Sales Price
                          <span className="block text-[10px] italic font-normal text-gray-500">
                            (USD/Unit)
                          </span>
                        </td>

                        {VISIBLE_YEARS.map((y) => {

                          const yearIndex =
                            ALL_MODEL_YEARS.indexOf(y);

                          // Historical
                          if (yearIndex <= 2) {

                            return (
                              <td
                                key={y}
                                className="px-2 py-2 text-center text-sm text-[#2563EB]"
                              >
                                {getUnitPrice(y) !== 0
                                  ? Number(
                                    getUnitPrice(y)
                                  ).toFixed(2)
                                  : ""}
                              </td>
                            );
                          }

                          // Forecast
                          return (
                            <td
                              key={y}
                              className="px-2 py-2 text-center text-sm"
                            >
                              {getUnitPrice(y) !== 0
                                ? Number(
                                  getUnitPrice(y)
                                ).toFixed(2)
                                : ""}
                            </td>
                          );
                        })}

                      </tr>


                      {/* REVENUE */}

                      <tr className="border-t-2 border-black">

                        <td className="px-2 py-2 text-xs font-semibold">
                          Revenue
                          <span className="block text-[10px] italic font-normal text-gray-500">
                            (USD thousands)
                          </span>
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


                {/* ======================================================
        CAPACITY CHECK
    ====================================================== */}

                <div className="overflow-x-auto">

                  <h3 className="font-bold text-sm mb-2 text-[#4D5324]">
                    CAPACITY CHECK
                  </h3>

                  <table className="w-full min-w-[900px]">

                    <thead>
                      {renderYearHeaders("Item")}
                    </thead>

                    <tbody>

                      <tr>
                        <td className="px-3 py-2 font-semibold">
                          Operational Capacity Exceeded? (Y/N)
                        </td>

                        {VISIBLE_YEARS.map((y) => {
                          const salesVolume = getSalesVolumePerDay(y);

                          const capacity = getNum(
                            formData.corporateFinancialData
                              .drivers?.otherInputs?.plantCapacity
                          );

                          const operationalEfficiency =
                            capacity > 0 ? salesVolume / capacity : 0;

                          const exceeded = operationalEfficiency >= 1;

                          return (
                            <td
                              key={`capacity-check-${y}`}
                              className="px-2 py-2 text-center font-semibold"
                            >
                              {exceeded ? "YES" : "NO"}
                            </td>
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


                {/* COST SCHEDULE DRIVERS */}

                <div className="overflow-x-auto">

                  <table className="w-full min-w-[900px]">

                    <thead>
                      {renderYearHeaders('Item')}
                    </thead>

                    <tbody>

                      {/* SALES VOLUME */}

                      <tr className="border-t bg-[#F5F5F5]">

                        <td className="px-2 py-2 text-xs font-semibold">
                          <AutoLabel>
                            Sales Volume (Units)
                          </AutoLabel>
                        </td>

                        {VISIBLE_YEARS.map((y) =>
                          renderCalculated(
                            getCostScheduleSalesVolume(y)
                          )
                        )}

                      </tr>


                      {/* INFLATION */}

                      <tr className="border-t">

                        <td className="px-2 py-2 text-xs font-semibold">
                          Inflation (%)
                        </td>

                        {VISIBLE_YEARS.map((y) => {

                          const yearIndex =
                            ALL_MODEL_YEARS.indexOf(y);

                          if (yearIndex <= 1) {
                            return renderPercentageInput(
                              'costs',
                              null,
                              'inflation',
                              y
                            );
                          }

                          return renderCalculated(
                            getCostScheduleInflation(y)
                          );
                        })}

                      </tr>

                    </tbody>

                  </table>

                </div>

                {/* VARIABLE COSTS */}

                <div className="overflow-x-auto">

                  <h3 className="font-bold text-sm mb-2 text-[#4D5324]">
                    VARIABLE COSTS
                  </h3>

                  {/* VARIABLE COST PER UNIT */}

                  <table className="w-full min-w-[900px]">

                    <thead>
                      {renderYearHeaders('Item')}
                    </thead>

                    <tbody>

                      {/* MATERIALS */}

                      <tr className="border-t">

                        <td className="px-2 py-2 text-xs font-semibold">
                          Materials (USD/Unit)
                        </td>

                        {VISIBLE_YEARS.map((y) => {

                          const yearIndex =
                            ALL_MODEL_YEARS.indexOf(y);

                          // 2021A and 2022A = USER INPUT
                          if (yearIndex <= 1) {
                            return renderInput(
                              'costs',
                              'variable',
                              'materials',
                              y
                            );
                          }

                          // 2023A onward = AUTO
                          return renderCalculated(
                            getVariableCostPerUnitByItem(
                              'materials',
                              y
                            )
                          );
                        })}

                      </tr>


                      {/* PACKAGING */}

                      <tr className="border-t">

                        <td className="px-2 py-2 text-xs font-semibold">
                          Packaging (USD/Unit)
                        </td>

                        {VISIBLE_YEARS.map((y) => {

                          const yearIndex =
                            ALL_MODEL_YEARS.indexOf(y);

                          // 2021A and 2022A = USER INPUT
                          if (yearIndex <= 1) {
                            return renderInput(
                              'costs',
                              'variable',
                              'packaging',
                              y
                            );
                          }

                          // 2023A onward = AUTO
                          return renderCalculated(
                            getVariableCostPerUnitByItem(
                              'packaging',
                              y
                            )
                          );
                        })}

                      </tr>


                      {/* TRANSPORTATION */}

                      <tr className="border-t">

                        <td className="px-2 py-2 text-xs font-semibold">
                          Transportation (USD/Unit)
                        </td>

                        {VISIBLE_YEARS.map((y) => {

                          const yearIndex =
                            ALL_MODEL_YEARS.indexOf(y);

                          // 2021A and 2022A = USER INPUT
                          if (yearIndex <= 1) {
                            return renderInput(
                              'costs',
                              'variable',
                              'transportation',
                              y
                            );
                          }

                          // 2023A onward = AUTO
                          return renderCalculated(
                            getVariableCostPerUnitByItem(
                              'transportation',
                              y
                            )
                          );
                        })}

                      </tr>


                      {/* SUBTOTAL USD / UNIT */}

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

                    </tbody>

                  </table>


                  {/* VARIABLE COST TOTALS */}

                  <table className="w-full min-w-[900px] mt-4">

                    <thead>
                      {renderYearHeaders('Item')}
                    </thead>

                    <tbody>

                      {/* MATERIALS TOTAL */}

                      <tr className="border-t bg-[#F5F5F5]">

                        <td className="px-2 py-2 text-xs font-semibold">

                          <AutoLabel>
                            Materials (Total USD thousands)
                          </AutoLabel>

                        </td>

                        {VISIBLE_YEARS.map((y) =>
                          renderCalculated(
                            getVariableCostTotal(
                              'materials',
                              y
                            )
                          )
                        )}

                      </tr>


                      {/* PACKAGING TOTAL */}

                      <tr className="border-t bg-[#F5F5F5]">

                        <td className="px-2 py-2 text-xs font-semibold">

                          <AutoLabel>
                            Packaging (Total USD thousands)
                          </AutoLabel>

                        </td>

                        {VISIBLE_YEARS.map((y) =>
                          renderCalculated(
                            getVariableCostTotal(
                              'packaging',
                              y
                            )
                          )
                        )}

                      </tr>


                      {/* TRANSPORTATION TOTAL */}

                      <tr className="border-t bg-[#F5F5F5]">

                        <td className="px-2 py-2 text-xs font-semibold">

                          <AutoLabel>
                            Transportation (Total USD thousands)
                          </AutoLabel>

                        </td>

                        {VISIBLE_YEARS.map((y) =>
                          renderCalculated(
                            getVariableCostTotal(
                              'transportation',
                              y
                            )
                          )
                        )}

                      </tr>


                      {/* SUBTOTAL TOTAL */}

                      <tr className="border-t bg-[#F5F5F5]">

                        <td className="px-2 py-2 text-xs font-semibold">

                          <AutoLabel>
                            Subtotal (Total USD thousands)
                          </AutoLabel>

                        </td>

                        {VISIBLE_YEARS.map((y) =>
                          renderCalculated(
                            getVariableCostTotalAll(y)
                          )
                        )}

                      </tr>

                    </tbody>

                  </table>

                </div>


                {/* FIXED COSTS */}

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

                      {/* ================================= */}
                      {/* LABOR - USD / UNIT */}
                      {/* ================================= */}

                      <tr className="border-t bg-[#F5F5F5]">

                        <td className="px-2 py-2 text-xs font-semibold">

                          <AutoLabel>
                            Labor (USD/Unit)
                          </AutoLabel>

                        </td>

                        {VISIBLE_YEARS.map((y) =>
                          renderCalculated(
                            getFixedCostPerUnit(
                              'labor',
                              y
                            )
                          )
                        )}

                      </tr>


                      {/* ================================= */}
                      {/* UTILITIES - USD / UNIT */}
                      {/* ================================= */}

                      <tr className="border-t bg-[#F5F5F5]">

                        <td className="px-2 py-2 text-xs font-semibold">

                          <AutoLabel>
                            Utilities (USD/Unit)
                          </AutoLabel>

                        </td>

                        {VISIBLE_YEARS.map((y) =>
                          renderCalculated(
                            getFixedCostPerUnit(
                              'utilities',
                              y
                            )
                          )
                        )}

                      </tr>


                      {/* ================================= */}
                      {/* INSURANCE - USD / UNIT */}
                      {/* ================================= */}

                      <tr className="border-t bg-[#F5F5F5]">

                        <td className="px-2 py-2 text-xs font-semibold">

                          <AutoLabel>
                            Insurance (USD/Unit)
                          </AutoLabel>

                        </td>

                        {VISIBLE_YEARS.map((y) =>
                          renderCalculated(
                            getFixedCostPerUnit(
                              'insurance',
                              y
                            )
                          )
                        )}

                      </tr>


                      {/* ================================= */}
                      {/* SUBTOTAL - USD / UNIT */}
                      {/* ================================= */}

                      <tr className="border-t bg-[#F5F5F5]">

                        <td className="px-2 py-2 text-xs font-semibold">

                          <AutoLabel>
                            Subtotal (USD/Unit)
                          </AutoLabel>

                        </td>

                        {VISIBLE_YEARS.map((y) =>
                          renderCalculated(
                            getFixedCostTotalPerUnit(y)
                          )
                        )}

                      </tr>


                      {/* ================================= */}
                      {/* LABOR - TOTAL USD THOUSANDS */}
                      {/* ================================= */}

                      <tr className="border-t">

                        <td className="px-2 py-2 text-xs font-semibold">
                          Labor (Total USD thousands)
                        </td>

                        {VISIBLE_YEARS.map((y) => {

                          const yearIndex =
                            ALL_MODEL_YEARS.indexOf(y);

                          // 2021A & 2022A = USER INPUT
                          if (yearIndex <= 1) {
                            return renderInput(
                              'costs',
                              'fixed',
                              'labor',
                              y
                            );
                          }

                          // 2023A onward = AUTO
                          return renderCalculated(
                            getFixedCostByItem(
                              'labor',
                              y
                            )
                          );

                        })}

                      </tr>


                      {/* ================================= */}
                      {/* UTILITIES - TOTAL USD THOUSANDS */}
                      {/* ================================= */}

                      <tr className="border-t">

                        <td className="px-2 py-2 text-xs font-semibold">
                          Utilities (Total USD thousands)
                        </td>

                        {VISIBLE_YEARS.map((y) => {

                          const yearIndex =
                            ALL_MODEL_YEARS.indexOf(y);

                          // 2021A & 2022A = USER INPUT
                          if (yearIndex <= 1) {
                            return renderInput(
                              'costs',
                              'fixed',
                              'utilities',
                              y
                            );
                          }

                          // 2023A onward = AUTO
                          return renderCalculated(
                            getFixedCostByItem(
                              'utilities',
                              y
                            )
                          );

                        })}

                      </tr>


                      {/* ================================= */}
                      {/* INSURANCE - TOTAL USD THOUSANDS */}
                      {/* ================================= */}

                      <tr className="border-t">

                        <td className="px-2 py-2 text-xs font-semibold">
                          Insurance (Total USD thousands)
                        </td>

                        {VISIBLE_YEARS.map((y) => {

                          const yearIndex =
                            ALL_MODEL_YEARS.indexOf(y);

                          // 2021A & 2022A = USER INPUT
                          if (yearIndex <= 1) {
                            return renderInput(
                              'costs',
                              'fixed',
                              'insurance',
                              y
                            );
                          }

                          // 2023A onward = AUTO
                          return renderCalculated(
                            getFixedCostByItem(
                              'insurance',
                              y
                            )
                          );

                        })}

                      </tr>


                      {/* ================================= */}
                      {/* SUBTOTAL - TOTAL USD THOUSANDS */}
                      {/* ================================= */}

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
                              ? (fixTotal * 1000) / units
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
                              ? (fixTotal * 1000) / units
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
                            (
                              getVariableCostPerUnit(y) *
                              units
                            ) / 1000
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

                {/* Interest Expense + Tax Rate */}
                <div className="flex justify-end gap-3">

                  {/* Interest Expense */}
                  <div className="border rounded-lg bg-[#F5F5F5] px-3 py-2 w-[180px]">
                    <label className="block text-xs font-semibold mb-1">
                      Interest Expense
                    </label>

                    <div className="px-2 py-1.5 bg-white border rounded text-sm text-center">
                      {formData.corporateFinancialData?.drivers?.otherInputs
                        ?.interestExpense !== undefined &&
                        formData.corporateFinancialData?.drivers?.otherInputs
                          ?.interestExpense !== ""
                        ? formData.corporateFinancialData.drivers.otherInputs
                          .interestExpense
                        : "—"}
                    </div>
                  </div>

                  {/* Tax Rate */}
                  <div className="border rounded-lg bg-[#F5F5F5] px-3 py-2 w-[180px]">
                    <label className="block text-xs font-semibold mb-1">
                      Tax Rate (%)
                    </label>

                    <div className="px-2 py-1.5 bg-white border rounded text-sm text-center">
                      {formData.corporateFinancialData?.drivers?.wacc
                        ?.taxRate !== undefined &&
                        formData.corporateFinancialData?.drivers?.wacc
                          ?.taxRate !== ""
                        ? `${formData.corporateFinancialData.drivers.wacc.taxRate}%`
                        : "—"}
                    </div>
                  </div>

                </div>

                <div className="overflow-x-auto">

                  <table className="w-full min-w-[900px]">

                    {/* KEEP EXISTING YEAR HEADER */}
                    <thead>
                      {renderYearHeaders('Item')}

                      {/* Inflation */}
                      <tr className="border-t bg-[#F5F5F5]">

                        <th className="px-2 py-2 text-xs font-semibold text-left">
                          Inflation (%)
                        </th>

                        {VISIBLE_YEARS.map((y) => (
                          <td
                            key={`income-inflation-${y}`}
                            className="px-2 py-2"
                          >
                            <div className="w-full px-2 py-1.5 text-[10px] bg-[#F5F5F5] border border-dashed border-[#191919]/20 rounded text-center text-[#191919]/60 font-medium italic cursor-not-allowed">
                              {formData.corporateFinancialData?.drivers
                                ?.inflationRate?.[y] !== undefined &&
                                formData.corporateFinancialData?.drivers
                                  ?.inflationRate?.[y] !== ""
                                ? `${formData.corporateFinancialData.drivers.inflationRate[y]}%`
                                : "—"}
                            </div>
                          </td>
                        ))}

                      </tr>
                    </thead>

                    <tbody>

                      {/* ================================================== */}
                      {/* GROUP 1 */}
                      {/* Revenue */}
                      {/* COGS */}
                      {/* Gross Profit */}
                      {/* ================================================== */}

                      {/* Revenue */}
                      <tr className="border-t">
                        <td className="px-2 py-2 text-xs font-semibold">
                          Revenue
                        </td>

                        {VISIBLE_YEARS.map((y) => {

                          const yearIndex =
                            ALL_MODEL_YEARS.indexOf(y);

                          return yearIndex <= 1
                            ? renderSimpleInput(
                              'revenue',
                              'salesVolumePerDay',
                              y
                            )
                            : renderCalculated(
                              getRevenue(y)
                            );

                        })}
                      </tr>

                      {/* COGS */}
                      <tr className="border-t">
                        <td className="px-2 py-2 text-xs font-semibold">
                          COGS
                        </td>

                        {VISIBLE_YEARS.map((y) => {

                          const yearIndex =
                            ALL_MODEL_YEARS.indexOf(y);

                          return yearIndex <= 1
                            ? renderSimpleInput(
                              'costs',
                              'cogs',
                              y
                            )
                            : renderCalculated(
                              getCOGS(y)
                            );

                        })}
                      </tr>

                      {/* Gross Profit */}
                      <tr className="border-t bg-[#F5F5F5]">
                        <td className="px-2 py-2 text-xs font-semibold">
                          <AutoLabel>
                            Gross Profit
                          </AutoLabel>
                        </td>

                        {VISIBLE_YEARS.map((y) => {

                          const yearIndex =
                            ALL_MODEL_YEARS.indexOf(y);

                          /*
                           * First two years:
                           * Gross Profit = Revenue - COGS
                           *
                           * It is still calculated because
                           * user only enters Revenue and COGS.
                           */
                          return renderCalculated(
                            getRevenue(y) -
                            getCOGS(y)
                          );

                        })}
                      </tr>


                      {/* GAP */}
                      <tr>
                        <td
                          colSpan={VISIBLE_YEARS.length + 1}
                          className="h-4"
                        ></td>
                      </tr>


                      {/* ================================================== */}
                      {/* GROUP 2 */}
                      {/* SG&A */}
                      {/* Other */}
                      {/* EBITDA */}
                      {/* ================================================== */}

                      {/* SG&A */}
                      <tr className="border-t">

                        <td className="px-2 py-2 text-xs font-semibold">
                          SG&A
                        </td>

                        {VISIBLE_YEARS.map((y) => {

                          const yearIndex =
                            ALL_MODEL_YEARS.indexOf(y);

                          return yearIndex <= 1
                            ? renderSimpleInput(
                              'incomeStatement',
                              'sgna',
                              y
                            )
                            : renderCalculated(
                              getSGNA(y)
                            );

                        })}

                      </tr>

                      {/* Other */}
                      <tr className="border-t">

                        <td className="px-2 py-2 text-xs font-semibold">
                          Other
                        </td>

                        {VISIBLE_YEARS.map((y) => {

                          const yearIndex =
                            ALL_MODEL_YEARS.indexOf(y);

                          return yearIndex <= 1
                            ? renderSimpleInput(
                              'incomeStatement',
                              'other',
                              y
                            )
                            : renderCalculated(
                              getOther(y)
                            );

                        })}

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
                            getSGNA(y);

                          const other =
                            getOther(y);

                          return renderCalculated(
                            grossProfit -
                            sgna -
                            other
                          );

                        })}

                      </tr>


                      {/* GAP */}
                      <tr>
                        <td
                          colSpan={VISIBLE_YEARS.length + 1}
                          className="h-4"
                        ></td>
                      </tr>


                      {/* ================================================== */}
                      {/* GROUP 3 */}
                      {/* Depreciation */}
                      {/* EBIT */}
                      {/* ================================================== */}

                      {/* Depreciation */}
                      <tr className="border-t">

                        <td className="px-2 py-2 text-xs font-semibold">
                          Depreciation
                        </td>

                        {VISIBLE_YEARS.map((y) => {

                          const yearIndex =
                            ALL_MODEL_YEARS.indexOf(y);

                          return yearIndex <= 1
                            ? renderSimpleInput(
                              'incomeStatement',
                              'depreciation',
                              y
                            )
                            : renderCalculated(
                              getDepreciation(y)
                            );

                        })}

                      </tr>

                      {/* EBIT */}
                      <tr className="border-t bg-[#F5F5F5]">

                        <td className="px-2 py-2 text-xs font-semibold">
                          <AutoLabel>
                            EBIT
                          </AutoLabel>
                        </td>

                        {VISIBLE_YEARS.map((y) => {

                          const ebitda =
                            getRevenue(y) -
                            getCOGS(y) -
                            getSGNA(y) -
                            getOther(y);

                          const depreciation =
                            getNum(
                              getDepreciation(y)
                            );

                          return renderCalculated(
                            ebitda -
                            depreciation
                          );

                        })}

                      </tr>


                      {/* GAP */}
                      <tr>
                        <td
                          colSpan={VISIBLE_YEARS.length + 1}
                          className="h-4"
                        ></td>
                      </tr>


                      {/* ================================================== */}
                      {/* GROUP 4 */}
                      {/* Interest */}
                      {/* EBT */}
                      {/* ================================================== */}

                      {/* Interest */}
                      <tr className="border-t">

                        <td className="px-2 py-2 text-xs font-semibold">
                          Interest
                        </td>

                        {VISIBLE_YEARS.map((y) => {

                          const yearIndex =
                            ALL_MODEL_YEARS.indexOf(y);

                          return yearIndex <= 1
                            ? renderSimpleInput(
                              'incomeStatement',
                              'interest',
                              y
                            )
                            : renderCalculated(
                              getInterest(y)
                            );

                        })}

                      </tr>

                      {/* EBT */}
                      <tr className="border-t bg-[#F5F5F5]">

                        <td className="px-2 py-2 text-xs font-semibold">
                          <AutoLabel>
                            EBT
                          </AutoLabel>
                        </td>

                        {VISIBLE_YEARS.map((y) => {

                          const ebitda =
                            getRevenue(y) -
                            getCOGS(y) -
                            getSGNA(y) -
                            getOther(y);

                          const depreciation =
                            getNum(
                              getDepreciation(y)
                            );

                          const ebit =
                            ebitda -
                            depreciation;

                          const interest =
                            getInterest(y);

                          return renderCalculated(
                            ebit -
                            interest
                          );

                        })}

                      </tr>


                      {/* GAP */}
                      <tr>
                        <td
                          colSpan={VISIBLE_YEARS.length + 1}
                          className="h-4"
                        ></td>
                      </tr>


                      {/* ================================================== */}
                      {/* GROUP 5 */}
                      {/* Current Tax */}
                      {/* Deferred Tax */}
                      {/* Total Tax */}
                      {/* ================================================== */}

                      {/* Current Tax */}
                      <tr className="border-t">

                        <td className="px-2 py-2 text-xs font-semibold">
                          Current Tax
                        </td>

                        {VISIBLE_YEARS.map((y) => {

                          const yearIndex =
                            ALL_MODEL_YEARS.indexOf(y);

                          return yearIndex <= 1
                            ? renderSimpleInput(
                              'incomeStatement',
                              'currentTax',
                              y
                            )
                            : renderCalculated(
                              getCurrentTax(y)
                            );

                        })}

                      </tr>

                      {/* Deferred Tax */}
                      <tr className="border-t">

                        <td className="px-2 py-2 text-xs font-semibold">
                          Deferred Tax
                        </td>

                        {VISIBLE_YEARS.map((y) => {

                          const yearIndex =
                            ALL_MODEL_YEARS.indexOf(y);

                          return yearIndex <= 1
                            ? renderSimpleInput(
                              'incomeStatement',
                              'deferredTax',
                              y
                            )
                            : renderCalculated(
                              getDeferredTax(y)
                            );

                        })}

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
                              getCurrentTax(y)
                            );

                          const deferredTax =
                            getNum(
                              getDeferredTax(y)
                            );

                          return renderCalculated(
                            currentTax +
                            deferredTax
                          );

                        })}

                      </tr>


                      {/* GAP */}
                      <tr>
                        <td
                          colSpan={VISIBLE_YEARS.length + 1}
                          className="h-4"
                        ></td>
                      </tr>


                      {/* ================================================== */}
                      {/* GROUP 6 */}
                      {/* Net Income */}
                      {/* ================================================== */}

                      <tr className="border-t bg-[#F5F5F5]">

                        <td className="px-2 py-2 text-xs font-semibold">
                          <AutoLabel>
                            Net Income
                          </AutoLabel>
                        </td>

                        {VISIBLE_YEARS.map((y) => {

                          const ebitda =
                            getRevenue(y) -
                            getCOGS(y) -
                            getSGNA(y) -
                            getOther(y);

                          const depreciation =
                            getNum(
                              getDepreciation(y)
                            );

                          const ebit =
                            ebitda -
                            depreciation;

                          const interest =
                            getInterest(y);

                          const ebt =
                            ebit -
                            interest;

                          const currentTax =
                            getNum(
                              getCurrentTax(y)
                            );

                          const deferredTax =
                            getNum(
                              getDeferredTax(y)
                            );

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

                      {/* =========================================================
              DAYS IN PERIOD
          ========================================================= */}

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


                      {/* =========================================================
              REVENUE
          ========================================================= */}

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


                      {/* =========================================================
              COGS
          ========================================================= */}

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


                      {/* =========================================================
              AR DAYS
              
              Comes directly from:
              Step 2 → Drivers → Working Capital → AR Days
              
              No manual input here.
          ========================================================= */}

                      <tr className="border-t">
                        <td className="px-2 py-2 text-xs font-semibold">
                          AR Days
                        </td>

                        {VISIBLE_YEARS.map((y) => {

                          const arDays =
                            getNum(
                              formData.corporateFinancialData
                                ?.drivers
                                ?.workingCapital
                                ?.arDays?.[y]
                            );

                          return renderCalculated(arDays);
                        })}
                      </tr>


                      {/* =========================================================
              INVENTORY DAYS
              
              Comes directly from:
              Step 2 → Drivers → Working Capital → Inventory Days
              
              No manual input here.
          ========================================================= */}

                      <tr className="border-t">
                        <td className="px-2 py-2 text-xs font-semibold">
                          Inventory Days
                        </td>

                        {VISIBLE_YEARS.map((y) => {

                          const inventoryDays =
                            getNum(
                              formData.corporateFinancialData
                                ?.drivers
                                ?.workingCapital
                                ?.inventoryDays?.[y]
                            );

                          return renderCalculated(
                            inventoryDays
                          );
                        })}
                      </tr>


                      {/* =========================================================
              AP DAYS
              
              Comes directly from:
              Step 2 → Drivers → Working Capital → AP Days
              
              No manual input here.
          ========================================================= */}

                      <tr className="border-t">
                        <td className="px-2 py-2 text-xs font-semibold">
                          AP Days
                        </td>

                        {VISIBLE_YEARS.map((y) => {

                          const apDays =
                            getNum(
                              formData.corporateFinancialData
                                ?.drivers
                                ?.workingCapital
                                ?.apDays?.[y]
                            );

                          return renderCalculated(
                            apDays
                          );
                        })}
                      </tr>


                      {/* =========================================================
              AR TOTAL

              Excel formula:

              (AR Days / Days in Period) * Revenue

              Example:
              =(I138/I$132)*I133
          ========================================================= */}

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
                                ?.drivers
                                ?.workingCapital
                                ?.arDays?.[y]
                            );

                          const days =
                            getNum(
                              formData.corporateFinancialData
                                ?.workingCapital
                                ?.daysInPeriod?.[y]
                            ) || 365;

                          const revenue =
                            getRevenue(y);

                          const arTotal =
                            (arDays / days) * revenue;

                          return renderCalculated(
                            arTotal
                          );
                        })}
                      </tr>


                      {/* =========================================================
              INVENTORY TOTAL

              Formula:

              (Inventory Days / Days in Period) * COGS
          ========================================================= */}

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
                                ?.drivers
                                ?.workingCapital
                                ?.inventoryDays?.[y]
                            );

                          const days =
                            getNum(
                              formData.corporateFinancialData
                                ?.workingCapital
                                ?.daysInPeriod?.[y]
                            ) || 365;

                          const cogs =
                            getCOGS(y);

                          const inventoryTotal =
                            (inventoryDays / days) * cogs;

                          return renderCalculated(
                            inventoryTotal
                          );
                        })}
                      </tr>


                      {/* =========================================================
              AP TOTAL

              Formula:

              (AP Days / Days in Period) * COGS
          ========================================================= */}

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
                                ?.drivers
                                ?.workingCapital
                                ?.apDays?.[y]
                            );

                          const days =
                            getNum(
                              formData.corporateFinancialData
                                ?.workingCapital
                                ?.daysInPeriod?.[y]
                            ) || 365;

                          const cogs =
                            getCOGS(y);

                          const apTotal =
                            (apDays / days) * cogs;

                          return renderCalculated(
                            apTotal
                          );
                        })}
                      </tr>


                      {/* =========================================================
              CURRENT ASSETS

              Current Assets =
              AR Total + Inventory Total
          ========================================================= */}

                      <tr className="border-t bg-[#F5F5F5]">
                        <td className="px-2 py-2 text-xs font-semibold">
                          <AutoLabel>
                            Current Assets
                          </AutoLabel>
                        </td>

                        {VISIBLE_YEARS.map((y) => {

                          const arDays =
                            getNum(
                              formData.corporateFinancialData
                                ?.drivers
                                ?.workingCapital
                                ?.arDays?.[y]
                            );

                          const inventoryDays =
                            getNum(
                              formData.corporateFinancialData
                                ?.drivers
                                ?.workingCapital
                                ?.inventoryDays?.[y]
                            );

                          const days =
                            getNum(
                              formData.corporateFinancialData
                                ?.workingCapital
                                ?.daysInPeriod?.[y]
                            ) || 365;

                          const arTotal =
                            (arDays / days) *
                            getRevenue(y);

                          const inventoryTotal =
                            (inventoryDays / days) *
                            getCOGS(y);

                          const currentAssets =
                            arTotal + inventoryTotal;

                          return renderCalculated(
                            currentAssets
                          );
                        })}
                      </tr>


                      {/* =========================================================
              CURRENT LIABILITIES

              Current Liabilities =
              AP Total
          ========================================================= */}

                      <tr className="border-t bg-[#F5F5F5]">
                        <td className="px-2 py-2 text-xs font-semibold">
                          <AutoLabel>
                            Current Liabilities
                          </AutoLabel>
                        </td>

                        {VISIBLE_YEARS.map((y) => {

                          const apDays =
                            getNum(
                              formData.corporateFinancialData
                                ?.drivers
                                ?.workingCapital
                                ?.apDays?.[y]
                            );

                          const days =
                            getNum(
                              formData.corporateFinancialData
                                ?.workingCapital
                                ?.daysInPeriod?.[y]
                            ) || 365;

                          const apTotal =
                            (apDays / days) *
                            getCOGS(y);

                          return renderCalculated(
                            apTotal
                          );
                        })}
                      </tr>


                      {/* =========================================================
              NET WORKING CAPITAL

              NWC =
              Current Assets - Current Liabilities

              = AR Total + Inventory Total - AP Total
          ========================================================= */}

                      <tr className="border-t bg-[#F5F5F5]">
                        <td className="px-2 py-2 text-xs font-semibold">
                          <AutoLabel>
                            Net Working Capital
                          </AutoLabel>
                        </td>

                        {VISIBLE_YEARS.map((y) => {

                          const arDays =
                            getNum(
                              formData.corporateFinancialData
                                ?.drivers
                                ?.workingCapital
                                ?.arDays?.[y]
                            );

                          const inventoryDays =
                            getNum(
                              formData.corporateFinancialData
                                ?.drivers
                                ?.workingCapital
                                ?.inventoryDays?.[y]
                            );

                          const apDays =
                            getNum(
                              formData.corporateFinancialData
                                ?.drivers
                                ?.workingCapital
                                ?.apDays?.[y]
                            );

                          const days =
                            getNum(
                              formData.corporateFinancialData
                                ?.workingCapital
                                ?.daysInPeriod?.[y]
                            ) || 365;

                          const arTotal =
                            (arDays / days) *
                            getRevenue(y);

                          const inventoryTotal =
                            (inventoryDays / days) *
                            getCOGS(y);

                          const apTotal =
                            (apDays / days) *
                            getCOGS(y);

                          const netWorkingCapital =
                            arTotal +
                            inventoryTotal -
                            apTotal;

                          return renderCalculated(
                            netWorkingCapital
                          );
                        })}
                      </tr>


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


                          /* -----------------------------
                             CURRENT YEAR NWC
                          ----------------------------- */

                          const currentDays =
                            getNum(
                              formData.corporateFinancialData
                                ?.workingCapital
                                ?.daysInPeriod?.[y]
                            ) || 365;

                          const currentARDays =
                            getNum(
                              formData.corporateFinancialData
                                ?.drivers
                                ?.workingCapital
                                ?.arDays?.[y]
                            );

                          const currentInventoryDays =
                            getNum(
                              formData.corporateFinancialData
                                ?.drivers
                                ?.workingCapital
                                ?.inventoryDays?.[y]
                            );

                          const currentAPDays =
                            getNum(
                              formData.corporateFinancialData
                                ?.drivers
                                ?.workingCapital
                                ?.apDays?.[y]
                            );


                          const currentAR =
                            (currentARDays / currentDays) *
                            getRevenue(y);

                          const currentInventory =
                            (currentInventoryDays / currentDays) *
                            getCOGS(y);

                          const currentAP =
                            (currentAPDays / currentDays) *
                            getCOGS(y);

                          const currentNWC =
                            currentAR +
                            currentInventory -
                            currentAP;


                          /* -----------------------------
                             PREVIOUS YEAR NWC
                          ----------------------------- */

                          const previousDays =
                            getNum(
                              formData.corporateFinancialData
                                ?.workingCapital
                                ?.daysInPeriod?.[prevYear]
                            ) || 365;

                          const previousARDays =
                            getNum(
                              formData.corporateFinancialData
                                ?.drivers
                                ?.workingCapital
                                ?.arDays?.[prevYear]
                            );

                          const previousInventoryDays =
                            getNum(
                              formData.corporateFinancialData
                                ?.drivers
                                ?.workingCapital
                                ?.inventoryDays?.[prevYear]
                            );

                          const previousAPDays =
                            getNum(
                              formData.corporateFinancialData
                                ?.drivers
                                ?.workingCapital
                                ?.apDays?.[prevYear]
                            );


                          const previousAR =
                            (previousARDays / previousDays) *
                            getRevenue(prevYear);

                          const previousInventory =
                            (previousInventoryDays / previousDays) *
                            getCOGS(prevYear);

                          const previousAP =
                            (previousAPDays / previousDays) *
                            getCOGS(prevYear);

                          const previousNWC =
                            previousAR +
                            previousInventory -
                            previousAP;


                          /* -----------------------------
                             CASH FROM WC ITEMS
            
                             Previous NWC - Current NWC
                          ----------------------------- */

                          return renderCalculated(
                            currentNWC - previousNWC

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
