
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
      },

      depreciationSchedule: {
        capex: {},

        existingAsset: {
          usefulLife: '',
          ppeEndOf2022: ''
        },

        newAsset: {
          usefulLife: '',
          firstYearAccountingDepreciation: ''
        },

        // ADD THESE
        taxDepreciation: {
          firstYearTaxDepreciation: '',
          blendedTaxDepreciationRate: '',
          taxBasisForPPE: '',

        },
        taxLosses: ''
      },
      dcfSchedule: {
        valuationDate: "",
        firstExpectedCashFlow: "",
        firstFiscalYear: "",
        terminalValue: {}
      },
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


  const isCompleteWaccPeer = (peer) => {
    return [
      peer?.name,
      peer?.region,
      peer?.debt,
      peer?.equity,
      peer?.taxRate,
      peer?.leveredBeta
    ].every(
      (value) =>
        value !== undefined &&
        value !== null &&
        String(value).trim() !== ""
    );
  };



  // Average Unlevered Beta from WACC Peer Comparison
  const getAverageUnleveredBeta = () => {

    const values = getWaccPeers()
      .filter(isCompleteWaccPeer)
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


  const renderDepreciationSingleInput = (
    subsection,
    field,
    placeholder = "0"
  ) => {
    const value =
      formData.corporateFinancialData
        ?.depreciationSchedule
      ?.[subsection]
      ?.[field] ?? "";

    return (
      <input
        type="text"
        inputMode="decimal"
        value={value}
        placeholder={placeholder}
        onChange={(e) => {
          const newValue = e.target.value;

          if (!/^\d*\.?\d*$/.test(newValue)) {
            return;
          }

          setFormData((prev) => {
            const updated = structuredClone(prev);

            updated.corporateFinancialData
              .depreciationSchedule[subsection][field] =
              newValue;

            return updated;
          });
        }}
        className="w-full px-2 py-1.5 border rounded text-sm text-center"
      />
    );
  };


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

      // for (let i = 0; i < waccPeers.length; i++) {

      //   const peer = waccPeers[i];


      //   // NAME
      //   if (!peer.name?.trim()) {

      //     toast.error(
      //       `WACC Peer ${i + 1}: Name is required`
      //     );

      //     return false;
      //   }


      //   // REGION
      //   if (!peer.region?.trim()) {

      //     toast.error(
      //       `WACC Peer ${i + 1}: Region is required`
      //     );

      //     return false;
      //   }


      //   // DEBT
      //   if (
      //     peer.debt === "" ||
      //     peer.debt === undefined ||
      //     peer.debt === null
      //   ) {

      //     toast.error(
      //       `WACC Peer ${i + 1}: Debt is required`
      //     );

      //     return false;
      //   }


      //   // EQUITY
      //   if (
      //     peer.equity === "" ||
      //     peer.equity === undefined ||
      //     peer.equity === null
      //   ) {

      //     toast.error(
      //       `WACC Peer ${i + 1}: Equity is required`
      //     );

      //     return false;
      //   }


      //   // AVERAGE TAX RATE
      //   if (
      //     peer.taxRate === "" ||
      //     peer.taxRate === undefined ||
      //     peer.taxRate === null
      //   ) {

      //     toast.error(
      //       `WACC Peer ${i + 1}: Average Tax Rate is required`
      //     );

      //     return false;
      //   }


      //   // LEVERED BETA
      //   if (
      //     peer.leveredBeta === "" ||
      //     peer.leveredBeta === undefined ||
      //     peer.leveredBeta === null
      //   ) {

      //     toast.error(
      //       `WACC Peer ${i + 1}: Levered Beta is required`
      //     );

      //     return false;
      //   }
      // }


      // ==========================================================
      // WACC PEER VALIDATION
      // ==========================================================

      const peerFields = [
        ["name", "Name"],
        ["region", "Region"],
        ["debt", "Debt"],
        ["equity", "Equity"],
        ["taxRate", "Average Tax Rate"],
        ["leveredBeta", "Levered Beta"]
      ];

      for (let i = 0; i < waccPeers.length; i++) {

        const peer = waccPeers[i];

        // Check whether this row contains any user input
        const hasAnyValue = peerFields.some(([field]) => {
          const value = peer?.[field];

          return value !== undefined &&
            value !== null &&
            String(value).trim() !== "";
        });

        // Rows 2–5 can remain completely empty
        if (i > 0 && !hasAnyValue) {
          continue;
        }

        // Row 1 is mandatory.
        // Any optional row that has been started must also be completed.
        for (const [field, label] of peerFields) {

          const value = peer?.[field];

          if (
            value === undefined ||
            value === null ||
            String(value).trim() === ""
          ) {
            toast.error(
              `WACC Peer ${i + 1}: ${label} is required`
            );

            return false;
          }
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
        // ["currentTax", "Current Tax"],
        //["deferredTax", "Deferred Tax"]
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

  // const handleSubmit = async () => {
  //   setLoading(true);

  //   try {
  //     const endpoint =
  //       mode === 'edit'
  //         ? `${API_URL}/api/client-auth/corporate-profile`
  //         : `${API_URL}/api/client-auth/corporate-profile/complete`;

  //     const response = await fetch(endpoint, {
  //       method: 'PUT',
  //       headers: {
  //         'Content-Type': 'application/json'
  //       },
  //       credentials: 'include',
  //       body: JSON.stringify(formData)
  //     });

  //     const result = await response.json();

  //     if (result.success) {
  //       toast.success(
  //         mode === 'edit'
  //           ? 'Profile updated!'
  //           : 'Profile completed!'
  //       );

  //       if (result.data) {
  //         updateClient(result.data);
  //       }

  //       navigate('/client-dashboard');
  //     } else {
  //       toast.error(
  //         result.message || 'Failed to save'
  //       );
  //     }
  //   } catch (error) {
  //     toast.error('Failed to save');
  //   } finally {
  //     setLoading(false);
  //   }
  // };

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

        <div className="min-h-screen flex items-center justify-center pt-28 bg-[#F6F6F2]">
          <Loader2 className="w-12 h-12 text-[#4D5324] animate-spin" />
        </div>

        {/* <Footer /> */}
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

  console.log("FIXED COST PER UNIT DEBUG", {
    labor: getFixedCostPerUnit("labor", "2023"),
    utilities: getFixedCostPerUnit("utilities", "2023"),
    insurance: getFixedCostPerUnit("insurance", "2023"),
    subtotal: getFixedCostTotalPerUnit("2023")
  });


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

  // ============================================================
  // DEPRECIATION SCHEDULE
  // ============================================================

  const getSelectedCapex = (year) => {
    const selectedCase = getSelectedCase();

    return getNum(
      formData.corporateFinancialData?.drivers
        ?.capex?.[selectedCase]?.[year]
    );
  };


  const getDepreciationScheduleCapex = (year) => {
    const yearIndex = ALL_MODEL_YEARS.indexOf(year);

    if (yearIndex === -1) return 0;

    // 2023 and 2024
    if (yearIndex <= 1) {
      return getNum(
        formData.corporateFinancialData
          ?.depreciationSchedule
          ?.capex?.[year]
      );
    }

    // 2025 onwards
    return getSelectedCapex(year);
  };

  // ============================================================
  // TOTAL DEPRECIATION
  // ============================================================

  const getDepreciationScheduleTotal = (year) => {
    const yearIndex =
      ALL_MODEL_YEARS.indexOf(year);

    if (yearIndex === -1) return 0;

    const existingDepreciation =
      getExistingAssetDepreciation(year);

    let newAssetDepreciation = 0;

    // New asset cohorts start from 2025
    for (let i = 2; i < ALL_MODEL_YEARS.length; i++) {
      const cohortYear =
        ALL_MODEL_YEARS[i];

      if (
        ALL_MODEL_YEARS.indexOf(cohortYear) <=
        yearIndex
      ) {
        newAssetDepreciation +=
          getNewAssetDepreciation(
            cohortYear,
            year
          );
      }
    }

    return (
      existingDepreciation +
      newAssetDepreciation
    );
  };



  // ============================================================
  // DEPRECIATION SCHEDULE CALCULATIONS
  // ============================================================

  // Existing Asset - Percent of Full Year
  const getExistingAssetPercent = (year) => {
    const yearIndex = ALL_MODEL_YEARS.indexOf(year);

    if (yearIndex === -1) return 0;

    const usefulLife = getNum(
      formData.corporateFinancialData
        ?.depreciationSchedule
        ?.existingAsset
        ?.usefulLife
    );

    if (usefulLife <= 0) return 0;

    // First year starts at 100%
    let percentage = 0;

    for (let i = 0; i <= yearIndex; i++) {
      percentage = Math.min(
        Math.max(usefulLife - i, 0),
        1
      );
    }

    return percentage;
  };


  // Existing Asset Depreciation
  const getExistingAssetDepreciation = (year) => {
    const ppe = getNum(
      formData.corporateFinancialData
        ?.depreciationSchedule
        ?.existingAsset
        ?.ppeEndOf2022
    );

    const usefulLife = getNum(
      formData.corporateFinancialData
        ?.depreciationSchedule
        ?.existingAsset
        ?.usefulLife
    );

    if (ppe <= 0 || usefulLife <= 0) return 0;

    const perYear = ppe / usefulLife;

    return (
      perYear *
      getExistingAssetPercent(year)
    );
  };


  // New Asset - Percent of Full Year
  const getNewAssetPercent = (cohortYear, year) => {
    const cohortIndex =
      ALL_MODEL_YEARS.indexOf(cohortYear);

    const yearIndex =
      ALL_MODEL_YEARS.indexOf(year);

    if (
      cohortIndex === -1 ||
      yearIndex === -1 ||
      yearIndex < cohortIndex
    ) {
      return 0;
    }

    const usefulLife = getNum(
      formData.corporateFinancialData
        ?.depreciationSchedule
        ?.newAsset
        ?.usefulLife
    );

    const firstYearPercentage =
      getNum(
        formData.corporateFinancialData
          ?.depreciationSchedule
          ?.newAsset
          ?.firstYearAccountingDepreciation
      ) / 100;

    if (usefulLife <= 0) return 0;

    // First year of the asset
    if (yearIndex === cohortIndex) {
      return Math.min(
        firstYearPercentage,
        1
      );
    }

    // Following years
    const yearsAfterPurchase =
      yearIndex - cohortIndex;

    const depreciationUsedBefore =
      firstYearPercentage +
      Math.max(yearsAfterPurchase - 1, 0);

    return Math.min(
      Math.max(
        usefulLife - depreciationUsedBefore,
        0
      ),
      1
    );
  };


  // New Asset Depreciation for one cohort
  const getNewAssetDepreciation = (
    cohortYear,
    year
  ) => {
    const capex =
      getDepreciationScheduleCapex(
        cohortYear
      );

    const usefulLife = getNum(
      formData.corporateFinancialData
        ?.depreciationSchedule
        ?.newAsset
        ?.usefulLife
    );

    if (capex <= 0 || usefulLife <= 0) {
      return 0;
    }

    const perYear =
      capex / usefulLife;

    const percentage =
      getNewAssetPercent(
        cohortYear,
        year
      );

    return perYear * percentage;
  };


  // Total New Asset Depreciation
  const getTotalNewAssetDepreciation = (year) => {
    return VISIBLE_YEARS
      .slice(2)
      .reduce((total, cohortYear) => {
        return (
          total +
          getNewAssetDepreciation(
            cohortYear,
            year
          )
        );
      }, 0);
  };


  // TOTAL ASSET DEPRECIATION
  const getTotalAssetDepreciation = (year) => {
    const existing =
      getExistingAssetDepreciation(year);

    const newAssets =
      getTotalNewAssetDepreciation(year);

    return existing + newAssets;
  };


  // Depreciation used by Income Statement
  const getDepreciation = (year) => {
    const yearIndex =
      ALL_MODEL_YEARS.indexOf(year);

    // 2023 and 2024 remain USER INPUT
    if (yearIndex <= 1) {
      return getNum(
        formData.corporateFinancialData
          ?.incomeStatement
          ?.depreciation
        ?.[year]
      );
    }

    // 2025 onwards = calculated depreciation
    return getTotalAssetDepreciation(year);
  };


  // ============================================================
  // TAX DEPRECIATION / PP&E CALCULATIONS
  // ============================================================

  // First Year Tax Depreciation
  const getFirstYearTaxDepreciation = () => {
    return getNum(
      formData.corporateFinancialData
        ?.depreciationSchedule
        ?.taxDepreciation
        ?.firstYearTaxDepreciation
    );
  };


  // Blended Tax Depreciation Rate
  const getBlendedTaxDepreciationRate = () => {
    return getNum(
      formData.corporateFinancialData
        ?.depreciationSchedule
        ?.taxDepreciation
        ?.blendedTaxDepreciationRate
    );
  };


  // Tax Basis for PP&E
  const getTaxBasisForPPE = () => {
    return getNum(
      formData.corporateFinancialData
        ?.depreciationSchedule
        ?.taxDepreciation
        ?.taxBasisForPPE
    );
  };


  // ============================================================
  // PROPERTY PLANT & EQUIPMENT
  // ============================================================

  const getPPEBeginning = (year) => {
    const yearIndex = ALL_MODEL_YEARS.indexOf(year);

    if (yearIndex === -1) return 0;

    // 2023 starts with PP&E at end of 2022
    if (yearIndex === 0) {
      return getNum(
        formData.corporateFinancialData
          ?.depreciationSchedule
          ?.existingAsset
          ?.ppeEndOf2022
      );
    }

    // Following years = previous year's ending PP&E
    const previousYear =
      ALL_MODEL_YEARS[yearIndex - 1];

    return getPPEEnding(previousYear);
  };


  const getPPECapitalExpenditure = (year) => {
    return getDepreciationScheduleCapex(year);
  };


  const getPPEAccountingDepreciation = (year) => {
    return getDepreciation(year);
  };


  const getPPEEnding = (year) => {
    const beginning =
      getPPEBeginning(year);

    const capex =
      getPPECapitalExpenditure(year);

    const depreciation =
      getPPEAccountingDepreciation(year);

    return (
      beginning +
      capex -
      depreciation
    );
  };


  // ============================================================
  // TAX BASIS
  // ============================================================

  const getTaxBasisBeginning = (year) => {
    const yearIndex =
      ALL_MODEL_YEARS.indexOf(year);

    if (yearIndex === -1) return 0;

    // 2023 starts with user-entered Tax Basis for PP&E
    if (yearIndex === 0) {
      return getTaxBasisForPPE();
    }

    const previousYear =
      ALL_MODEL_YEARS[yearIndex - 1];

    return getTaxBasisEnding(previousYear);
  };


  const getTaxBasisCapitalExpenditure = (year) => {
    return getDepreciationScheduleCapex(year);
  };


  const getTaxDepreciation = (year) => {
    const beginning =
      getTaxBasisBeginning(year);

    const capex =
      getTaxBasisCapitalExpenditure(year);

    const firstYearTaxDepreciation =
      getFirstYearTaxDepreciation();

    const blendedTaxDepreciationRate =
      getBlendedTaxDepreciationRate();

    /*
      Excel formula:
  
      =-(I227+I228*$D$215)*$D$216
  
      Equivalent:
  
      -(Beginning Tax Basis
        + Capital Expenditure × First Year Tax Depreciation)
        × Blended Tax Depreciation Rate
    */

    return -(
      beginning +
      capex * (firstYearTaxDepreciation / 100)
    ) *
      (blendedTaxDepreciationRate / 100);
  };


  const getTaxBasisEnding = (year) => {
    const beginning =
      getTaxBasisBeginning(year);

    const capex =
      getTaxBasisCapitalExpenditure(year);

    const depreciation =
      getTaxDepreciation(year);

    return (
      beginning +
      capex +
      depreciation
    );
  };


  // ============================================================
  // INCOME TAX SCHEDULE - LEVERED CALCULATIONS
  // ============================================================

  // EBT directly from Income Statement
  const getIncomeTaxEBT = (year) => {
    return getNum(
      getEBT(year)
    );
  };

  const getEBT = (year) => {
    const ebitda =
      getRevenue(year) -
      getCOGS(year) -
      getSGNA(year) -
      getOther(year);

    const depreciation =
      getNum(getDepreciation(year));

    const ebit =
      ebitda -
      depreciation;

    const interest =
      getInterest(year);

    return ebit - interest;
  };

  // Profitable Before Taxes
  // = IF(EBT After Adjustment > 0, 1, 0)
  const getProfitableBeforeTaxes = (year) => {
    return getEBTAfterDepreciationAdjustment(year) > 0
      ? 1
      : 0;
  };


  // Tax Rate from Step 2 WACC
  const getIncomeTaxRate = () => {
    return getNum(
      formData.corporateFinancialData
        ?.drivers
        ?.wacc
        ?.taxRate
    );
  };


  // ============================================================
  // ADJUSTMENT FOR DEPRECIATION
  // ============================================================

  // EBT
  const getEBTAfterDepreciationAdjustment = (year) => {
    const ebt = getIncomeTaxEBT(year);

    const accountingDepreciation =
      getPPEAccountingDepreciation(year);

    const taxDepreciation =
      getTaxDepreciation(year);

    return (
      ebt +
      accountingDepreciation +
      taxDepreciation
    );
  };


  // ============================================================
  // TAX LOSSES
  // ============================================================

  // Beginning Tax Losses
  // const getTaxLossBeginning = (year) => {
  //   const yearIndex =
  //     ALL_MODEL_YEARS.indexOf(year);

  //   if (yearIndex === -1) return 0;

  //   // First year = user input
  //   if (yearIndex === 0) {
  //     return getNum(
  //       formData.corporateFinancialData
  //         ?.incomeTaxSchedule
  //         ?.taxLosses
  //     );
  //   }

  //   // Following years = previous year's ending
  //   const previousYear =
  //     ALL_MODEL_YEARS[yearIndex - 1];

  //   return getTaxLossEnding(previousYear);
  // };


  // Add: New Losses
  // = -MIN(EBT,0)
  // const getNewTaxLosses = (year) => {
  //   const ebt =
  //     getIncomeTaxEBT(year);

  //   return -Math.min(ebt, 0);
  // };


  // Less: Use of Tax Losses
  // = -MIN(Beginning Tax Losses, EBT After Adjustment)
  //   * Profitable Before Taxes
  // const getTaxLossUsed = (year) => {
  //   const beginning =
  //     getTaxLossBeginning(year);

  //   const ebtAfterAdjustment =
  //     getEBTAfterDepreciationAdjustment(year);

  //   const profitable =
  //     getProfitableBeforeTaxes(year);

  //   return (
  //     -Math.min(
  //       beginning,
  //       ebtAfterAdjustment
  //     ) * profitable
  //   );
  // };


  // Ending Tax Losses
  // const getTaxLossEnding = (year) => {
  //   const beginning =
  //     getTaxLossBeginning(year);

  //   const newLosses =
  //     getNewTaxLosses(year);

  //   const usedLosses =
  //     getTaxLossUsed(year);

  //   return (
  //     beginning +
  //     newLosses +
  //     usedLosses
  //   );
  // };


  // ============================================================
  // ADJUSTMENT FOR TAX LOSSES
  // ============================================================

  // EBT After Adjustment
  const getTaxLossAdjustmentEBT = (year) => {
    return getEBTAfterDepreciationAdjustment(year);
  };


  // Less: Use of Tax Losses 2
  // const getTaxLossAdjustmentUsed = (year) => {
  //   return getTaxLossUsed(year);
  // };


  // Taxable Income
  // const getTaxableIncome = (year) => {
  //   const ebtAfterAdjustment =
  //     getTaxLossAdjustmentEBT(year);

  //   const taxLossUsed =
  //     getTaxLossAdjustmentUsed(year);

  //   return (
  //     ebtAfterAdjustment +
  //     taxLossUsed
  //   );
  // };


  // ============================================================
  // UNUSED TAX LOSSES REMAINING?
  // = IF(Ending Tax Losses = 0, 0, 1)
  // ============================================================

  const getUnusedTaxLossesRemaining = (year) => {
    return getTaxLossEnding(year) === 0
      ? 0
      : 1;
  };


  // ============================================================
  // TAXES
  // ============================================================

  // Current Tax
  // = Tax Rate * Taxable Income
  const getIncomeTaxCurrentTax = (year) => {
    const taxRate =
      getIncomeTaxRate();

    const taxableIncome =
      getTaxableIncome(year);

    return (
      taxRate / 100 *
      taxableIncome
    );
  };


  // Total Tax
  // = MAX(Tax Rate * EBT, 0)
  const getIncomeTaxTotalTax = (year) => {
    const taxRate =
      getIncomeTaxRate();

    const ebt =
      getIncomeTaxEBT(year);

    return Math.max(
      (taxRate / 100) * ebt,
      0
    );
  };


  // Deferred Tax
  // = Total Tax - Current Tax
  const getIncomeTaxDeferredTax = (year) => {
    const totalTax =
      getIncomeTaxTotalTax(year);

    const currentTax =
      getIncomeTaxCurrentTax(year);

    return (
      totalTax -
      currentTax
    );
  };



  // ============================================================
  // INCOME TAX SCHEDULE - UNLEVERED CALCULATIONS
  // ============================================================

  // EBIT
  const getUnleveredEBIT = (year) => {
    const ebitda =
      getRevenue(year) -
      getCOGS(year) -
      getSGNA(year) -
      getOther(year);

    const depreciation =
      getNum(getDepreciation(year));

    return ebitda - depreciation;
  };

  // Profitable Before Taxes
  const getUnleveredProfitableBeforeTaxes = (year) => {
    const ebitAfterAdjustment =
      getUnleveredEBITAfterAdjustment(year);

    return ebitAfterAdjustment > 0 ? 1 : 0;
  };


  // Tax Rate
  const getUnleveredTaxRate = () => {
    return getNum(
      formData.corporateFinancialData
        ?.drivers
        ?.wacc
        ?.taxRate
    );
  };


  // Tax Losses User Input
  // Use the SAME Tax Losses value entered in
  // Income Tax Schedule (Levered)
  const getUnleveredTaxLossInput = () => {
    return getNum(
      formData.corporateFinancialData
        ?.depreciationSchedule
        ?.taxLosses
    );
  };


  // ============================================================
  // ADJUSTMENT FOR DEPRECIATION
  // ============================================================

  // EBIT
  const getUnleveredAdjustmentEBIT = (year) => {
    return getUnleveredEBIT(year);
  };


  // Add: Accounting Depreciation
  const getUnleveredAccountingDepreciation = (year) => {
    return Math.abs(
      getNum(
        getPPEAccountingDepreciation(year)
      )
    );
  };


  // Less: Tax Depreciation
  const getUnleveredTaxDepreciation = (year) => {
    return Math.abs(
      getNum(
        getTaxDepreciation(year)
      )
    );
  };


  // EBIT After Adjustment
  const getUnleveredEBITAfterAdjustment = (year) => {
    const ebit =
      getUnleveredAdjustmentEBIT(year);

    const accountingDepreciation =
      getUnleveredAccountingDepreciation(year);

    const taxDepreciation =
      getUnleveredTaxDepreciation(year);

    return (
      ebit +
      accountingDepreciation -
      taxDepreciation
    );
  };


  // ============================================================
  // ADJUSTMENT FOR TAX LOSSES
  // ============================================================

  // EBIT After Adjustment
  // const getUnleveredTaxLossAdjustmentEBIT = (year) => {
  //   return getUnleveredEBITAfterAdjustment(year);
  // };


  // Less: Use of Tax Losses
  const getUnleveredUseOfTaxLosses = (year) => {
    const yearIndex =
      ALL_MODEL_YEARS.indexOf(year);

    if (yearIndex === -1) return 0;

    const ebitAfterAdjustment =
      getUnleveredEBITAfterAdjustment(year);

    const beginningTaxLosses =
      getUnleveredTaxLossBeginning(year);

    const profitable =
      getUnleveredProfitableBeforeTaxes(year);

    return Math.min(
      beginningTaxLosses,
      Math.max(ebitAfterAdjustment, 0)
    ) * profitable;
  };


  // Taxable Income
  // const getUnleveredTaxableIncome = (year) => {
  //   const ebitAfterAdjustment =
  //     getUnleveredEBITAfterAdjustment(year);

  //   const useOfTaxLosses =
  //     getUnleveredUseOfTaxLosses(year);

  //   return Math.max(
  //     ebitAfterAdjustment -
  //     useOfTaxLosses,
  //     0
  //   );
  // };


  // ============================================================
  // TAX LOSSES
  // ============================================================

  // Beginning Tax Losses
  // const getUnleveredTaxLossBeginning = (year) => {
  //   const yearIndex =
  //     ALL_MODEL_YEARS.indexOf(year);

  //   if (yearIndex === -1) return 0;

  //   // First year = user input
  //   if (yearIndex === 0) {
  //     return getUnleveredTaxLossInput();
  //   }

  //   const previousYear =
  //     ALL_MODEL_YEARS[yearIndex - 1];

  //   return getUnleveredTaxLossEnding(
  //     previousYear
  //   );
  // };


  // Add: New Losses
  // const getUnleveredNewTaxLosses = (year) => {
  //   const ebit =
  //     getUnleveredEBIT(year);

  //   return -Math.min(
  //     ebit,
  //     0
  //   );
  // };


  // Less: Use of Tax Losses
  // const getUnleveredTaxLossUse = (year) => {
  //   const beginningTaxLosses =
  //     getUnleveredTaxLossBeginning(year);

  //   const ebitAfterAdjustment =
  //     getUnleveredEBITAfterAdjustment(year);

  //   const profitable =
  //     getUnleveredProfitableBeforeTaxes(year);

  //   return -(
  //     Math.min(
  //       beginningTaxLosses,
  //       Math.max(
  //         ebitAfterAdjustment,
  //         0
  //       )
  //     ) * profitable
  //   );
  // };


  // Ending Tax Losses
  // const getUnleveredTaxLossEnding = (year) => {
  //   const beginning =
  //     getUnleveredTaxLossBeginning(year);

  //   const newLosses =
  //     getUnleveredNewTaxLosses(year);

  //   const useOfLosses =
  //     getUnleveredTaxLossUse(year);

  //   return (
  //     beginning +
  //     newLosses +
  //     useOfLosses
  //   );
  // };


  // ============================================================
  // UNUSED TAX LOSSES REMAINING
  // ============================================================

  const getUnleveredTaxLossesRemaining = (year) => {
    return getUnleveredTaxLossEnding(year) === 0
      ? 0
      : 1;
  };


  // ============================================================
  // TAXES
  // ============================================================

  // Current Tax
  const getUnleveredCurrentTax = (year) => {
    const taxRate =
      getUnleveredTaxRate();

    const taxableIncome =
      getUnleveredTaxableIncome(year);

    return (
      taxRate *
      taxableIncome /
      100
    );
  };


  // Total Tax
  const getUnleveredTotalTax = (year) => {
    const taxRate =
      getUnleveredTaxRate();

    const ebit =
      getUnleveredEBIT(year);

    return Math.max(
      taxRate *
      ebit /
      100,
      0
    );
  };


  // Deferred Tax
  const getUnleveredDeferredTax = (year) => {
    const totalTax =
      getUnleveredTotalTax(year);

    const currentTax =
      getUnleveredCurrentTax(year);

    return (
      totalTax -
      currentTax
    );
  };




  // ============================================================
  // LEVERED - TAX LOSS CALCULATIONS
  // ============================================================

  const getTaxLossInput = () => {
    return getNum(
      formData.corporateFinancialData
        ?.depreciationSchedule
        ?.taxLosses
    );
  };


  // Beginning Tax Losses
  const getTaxLossBeginning = (year) => {
    const yearIndex = ALL_MODEL_YEARS.indexOf(year);

    if (yearIndex === -1) return 0;

    // First year = user entered Tax Losses
    if (yearIndex === 0) {
      return getTaxLossInput();
    }

    const previousYear =
      ALL_MODEL_YEARS[yearIndex - 1];

    return getTaxLossEnding(previousYear);
  };


  // Add: New Losses
  // = -MIN(EBT, 0)
  const getNewTaxLosses = (year) => {
    const ebt = getIncomeTaxEBT(year);

    return -Math.min(ebt, 0);
  };


  // Less: Use of Tax Losses
  // = -MIN(EBT After Adjustment, Beginning Tax Losses)
  //   * Profitable Before Taxes
  const getTaxLossUsed = (year) => {
    const ebtAfterAdjustment =
      getEBTAfterDepreciationAdjustment(year);

    const beginningTaxLosses =
      getTaxLossBeginning(year);

    const profitable =
      getProfitableBeforeTaxes(year);

    return (
      -Math.min(
        ebtAfterAdjustment,
        beginningTaxLosses
      ) * profitable
    );
  };


  // Ending Tax Losses
  const getTaxLossEnding = (year) => {
    const beginning =
      getTaxLossBeginning(year);

    const newLosses =
      getNewTaxLosses(year);

    const used =
      getTaxLossUsed(year);

    return (
      beginning +
      newLosses +
      used
    );
  };


  // ============================================================
  // ADJUSTMENT FOR TAX LOSSES
  // ============================================================

  // This row MUST come from the Tax Losses table.
  // Do not calculate a separate value here.
  const getTaxLossAdjustmentUsed = (year) => {
    return getTaxLossUsed(year);
  };


  // Taxable Income
  const getTaxableIncome = (year) => {
    const ebtAfterAdjustment =
      getEBTAfterDepreciationAdjustment(year);

    const useOfTaxLosses =
      getTaxLossUsed(year);

    return Math.max(
      ebtAfterAdjustment +
      useOfTaxLosses,
      0
    );
  };




  // ============================================================
  // UNLEVERED - TAX LOSS CALCULATIONS
  // ============================================================

  const getUnleveredTaxLossBeginning = (year) => {
    const yearIndex =
      ALL_MODEL_YEARS.indexOf(year);

    if (yearIndex === -1) return 0;

    // First year = same user-entered Tax Losses
    if (yearIndex === 0) {
      return getUnleveredTaxLossInput();
    }

    const previousYear =
      ALL_MODEL_YEARS[yearIndex - 1];

    return getUnleveredTaxLossEnding(
      previousYear
    );
  };


  // Add: New Losses
  // = -MIN(EBIT, 0)
  const getUnleveredNewTaxLosses = (year) => {
    const ebit =
      getUnleveredEBIT(year);

    return -Math.min(
      ebit,
      0
    );
  };


  // Less: Use of Tax Losses
  // = -MIN(EBIT After Adjustment, Beginning Tax Losses)
  //   * Profitable Before Taxes
  const getUnleveredTaxLossUse = (year) => {
    const ebitAfterAdjustment =
      getUnleveredEBITAfterAdjustment(year);

    const beginningTaxLosses =
      getUnleveredTaxLossBeginning(year);

    const profitable =
      getUnleveredProfitableBeforeTaxes(year);

    return (
      -Math.min(
        ebitAfterAdjustment,
        beginningTaxLosses
      ) * profitable
    );
  };


  // Ending
  const getUnleveredTaxLossEnding = (year) => {
    const beginning =
      getUnleveredTaxLossBeginning(year);

    const newLosses =
      getUnleveredNewTaxLosses(year);

    const used =
      getUnleveredTaxLossUse(year);

    return (
      beginning +
      newLosses +
      used
    );
  };


  // Adjustment table gets the value
  // directly from Tax Losses table.
  const getUnleveredTaxLossAdjustmentEBIT = (year) => {
    return getUnleveredEBITAfterAdjustment(year);
  };


  const getUnleveredTaxLossAdjustmentUsed = (year) => {
    return getUnleveredTaxLossUse(year);
  };


  // Taxable Income
  const getUnleveredTaxableIncome = (year) => {
    const ebitAfterAdjustment =
      getUnleveredEBITAfterAdjustment(year);

    const useOfTaxLosses =
      getUnleveredTaxLossUse(year);

    return Math.max(
      ebitAfterAdjustment +
      useOfTaxLosses,
      0
    );
  };



  // ============================================================
  // UNLEVERED FREE CASH FLOW SCHEDULE
  // ============================================================

  // ------------------------------------------------------------
  // TAX SHIELD FROM INTEREST
  // ------------------------------------------------------------

  // EBIT from Income Statement
  const getUFCF_EBIT = (year) => {
    const ebitda =
      getRevenue(year) -
      getCOGS(year) -
      getSGNA(year) -
      getOther(year);

    const depreciation =
      getNum(getDepreciation(year));

    return ebitda - depreciation;
  };


  // EBT from Income Statement
  const getUFCF_EBT = (year) => {
    const ebit =
      getUFCF_EBIT(year);

    const interest =
      getInterest(year);

    return ebit - interest;
  };


  // Tax Rate from Step 2 WACC
  const getUFCFTaxRate = () => {
    return getNum(
      formData.corporateFinancialData
        ?.drivers
        ?.wacc
        ?.taxRate
    );
  };


  // Current Taxes - Unlevered
  const getUFCFCurrentTaxUnlevered = (year) => {
    return getNum(
      getUnleveredCurrentTax(year)
    );
  };


  // Current Taxes - Levered
  const getUFCFCurrentTaxLevered = (year) => {
    return getNum(
      getIncomeTaxCurrentTax(year)
    );
  };


  // Total Tax Shield
  const getUFCFTaxShield = (year) => {
    return (
      getUFCFCurrentTaxUnlevered(year) -
      getUFCFCurrentTaxLevered(year)
    );
  };


  // ------------------------------------------------------------
  // EBITDA METHOD
  // ------------------------------------------------------------

  const getUFCF_EBITDA = (year) => {
    return (
      getRevenue(year) -
      getCOGS(year) -
      getSGNA(year) -
      getOther(year)
    );
  };


  // Current Taxes = negative of unlevered current tax
  const getUFCF_EBITDACurrentTax = (year) => {
    return -Math.abs(
      getUFCFCurrentTaxUnlevered(year)
    );
  };


  // Capital Expenditure from Step 2 / Depreciation Schedule
  const getUFCFCapitalExpenditure = (year) => {
    return -Math.abs(
      getNum(
        getDepreciationScheduleCapex(year)
      )
    );
  };


  // Change in Working Capital
  // Uses Cash from WC Items from Step 6
  const getUFCFChangeInWorkingCapital = (year) => {
    const yearIndex =
      ALL_MODEL_YEARS.indexOf(year);

    if (yearIndex === -1) return 0;

    // No previous year for the first model year
    if (yearIndex === 0) return 0;

    const previousYear =
      ALL_MODEL_YEARS[yearIndex - 1];

    // -----------------------------
    // CURRENT YEAR WORKING CAPITAL
    // -----------------------------

    const currentDays =
      getNum(
        formData.corporateFinancialData
          ?.workingCapital
          ?.daysInPeriod
        ?.[year]
      ) || 365;

    const currentRevenue =
      getRevenue(year);

    const currentCOGS =
      getCOGS(year);

    const currentARDays =
      getNum(
        formData.corporateFinancialData
          ?.workingCapital
          ?.arDays
        ?.[year]
      );

    const currentInventoryDays =
      getNum(
        formData.corporateFinancialData
          ?.workingCapital
          ?.inventoryDays
        ?.[year]
      );

    const currentAPDays =
      getNum(
        formData.corporateFinancialData
          ?.workingCapital
          ?.apDays
        ?.[year]
      );

    const currentAR =
      (currentARDays / currentDays) *
      currentRevenue;

    const currentInventory =
      (currentInventoryDays / currentDays) *
      currentCOGS;

    const currentAP =
      (currentAPDays / currentDays) *
      currentCOGS;

    const currentNWC =
      currentAR +
      currentInventory -
      currentAP;


    // -----------------------------
    // PREVIOUS YEAR WORKING CAPITAL
    // -----------------------------

    const previousDays =
      getNum(
        formData.corporateFinancialData
          ?.workingCapital
          ?.daysInPeriod
        ?.[previousYear]
      ) || 365;

    const previousRevenue =
      getRevenue(previousYear);

    const previousCOGS =
      getCOGS(previousYear);

    const previousARDays =
      getNum(
        formData.corporateFinancialData
          ?.workingCapital
          ?.arDays
        ?.[previousYear]
      );

    const previousInventoryDays =
      getNum(
        formData.corporateFinancialData
          ?.workingCapital
          ?.inventoryDays
        ?.[previousYear]
      );

    const previousAPDays =
      getNum(
        formData.corporateFinancialData
          ?.workingCapital
          ?.apDays
        ?.[previousYear]
      );

    const previousAR =
      (previousARDays / previousDays) *
      previousRevenue;

    const previousInventory =
      (previousInventoryDays / previousDays) *
      previousCOGS;

    const previousAP =
      (previousAPDays / previousDays) *
      previousCOGS;

    const previousNWC =
      previousAR +
      previousInventory -
      previousAP;


    // -----------------------------
    // CASH FROM WC ITEMS
    // -----------------------------
    // Step 6 formula:
    // Previous Year NWC - Current Year NWC

    return previousNWC - currentNWC;
  };


  // EBITDA Method UFCF
  const getUFCF_EBITDAMethod = (year) => {
    return (
      getUFCF_EBITDA(year) +
      getUFCF_EBITDACurrentTax(year) +
      getUFCFCapitalExpenditure(year) +
      getUFCFChangeInWorkingCapital(year)
    );
  };


  // ------------------------------------------------------------
  // NET INCOME METHOD
  // ------------------------------------------------------------

  const getUFCFNetIncome = (year) => {
    const ebit =
      getUFCF_EBIT(year);

    const interest =
      getInterest(year);

    const tax =
      getUFCFCurrentTaxLevered(year);

    return (
      ebit -
      interest -
      tax
    );
  };


  // Depreciation from Income Statement
  const getUFCFDepreciation = (year) => {
    return getNum(
      getDepreciation(year)
    );
  };


  // Deferred Tax from Income Statement
  const getUFCFDeferredTax = (year) => {
    return getNum(
      formData.corporateFinancialData
        ?.incomeStatement
        ?.deferredTax
      ?.[year]
    );
  };


  // Interest Expense from Income Statement
  const getUFCFInterestExpense = (year) => {
    return getNum(
      getInterest(year)
    );
  };


  // Tax Shield From Interest
  // Screenshot shows this as negative in Net Income Method
  const getUFCFNetIncomeTaxShield = (year) => {
    return -Math.abs(
      getUFCFTaxShield(year)
    );
  };


  // Net Income Method UFCF
  const getUFCFNetIncomeMethod = (year) => {
    return (
      getUFCFNetIncome(year) +
      getUFCFDepreciation(year) +
      getUFCFDeferredTax(year) +
      getUFCFInterestExpense(year) +
      getUFCFNetIncomeTaxShield(year) +
      getUFCFCapitalExpenditure(year) +
      getUFCFChangeInWorkingCapital(year)
    );
  };



  // ============================================================
  // DISCOUNTED CASH FLOW SCHEDULE - PERPETUITY METHOD
  // ============================================================

  // ------------------------------------------------------------
  // DATE HELPERS
  // ------------------------------------------------------------

  const parseDCFDate = (value) => {
    if (!value) return null;

    const date = new Date(`${value}T00:00:00`);

    return isNaN(date.getTime())
      ? null
      : date;
  };


  const formatDCFDate = (date) => {
    if (!date) return "";

    const year = date.getFullYear();
    const month = String(
      date.getMonth() + 1
    ).padStart(2, "0");

    const day = String(
      date.getDate()
    ).padStart(2, "0");

    return `${year}-${month}-${day}`;
  };


  // Excel EDATE(date, 12)
  const addDCFMonths = (date, months) => {
    if (!date) return null;

    const result = new Date(date);

    result.setMonth(
      result.getMonth() + months
    );

    return result;
  };


  // Excel YEARFRAC with default 30/360 basis.
  // This matches the 75.0% style shown in your model.
  const getDCFYearFrac = (
    startDate,
    endDate
  ) => {
    if (!startDate || !endDate) return 0;

    let startDay = startDate.getDate();
    let endDay = endDate.getDate();

    const startMonth =
      startDate.getMonth() + 1;

    const endMonth =
      endDate.getMonth() + 1;

    const startYear =
      startDate.getFullYear();

    const endYear =
      endDate.getFullYear();

    if (startDay === 31) {
      startDay = 30;
    }

    if (
      endDay === 31 &&
      startDay === 30
    ) {
      endDay = 30;
    }

    return (
      (
        (endYear - startYear) * 360 +
        (endMonth - startMonth) * 30 +
        (endDay - startDay)
      ) / 360
    );
  };


  // ------------------------------------------------------------
  // DCF INPUTS
  // ------------------------------------------------------------

  const getDCFValuationDate = () => {
    return parseDCFDate(
      formData.corporateFinancialData
        ?.dcfSchedule
        ?.valuationDate
    );
  };


  const getDCFFirstExpectedCashFlow = () => {
    return parseDCFDate(
      formData.corporateFinancialData
        ?.dcfSchedule
        ?.firstExpectedCashFlow
    );
  };


  const getDCFFirstFiscalYear = () => {
    return parseDCFDate(
      formData.corporateFinancialData
        ?.dcfSchedule
        ?.firstFiscalYear
    );
  };


  // ------------------------------------------------------------
  // DCF DATES
  // ------------------------------------------------------------

  // Valuation column
  const getDCFValuationDateValue = () => {
    return getDCFValuationDate();
  };


  // Fiscal Year End
  const getDCFFiscalYearEnd = (yearIndex) => {
    const firstDate =
      getDCFFirstFiscalYear();

    if (!firstDate) return null;

    return addDCFMonths(
      firstDate,
      yearIndex * 12
    );
  };


  // Cash Flow Timing
  const getDCFCashFlowTiming = (yearIndex) => {
    const firstDate =
      getDCFFirstExpectedCashFlow();

    if (!firstDate) return null;

    return addDCFMonths(
      firstDate,
      yearIndex * 12
    );
  };


  // ------------------------------------------------------------
  // TERMINAL GROWTH + WACC
  // ------------------------------------------------------------

  const getDCFTerminalGrowthRate = () => {
    return getNum(
      formData.corporateFinancialData
        ?.drivers
        ?.otherInputs
        ?.terminalGrowthRate
    );
  };


  // Use your existing WACC calculation if available.
  const getDCFWACC = () => {

    if (
      typeof getWACC === "function"
    ) {
      return getNum(
        getWACC()
      );
    }

    if (
      typeof getWeightedAverageCostOfCapital ===
      "function"
    ) {
      return getNum(
        getWeightedAverageCostOfCapital()
      );
    }

    return 0;
  };


  // ------------------------------------------------------------
  // UNLEVERED FREE CASH FLOW
  // ------------------------------------------------------------

  const getDCFUFCF = (year, yearIndex) => {

    // Valuation column = 0
    if (yearIndex === -1) {
      return 0;
    }

    return getNum(
      getUFCFNetIncomeMethod(year)
    );
  };


  // ------------------------------------------------------------
  // UNADJUSTED CASH FLOW
  // ------------------------------------------------------------

  // Discrete Forecast
  const getDCFUnadjustedDiscreteForecast = (
    year,
    yearIndex
  ) => {
    return getDCFUFCF(
      year,
      yearIndex
    );
  };


  // Terminal Value
  const getDCFUserTerminalValue = (
    year,
    yearIndex
  ) => {

    // Last forecast year = calculated
    if (
      yearIndex ===
      VISIBLE_YEARS.length - 1
    ) {

      const lastUFCF =
        getDCFUFCF(
          year,
          yearIndex
        );

      const terminalGrowth =
        getDCFTerminalGrowthRate();

      const wacc =
        getDCFWACC();

      if (
        wacc === 0 ||
        wacc <= terminalGrowth
      ) {
        return 0;
      }

      return (
        lastUFCF /
        (
          wacc -
          terminalGrowth / 100
        )
      );
    }


    // Previous terminal values are USER INPUT
    return getNum(
      formData.corporateFinancialData
        ?.dcfSchedule
        ?.terminalValue
      ?.[year]
    );
  };


  // Total Cash Flow
  const getDCFUnadjustedTotalCashFlow = (
    year,
    yearIndex
  ) => {

    return (
      getDCFUnadjustedDiscreteForecast(
        year,
        yearIndex
      ) +
      getDCFUserTerminalValue(
        year,
        yearIndex
      )
    );
  };


  // ------------------------------------------------------------
  // ADJUSTED CASH FLOW
  // ------------------------------------------------------------

  const getDCFPartialPeriodAdjustment = (
    yearIndex
  ) => {

    if (yearIndex === 0) {
      const valuationDate =
        getDCFValuationDate();

      const fiscalYearEnd =
        getDCFFiscalYearEnd(
          yearIndex
        );

      return getDCFYearFrac(
        valuationDate,
        fiscalYearEnd
      );
    }

    const previousFiscalYearEnd =
      getDCFFiscalYearEnd(
        yearIndex - 1
      );

    const currentFiscalYearEnd =
      getDCFFiscalYearEnd(
        yearIndex
      );

    return getDCFYearFrac(
      previousFiscalYearEnd,
      currentFiscalYearEnd
    );
  };


  // Adjusted Discrete Forecast
  const getDCFAdjustedDiscreteForecast = (
    year,
    yearIndex
  ) => {

    const unadjusted =
      getDCFUnadjustedDiscreteForecast(
        year,
        yearIndex
      );

    const adjustment =
      getDCFPartialPeriodAdjustment(
        yearIndex
      );

    return (
      unadjusted *
      adjustment
    );
  };


  // Adjusted Terminal Value
  const getDCFAdjustedTerminalValue = (
    year,
    yearIndex
  ) => {
    return getDCFUserTerminalValue(
      year,
      yearIndex
    );
  };


  // Adjusted Total Cash Flow
  const getDCFAdjustedTotalCashFlow = (
    year,
    yearIndex
  ) => {

    return (
      getDCFAdjustedDiscreteForecast(
        year,
        yearIndex
      ) +
      getDCFAdjustedTerminalValue(
        year,
        yearIndex
      )
    );
  };


  // ------------------------------------------------------------
  // DISCOUNTED CASH FLOW
  // ------------------------------------------------------------

  const getDCFYearsOfDiscounting = (
    yearIndex
  ) => {

    if (yearIndex === 0) {

      const valuationDate =
        getDCFValuationDate();

      const cashFlowDate =
        getDCFCashFlowTiming(
          yearIndex
        );

      return getDCFYearFrac(
        valuationDate,
        cashFlowDate
      );
    }

    const previousCashFlowDate =
      getDCFCashFlowTiming(
        yearIndex - 1
      );

    const currentCashFlowDate =
      getDCFCashFlowTiming(
        yearIndex
      );

    const previousYears =
      getDCFYearsOfDiscounting(
        yearIndex - 1
      );

    return (
      previousYears +
      getDCFYearFrac(
        previousCashFlowDate,
        currentCashFlowDate
      )
    );
  };


  // Discounted Discrete Forecast
  const getDCFDiscountedDiscreteForecast = (
    year,
    yearIndex
  ) => {

    const cashFlow =
      getDCFAdjustedDiscreteForecast(
        year,
        yearIndex
      );

    const years =
      getDCFYearsOfDiscounting(
        yearIndex
      );

    const wacc =
      getDCFWACC();

    if (wacc === 0) {
      return cashFlow;
    }

    return (
      cashFlow /
      Math.pow(
        1 + wacc / 100,
        years
      )
    );
  };


  // Discounted Terminal Value
  const getDCFDiscountedTerminalValue = (
    year,
    yearIndex
  ) => {

    const terminalValue =
      getDCFAdjustedTerminalValue(
        year,
        yearIndex
      );

    const years =
      getDCFYearsOfDiscounting(
        yearIndex
      );

    const wacc =
      getDCFWACC();

    if (wacc === 0) {
      return terminalValue;
    }

    return (
      terminalValue /
      Math.pow(
        1 + wacc / 100,
        years
      )
    );
  };


  // Discounted Total Cash Flow
  const getDCFDiscountedTotalCashFlow = (
    year,
    yearIndex
  ) => {

    return (
      getDCFDiscountedDiscreteForecast(
        year,
        yearIndex
      ) +
      getDCFDiscountedTerminalValue(
        year,
        yearIndex
      )
    );
  };


  // ------------------------------------------------------------
  // ENTERPRISE VALUE
  // ------------------------------------------------------------

  const getDCFManualEnterpriseValue = () => {

    return VISIBLE_YEARS.reduce(
      (total, year, index) => {
        return (
          total +
          getDCFDiscountedTotalCashFlow(
            year,
            index
          )
        );
      },
      0
    );
  };


  // XNPV
  const getDCFXNPV = () => {

    const valuationDate =
      getDCFValuationDate();

    if (!valuationDate) return 0;

    const cashFlows = [
      0,
      ...VISIBLE_YEARS.map(
        (year, index) =>
          getDCFAdjustedTotalCashFlow(
            year,
            index
          )
      )
    ];

    const dates = [
      valuationDate,
      ...VISIBLE_YEARS.map(
        (_, index) =>
          getDCFCashFlowTiming(
            index
          )
      )
    ];

    const firstDate =
      dates[0];

    const wacc =
      getDCFWACC();

    if (!firstDate || wacc === -100) {
      return 0;
    }

    return cashFlows.reduce(
      (total, cashFlow, index) => {

        if (index === 0) {
          return total + cashFlow;
        }

        const days =
          (
            dates[index] -
            firstDate
          ) /
          (1000 * 60 * 60 * 24);

        const years =
          days / 365;

        return (
          total +
          cashFlow /
          Math.pow(
            1 + wacc / 100,
            years
          )
        );

      },
      0
    );
  };


  // ------------------------------------------------------------
  // ENTERPRISE VALUE BREAKDOWN
  // ------------------------------------------------------------

  const getDCFEnterpriseValueFromBreakdown = () => {
    return getDCFManualEnterpriseValue();
  };


  const getDCFDiscretePV = () => {

    return VISIBLE_YEARS.reduce(
      (total, year, index) => {

        return (
          total +
          getDCFDiscountedDiscreteForecast(
            year,
            index
          )
        );

      },
      0
    );
  };


  const getDCFTerminalPV = () => {

    return VISIBLE_YEARS.reduce(
      (total, year, index) => {

        return (
          total +
          getDCFDiscountedTerminalValue(
            year,
            index
          )
        );

      },
      0
    );
  };


  const getDCFEnterpriseValue = () => {
    return (
      getDCFDiscretePV() +
      getDCFTerminalPV()
    );
  };


  // ------------------------------------------------------------
  // EQUITY VALUE
  // ------------------------------------------------------------

  const getDCFNetDebt = () => {

    return getNum(
      formData.corporateFinancialData
        ?.drivers
        ?.otherInputs
        ?.netDebt
    );
  };


  const getDCFEquityValue = () => {

    const enterpriseValue =
      getDCFXNPV();

    const netDebt =
      getDCFNetDebt();

    return (
      enterpriseValue -
      netDebt
    );
  };


  // ------------------------------------------------------------
  // EQUITY VALUE PER SHARE
  // ------------------------------------------------------------

  const getDSharesOutstanding = () => {

    return getNum(
      formData.corporateFinancialData
        ?.drivers
        ?.otherInputs
        ?.sharesOutstanding
    );
  };


  const getDCFEquityValuePerShare = () => {

    const equityValue =
      getDCFEquityValue();

    const shares =
      getDSharesOutstanding();

    if (shares === 0) return 0;

    return (
      equityValue /
      shares
    );
  };

  // ============================================================
  // DISCOUNTED CASH FLOW SCHEDULE - MULTIPLE METHOD
  // ========================================================


  const getDCFMultipleTerminalMultiple = () => {
    return getNum(
      formData.corporateFinancialData
        ?.drivers
        ?.otherInputs
        ?.terminalEbitdaMultiple
    );
  };

  const getDCFMultipleWACC = () => {
    return getNum(getDCFWACC());
  };

  // UFCF from existing UFCF Net Income Method
  const getDCFMultipleUFCF = (year, index) => {
    return getNum(
      getDCFUFCF(year, index)
    );
  };

  // EBITDA from Income Statement
  const getDCFMultipleEBITDA = (year) => {
    return (
      getRevenue(year) -
      getCOGS(year) -
      getSGNA(year) -
      getOther(year)
    );
  };

  // ---------------------------------------------------------
  // TERMINAL ADJUSTMENT
  // = YEARFRAC(last Cash Flow Timing,last Fiscal Year End)
  // ---------------------------------------------------------

  const getDCFMultipleTerminalAdjustment = () => {
    const lastIndex =
      VISIBLE_YEARS.length - 1;

    const lastFiscalYearEnd =
      getDCFFiscalYearEnd(lastIndex);

    const lastCashFlowTiming =
      getDCFCashFlowTiming(lastIndex);

    if (
      !lastFiscalYearEnd ||
      !lastCashFlowTiming
    ) {
      return 0;
    }

    const start =
      new Date(lastCashFlowTiming);

    const end =
      new Date(lastFiscalYearEnd);

    if (
      isNaN(start.getTime()) ||
      isNaN(end.getTime())
    ) {
      return 0;
    }

    return (
      (end - start) /
      (1000 * 60 * 60 * 24 * 365)
    );
  };

  // ---------------------------------------------------------
  // UNADJUSTED CASH FLOW
  // ---------------------------------------------------------

  const getDCFMultipleDiscreteForecast = (
    year,
    index
  ) => {
    return getDCFMultipleUFCF(
      year,
      index
    );
  };

  const getDCFMultipleTerminalValue = () => {
    const lastIndex =
      VISIBLE_YEARS.length - 1;

    const lastYear =
      VISIBLE_YEARS[lastIndex];

    const ebitda =
      getDCFMultipleEBITDA(lastYear);

    const terminalMultiple =
      getDCFMultipleTerminalMultiple();

    const wacc =
      getDCFMultipleWACC();

    const terminalAdjustment =
      getDCFMultipleTerminalAdjustment();

    if (
      ebitda === 0 ||
      terminalMultiple === 0
    ) {
      return 0;
    }

    return (
      (ebitda * terminalMultiple) /
      Math.pow(
        1 + wacc / 100,
        terminalAdjustment
      )
    );
  };

  const getDCFMultipleUnadjustedTerminalValue = (
    year,
    index
  ) => {
    if (
      index !==
      VISIBLE_YEARS.length - 1
    ) {
      return 0;
    }

    const ebitda =
      getDCFMultipleEBITDA(year);

    const terminalMultiple =
      getDCFMultipleTerminalMultiple();

    const wacc =
      getDCFMultipleWACC();

    const terminalAdjustment =
      getDCFMultipleTerminalAdjustment();

    return (
      (ebitda * terminalMultiple) /
      Math.pow(
        1 + wacc / 100,
        terminalAdjustment
      )
    );
  };

  const getDCFMultipleUnadjustedTotalCashFlow = (
    year,
    index
  ) => {
    return (
      getDCFMultipleDiscreteForecast(
        year,
        index
      ) +
      getDCFMultipleUnadjustedTerminalValue(
        year,
        index
      )
    );
  };

  // ---------------------------------------------------------
  // ADJUSTED CASH FLOW
  // ---------------------------------------------------------

  const getDCFMultiplePartialPeriodAdjustment = (
    index
  ) => {
    return getDCFPartialPeriodAdjustment(
      index
    );
  };

  const getDCFMultipleAdjustedDiscreteForecast = (
    year,
    index
  ) => {
    const discreteForecast =
      getDCFMultipleDiscreteForecast(
        year,
        index
      );

    const adjustment =
      getDCFMultiplePartialPeriodAdjustment(
        index
      );

    return (
      discreteForecast *
      adjustment
    );
  };

  const getDCFMultipleAdjustedTerminalValue = (
    year,
    index
  ) => {
    const terminalValue =
      getDCFMultipleUnadjustedTerminalValue(
        year,
        index
      );

    const adjustment =
      getDCFMultiplePartialPeriodAdjustment(
        index
      );

    return (
      terminalValue *
      adjustment
    );
  };

  const getDCFMultipleAdjustedTotalCashFlow = (
    year,
    index
  ) => {
    return (
      getDCFMultipleAdjustedDiscreteForecast(
        year,
        index
      ) +
      getDCFMultipleAdjustedTerminalValue(
        year,
        index
      )
    );
  };

  // ---------------------------------------------------------
  // DISCOUNTED CASH FLOW
  // ---------------------------------------------------------

  const getDCFMultipleYearsOfDiscounting = (
    index
  ) => {
    if (index === 0) {
      return 0;
    }

    const currentDate =
      getDCFCashFlowTiming(index);

    const previousDate =
      index === 1
        ? getDCFValuationDateValue()
        : getDCFCashFlowTiming(
          index - 1
        );

    if (
      !currentDate ||
      !previousDate
    ) {
      return 0;
    }

    const start =
      new Date(previousDate);

    const end =
      new Date(currentDate);

    if (
      isNaN(start.getTime()) ||
      isNaN(end.getTime())
    ) {
      return 0;
    }

    const yearFraction =
      (end - start) /
      (1000 * 60 * 60 * 24 * 365);

    return (
      getDCFMultipleYearsOfDiscounting(
        index - 1
      ) +
      yearFraction
    );
  };

  const getDCFMultipleDiscountedDiscreteForecast = (
    year,
    index
  ) => {
    const adjustedForecast =
      getDCFMultipleAdjustedDiscreteForecast(
        year,
        index
      );

    const years =
      getDCFMultipleYearsOfDiscounting(
        index
      );

    const wacc =
      getDCFMultipleWACC();

    return (
      adjustedForecast /
      Math.pow(
        1 + wacc / 100,
        years
      )
    );
  };

  const getDCFMultipleDiscountedTerminalValue = (
    year,
    index
  ) => {
    const adjustedTerminal =
      getDCFMultipleAdjustedTerminalValue(
        year,
        index
      );

    const years =
      getDCFMultipleYearsOfDiscounting(
        index
      );

    const wacc =
      getDCFMultipleWACC();

    return (
      adjustedTerminal /
      Math.pow(
        1 + wacc / 100,
        years
      )
    );
  };

  const getDCFMultipleDiscountedTotalCashFlow = (
    year,
    index
  ) => {
    return (
      getDCFMultipleDiscountedDiscreteForecast(
        year,
        index
      ) +
      getDCFMultipleDiscountedTerminalValue(
        year,
        index
      )
    );
  };

  // ---------------------------------------------------------
  // VALUE SUMMARY
  // ---------------------------------------------------------

  const getDCFMultipleManualEnterpriseValue = () => {
    return VISIBLE_YEARS.reduce(
      (total, year, index) =>
        total +
        getDCFMultipleDiscountedTotalCashFlow(
          year,
          index
        ),
      0
    );
  };

  const getDCFMultipleXNPV = () => {
    const cashFlows =
      VISIBLE_YEARS.map(
        (year, index) =>
          getDCFMultipleAdjustedTotalCashFlow(
            year,
            index
          )
      );

    const dates = [
      getDCFValuationDateValue(),
      ...VISIBLE_YEARS.map(
        (_, index) =>
          getDCFCashFlowTiming(index)
      )
    ];

    if (
      !getDCFValuationDateValue()
    ) {
      return 0;
    }

    const rate =
      getDCFMultipleWACC() / 100;

    let npv = 0;

    const valuationDate =
      new Date(
        getDCFValuationDateValue()
      );

    cashFlows.forEach(
      (cashFlow, index) => {
        const date =
          new Date(dates[index + 1]);

        const days =
          (
            date -
            valuationDate
          ) /
          (1000 * 60 * 60 * 24);

        npv +=
          cashFlow /
          Math.pow(
            1 + rate,
            days / 365
          );
      }
    );

    return npv;
  };

  const getDCFMultiplePVOfDiscrete = () => {
    return VISIBLE_YEARS.reduce(
      (total, year, index) =>
        total +
        getDCFMultipleDiscountedDiscreteForecast(
          year,
          index
        ),
      0
    );
  };

  const getDCFMultiplePVOfTerminal = () => {
    return VISIBLE_YEARS.reduce(
      (total, year, index) =>
        total +
        getDCFMultipleDiscountedTerminalValue(
          year,
          index
        ),
      0
    );
  };

  const getDCFMultipleEnterpriseValue = () => {
    return (
      getDCFMultiplePVOfDiscrete() +
      getDCFMultiplePVOfTerminal()
    );
  };

  const getDCFMultipleNetDebt = () => {
    return getNum(
      formData.corporateFinancialData
        ?.drivers
        ?.otherInputs
        ?.netDebt
    );
  };

  const getDCFMultipleEquityValue = () => {
    return (
      getDCFMultipleXNPV() -
      getDCFMultipleNetDebt()
    );
  };

  const getDCFMultipleSharesOutstanding = () => {
    return getNum(
      formData.corporateFinancialData
        ?.drivers
        ?.otherInputs
        ?.sharesOutstanding
    );
  };

  const getDCFMultipleEquityValuePerShare = () => {
    const shares =
      getDCFMultipleSharesOutstanding();

    if (shares === 0) {
      return 0;
    }

    return (
      getDCFMultipleEquityValue() /
      shares
    );
  };



  // ============================================================
  // STEP 6 - RATIO ANALYSIS
  // ============================================================

  // ------------------------------------------------------------
  // VALUATION BASIS
  // ------------------------------------------------------------

  const getStep6PerpetuityEnterpriseValue = () => {
    return getNum(
      getDCFEnterpriseValue()
    );
  };

  const getStep6MultipleEnterpriseValue = () => {
    return getNum(
      getDCFMultipleXNPV()
    );
  };

  const getStep6NetDebt = () => {
    return getNum(
      formData.corporateFinancialData
        ?.drivers
        ?.otherInputs
        ?.netDebt
    );
  };

  const getStep6TotalDebt = () => {
    return getNum(
      formData.corporateFinancialData
        ?.drivers
        ?.wacc
        ?.totalDebt
    );
  };

  const getStep6MarketCapitalization = () => {
    return getNum(
      formData.corporateFinancialData
        ?.drivers
        ?.wacc
        ?.marketCapitalization
    );
  };


  // ------------------------------------------------------------
  // INCOME STATEMENT VALUES
  // ------------------------------------------------------------

  const getStep6Revenue = (year) => {
    return getNum(
      getRevenue(year)
    );
  };

  const getStep6GrossProfit = (year) => {
    return (
      getStep6Revenue(year) -
      getNum(getCOGS(year))
    );
  };

  const getStep6EBITDA = (year) => {
    return (
      getStep6GrossProfit(year) -
      getNum(getSGNA(year)) -
      getNum(getOther(year))
    );
  };

  const getStep6NetIncome = (year) => {
    const ebitda =
      getStep6EBITDA(year);

    const depreciation =
      getNum(getDepreciation(year));

    const interest =
      getNum(getInterest(year));

    const ebt =
      ebitda -
      depreciation -
      interest;

    const currentTax =
      getNum(getCurrentTax(year));

    const deferredTax =
      getNum(getDeferredTax(year));

    return (
      ebt -
      currentTax -
      deferredTax
    );
  };


  // ------------------------------------------------------------
  // WORKING CAPITAL VALUES
  // ------------------------------------------------------------

  const getStep6WorkingCapitalDays = (year) => {
    return (
      getNum(
        formData.corporateFinancialData
          ?.workingCapital
          ?.daysInPeriod?.[year]
      ) || 365
    );
  };

  const getStep6ARTotal = (year) => {
    const days =
      getStep6WorkingCapitalDays(year);

    const arDays =
      getNum(
        formData.corporateFinancialData
          ?.workingCapital
          ?.arDays?.[year]
      );

    return (
      arDays *
      getStep6Revenue(year) /
      days
    );
  };

  const getStep6InventoryTotal = (year) => {
    const days =
      getStep6WorkingCapitalDays(year);

    const inventoryDays =
      getNum(
        formData.corporateFinancialData
          ?.workingCapital
          ?.inventoryDays?.[year]
      );

    return (
      inventoryDays *
      getNum(getCOGS(year)) /
      days
    );
  };

  const getStep6APTotal = (year) => {
    const days =
      getStep6WorkingCapitalDays(year);

    const apDays =
      getNum(
        formData.corporateFinancialData
          ?.workingCapital
          ?.apDays?.[year]
      );

    return (
      apDays *
      getNum(getCOGS(year)) /
      days
    );
  };

  const getStep6CurrentAssets = (year) => {
    return (
      getStep6ARTotal(year) +
      getStep6InventoryTotal(year)
    );
  };

  const getStep6CurrentLiabilities = (year) => {
    return getStep6APTotal(year);
  };


  // ------------------------------------------------------------
  // QUICK RATIO
  // = (Current Assets - Inventory) / Current Liabilities
  // ------------------------------------------------------------

  const getStep6QuickRatio = (year) => {
    const currentAssets =
      getStep6CurrentAssets(year);

    const inventory =
      getStep6InventoryTotal(year);

    const currentLiabilities =
      getStep6CurrentLiabilities(year);

    if (currentLiabilities === 0) {
      return null;
    }

    return (
      (currentAssets - inventory) /
      currentLiabilities
    );
  };


  // ------------------------------------------------------------
  // EV / EBITDA
  // ------------------------------------------------------------

  const getStep6EVEBITDA = (year) => {
    const ebitda =
      getStep6EBITDA(year);

    if (ebitda === 0) {
      return null;
    }

    return (
      getStep6PerpetuityEnterpriseValue() /
      ebitda
    );
  };


  // ------------------------------------------------------------
  // DEBT / EBITDA
  // ------------------------------------------------------------

  const getStep6DebtEBITDA = (year) => {
    const ebitda =
      getStep6EBITDA(year);

    const totalDebt =
      getStep6TotalDebt();

    if (ebitda === 0) {
      return null;
    }

    return (
      totalDebt /
      ebitda
    );
  };


  // ------------------------------------------------------------
  // ROE
  // = Net Income / Market Capitalization
  // ------------------------------------------------------------

  const getStep6ROE = (year) => {
    const marketCap =
      getStep6MarketCapitalization();

    if (marketCap === 0) {
      return null;
    }

    return (
      getStep6NetIncome(year) /
      marketCap
    );
  };


  // ------------------------------------------------------------
  // GROSS MARGIN
  // = Gross Profit / Revenue
  // ------------------------------------------------------------

  const getStep6GrossMargin = (year) => {
    const revenue =
      getStep6Revenue(year);

    if (revenue === 0) {
      return null;
    }

    return (
      getStep6GrossProfit(year) /
      revenue
    );
  };


  // ------------------------------------------------------------
  // EBITDA MARGIN
  // = EBITDA / Revenue
  // ------------------------------------------------------------

  const getStep6EBITDAMargin = (year) => {
    const revenue =
      getStep6Revenue(year);

    if (revenue === 0) {
      return null;
    }

    return (
      getStep6EBITDA(year) /
      revenue
    );
  };


  // ------------------------------------------------------------
  // DISPLAY HELPERS
  // ------------------------------------------------------------

  const formatStep6Ratio = (value) => {
    if (
      value === null ||
      value === undefined ||
      !Number.isFinite(value)
    ) {
      return "n/a";
    }

    return `${value.toFixed(1)}x`;
  };

  const formatStep6Percent = (value) => {
    if (
      value === null ||
      value === undefined ||
      !Number.isFinite(value)
    ) {
      return "n/a";
    }

    return `${(value * 100).toFixed(1)}%`;
  };

  const formatStep6Number = (value) => {
    if (
      value === null ||
      value === undefined ||
      !Number.isFinite(value)
    ) {
      return "—";
    }

    return value.toLocaleString(
      undefined,
      {
        maximumFractionDigits: 0
      }
    );
  };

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

      <div className="min-h-screen bg-[#F6F6F2] pt-28 pb-12">
        <div className="container-custom max-w-7xl mx-auto px-4">


          <div className="mb-6">
            <div className="flex items-center justify-between flex-wrap gap-2 mb-4">
              {/*    {steps.map((s) => {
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
              })}     */}



              {steps.map((s) => {
                const StepIcon = s.icon;

                return (
                  <div
                    key={s.num}
                    className="flex items-center gap-2"
                  >
                    <button
                      type="button"
                      onClick={() => {
                        setStep(s.num);

                        window.scrollTo({
                          top: 0,
                          behavior: 'smooth'
                        });
                      }}
                      className={`flex items-center gap-2 px-3 py-2 rounded-full cursor-pointer transition-all duration-200 hover:opacity-80 ${step === s.num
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
                    </button>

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

          {/* <div className="bg-white rounded-2xl shadow-sm p-4 md:p-6"> */}

          <div className="
  bg-white rounded-2xl shadow-sm p-4 md:p-6
  [&_input]:!text-2xl
  [&_select]:!text-2xl
  [&_textarea]:!text-2xl
">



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
                        {/* 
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

                        </tr> */}


                        {/* AVERAGE */}

                        <tr className="border-t-2 border-[#4D5324]">

                          <td colSpan={4} />

                          <td className="px-2 py-2 text-sm font-bold">
                            Average
                          </td>

                          {/* Average Debt / Equity */}
                          <td className="px-2 py-2 text-sm font-semibold text-center">
                            {(() => {

                              const values =
                                getWaccPeers()
                                  .filter(isCompleteWaccPeer)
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

                          {/* Average Debt / Capital */}
                          <td className="px-2 py-2 text-sm font-semibold text-center">
                            {(() => {

                              const values =
                                getWaccPeers()
                                  .filter(isCompleteWaccPeer)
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

                          {/* Average Levered Beta */}
                          <td className="px-2 py-2 text-sm font-semibold text-center">
                            {(() => {

                              const values =
                                getWaccPeers()
                                  .filter(isCompleteWaccPeer)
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

                          {/* Average Unlevered Beta */}
                          <td className="px-2 py-2 text-sm font-semibold text-center">

                            {getAverageUnleveredBeta() !== 0
                              ? getAverageUnleveredBeta().toFixed(2)
                              : "—"}

                          </td>

                        </tr>



                        {/* MEDIAN */}

                        {/* <tr>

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

                        </tr> */}


                        {/* MEDIAN */}

                        <tr>

                          <td colSpan={4} />

                          <td className="px-2 py-2 text-sm font-bold">
                            Median
                          </td>

                          {/* Median Debt / Equity */}
                          <td className="px-2 py-2 text-sm font-semibold text-center">

                            {(() => {

                              const values =
                                getWaccPeers()
                                  .filter(isCompleteWaccPeer)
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

                          {/* Median Debt / Capital */}
                          <td className="px-2 py-2 text-sm font-semibold text-center">

                            {(() => {

                              const values =
                                getWaccPeers()
                                  .filter(isCompleteWaccPeer)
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

                          {/* Median Levered Beta */}
                          <td className="px-2 py-2 text-sm font-semibold text-center">

                            {(() => {

                              const values =
                                getWaccPeers()
                                  .filter(isCompleteWaccPeer)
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

                          {/* Median Unlevered Beta */}
                          <td className="px-2 py-2 text-sm font-semibold text-center">

                            {(() => {

                              const values =
                                getWaccPeers()
                                  .filter(isCompleteWaccPeer)
                                  .map((p) => {

                                    const debt =
                                      Number(p.debt) || 0;

                                    const equity =
                                      Number(p.equity) || 0;

                                    const taxRate =
                                      Number(p.taxRate) || 0;

                                    const leveredBeta =
                                      Number(p.leveredBeta) || 0;

                                    if (equity === 0) {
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

                {/* ========================================================= */}
                {/* DEPRECIATION SCHEDULE */}
                {/* ========================================================= */}

                <h2 className="text-2xl font-serif flex items-center gap-2">
                  <FileSpreadsheet
                    size={24}
                    className="text-[#4D5324]"
                  />
                  Depreciation Schedule
                </h2>

                <div className="space-y-5">

                  {/* ======================================================= */}
                  {/* CAPITAL EXPENDITURE */}
                  {/* ======================================================= */}

                  <div className="overflow-x-auto">

                    <table className="w-full min-w-[900px]">

                      <thead>
                        <tr className="border-b">
                          <th className="px-2 py-2 text-xs font-semibold text-left">
                            year
                          </th>

                          {VISIBLE_YEARS.map((year) => (
                            <th
                              key={`dep-capex-header-${year}`}
                              className="px-2 py-2 text-xs font-semibold text-center"
                            >
                              {year}
                            </th>
                          ))}
                        </tr>
                      </thead>

                      <tbody>

                        <tr className="border-t">

                          <td className="px-2 py-2 text-xs font-semibold">
                            Capital Expenditure
                          </td>

                          {VISIBLE_YEARS.map((year) => {

                            const yearIndex =
                              ALL_MODEL_YEARS.indexOf(year);

                            // 2023 / 2024 = USER INPUT
                            if (yearIndex <= 1) {
                              return renderSimpleInput(
                                'depreciationSchedule',
                                'capex',
                                year
                              );
                            }

                            // 2025 onwards = STEP 2 CAPEX
                            return renderCalculated(
                              getSelectedCapex(year)
                            );
                          })}

                        </tr>

                      </tbody>

                    </table>

                  </div>


                  {/* ======================================================= */}
                  {/* EXISTING ASSET DEPRECIATION */}
                  {/* ======================================================= */}

                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

                    {/* INPUTS */}

                    <div>

                      <h3 className="text-sm font-bold border-b pb-2 mb-2">
                        EXISTING ASSET DEPRECIATION 1
                      </h3>

                      <div className="space-y-2">

                        <div className="grid grid-cols-[1fr_120px] items-center border-b">
                          <div className="text-xs">
                            Useful Life: Existing Assets
                          </div>

                          <div>
                            {renderDepreciationSingleInput(
                              'existingAsset',
                              'usefulLife',
                              '0.00'
                            )}
                          </div>
                        </div>

                        <div className="grid grid-cols-[1fr_120px] items-center">
                          <div className="text-xs">
                            PP&E at End of 2022
                          </div>

                          <div>
                            {renderDepreciationSingleInput(
                              'existingAsset',
                              'ppeEndOf2022',
                              '0'
                            )}
                          </div>
                        </div>

                      </div>

                    </div>


                    {/* PERCENT OF FULL YEAR */}

                    <div>

                      <div className="text-xs font-semibold text-center mb-2">
                        Percent of Full Year
                      </div>

                      <table className="w-full">

                        <thead>
                          <tr>
                            {VISIBLE_YEARS.map((year, index) => (
                              <th
                                key={`existing-year-${year}`}
                                className="px-2 py-1 text-[10px] font-semibold"
                              >
                                Yr {index + 1}
                              </th>
                            ))}
                          </tr>
                        </thead>

                        <tbody>

                          <tr>

                            {VISIBLE_YEARS.map((year) => {

                              const percentage =
                                getExistingAssetPercent(year);

                              return (
                                <td
                                  key={`existing-percent-${year}`}
                                  className="px-2 py-1"
                                >
                                  <div className="px-2 py-1.5 bg-[#F5F5F5] border border-dashed border-[#191919]/20 rounded text-center text-[10px]">
                                    {percentage > 0
                                      ? `${(
                                        percentage * 100
                                      ).toFixed(0)}%`
                                      : "—"}
                                  </div>
                                </td>
                              );

                            })}

                          </tr>

                        </tbody>

                      </table>

                    </div>

                  </div>


                  {/* ======================================================= */}
                  {/* NEW ASSET DEPRECIATION */}
                  {/* ======================================================= */}

                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

                    {/* INPUTS */}

                    <div>

                      <h3 className="text-sm font-bold border-b pb-2 mb-2">
                        NEW ASSET DEPRECIATION 1
                      </h3>

                      <div className="space-y-2">

                        <div className="grid grid-cols-[1fr_120px] items-center border-b">
                          <div className="text-xs">
                            Useful Life: New Assets
                          </div>

                          <div>
                            {renderDepreciationSingleInput(
                              'newAsset',
                              'usefulLife',
                              '0.00'
                            )}
                          </div>
                        </div>

                        <div className="grid grid-cols-[1fr_120px] items-center">
                          <div className="text-xs">
                            First Year Accounting Depreciation
                          </div>

                          <div className="relative">

                            <input
                              type="text"
                              inputMode="decimal"
                              value={
                                formData.corporateFinancialData
                                  ?.depreciationSchedule
                                  ?.newAsset
                                  ?.firstYearAccountingDepreciation ??
                                ""
                              }
                              placeholder="0%"
                              onChange={(e) => {

                                const value =
                                  e.target.value;

                                if (
                                  !/^\d*\.?\d*$/.test(value)
                                ) {
                                  return;
                                }

                                setFormData((prev) => {

                                  const updated =
                                    structuredClone(prev);

                                  updated
                                    .corporateFinancialData
                                    .depreciationSchedule
                                    .newAsset
                                    .firstYearAccountingDepreciation =
                                    value;

                                  return updated;
                                });

                              }}
                              className="w-full px-2 py-1.5 pr-7 border rounded text-sm text-center"
                            />

                            <span className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-500 text-xs pointer-events-none">
                              %
                            </span>

                          </div>
                        </div>

                      </div>

                    </div>


                    {/* FIRST YEAR / FULL YEAR */}

                    <div>

                      <div className="text-xs font-semibold text-center mb-2">
                        Percent of Full Year
                      </div>

                      <table className="w-full">

                        <thead>
                          <tr>
                            {VISIBLE_YEARS.map((year, index) => (
                              <th
                                key={`new-full-year-header-${year}`}
                                className="px-2 py-1 text-[10px] font-semibold"
                              >
                                Yr {index + 1}
                              </th>
                            ))}
                          </tr>
                        </thead>

                        <tbody>

                          <tr>

                            {VISIBLE_YEARS.map((year) => {

                              const percentage =
                                year === VISIBLE_YEARS[0]
                                  ? getNum(
                                    formData
                                      .corporateFinancialData
                                      ?.depreciationSchedule
                                      ?.newAsset
                                      ?.firstYearAccountingDepreciation
                                  ) / 100
                                  : getNewAssetPercent(
                                    VISIBLE_YEARS[0],
                                    year
                                  );

                              return (
                                <td
                                  key={`new-first-percent-${year}`}
                                  className="px-2 py-1"
                                >
                                  <div className="px-2 py-1.5 bg-[#F5F5F5] border border-dashed border-[#191919]/20 rounded text-center text-[10px]">
                                    {percentage > 0
                                      ? `${(
                                        percentage * 100
                                      ).toFixed(0)}%`
                                      : "—"}
                                  </div>
                                </td>
                              );

                            })}

                          </tr>

                        </tbody>

                      </table>

                    </div>

                  </div>


                  {/* ======================================================= */}
                  {/* NEW ASSET - YEAR / LIFE / PERCENT OF FULL YEAR */}
                  {/* ======================================================= */}

                  <div className="overflow-x-auto">

                    <table className="w-full min-w-[950px]">

                      <thead>

                        <tr className="border-b">

                          <th className="px-2 py-2 text-xs font-semibold text-left">
                            Year
                          </th>

                          <th className="px-2 py-2 text-xs font-semibold text-left">
                            Life
                          </th>

                          <th
                            colSpan={VISIBLE_YEARS.length}
                            className="px-2 py-2 text-xs font-semibold text-center"
                          >
                            Percent of Full Year
                          </th>

                        </tr>

                        <tr className="border-b">

                          <th></th>
                          <th></th>

                          {VISIBLE_YEARS.map((year) => (
                            <th
                              key={`cohort-header-${year}`}
                              className="px-2 py-1 text-[10px] font-semibold text-center"
                            >
                              {year}
                            </th>
                          ))}

                        </tr>

                      </thead>

                      <tbody>

                        {/* START FROM 2025 */}
                        {VISIBLE_YEARS.slice(2).map(
                          (cohortYear) => {

                            const usefulLife =
                              getNum(
                                formData
                                  .corporateFinancialData
                                  ?.depreciationSchedule
                                  ?.newAsset
                                  ?.usefulLife
                              );

                            return (
                              <tr
                                key={`cohort-${cohortYear}`}
                                className="border-t"
                              >

                                <td className="px-2 py-1 text-xs">
                                  {cohortYear}
                                </td>

                                <td className="px-2 py-1 text-xs">
                                  {usefulLife > 0
                                    ? usefulLife.toFixed(2)
                                    : "—"}
                                </td>

                                {VISIBLE_YEARS.map(
                                  (year) => {

                                    const percentage =
                                      getNewAssetPercent(
                                        cohortYear,
                                        year
                                      );

                                    return (
                                      <td
                                        key={`${cohortYear}-${year}`}
                                        className="px-2 py-1"
                                      >
                                        <div className="px-2 py-1 bg-[#F5F5F5] border border-dashed border-[#191919]/20 rounded text-center text-[10px]">
                                          {percentage > 0
                                            ? `${(
                                              percentage * 100
                                            ).toFixed(0)}%`
                                            : "—"}
                                        </div>
                                      </td>
                                    );

                                  }
                                )}

                              </tr>
                            );

                          }
                        )}

                      </tbody>

                    </table>

                  </div>


                  {/* ======================================================= */}
                  {/* AMOUNTS FOR DEPRECIATION */}
                  {/* ======================================================= */}

                  <div className="overflow-x-auto">

                    <table className="w-full min-w-[950px]">

                      <thead>

                        <tr>

                          <th
                            colSpan={3}
                            className="px-2 py-2"
                          ></th>

                          <th
                            colSpan={VISIBLE_YEARS.length}
                            className="px-2 py-2 text-xs font-semibold text-center"
                          >
                            Amounts for Depreciation
                          </th>

                        </tr>

                        <tr className="border-b">

                          <th className="px-2 py-2 text-xs font-semibold text-left">
                            Year
                          </th>

                          <th className="px-2 py-2 text-xs font-semibold text-left">
                            Capex
                          </th>

                          <th className="px-2 py-2 text-xs font-semibold text-left">
                            Per Yr
                          </th>

                          {VISIBLE_YEARS.map((year) => (
                            <th
                              key={`amount-header-${year}`}
                              className="px-2 py-2 text-[10px] font-semibold text-center"
                            >
                              {year}
                            </th>
                          ))}

                        </tr>

                      </thead>

                      <tbody>

                        {VISIBLE_YEARS.slice(2).map(
                          (cohortYear) => {

                            const capex =
                              getDepreciationScheduleCapex(
                                cohortYear
                              );

                            const usefulLife =
                              getNum(
                                formData
                                  .corporateFinancialData
                                  ?.depreciationSchedule
                                  ?.newAsset
                                  ?.usefulLife
                              );

                            const perYear =
                              usefulLife > 0
                                ? capex / usefulLife
                                : 0;

                            return (
                              <tr
                                key={`amount-row-${cohortYear}`}
                                className="border-t"
                              >

                                <td className="px-2 py-1 text-xs">
                                  {cohortYear}
                                </td>

                                <td className="px-2 py-1 text-xs">
                                  {capex !== 0
                                    ? capex.toLocaleString(
                                      undefined,
                                      {
                                        maximumFractionDigits: 1
                                      }
                                    )
                                    : "—"}
                                </td>

                                <td className="px-2 py-1 text-xs">
                                  {perYear !== 0
                                    ? perYear.toLocaleString(
                                      undefined,
                                      {
                                        maximumFractionDigits: 1
                                      }
                                    )
                                    : "—"}
                                </td>

                                {VISIBLE_YEARS.map(
                                  (year) => {

                                    const depreciation =
                                      getNewAssetDepreciation(
                                        cohortYear,
                                        year
                                      );

                                    return (
                                      <td
                                        key={`amount-${cohortYear}-${year}`}
                                        className="px-2 py-1"
                                      >
                                        <div className="px-2 py-1 bg-[#F5F5F5] border border-dashed border-[#191919]/20 rounded text-center text-[10px]">
                                          {depreciation !== 0
                                            ? depreciation.toLocaleString(
                                              undefined,
                                              {
                                                maximumFractionDigits: 1
                                              }
                                            )
                                            : "—"}
                                        </div>
                                      </td>
                                    );

                                  }
                                )}

                              </tr>
                            );

                          }
                        )}

                      </tbody>

                    </table>

                  </div>


                  {/* ======================================================= */}
                  {/* TOTAL DEPRECIATION - USED BY INCOME STATEMENT */}
                  {/* ======================================================= */}

                  {/* ======================================================= */}
                  {/* TOTAL ASSET DEPRECIATION 2 */}
                  {/* ======================================================= */}

                  <div className="overflow-x-auto">

                    <h3 className="text-sm font-bold mb-3">
                      Total Asset Depreciation 2
                    </h3>

                    <table className="w-full min-w-[900px]">

                      <thead>

                        <tr className="border-b">

                          <th className="px-2 py-2 text-xs font-semibold text-left">
                            Year
                          </th>

                          {VISIBLE_YEARS.map((year) => (
                            <th
                              key={`total-dep-header-${year}`}
                              className="px-2 py-2 text-xs font-semibold text-center"
                            >
                              {year}
                            </th>
                          ))}

                        </tr>

                      </thead>

                      <tbody>

                        {/* EXISTING ASSETS */}
                        <tr className="border-t">

                          <td className="px-2 py-2 text-xs font-semibold">
                            Existing Assets
                          </td>

                          {VISIBLE_YEARS.map((year) => {

                            const value =
                              getExistingAssetDepreciation(
                                year
                              );

                            return (
                              <td
                                key={`existing-total-${year}`}
                                className="px-2 py-2"
                              >
                                <div className="px-2 py-1.5 bg-[#F5F5F5] border border-dashed border-[#191919]/20 rounded text-center text-[10px]">
                                  {value !== 0
                                    ? value.toLocaleString(
                                      undefined,
                                      {
                                        maximumFractionDigits: 1
                                      }
                                    )
                                    : "—"}
                                </div>
                              </td>
                            );

                          })}

                        </tr>


                        {/* TOTAL NEW ASSETS */}
                        <tr className="border-t">

                          <td className="px-2 py-2 text-xs font-semibold">
                            Total Assets
                          </td>

                          {VISIBLE_YEARS.map((year) => {

                            const value =
                              getTotalNewAssetDepreciation(
                                year
                              );

                            return (
                              <td
                                key={`new-total-${year}`}
                                className="px-2 py-2"
                              >
                                <div className="px-2 py-1.5 bg-[#F5F5F5] border border-dashed border-[#191919]/20 rounded text-center text-[10px]">
                                  {value !== 0
                                    ? value.toLocaleString(
                                      undefined,
                                      {
                                        maximumFractionDigits: 1
                                      }
                                    )
                                    : "—"}
                                </div>
                              </td>
                            );

                          })}

                        </tr>


                        {/* TOTAL DEPRECIATION */}
                        <tr className="border-t bg-[#F5F5F5]">

                          <td className="px-2 py-2 text-xs font-semibold">
                            <AutoLabel>
                              Total Depreciation
                            </AutoLabel>
                          </td>

                          {VISIBLE_YEARS.map((year) => {

                            const value =
                              getTotalAssetDepreciation(
                                year
                              );

                            return (
                              <td
                                key={`total-depreciation-${year}`}
                                className="px-2 py-2"
                              >
                                <div className="px-2 py-1.5 bg-[#F5F5F5] border border-dashed border-[#191919]/20 rounded text-center text-[10px] font-semibold">
                                  {value !== 0
                                    ? value.toLocaleString(
                                      undefined,
                                      {
                                        maximumFractionDigits: 1
                                      }
                                    )
                                    : "—"}
                                </div>
                              </td>
                            );

                          })}

                        </tr>

                      </tbody>

                    </table>

                  </div>
                </div>




                {/* ========================================================= */}
                {/* TAX DEPRECIATION + PP&E SCHEDULE */}
                {/* ========================================================= */}

                <div className="space-y-6">

                  {/* ======================================================= */}
                  {/* TAX DEPRECIATION INPUTS */}
                  {/* ======================================================= */}

                  <div className="flex justify-end">

                    <div className="border rounded-lg bg-[#F5F5F5] px-3 py-2 w-[300px]">

                      <div className="text-xs font-semibold mb-3">
                        Tax Depreciation
                      </div>

                      {/* First Year Tax Depreciation */}
                      <div className="grid grid-cols-[1fr_100px] items-center mb-2">

                        <label className="text-xs">
                          First Year Tax Depreciation
                        </label>

                        <div className="relative">

                          <input
                            type="text"
                            inputMode="decimal"
                            value={
                              formData.corporateFinancialData
                                ?.depreciationSchedule
                                ?.taxDepreciation
                                ?.firstYearTaxDepreciation ?? ""
                            }
                            placeholder="0%"
                            onChange={(e) => {

                              const value = e.target.value;

                              if (!/^\d*\.?\d*$/.test(value)) {
                                return;
                              }

                              setFormData((prev) => {

                                const updated = structuredClone(prev);

                                if (!updated.corporateFinancialData) {
                                  updated.corporateFinancialData = {};
                                }

                                if (!updated.corporateFinancialData.depreciationSchedule) {
                                  updated.corporateFinancialData.depreciationSchedule = {};
                                }

                                if (!updated.corporateFinancialData.depreciationSchedule.taxDepreciation) {
                                  updated.corporateFinancialData.depreciationSchedule.taxDepreciation = {};
                                }

                                updated
                                  .corporateFinancialData
                                  .depreciationSchedule
                                  .taxDepreciation
                                  .firstYearTaxDepreciation = value;

                                return updated;
                              });

                            }}
                            className="w-full px-2 py-1.5 pr-7 border rounded text-sm text-center"
                          />

                          <span className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-500 text-xs pointer-events-none">
                            %
                          </span>

                        </div>

                      </div>


                      {/* Blended Tax Depreciation Rate */}
                      <div className="grid grid-cols-[1fr_100px] items-center mb-2">

                        <label className="text-xs">
                          Blended Tax Depreciation Rate
                        </label>

                        <div className="relative">

                          <input
                            type="text"
                            inputMode="decimal"
                            value={
                              formData.corporateFinancialData
                                ?.depreciationSchedule
                                ?.taxDepreciation
                                ?.blendedTaxDepreciationRate ?? ""
                            }
                            placeholder="0%"
                            onChange={(e) => {

                              const value = e.target.value;

                              if (!/^\d*\.?\d*$/.test(value)) {
                                return;
                              }
                              setFormData((prev) => {

                                const updated = structuredClone(prev);

                                if (!updated.corporateFinancialData) {
                                  updated.corporateFinancialData = {};
                                }

                                if (!updated.corporateFinancialData.depreciationSchedule) {
                                  updated.corporateFinancialData.depreciationSchedule = {};
                                }

                                if (!updated.corporateFinancialData.depreciationSchedule.taxDepreciation) {
                                  updated.corporateFinancialData.depreciationSchedule.taxDepreciation = {};
                                }

                                updated
                                  .corporateFinancialData
                                  .depreciationSchedule
                                  .taxDepreciation
                                  .blendedTaxDepreciationRate = value;

                                return updated;
                              });

                            }}
                            className="w-full px-2 py-1.5 pr-7 border rounded text-sm text-center"
                          />

                          <span className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-500 text-xs pointer-events-none">
                            %
                          </span>

                        </div>

                      </div>


                      {/* Tax Basis for PP&E */}
                      <div className="grid grid-cols-[1fr_100px] items-center">

                        <label className="text-xs">
                          Tax Basis for PP&E
                        </label>

                        <input
                          type="text"
                          inputMode="decimal"
                          value={
                            formData.corporateFinancialData
                              ?.depreciationSchedule
                              ?.taxDepreciation
                              ?.taxBasisForPPE ?? ""
                          }
                          placeholder="0"
                          onChange={(e) => {

                            const value = e.target.value;

                            if (!/^\d*\.?\d*$/.test(value)) {
                              return;
                            }

                            setFormData((prev) => {

                              const updated = structuredClone(prev);

                              if (!updated.corporateFinancialData) {
                                updated.corporateFinancialData = {};
                              }

                              if (!updated.corporateFinancialData.depreciationSchedule) {
                                updated.corporateFinancialData.depreciationSchedule = {};
                              }

                              if (!updated.corporateFinancialData.depreciationSchedule.taxDepreciation) {
                                updated.corporateFinancialData.depreciationSchedule.taxDepreciation = {};
                              }

                              updated
                                .corporateFinancialData
                                .depreciationSchedule
                                .taxDepreciation
                                .taxBasisForPPE = value;

                              return updated;
                            });

                          }}
                          className="w-full px-2 py-1.5 border rounded text-sm text-center"
                        />

                      </div>

                    </div>

                  </div>


                  {/* ======================================================= */}
                  {/* PROPERTY PLANT & EQUIPMENT 1 */}
                  {/* ======================================================= */}

                  <div className="overflow-x-auto">

                    <h3 className="text-sm font-bold mb-2">
                      PROPERTY PLANT &amp; EQUIPMENT 1
                    </h3>

                    <table className="w-full min-w-[900px]">

                      <thead>

                        <tr className="border-b">

                          <th className="px-2 py-2 text-xs font-semibold text-left">
                            Property Plant &amp; Equipment
                          </th>

                          {VISIBLE_YEARS.map((year) => (

                            <th
                              key={`ppe-header-${year}`}
                              className="px-2 py-2 text-xs font-semibold text-center"
                            >
                              {year}
                            </th>

                          ))}

                        </tr>

                      </thead>


                      <tbody>

                        {/* Beginning */}
                        <tr className="border-t">

                          <td className="px-2 py-2 text-xs font-semibold">
                            Beginning
                          </td>

                          {VISIBLE_YEARS.map((year) => {

                            const value =
                              getPPEBeginning(year);

                            return renderCalculated(value);

                          })}

                        </tr>


                        {/* Capital Expenditure */}
                        <tr className="border-t">

                          <td className="px-2 py-2 text-xs font-semibold">
                            Capital Expenditure
                          </td>

                          {VISIBLE_YEARS.map((year) => {

                            const value =
                              getPPECapitalExpenditure(year);

                            return renderCalculated(value);

                          })}

                        </tr>


                        {/* Accounting Depreciation */}
                        <tr className="border-t">

                          <td className="px-2 py-2 text-xs font-semibold">
                            Accounting Depreciation
                          </td>

                          {VISIBLE_YEARS.map((year) => {

                            const value =
                              getPPEAccountingDepreciation(year);

                            return renderCalculated(
                              value === 0 ? 0 : -Math.abs(value)
                            );

                          })}

                        </tr>


                        {/* Ending */}
                        <tr className="border-t bg-[#F5F5F5]">

                          <td className="px-2 py-2 text-xs font-semibold">
                            <AutoLabel>
                              Ending
                            </AutoLabel>
                          </td>

                          {VISIBLE_YEARS.map((year) => {

                            const value =
                              getPPEEnding(year);

                            return renderCalculated(value);

                          })}

                        </tr>

                      </tbody>

                    </table>

                  </div>


                  {/* ======================================================= */}
                  {/* TAX BASIS 1 */}
                  {/* ======================================================= */}

                  <div className="overflow-x-auto">

                    <h3 className="text-sm font-bold mb-2">
                      TAX BASIS 1
                    </h3>

                    <table className="w-full min-w-[900px]">

                      <thead>

                        <tr className="border-b">

                          <th className="px-2 py-2 text-xs font-semibold text-left">
                            Tax Basis
                          </th>

                          {VISIBLE_YEARS.map((year) => (

                            <th
                              key={`tax-basis-header-${year}`}
                              className="px-2 py-2 text-xs font-semibold text-center"
                            >
                              {year}
                            </th>

                          ))}

                        </tr>

                      </thead>


                      <tbody>

                        {/* Beginning */}
                        <tr className="border-t">

                          <td className="px-2 py-2 text-xs font-semibold">
                            Beginning
                          </td>

                          {VISIBLE_YEARS.map((year) => {

                            const value =
                              getTaxBasisBeginning(year);

                            return renderCalculated(value);

                          })}

                        </tr>


                        {/* Capital Expenditure */}
                        <tr className="border-t">

                          <td className="px-2 py-2 text-xs font-semibold">
                            Capital Expenditure
                          </td>

                          {VISIBLE_YEARS.map((year) => {

                            const value =
                              getTaxBasisCapitalExpenditure(year);

                            return renderCalculated(value);

                          })}

                        </tr>


                        {/* Tax Depreciation */}
                        <tr className="border-t">

                          <td className="px-2 py-2 text-xs font-semibold">
                            Tax Depreciation
                          </td>

                          {VISIBLE_YEARS.map((year) => {

                            const value =
                              getTaxDepreciation(year);

                            return renderCalculated(
                              value === 0 ? 0 : -Math.abs(value)
                            );

                          })}

                        </tr>


                        {/* Ending */}
                        <tr className="border-t bg-[#F5F5F5]">

                          <td className="px-2 py-2 text-xs font-semibold">
                            <AutoLabel>
                              Ending
                            </AutoLabel>
                          </td>

                          {VISIBLE_YEARS.map((year) => {

                            const value =
                              getTaxBasisEnding(year);

                            return renderCalculated(value);

                          })}

                        </tr>

                      </tbody>

                    </table>

                  </div>

                </div>



                {/* ========================================================= */}
                {/* INCOME TAX SCHEDULE (LEVERED) */}
                {/* ========================================================= */}
                <div>
                  <h2 className="text-2xl font-serif flex items-center gap-2">
                    <FileSpreadsheet
                      size={24}
                      className="text-[#4D5324]"
                    />
                    Income Tax Schedule (Levered)
                  </h2>


                  {/* Tax Losses + Tax Rate */}
                  <div className="flex justify-end gap-3">

                    {/* Tax Losses */}
                    <div className="border rounded-lg bg-[#F5F5F5] px-3 py-2 w-[180px]">

                      <label className="block text-xs font-semibold mb-1">
                        Tax Losses
                      </label>

                      <input
                        type="text"
                        inputMode="decimal"
                        value={
                          formData.corporateFinancialData
                            ?.depreciationSchedule
                            ?.taxLosses ?? ""
                        }
                        placeholder="0"
                        onChange={(e) => {
                          const value = e.target.value;

                          if (!/^\d*\.?\d*$/.test(value)) {
                            return;
                          }

                          setFormData((prev) => {
                            const updated = structuredClone(prev);

                            updated.corporateFinancialData
                              .depreciationSchedule
                              .taxLosses = value;

                            return updated;
                          });
                        }}
                        className="w-full px-2 py-1.5 border rounded text-sm text-center"
                      />

                    </div>


                    {/* Tax Rate */}
                    <div className="border rounded-lg bg-[#F5F5F5] px-3 py-2 w-[180px]">

                      <label className="block text-xs font-semibold mb-1">
                        Tax Rate
                      </label>

                      <div className="px-2 py-1.5 bg-white border rounded text-sm text-center">
                        {getIncomeTaxRate() !== 0
                          ? `${getIncomeTaxRate()}%`
                          : "—"}
                      </div>

                    </div>

                  </div>


                  {/* ========================================================= */}
                  {/* EBT + PROFITABLE BEFORE TAXES */}
                  {/* ========================================================= */}

                  <div className="overflow-x-auto">

                    <table className="w-full min-w-[900px]">

                      <thead>
                        {renderYearHeaders("Income Tax Schedule")}
                      </thead>

                      <tbody>

                        {/* EBT */}
                        <tr className="border-t">

                          <td className="px-2 py-2 text-xs font-semibold">
                            Earnings Before Tax (EBT)
                          </td>

                          {VISIBLE_YEARS.map((year) => (
                            renderCalculated(
                              getIncomeTaxEBT(year)
                            )
                          ))}

                        </tr>


                        {/* Profitable Before Taxes */}
                        <tr className="border-t">

                          <td className="px-2 py-2 text-xs font-semibold">
                            Profitable Before Taxes?
                          </td>

                          {VISIBLE_YEARS.map((year) => {

                            const value =
                              getProfitableBeforeTaxes(year);

                            return (
                              <td
                                key={`profitable-${year}`}
                                className="px-1 py-1"
                              >
                                <div className="w-full px-2 py-1.5 text-[10px] bg-[#F5F5F5] border border-dashed border-[#191919]/20 rounded text-center font-medium">
                                  {value === 1
                                    ? "Yes"
                                    : "No"}
                                </div>
                              </td>
                            );

                          })}

                        </tr>

                      </tbody>

                    </table>

                  </div>


                  {/* ========================================================= */}
                  {/* ADJUSTMENT FOR DEPRECIATION */}
                  {/* ========================================================= */}

                  <div className="overflow-x-auto">

                    <h3 className="text-sm font-bold mb-2">
                      ADJUSTMENT FOR DEPRECIATION
                    </h3>

                    <table className="w-full min-w-[900px]">

                      <tbody>

                        {/* EBT */}
                        <tr className="border-t">

                          <td className="px-2 py-2 text-xs font-semibold">
                            EBT
                          </td>

                          {VISIBLE_YEARS.map((year) =>
                            renderCalculated(
                              getIncomeTaxEBT(year)
                            )
                          )}

                        </tr>


                        {/* Accounting Depreciation */}
                        <tr className="border-t">

                          <td className="px-2 py-2 text-xs font-semibold">
                            Add: Accounting Depreciation
                          </td>

                          {VISIBLE_YEARS.map((year) =>
                            renderCalculated(
                              getPPEAccountingDepreciation(year)
                            )
                          )}

                        </tr>


                        {/* Tax Depreciation */}
                        <tr className="border-t">

                          <td className="px-2 py-2 text-xs font-semibold">
                            Less: Tax Depreciation
                          </td>

                          {VISIBLE_YEARS.map((year) => {

                            const value =
                              getTaxDepreciation(year);

                            return renderCalculated(
                              value === 0
                                ? 0
                                : -Math.abs(value)
                            );

                          })}

                        </tr>


                        {/* EBT After Adjustment */}
                        <tr className="border-t bg-[#F5F5F5]">

                          <td className="px-2 py-2 text-xs font-semibold">
                            <AutoLabel>
                              EBT After Adjustment
                            </AutoLabel>
                          </td>

                          {VISIBLE_YEARS.map((year) =>
                            renderCalculated(
                              getEBTAfterDepreciationAdjustment(year)
                            )
                          )}

                        </tr>

                      </tbody>

                    </table>

                  </div>


                  {/* ========================================================= */}
                  {/* ADJUSTMENT FOR TAX LOSSES */}
                  {/* ========================================================= */}

                  <div className="overflow-x-auto">

                    <h3 className="text-sm font-bold mb-2">
                      ADJUSTMENT FOR TAX LOSSES
                    </h3>

                    <table className="w-full min-w-[900px]">

                      <tbody>

                        {/* EBT After Adjustment */}
                        <tr className="border-t">

                          <td className="px-2 py-2 text-xs font-semibold">
                            EBT After Adjustment
                          </td>

                          {VISIBLE_YEARS.map((year) =>
                            renderCalculated(
                              getTaxLossAdjustmentEBT(year)
                            )
                          )}

                        </tr>


                        {/* Less: Use of Tax Losses */}

                        {/* Less: Use of Tax Losses */}
                        <tr className="border-t">

                          <td className="px-2 py-2 text-xs font-semibold">
                            Less: Use of Tax Losses
                          </td>

                          {VISIBLE_YEARS.map((year) =>
                            renderCalculated(
                              getTaxLossAdjustmentUsed(year)
                            )
                          )}

                        </tr>


                        {/* Taxable Income */}
                        <tr className="border-t bg-[#F5F5F5]">

                          <td className="px-2 py-2 text-xs font-semibold">
                            <AutoLabel>
                              Taxable Income
                            </AutoLabel>
                          </td>

                          {VISIBLE_YEARS.map((year) =>
                            renderCalculated(
                              getTaxableIncome(year)
                            )
                          )}

                        </tr>

                      </tbody>

                    </table>

                  </div>


                  {/* ========================================================= */}
                  {/* TAX LOSSES */}
                  {/* ========================================================= */}

                  <div className="overflow-x-auto">

                    <h3 className="text-sm font-bold mb-2">
                      TAX LOSSES
                    </h3>

                    <table className="w-full min-w-[900px]">

                      <tbody>

                        {/* Beginning */}
                        <tr className="border-t">

                          <td className="px-2 py-2 text-xs font-semibold">
                            Beginning
                          </td>

                          {VISIBLE_YEARS.map((year) =>
                            renderCalculated(
                              getTaxLossBeginning(year)
                            )
                          )}

                        </tr>


                        {/* Add New Losses */}
                        <tr className="border-t">

                          <td className="px-2 py-2 text-xs font-semibold">
                            Add: New Losses
                          </td>

                          {VISIBLE_YEARS.map((year) =>
                            renderCalculated(
                              getNewTaxLosses(year)
                            )
                          )}

                        </tr>


                        {/* Less Use of Tax Losses */}
                        <tr className="border-t">

                          <td className="px-2 py-2 text-xs font-semibold">
                            Less: Use of Tax Losses
                          </td>

                          {VISIBLE_YEARS.map((year) => {

                            const value =
                              getTaxLossUsed(year);

                            return renderCalculated(
                              value === 0
                                ? 0
                                : -Math.abs(value)
                            );

                          })}

                        </tr>


                        {/* Ending */}
                        <tr className="border-t bg-[#F5F5F5]">

                          <td className="px-2 py-2 text-xs font-semibold">
                            <AutoLabel>
                              Ending
                            </AutoLabel>
                          </td>

                          {VISIBLE_YEARS.map((year) =>
                            renderCalculated(
                              getTaxLossEnding(year)
                            )
                          )}

                        </tr>

                      </tbody>

                    </table>

                  </div>


                  {/* ========================================================= */}
                  {/* TAXES */}
                  {/* ========================================================= */}

                  <div className="overflow-x-auto">

                    <h3 className="text-sm font-bold mb-2">
                      TAXES
                    </h3>

                    <table className="w-full min-w-[900px]">

                      <tbody>

                        {/* Current Taxes */}
                        <tr className="border-t">

                          <td className="px-2 py-2 text-xs font-semibold">
                            Current Taxes
                          </td>

                          {VISIBLE_YEARS.map((year) =>
                            renderCalculated(
                              getIncomeTaxCurrentTax(year)
                            )
                          )}

                        </tr>


                        {/* Deferred Taxes */}
                        <tr className="border-t">

                          <td className="px-2 py-2 text-xs font-semibold">
                            Deferred Taxes
                          </td>

                          {VISIBLE_YEARS.map((year) =>
                            renderCalculated(
                              getIncomeTaxDeferredTax(year)
                            )
                          )}

                        </tr>


                        {/* Total Taxes */}
                        <tr className="border-t bg-[#F5F5F5]">

                          <td className="px-2 py-2 text-xs font-semibold">
                            <AutoLabel>
                              Total Taxes
                            </AutoLabel>
                          </td>

                          {VISIBLE_YEARS.map((year) =>
                            renderCalculated(
                              getIncomeTaxTotalTax(year)
                            )
                          )}

                        </tr>

                      </tbody>

                    </table>

                  </div>

                </div>


                {/* ========================================================= */}
                {/* INCOME TAX SCHEDULE - UNLEVERED */}
                {/* ========================================================= */}

                <div className="space-y-6">

                  <h2 className="text-2xl font-serif flex items-center gap-2">
                    <FileSpreadsheet
                      size={24}
                      className="text-[#4D5324]"
                    />
                    Income Tax Schedule (Unlevered)
                  </h2>


                  {/* ======================================================= */}
                  {/* TAX RATE + TAX LOSSES */}
                  {/* ======================================================= */}

                  <div className="flex justify-end gap-3">

                    {/* Tax Rate */}
                    <div className="border rounded-lg bg-[#F5F5F5] px-3 py-2 w-[180px]">

                      <label className="block text-xs font-semibold mb-1">
                        Tax Rate
                      </label>

                      <div className="px-2 py-1.5 bg-white border rounded text-sm text-center">
                        {getUnleveredTaxRate() !== 0
                          ? `${getUnleveredTaxRate()}%`
                          : "—"}
                      </div>

                    </div>


                    {/* Tax Losses */}
                    <div className="border rounded-lg bg-[#F5F5F5] px-3 py-2 w-[180px]">

                      <label className="block text-xs font-semibold mb-1">
                        Tax Losses
                      </label>

                      <div className="px-2 py-1.5 bg-white border rounded text-sm text-center">
                        {getUnleveredTaxLossInput() !== 0
                          ? getUnleveredTaxLossInput().toLocaleString(
                            undefined,
                            {
                              maximumFractionDigits: 1
                            }
                          )
                          : "—"}
                      </div>

                    </div>

                  </div>


                  {/* ======================================================= */}
                  {/* INCOME TAX SCHEDULE */}
                  {/* ======================================================= */}

                  <div className="overflow-x-auto">

                    <h3 className="text-sm font-bold mb-2">
                      INCOME TAX SCHEDULE
                    </h3>

                    <table className="w-full min-w-[900px]">

                      <thead>

                        {renderYearHeaders("Item")}

                      </thead>


                      <tbody>

                        {/* Earnings Before Interest and Tax */}
                        <tr className="border-t">

                          <td className="px-2 py-2 text-xs font-semibold">
                            Earnings Before Interest and Tax (EBIT)
                          </td>

                          {VISIBLE_YEARS.map((year) => (
                            renderCalculated(
                              getUnleveredEBIT(year)
                            )
                          ))}

                        </tr>


                        {/* Profitable Before Taxes */}
                        <tr className="border-t">

                          <td className="px-2 py-2 text-xs font-semibold">
                            Profitable Before Taxes
                          </td>

                          {VISIBLE_YEARS.map((year) => (
                            renderCalculated(
                              getUnleveredProfitableBeforeTaxes(year)
                            )
                          ))}

                        </tr>

                      </tbody>

                    </table>

                  </div>


                  {/* ======================================================= */}
                  {/* ADJUSTMENT FOR DEPRECIATION */}
                  {/* ======================================================= */}

                  <div className="overflow-x-auto">

                    <h3 className="text-sm font-bold mb-2">
                      ADJUSTMENT FOR DEPRECIATION
                    </h3>

                    <table className="w-full min-w-[900px]">

                      <thead>
                        {renderYearHeaders("Item")}
                      </thead>


                      <tbody>

                        {/* EBIT */}
                        <tr className="border-t">

                          <td className="px-2 py-2 text-xs font-semibold">
                            EBIT
                          </td>

                          {VISIBLE_YEARS.map((year) => (
                            renderCalculated(
                              getUnleveredAdjustmentEBIT(year)
                            )
                          ))}

                        </tr>


                        {/* Add: Accounting Depreciation */}
                        <tr className="border-t">

                          <td className="px-2 py-2 text-xs font-semibold">
                            Add: Accounting Depreciation
                          </td>

                          {VISIBLE_YEARS.map((year) => (
                            renderCalculated(
                              getUnleveredAccountingDepreciation(year)
                            )
                          ))}

                        </tr>


                        {/* Less: Tax Depreciation */}
                        <tr className="border-t">

                          <td className="px-2 py-2 text-xs font-semibold">
                            Less: Tax Depreciation
                          </td>

                          {VISIBLE_YEARS.map((year) => (
                            renderCalculated(
                              getUnleveredTaxDepreciation(year) === 0
                                ? 0
                                : -Math.abs(
                                  getUnleveredTaxDepreciation(year)
                                )
                            )
                          ))}

                        </tr>


                        {/* EBIT After Adjustment */}
                        <tr className="border-t bg-[#F5F5F5]">

                          <td className="px-2 py-2 text-xs font-semibold">
                            <AutoLabel>
                              EBIT After Adjustment
                            </AutoLabel>
                          </td>

                          {VISIBLE_YEARS.map((year) => (
                            renderCalculated(
                              getUnleveredEBITAfterAdjustment(year)
                            )
                          ))}

                        </tr>

                      </tbody>

                    </table>

                  </div>


                  {/* ======================================================= */}
                  {/* ADJUSTMENT FOR TAX LOSSES */}
                  {/* ======================================================= */}

                  <div className="overflow-x-auto">

                    <h3 className="text-sm font-bold mb-2">
                      ADJUSTMENT FOR TAX LOSSES
                    </h3>

                    <table className="w-full min-w-[900px]">

                      <thead>
                        {renderYearHeaders("Item")}
                      </thead>


                      <tbody>

                        {/* EBIT After Adjustment */}
                        <tr className="border-t">

                          <td className="px-2 py-2 text-xs font-semibold">
                            EBIT After Adjustment
                          </td>

                          {VISIBLE_YEARS.map((year) => (
                            renderCalculated(
                              getUnleveredTaxLossAdjustmentEBIT(year)
                            )
                          ))}

                        </tr>


                        {/* Less: Use of Tax Losses */}
                        <tr className="border-t">

                          <td className="px-2 py-2 text-xs font-semibold">
                            Less: Use of Tax Losses
                          </td>

                          {VISIBLE_YEARS.map((year) => {

                            const value =
                              getUnleveredUseOfTaxLosses(year);

                            return renderCalculated(
                              value === 0
                                ? 0
                                : -Math.abs(value)
                            );

                          })}

                        </tr>


                        {/* Taxable Income */}
                        <tr className="border-t bg-[#F5F5F5]">

                          <td className="px-2 py-2 text-xs font-semibold">
                            <AutoLabel>
                              Taxable Income
                            </AutoLabel>
                          </td>

                          {VISIBLE_YEARS.map((year) => (
                            renderCalculated(
                              getUnleveredTaxableIncome(year)
                            )
                          ))}

                        </tr>

                      </tbody>

                    </table>

                  </div>


                  {/* ======================================================= */}
                  {/* TAX LOSSES */}
                  {/* ======================================================= */}

                  <div className="overflow-x-auto">

                    <h3 className="text-sm font-bold mb-2">
                      TAX LOSSES
                    </h3>

                    <table className="w-full min-w-[900px]">

                      <thead>
                        {renderYearHeaders("Item")}
                      </thead>

                      <tbody>

                        {/* Beginning */}
                        <tr className="border-t">

                          <td className="px-2 py-2 text-xs font-semibold">
                            Beginning
                          </td>

                          {VISIBLE_YEARS.map((year) =>
                            renderCalculated(
                              getUnleveredTaxLossBeginning(year)
                            )
                          )}

                        </tr>


                        {/* Add: New Losses */}
                        <tr className="border-t">

                          <td className="px-2 py-2 text-xs font-semibold">
                            Add: New Losses
                          </td>

                          {VISIBLE_YEARS.map((year) =>
                            renderCalculated(
                              getUnleveredNewTaxLosses(year)
                            )
                          )}

                        </tr>


                        {/* Less: Use of Tax Losses */}
                        <tr className="border-t">

                          <td className="px-2 py-2 text-xs font-semibold">
                            Less: Use of Tax Losses
                          </td>

                          {VISIBLE_YEARS.map((year) =>
                            renderCalculated(
                              getUnleveredTaxLossUse(year)
                            )
                          )}

                        </tr>


                        {/* Ending */}
                        <tr className="border-t bg-[#F5F5F5]">

                          <td className="px-2 py-2 text-xs font-semibold">
                            <AutoLabel>
                              Ending
                            </AutoLabel>
                          </td>

                          {VISIBLE_YEARS.map((year) =>
                            renderCalculated(
                              getUnleveredTaxLossEnding(year)
                            )
                          )}

                        </tr>

                      </tbody>

                    </table>

                  </div>


                  {/* ======================================================= */}
                  {/* TAXES */}
                  {/* ======================================================= */}

                  <div className="overflow-x-auto">

                    <h3 className="text-sm font-bold mb-2">
                      TAXES
                    </h3>

                    <table className="w-full min-w-[900px]">

                      <thead>
                        {renderYearHeaders("Item")}
                      </thead>


                      <tbody>

                        {/* Current Taxes */}
                        <tr className="border-t">

                          <td className="px-2 py-2 text-xs font-semibold">
                            Current Taxes
                          </td>

                          {VISIBLE_YEARS.map((year) => (
                            renderCalculated(
                              getUnleveredCurrentTax(year)
                            )
                          ))}

                        </tr>


                        {/* Deferred Taxes */}
                        <tr className="border-t">

                          <td className="px-2 py-2 text-xs font-semibold">
                            Deferred Taxes
                          </td>

                          {VISIBLE_YEARS.map((year) => (
                            renderCalculated(
                              getUnleveredDeferredTax(year)
                            )
                          ))}

                        </tr>


                        {/* Total Taxes */}
                        <tr className="border-t bg-[#F5F5F5]">

                          <td className="px-2 py-2 text-xs font-semibold">
                            <AutoLabel>
                              Total Taxes
                            </AutoLabel>
                          </td>

                          {VISIBLE_YEARS.map((year) => (
                            renderCalculated(
                              getUnleveredTotalTax(year)
                            )
                          ))}

                        </tr>

                      </tbody>

                    </table>

                  </div>

                </div>
                {/* Spacer before Income Statement */}

                <tr>
                  <td
                    colSpan={VISIBLE_YEARS.length + 1}
                    className="h-4"
                  ></td>
                </tr>




                {/* ========================================================= */}
                {/* EXISTING INCOME STATEMENT */}
                {/* ========================================================= */}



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
                      {/* Current Tax */}
                      <tr className="border-t">

                        <td className="px-2 py-2 text-xs font-semibold">
                          Current Tax
                        </td>

                        {VISIBLE_YEARS.map((y) =>
                          renderCalculated(
                            getIncomeTaxCurrentTax(y)
                          )
                        )}

                      </tr>

                      {/* Deferred Tax */}
                      {/* Deferred Tax */}
                      <tr className="border-t">

                        <td className="px-2 py-2 text-xs font-semibold">
                          Deferred Tax
                        </td>

                        {VISIBLE_YEARS.map((y) =>
                          renderCalculated(
                            getIncomeTaxDeferredTax(y)
                          )
                        )}

                      </tr>

                      {/* Total Tax */}
                      {/* Total Tax */}
                      <tr className="border-t bg-[#F5F5F5]">

                        <td className="px-2 py-2 text-xs font-semibold">
                          <AutoLabel>
                            Total Tax
                          </AutoLabel>
                        </td>

                        {VISIBLE_YEARS.map((y) =>
                          renderCalculated(
                            getIncomeTaxTotalTax(y)
                          )
                        )}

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


                {/* ========================================================= */}
                {/* UNLEVERED FREE CASH FLOW SCHEDULE */}
                {/* ========================================================= */}

                <div className="space-y-6 mt-8">

                  <h2 className="text-2xl font-serif flex items-center gap-2">
                    <FileSpreadsheet
                      size={24}
                      className="text-[#4D5324]"
                    />
                    Unlevered Free Cash Flow Schedule
                  </h2>


                  {/* ========================================================= */}
                  {/* TAX SHIELD FROM INTEREST */}
                  {/* ========================================================= */}

                  <div className="overflow-x-auto">

                    <h3 className="text-sm font-bold mb-2">
                      TAX SHIELD FROM INTEREST
                    </h3>

                    <table className="w-full min-w-[900px]">

                      <thead>
                        {renderYearHeaders("Item")}
                      </thead>

                      <tbody>

                        {/* Current Taxes - Unlevered */}
                        <tr className="border-t">

                          <td className="px-2 py-2 text-xs font-semibold">
                            Current Taxes (Unlevered)
                          </td>

                          {VISIBLE_YEARS.map((year) =>
                            renderCalculated(
                              getUFCFCurrentTaxUnlevered(year)
                            )
                          )}

                        </tr>


                        {/* Current Taxes - Levered */}
                        <tr className="border-t">

                          <td className="px-2 py-2 text-xs font-semibold">
                            Current Taxes (Levered)
                          </td>

                          {VISIBLE_YEARS.map((year) =>
                            renderCalculated(
                              getUFCFCurrentTaxLevered(year)
                            )
                          )}

                        </tr>


                        {/* Total Tax Shield */}
                        <tr className="border-t bg-[#F5F5F5]">

                          <td className="px-2 py-2 text-xs font-semibold">
                            <AutoLabel>
                              Total Tax Shield
                            </AutoLabel>
                          </td>

                          {VISIBLE_YEARS.map((year) =>
                            renderCalculated(
                              getUFCFTaxShield(year)
                            )
                          )}

                        </tr>

                      </tbody>

                    </table>

                  </div>


                  {/* ========================================================= */}
                  {/* EBITDA METHOD */}
                  {/* ========================================================= */}

                  <div className="overflow-x-auto">

                    <h3 className="text-sm font-bold mb-2">
                      EBITDA METHOD
                    </h3>

                    <table className="w-full min-w-[900px]">

                      <thead>
                        {renderYearHeaders("Item")}
                      </thead>

                      <tbody>

                        {/* EBITDA */}
                        <tr className="border-t">

                          <td className="px-2 py-2 text-xs font-semibold">
                            EBITDA
                          </td>

                          {VISIBLE_YEARS.map((year) =>
                            renderCalculated(
                              getUFCF_EBITDA(year)
                            )
                          )}

                        </tr>


                        {/* Current Taxes */}
                        <tr className="border-t">

                          <td className="px-2 py-2 text-xs font-semibold">
                            Current Taxes
                          </td>

                          {VISIBLE_YEARS.map((year) =>
                            renderCalculated(
                              getUFCF_EBITDACurrentTax(year)
                            )
                          )}

                        </tr>


                        {/* Capital Expenditure */}
                        <tr className="border-t">

                          <td className="px-2 py-2 text-xs font-semibold">
                            Capital Expenditure
                          </td>

                          {VISIBLE_YEARS.map((year) =>
                            renderCalculated(
                              getUFCFCapitalExpenditure(year)
                            )
                          )}

                        </tr>


                        {/* Change in Working Capital */}
                        <tr className="border-t">

                          <td className="px-2 py-2 text-xs font-semibold">
                            Change in Working Capital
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


                        {/* Unlevered Free Cash Flow */}
                        <tr className="border-t bg-[#F5F5F5]">

                          <td className="px-2 py-2 text-xs font-semibold">
                            <AutoLabel>
                              Unlevered Free Cash Flow
                            </AutoLabel>
                          </td>

                          {VISIBLE_YEARS.map((year) =>
                            renderCalculated(
                              getUFCF_EBITDAMethod(year)
                            )
                          )}

                        </tr>

                      </tbody>

                    </table>

                  </div>


                  {/* ========================================================= */}
                  {/* NET INCOME METHOD */}
                  {/* ========================================================= */}

                  <div className="overflow-x-auto">

                    <h3 className="text-sm font-bold mb-2">
                      NET INCOME METHOD
                    </h3>

                    <table className="w-full min-w-[900px]">

                      <thead>
                        {renderYearHeaders("Item")}
                      </thead>

                      <tbody>

                        {/* Net Income */}
                        <tr className="border-t">

                          <td className="px-2 py-2 text-xs font-semibold">
                            Net Income
                          </td>

                          {VISIBLE_YEARS.map((year) =>
                            renderCalculated(
                              getUFCFNetIncome(year)
                            )
                          )}

                        </tr>


                        {/* Depreciation */}
                        <tr className="border-t">

                          <td className="px-2 py-2 text-xs font-semibold">
                            Depreciation 1
                          </td>

                          {VISIBLE_YEARS.map((year) =>
                            renderCalculated(
                              getUFCFDepreciation(year)
                            )
                          )}

                        </tr>


                        {/* Deferred Tax */}
                        <tr className="border-t">

                          <td className="px-2 py-2 text-xs font-semibold">
                            Deferred Tax 2
                          </td>

                          {VISIBLE_YEARS.map((year) =>
                            renderCalculated(
                              getUFCFDeferredTax(year)
                            )
                          )}

                        </tr>


                        {/* Interest Expense */}
                        <tr className="border-t">

                          <td className="px-2 py-2 text-xs font-semibold">
                            Interest Expense
                          </td>

                          {VISIBLE_YEARS.map((year) =>
                            renderCalculated(
                              getUFCFInterestExpense(year)
                            )
                          )}

                        </tr>


                        {/* Tax Shield From Interest */}
                        <tr className="border-t">

                          <td className="px-2 py-2 text-xs font-semibold">
                            Tax Shield From Interest
                          </td>

                          {VISIBLE_YEARS.map((year) =>
                            renderCalculated(
                              getUFCFNetIncomeTaxShield(year)
                            )
                          )}

                        </tr>


                        {/* Capital Expenditure */}
                        <tr className="border-t">

                          <td className="px-2 py-2 text-xs font-semibold">
                            Capital Expenditure
                          </td>

                          {VISIBLE_YEARS.map((year) =>
                            renderCalculated(
                              getUFCFCapitalExpenditure(year)
                            )
                          )}

                        </tr>


                        {/* Change in Working Capital */}
                        <tr className="border-t">

                          <td className="px-2 py-2 text-xs font-semibold">
                            Change in Working Capital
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


                        {/* Unlevered Free Cash Flow */}
                        <tr className="border-t bg-[#F5F5F5]">

                          <td className="px-2 py-2 text-xs font-semibold">
                            <AutoLabel>
                              Unlevered Free Cash Flow
                            </AutoLabel>
                          </td>

                          {VISIBLE_YEARS.map((year) =>
                            renderCalculated(
                              getUFCFNetIncomeMethod(year)
                            )
                          )}

                        </tr>

                      </tbody>

                    </table>

                  </div>

                </div>


                {/* ========================================================= */}
                {/* DISCOUNTED CASH FLOW SCHEDULE: PERPETUITY METHOD */}
                {/* ========================================================= */}

                <div className="space-y-6 mt-8">

                  <h2 className="text-2xl font-serif flex items-center gap-2">
                    <FileSpreadsheet
                      size={24}
                      className="text-[#4D5324]"
                    />

                    Discounted Cash Flow Schedule: Perpetuity Method
                  </h2>


                  {/* ========================================================= */}
                  {/* DCF INPUTS */}
                  {/* ========================================================= */}

                  <div className="flex justify-end gap-3">

                    {/* Valuation Date */}
                    <div className="border rounded-lg bg-[#F5F5F5] px-3 py-2 w-[190px]">

                      <label className="block text-xs font-semibold mb-1">
                        Valuation Date
                      </label>

                      <input
                        type="date"
                        value={
                          formData.corporateFinancialData
                            ?.dcfSchedule
                            ?.valuationDate ?? ""
                        }
                        onChange={(e) => {
                          const value =
                            e.target.value;

                          setFormData((prev) => {
                            const updated =
                              structuredClone(prev);

                            updated.corporateFinancialData
                              .dcfSchedule
                              .valuationDate = value;

                            return updated;
                          });
                        }}
                        className="w-full px-2 py-1.5 bg-white border rounded text-sm"
                      />

                    </div>


                    {/* First Expected Cash Flow */}
                    <div className="border rounded-lg bg-[#F5F5F5] px-3 py-2 w-[190px]">

                      <label className="block text-xs font-semibold mb-1">
                        First Expected Cash Flow
                      </label>

                      <input
                        type="date"
                        value={
                          formData.corporateFinancialData
                            ?.dcfSchedule
                            ?.firstExpectedCashFlow ?? ""
                        }
                        onChange={(e) => {
                          const value =
                            e.target.value;

                          setFormData((prev) => {
                            const updated =
                              structuredClone(prev);

                            updated.corporateFinancialData
                              .dcfSchedule
                              .firstExpectedCashFlow = value;

                            return updated;
                          });
                        }}
                        className="w-full px-2 py-1.5 bg-white border rounded text-sm"
                      />

                    </div>


                    {/* First Fiscal Year */}
                    <div className="border rounded-lg bg-[#F5F5F5] px-3 py-2 w-[190px]">

                      <label className="block text-xs font-semibold mb-1">
                        First Fiscal Year
                      </label>

                      <input
                        type="date"
                        value={
                          formData.corporateFinancialData
                            ?.dcfSchedule
                            ?.firstFiscalYear ?? ""
                        }
                        onChange={(e) => {
                          const value =
                            e.target.value;

                          setFormData((prev) => {
                            const updated =
                              structuredClone(prev);

                            updated.corporateFinancialData
                              .dcfSchedule
                              .firstFiscalYear = value;

                            return updated;
                          });
                        }}
                        className="w-full px-2 py-1.5 bg-white border rounded text-sm"
                      />

                    </div>

                  </div>


                  {/* ========================================================= */}
                  {/* DCF DRIVER VALUES */}
                  {/* ========================================================= */}

                  <div className="flex justify-end gap-3">

                    {/* Terminal Growth */}
                    <div className="border rounded-lg bg-[#F5F5F5] px-3 py-2 w-[180px]">

                      <label className="block text-xs font-semibold mb-1">
                        Terminal Growth
                      </label>

                      <div className="px-2 py-1.5 bg-white border rounded text-sm text-center">
                        {getDCFTerminalGrowthRate() !== 0
                          ? `${getDCFTerminalGrowthRate()}%`
                          : "—"}
                      </div>

                    </div>


                    {/* WACC */}
                    <div className="border rounded-lg bg-[#F5F5F5] px-3 py-2 w-[180px]">

                      <label className="block text-xs font-semibold mb-1">
                        WACC
                      </label>

                      <div className="px-2 py-1.5 bg-white border rounded text-sm text-center">
                        {getDCFWACC() !== 0
                          ? `${getDCFWACC().toFixed(1)}%`
                          : "—"}
                      </div>

                    </div>

                  </div>


                  {/* ========================================================= */}
                  {/* MAIN DCF DATE / UFCF TABLE */}
                  {/* ========================================================= */}

                  <div className="overflow-x-auto">

                    <table className="w-full min-w-[1100px]">

                      <thead>

                        <tr className="border-b">

                          <th className="px-2 py-2 text-left text-xs font-semibold">
                            Item
                          </th>

                          <th className="px-2 py-2 text-center text-xs font-semibold">
                            Valuation
                          </th>

                          {VISIBLE_YEARS.map((year) => (
                            <th
                              key={year}
                              className="px-2 py-2 text-center text-xs font-semibold"
                            >
                              {year}
                            </th>
                          ))}

                        </tr>

                      </thead>


                      <tbody>

                        {/* Fiscal Year End */}
                        <tr className="border-t">

                          <td className="px-2 py-2 text-xs font-semibold">
                            Fiscal Year End
                          </td>

                          <td className="px-2 py-2 text-center text-xs">
                            {formatDCFDate(
                              getDCFValuationDateValue()
                            ) || "—"}
                          </td>

                          {VISIBLE_YEARS.map((year, index) => (
                            <td
                              key={year}
                              className="px-2 py-2 text-center text-xs"
                            >
                              {formatDCFDate(
                                getDCFFiscalYearEnd(index)
                              ) || "—"}
                            </td>
                          ))}

                        </tr>


                        {/* Cash Flow Timing */}
                        <tr className="border-t">

                          <td className="px-2 py-2 text-xs font-semibold">
                            Cash Flow Timing
                          </td>

                          <td className="px-2 py-2 text-center text-xs">
                            {formatDCFDate(
                              getDCFValuationDateValue()
                            ) || "—"}
                          </td>

                          {VISIBLE_YEARS.map((year, index) => (
                            <td
                              key={year}
                              className="px-2 py-2 text-center text-xs"
                            >
                              {formatDCFDate(
                                getDCFCashFlowTiming(index)
                              ) || "—"}
                            </td>
                          ))}

                        </tr>


                        {/* Unlevered Free Cash Flow */}
                        <tr className="border-t">

                          <td className="px-2 py-2 text-xs font-semibold">
                            Unlevered Free Cash Flow
                          </td>

                          <td className="px-2 py-2">
                            <div className="w-full px-2 py-1.5 bg-[#F5F5F5] border border-dashed rounded text-center text-xs">
                              —
                            </div>
                          </td>

                          {VISIBLE_YEARS.map((year, index) => (
                            <td
                              key={year}
                              className="px-2 py-2"
                            >
                              {renderCalculated(
                                getDCFUFCF(year, index)
                              )}
                            </td>
                          ))}

                        </tr>

                      </tbody>

                    </table>

                  </div>


                  {/* ========================================================= */}
                  {/* UNADJUSTED CASH FLOW */}
                  {/* ========================================================= */}

                  <div className="overflow-x-auto">

                    <h3 className="text-sm font-bold mb-2">
                      UNADJUSTED CASH FLOW
                    </h3>

                    <table className="w-full min-w-[1100px]">

                      <thead>
                        <tr className="border-b">

                          <th className="px-2 py-2 text-left text-xs font-semibold">
                            Item
                          </th>

                          <th className="px-2 py-2 text-center text-xs font-semibold">
                            Valuation
                          </th>

                          {VISIBLE_YEARS.map((year) => (
                            <th
                              key={year}
                              className="px-2 py-2 text-center text-xs font-semibold"
                            >
                              {year}
                            </th>
                          ))}

                        </tr>
                      </thead>


                      <tbody>

                        {/* Discrete Forecast */}
                        <tr className="border-t">

                          <td className="px-2 py-2 text-xs font-semibold">
                            Discrete Forecast
                          </td>

                          <td className="px-2 py-2 text-center">
                            —
                          </td>

                          {VISIBLE_YEARS.map((year, index) => (
                            <td
                              key={year}
                              className="px-2 py-2"
                            >
                              {renderCalculated(
                                getDCFUnadjustedDiscreteForecast(
                                  year,
                                  index
                                )
                              )}
                            </td>
                          ))}

                        </tr>


                        {/* Terminal Value */}
                        <tr className="border-t">

                          <td className="px-2 py-2 text-xs font-semibold">
                            Terminal Value
                          </td>

                          <td className="px-2 py-2 text-center">
                            —
                          </td>

                          {VISIBLE_YEARS.map((year, index) => {

                            const isLast =
                              index ===
                              VISIBLE_YEARS.length - 1;

                            if (isLast) {
                              return (
                                <td
                                  key={year}
                                  className="px-2 py-2"
                                >
                                  {renderCalculated(
                                    getDCFUserTerminalValue(
                                      year,
                                      index
                                    )
                                  )}
                                </td>
                              );
                            }

                            const value =
                              formData.corporateFinancialData
                                ?.dcfSchedule
                                ?.terminalValue
                              ?.[year] ?? "";

                            return (
                              <td
                                key={year}
                                className="px-2 py-2"
                              >
                                <input
                                  type="text"
                                  inputMode="decimal"
                                  value={value}
                                  placeholder="0"
                                  onChange={(e) => {

                                    const input =
                                      e.target.value;

                                    if (
                                      !/^\d*\.?\d*$/.test(input)
                                    ) {
                                      return;
                                    }

                                    setFormData((prev) => {

                                      const updated =
                                        structuredClone(prev);

                                      if (
                                        !updated
                                          .corporateFinancialData
                                          .dcfSchedule
                                          .terminalValue
                                      ) {
                                        updated
                                          .corporateFinancialData
                                          .dcfSchedule
                                          .terminalValue = {};
                                      }

                                      updated
                                        .corporateFinancialData
                                        .dcfSchedule
                                        .terminalValue[year] =
                                        input;

                                      return updated;
                                    });

                                  }}
                                  className="w-full px-2 py-1.5 border rounded text-sm text-center"
                                />
                              </td>
                            );

                          })}

                        </tr>


                        {/* Total Cash Flow */}
                        <tr className="border-t bg-[#F5F5F5]">

                          <td className="px-2 py-2 text-xs font-semibold">
                            <AutoLabel>
                              Total Cash Flow
                            </AutoLabel>
                          </td>

                          <td className="px-2 py-2 text-center">
                            —
                          </td>

                          {VISIBLE_YEARS.map((year, index) => (
                            <td
                              key={year}
                              className="px-2 py-2"
                            >
                              {renderCalculated(
                                getDCFUnadjustedTotalCashFlow(
                                  year,
                                  index
                                )
                              )}
                            </td>
                          ))}

                        </tr>

                      </tbody>

                    </table>

                  </div>


                  {/* ========================================================= */}
                  {/* ADJUSTED CASH FLOW */}
                  {/* ========================================================= */}

                  <div className="overflow-x-auto">

                    <h3 className="text-sm font-bold mb-2">
                      ADJUSTED CASH FLOW
                    </h3>

                    <table className="w-full min-w-[1100px]">

                      <thead>
                        <tr className="border-b">

                          <th className="px-2 py-2 text-left text-xs font-semibold">
                            Item
                          </th>

                          <th className="px-2 py-2 text-center text-xs font-semibold">
                            Valuation
                          </th>

                          {VISIBLE_YEARS.map((year) => (
                            <th
                              key={year}
                              className="px-2 py-2 text-center text-xs font-semibold"
                            >
                              {year}
                            </th>
                          ))}

                        </tr>
                      </thead>


                      <tbody>

                        {/* Partial Period Adjustment */}
                        <tr className="border-t">

                          <td className="px-2 py-2 text-xs font-semibold">
                            Partial Period Adjustment
                          </td>

                          <td className="px-2 py-2 text-center">
                            —
                          </td>

                          {VISIBLE_YEARS.map((year, index) => (
                            <td
                              key={year}
                              className="px-2 py-2"
                            >
                              {renderCalculated(
                                getDCFPartialPeriodAdjustment(
                                  index
                                ) * 100,
                                true
                              )}
                            </td>
                          ))}

                        </tr>


                        {/* Discrete Forecast */}
                        <tr className="border-t">

                          <td className="px-2 py-2 text-xs font-semibold">
                            Discrete Forecast
                          </td>

                          <td className="px-2 py-2 text-center">
                            —
                          </td>

                          {VISIBLE_YEARS.map((year, index) => (
                            <td
                              key={year}
                              className="px-2 py-2"
                            >
                              {renderCalculated(
                                getDCFAdjustedDiscreteForecast(
                                  year,
                                  index
                                )
                              )}
                            </td>
                          ))}

                        </tr>


                        {/* Terminal Value */}
                        <tr className="border-t">

                          <td className="px-2 py-2 text-xs font-semibold">
                            Terminal Value
                          </td>

                          <td className="px-2 py-2 text-center">
                            —
                          </td>

                          {VISIBLE_YEARS.map((year, index) => (
                            <td
                              key={year}
                              className="px-2 py-2"
                            >
                              {renderCalculated(
                                getDCFAdjustedTerminalValue(
                                  year,
                                  index
                                )
                              )}
                            </td>
                          ))}

                        </tr>


                        {/* Total Cash Flow */}
                        <tr className="border-t bg-[#F5F5F5]">

                          <td className="px-2 py-2 text-xs font-semibold">
                            <AutoLabel>
                              Total Cash Flow
                            </AutoLabel>
                          </td>

                          <td className="px-2 py-2 text-center">
                            —
                          </td>

                          {VISIBLE_YEARS.map((year, index) => (
                            <td
                              key={year}
                              className="px-2 py-2"
                            >
                              {renderCalculated(
                                getDCFAdjustedTotalCashFlow(
                                  year,
                                  index
                                )
                              )}
                            </td>
                          ))}

                        </tr>

                      </tbody>

                    </table>

                  </div>


                  {/* ========================================================= */}
                  {/* DISCOUNTED CASH FLOW */}
                  {/* ========================================================= */}

                  <div className="overflow-x-auto">

                    <h3 className="text-sm font-bold mb-2">
                      DISCOUNTED CASH FLOW
                    </h3>

                    <table className="w-full min-w-[1100px]">

                      <thead>
                        <tr className="border-b">

                          <th className="px-2 py-2 text-left text-xs font-semibold">
                            Item
                          </th>

                          <th className="px-2 py-2 text-center text-xs font-semibold">
                            Valuation
                          </th>

                          {VISIBLE_YEARS.map((year) => (
                            <th
                              key={year}
                              className="px-2 py-2 text-center text-xs font-semibold"
                            >
                              {year}
                            </th>
                          ))}

                        </tr>
                      </thead>


                      <tbody>

                        {/* Years of Discounting */}
                        <tr className="border-t">

                          <td className="px-2 py-2 text-xs font-semibold">
                            Years for Discounting
                          </td>

                          <td className="px-2 py-2 text-center">
                            0
                          </td>

                          {VISIBLE_YEARS.map((year, index) => (
                            <td
                              key={year}
                              className="px-2 py-2 text-center text-xs"
                            >
                              {getDCFYearsOfDiscounting(
                                index
                              ).toFixed(2)}
                            </td>
                          ))}

                        </tr>


                        {/* Discrete Forecast */}
                        <tr className="border-t">

                          <td className="px-2 py-2 text-xs font-semibold">
                            Discrete Forecast
                          </td>

                          <td className="px-2 py-2 text-center">
                            —
                          </td>

                          {VISIBLE_YEARS.map((year, index) => (
                            <td
                              key={year}
                              className="px-2 py-2"
                            >
                              {renderCalculated(
                                getDCFDiscountedDiscreteForecast(
                                  year,
                                  index
                                )
                              )}
                            </td>
                          ))}

                        </tr>


                        {/* Terminal Value */}
                        <tr className="border-t">

                          <td className="px-2 py-2 text-xs font-semibold">
                            Terminal Value
                          </td>

                          <td className="px-2 py-2 text-center">
                            —
                          </td>

                          {VISIBLE_YEARS.map((year, index) => (
                            <td
                              key={year}
                              className="px-2 py-2"
                            >
                              {renderCalculated(
                                getDCFDiscountedTerminalValue(
                                  year,
                                  index
                                )
                              )}
                            </td>
                          ))}

                        </tr>


                        {/* Total Cash Flow */}
                        <tr className="border-t bg-[#F5F5F5]">

                          <td className="px-2 py-2 text-xs font-semibold">
                            <AutoLabel>
                              Total Cash Flow
                            </AutoLabel>
                          </td>

                          <td className="px-2 py-2 text-center">
                            —
                          </td>

                          {VISIBLE_YEARS.map((year, index) => (
                            <td
                              key={year}
                              className="px-2 py-2"
                            >
                              {renderCalculated(
                                getDCFDiscountedTotalCashFlow(
                                  year,
                                  index
                                )
                              )}
                            </td>
                          ))}

                        </tr>

                      </tbody>

                    </table>

                  </div>


                  {/* ========================================================= */}
                  {/* VALUE SUMMARY */}
                  {/* ========================================================= */}

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">


                    {/* ENTERPRISE VALUE - METHOD 1 */}
                    <div className="border rounded-lg p-4">

                      <h3 className="text-sm font-bold mb-3">
                        ENTERPRISE VALUE
                      </h3>

                      <div className="space-y-2">

                        <div className="flex justify-between text-sm">
                          <span>Manual Method</span>

                          <span className="font-medium">
                            {getDCFManualEnterpriseValue().toLocaleString(
                              undefined,
                              { maximumFractionDigits: 0 }
                            )}
                          </span>
                        </div>


                        <div className="flex justify-between text-sm">
                          <span>XNPV Function 1</span>

                          <span className="font-medium">
                            {getDCFXNPV().toLocaleString(
                              undefined,
                              { maximumFractionDigits: 0 }
                            )}
                          </span>
                        </div>

                      </div>

                    </div>


                    {/* ENTERPRISE VALUE - BREAKDOWN */}
                    <div className="border rounded-lg p-4">

                      <h3 className="text-sm font-bold mb-3">
                        ENTERPRISE VALUE
                      </h3>

                      <div className="space-y-2">

                        <div className="flex justify-between text-sm">
                          <span>PV of Discrete</span>

                          <span>
                            {getDCFDiscretePV().toLocaleString(
                              undefined,
                              { maximumFractionDigits: 0 }
                            )}
                          </span>
                        </div>

                        <div className="flex justify-between text-sm">
                          <span>PV of Terminal</span>

                          <span>
                            {getDCFTerminalPV().toLocaleString(
                              undefined,
                              { maximumFractionDigits: 0 }
                            )}
                          </span>
                        </div>

                        <div className="flex justify-between text-sm font-semibold border-t pt-2">
                          <span>Enterprise Value</span>

                          <span>
                            {getDCFEnterpriseValue().toLocaleString(
                              undefined,
                              { maximumFractionDigits: 0 }
                            )}
                          </span>
                        </div>

                      </div>

                    </div>


                    {/* EQUITY VALUE */}
                    <div className="border rounded-lg p-4">

                      <h3 className="text-sm font-bold mb-3">
                        EQUITY VALUE
                      </h3>

                      <div className="space-y-2">

                        <div className="flex justify-between text-sm">
                          <span>Enterprise Value</span>

                          <span>
                            {getDCFXNPV().toLocaleString(
                              undefined,
                              { maximumFractionDigits: 0 }
                            )}
                          </span>
                        </div>

                        <div className="flex justify-between text-sm">
                          <span>Less: Net Debt</span>

                          <span>
                            {(-getDCFNetDebt()).toLocaleString(
                              undefined,
                              { maximumFractionDigits: 0 }
                            )}
                          </span>
                        </div>

                        <div className="flex justify-between text-sm font-semibold border-t pt-2">
                          <span>Equity Value</span>

                          <span>
                            {getDCFEquityValue().toLocaleString(
                              undefined,
                              { maximumFractionDigits: 0 }
                            )}
                          </span>
                        </div>

                      </div>

                    </div>


                    {/* EQUITY VALUE PER SHARE */}
                    <div className="border rounded-lg p-4">

                      <h3 className="text-sm font-bold mb-3">
                        EQUITY VALUE PER SHARE
                      </h3>

                      <div className="space-y-2">

                        <div className="flex justify-between text-sm">
                          <span>Equity Value</span>

                          <span>
                            {getDCFEquityValue().toLocaleString(
                              undefined,
                              { maximumFractionDigits: 0 }
                            )}
                          </span>
                        </div>

                        <div className="flex justify-between text-sm">
                          <span>Shares Outstanding</span>

                          <span>
                            {getDSharesOutstanding().toLocaleString(
                              undefined,
                              { maximumFractionDigits: 0 }
                            )}
                          </span>
                        </div>

                        <div className="flex justify-between text-sm font-semibold border-t pt-2">
                          <span>Equity Value Per Share</span>

                          <span>
                            {getDCFEquityValuePerShare().toFixed(2)}
                          </span>
                        </div>

                      </div>

                    </div>

                  </div>

                </div>

                {/* ========================================================= */}
                {/* DISCOUNTED CASH FLOW SCHEDULE: MULTIPLE METHOD */}
                {/* ========================================================= */}

                <div className="space-y-6 mt-8">

                  <h2 className="text-2xl font-serif flex items-center gap-2">
                    <FileSpreadsheet
                      size={24}
                      className="text-[#4D5324]"
                    />
                    Discounted Cash Flow Schedule: Multiple Method
                  </h2>

                  {/* ========================================================= */}
                  {/* DCF DRIVER VALUES */}
                  {/* ========================================================= */}

                  <div className="flex justify-end gap-3">

                    {/* Terminal Multiple */}
                    <div className="border rounded-lg bg-[#F5F5F5] px-3 py-2 w-[180px]">
                      <label className="block text-xs font-semibold mb-1">
                        Terminal Multiple
                      </label>

                      <div className="px-2 py-1.5 bg-white border rounded text-sm text-center">
                        {getDCFMultipleTerminalMultiple() !== 0
                          ? `${getDCFMultipleTerminalMultiple().toFixed(1)}x`
                          : "—"}
                      </div>
                    </div>

                    {/* WACC */}
                    <div className="border rounded-lg bg-[#F5F5F5] px-3 py-2 w-[180px]">
                      <label className="block text-xs font-semibold mb-1">
                        WACC
                      </label>

                      <div className="px-2 py-1.5 bg-white border rounded text-sm text-center">
                        {getDCFMultipleWACC() !== 0
                          ? `${getDCFMultipleWACC().toFixed(1)}%`
                          : "—"}
                      </div>
                    </div>

                  </div>


                  {/* ========================================================= */}
                  {/* MAIN DCF DATE / UFCF / EBITDA TABLE */}
                  {/* ========================================================= */}

                  <div className="overflow-x-auto">

                    <table className="w-full min-w-[1100px]">

                      <thead>
                        <tr className="border-b">

                          <th className="px-2 py-2 text-left text-xs font-semibold">
                            Item
                          </th>

                          <th className="px-2 py-2 text-center text-xs font-semibold">
                            Valuation
                          </th>

                          {VISIBLE_YEARS.map((year) => (
                            <th
                              key={year}
                              className="px-2 py-2 text-center text-xs font-semibold"
                            >
                              {year}
                            </th>
                          ))}

                        </tr>
                      </thead>

                      <tbody>

                        {/* Fiscal Year End */}
                        <tr className="border-t">

                          <td className="px-2 py-2 text-xs font-semibold">
                            Fiscal Year End
                          </td>

                          <td className="px-2 py-2 text-center text-xs">
                            {formatDCFDate(
                              getDCFValuationDateValue()
                            ) || "—"}
                          </td>

                          {VISIBLE_YEARS.map(
                            (year, index) => (
                              <td
                                key={year}
                                className="px-2 py-2 text-center text-xs"
                              >
                                {formatDCFDate(
                                  getDCFFiscalYearEnd(index)
                                ) || "—"}
                              </td>
                            )
                          )}

                        </tr>


                        {/* Cash Flow Timing */}
                        <tr className="border-t">

                          <td className="px-2 py-2 text-xs font-semibold">
                            Cash Flow Timing
                          </td>

                          <td className="px-2 py-2 text-center text-xs">
                            {formatDCFDate(
                              getDCFValuationDateValue()
                            ) || "—"}
                          </td>

                          {VISIBLE_YEARS.map(
                            (year, index) => (
                              <td
                                key={year}
                                className="px-2 py-2 text-center text-xs"
                              >
                                {formatDCFDate(
                                  getDCFCashFlowTiming(index)
                                ) || "—"}
                              </td>
                            )
                          )}

                        </tr>


                        {/* Unlevered Free Cash Flow */}
                        <tr className="border-t">

                          <td className="px-2 py-2 text-xs font-semibold">
                            Unlevered Free Cash Flow
                          </td>

                          <td className="px-2 py-2">
                            <div className="w-full px-2 py-1.5 bg-[#F5F5F5] border border-dashed rounded text-center text-xs">
                              —
                            </div>
                          </td>

                          {VISIBLE_YEARS.map(
                            (year, index) => (
                              <td
                                key={year}
                                className="px-2 py-2"
                              >
                                {renderCalculated(
                                  getDCFMultipleUFCF(
                                    year,
                                    index
                                  )
                                )}
                              </td>
                            )
                          )}

                        </tr>


                        {/* EBITDA */}
                        <tr className="border-t">

                          <td className="px-2 py-2 text-xs font-semibold">
                            EBITDA
                          </td>

                          <td className="px-2 py-2 text-center">
                            —
                          </td>

                          {VISIBLE_YEARS.map(
                            (year, index) => {

                              const isLast =
                                index ===
                                VISIBLE_YEARS.length - 1;

                              return (
                                <td
                                  key={year}
                                  className="px-2 py-2"
                                >
                                  {isLast
                                    ? renderCalculated(
                                      getDCFMultipleEBITDA(
                                        year
                                      )
                                    )
                                    : (
                                      <div className="w-full px-2 py-1.5 text-[10px] bg-[#F5F5F5] border border-dashed border-[#191919]/20 rounded text-center text-[#191919]/60 font-medium italic cursor-not-allowed">
                                        —
                                      </div>
                                    )}
                                </td>
                              );
                            }
                          )}

                        </tr>

                      </tbody>

                    </table>

                  </div>


                  {/* ========================================================= */}
                  {/* TERMINAL ADJUSTMENT */}
                  {/* ========================================================= */}

                  <div className="flex justify-center">

                    <div className="border border-dashed rounded px-4 py-2 w-[170px] text-center">

                      <div className="text-[10px] font-semibold mb-1">
                        Terminal Adjustment
                      </div>

                      <div className="text-sm font-medium">
                        {getDCFMultipleTerminalAdjustment() !== 0
                          ? getDCFMultipleTerminalAdjustment().toFixed(2)
                          : "—"}
                      </div>

                    </div>

                  </div>


                  {/* ========================================================= */}
                  {/* UNADJUSTED CASH FLOW */}
                  {/* ========================================================= */}

                  <div className="overflow-x-auto">

                    <h3 className="text-sm font-bold mb-2">
                      UNADJUSTED CASH FLOW
                    </h3>

                    <table className="w-full min-w-[1100px]">

                      <thead>
                        <tr className="border-b">

                          <th className="px-2 py-2 text-left text-xs font-semibold">
                            Item
                          </th>

                          <th className="px-2 py-2 text-center text-xs font-semibold">
                            Valuation
                          </th>

                          {VISIBLE_YEARS.map(
                            (year) => (
                              <th
                                key={year}
                                className="px-2 py-2 text-center text-xs font-semibold"
                              >
                                {year}
                              </th>
                            )
                          )}

                        </tr>
                      </thead>

                      <tbody>

                        {/* Discrete Forecast */}
                        <tr className="border-t">

                          <td className="px-2 py-2 text-xs font-semibold">
                            Discrete Forecast
                          </td>

                          <td className="px-2 py-2 text-center">
                            —
                          </td>

                          {VISIBLE_YEARS.map(
                            (year, index) => (
                              <td
                                key={year}
                                className="px-2 py-2"
                              >
                                {renderCalculated(
                                  getDCFMultipleDiscreteForecast(
                                    year,
                                    index
                                  )
                                )}
                              </td>
                            )
                          )}

                        </tr>


                        {/* Terminal Value */}
                        <tr className="border-t">

                          <td className="px-2 py-2 text-xs font-semibold">
                            Terminal Value
                          </td>

                          <td className="px-2 py-2 text-center">
                            —
                          </td>

                          {VISIBLE_YEARS.map(
                            (year, index) => (
                              <td
                                key={year}
                                className="px-2 py-2"
                              >
                                {renderCalculated(
                                  getDCFMultipleUnadjustedTerminalValue(
                                    year,
                                    index
                                  )
                                )}
                              </td>
                            )
                          )}

                        </tr>


                        {/* Total Cash Flow */}
                        <tr className="border-t bg-[#F5F5F5]">

                          <td className="px-2 py-2 text-xs font-semibold">
                            <AutoLabel>
                              Total Cash Flow
                            </AutoLabel>
                          </td>

                          <td className="px-2 py-2 text-center">
                            —
                          </td>

                          {VISIBLE_YEARS.map(
                            (year, index) => (
                              <td
                                key={year}
                                className="px-2 py-2"
                              >
                                {renderCalculated(
                                  getDCFMultipleUnadjustedTotalCashFlow(
                                    year,
                                    index
                                  )
                                )}
                              </td>
                            )
                          )}

                        </tr>

                      </tbody>

                    </table>

                  </div>


                  {/* ========================================================= */}
                  {/* ADJUSTED CASH FLOW */}
                  {/* ========================================================= */}

                  <div className="overflow-x-auto">

                    <h3 className="text-sm font-bold mb-2">
                      ADJUSTED CASH FLOW
                    </h3>

                    <table className="w-full min-w-[1100px]">

                      <thead>
                        <tr className="border-b">

                          <th className="px-2 py-2 text-left text-xs font-semibold">
                            Item
                          </th>

                          <th className="px-2 py-2 text-center text-xs font-semibold">
                            Valuation
                          </th>

                          {VISIBLE_YEARS.map(
                            (year) => (
                              <th
                                key={year}
                                className="px-2 py-2 text-center text-xs font-semibold"
                              >
                                {year}
                              </th>
                            )
                          )}

                        </tr>
                      </thead>

                      <tbody>

                        {/* Partial Period Adjustment */}
                        <tr className="border-t">

                          <td className="px-2 py-2 text-xs font-semibold">
                            Partial Period Adjustment
                          </td>

                          <td className="px-2 py-2 text-center">
                            —
                          </td>

                          {VISIBLE_YEARS.map(
                            (year, index) => (
                              <td
                                key={year}
                                className="px-2 py-2"
                              >
                                {renderCalculated(
                                  getDCFMultiplePartialPeriodAdjustment(
                                    index
                                  ) * 100,
                                  true
                                )}
                              </td>
                            )
                          )}

                        </tr>


                        {/* Discrete Forecast */}
                        <tr className="border-t">

                          <td className="px-2 py-2 text-xs font-semibold">
                            Discrete Forecast
                          </td>

                          <td className="px-2 py-2 text-center">
                            —
                          </td>

                          {VISIBLE_YEARS.map(
                            (year, index) => (
                              <td
                                key={year}
                                className="px-2 py-2"
                              >
                                {renderCalculated(
                                  getDCFMultipleAdjustedDiscreteForecast(
                                    year,
                                    index
                                  )
                                )}
                              </td>
                            )
                          )}

                        </tr>


                        {/* Terminal Value */}
                        <tr className="border-t">

                          <td className="px-2 py-2 text-xs font-semibold">
                            Terminal Value
                          </td>

                          <td className="px-2 py-2 text-center">
                            —
                          </td>

                          {VISIBLE_YEARS.map(
                            (year, index) => (
                              <td
                                key={year}
                                className="px-2 py-2"
                              >
                                {renderCalculated(
                                  getDCFMultipleAdjustedTerminalValue(
                                    year,
                                    index
                                  )
                                )}
                              </td>
                            )
                          )}

                        </tr>


                        {/* Total Cash Flow */}
                        <tr className="border-t bg-[#F5F5F5]">

                          <td className="px-2 py-2 text-xs font-semibold">
                            <AutoLabel>
                              Total Cash Flow
                            </AutoLabel>
                          </td>

                          <td className="px-2 py-2 text-center">
                            —
                          </td>

                          {VISIBLE_YEARS.map(
                            (year, index) => (
                              <td
                                key={year}
                                className="px-2 py-2"
                              >
                                {renderCalculated(
                                  getDCFMultipleAdjustedTotalCashFlow(
                                    year,
                                    index
                                  )
                                )}
                              </td>
                            )
                          )}

                        </tr>

                      </tbody>

                    </table>

                  </div>


                  {/* ========================================================= */}
                  {/* DISCOUNTED CASH FLOW */}
                  {/* ========================================================= */}

                  <div className="overflow-x-auto">

                    <h3 className="text-sm font-bold mb-2">
                      DISCOUNTED CASH FLOW
                    </h3>

                    <table className="w-full min-w-[1100px]">

                      <thead>
                        <tr className="border-b">

                          <th className="px-2 py-2 text-left text-xs font-semibold">
                            Item
                          </th>

                          <th className="px-2 py-2 text-center text-xs font-semibold">
                            Valuation
                          </th>

                          {VISIBLE_YEARS.map(
                            (year) => (
                              <th
                                key={year}
                                className="px-2 py-2 text-center text-xs font-semibold"
                              >
                                {year}
                              </th>
                            )
                          )}

                        </tr>
                      </thead>

                      <tbody>

                        {/* Years of Discounting */}
                        <tr className="border-t">

                          <td className="px-2 py-2 text-xs font-semibold">
                            Years for Discounting
                          </td>

                          <td className="px-2 py-2 text-center">
                            0
                          </td>

                          {VISIBLE_YEARS.map(
                            (year, index) => (
                              <td
                                key={year}
                                className="px-2 py-2 text-center text-xs"
                              >
                                {getDCFMultipleYearsOfDiscounting(
                                  index
                                ).toFixed(2)}
                              </td>
                            )
                          )}

                        </tr>


                        {/* Discrete Forecast */}
                        <tr className="border-t">

                          <td className="px-2 py-2 text-xs font-semibold">
                            Discrete Forecast
                          </td>

                          <td className="px-2 py-2 text-center">
                            —
                          </td>

                          {VISIBLE_YEARS.map(
                            (year, index) => (
                              <td
                                key={year}
                                className="px-2 py-2"
                              >
                                {renderCalculated(
                                  getDCFMultipleDiscountedDiscreteForecast(
                                    year,
                                    index
                                  )
                                )}
                              </td>
                            )
                          )}

                        </tr>


                        {/* Terminal Value */}
                        <tr className="border-t">

                          <td className="px-2 py-2 text-xs font-semibold">
                            Terminal Value
                          </td>

                          <td className="px-2 py-2 text-center">
                            —
                          </td>

                          {VISIBLE_YEARS.map(
                            (year, index) => (
                              <td
                                key={year}
                                className="px-2 py-2"
                              >
                                {renderCalculated(
                                  getDCFMultipleDiscountedTerminalValue(
                                    year,
                                    index
                                  )
                                )}
                              </td>
                            )
                          )}

                        </tr>


                        {/* Total Cash Flow */}
                        <tr className="border-t bg-[#F5F5F5]">

                          <td className="px-2 py-2 text-xs font-semibold">
                            <AutoLabel>
                              Total Cash Flow
                            </AutoLabel>
                          </td>

                          <td className="px-2 py-2 text-center">
                            —
                          </td>

                          {VISIBLE_YEARS.map(
                            (year, index) => (
                              <td
                                key={year}
                                className="px-2 py-2"
                              >
                                {renderCalculated(
                                  getDCFMultipleDiscountedTotalCashFlow(
                                    year,
                                    index
                                  )
                                )}
                              </td>
                            )
                          )}

                        </tr>

                      </tbody>

                    </table>

                  </div>


                  {/* ========================================================= */}
                  {/* VALUE SUMMARY */}
                  {/* ========================================================= */}

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

                    {/* ENTERPRISE VALUE - METHOD 2 */}
                    <div className="border rounded-lg p-4">

                      <h3 className="text-sm font-bold mb-3">
                        ENTERPRISE VALUE
                      </h3>

                      <div className="space-y-2">

                        <div className="flex justify-between text-sm">
                          <span>Manual Method</span>

                          <span className="font-medium">
                            {getDCFMultipleManualEnterpriseValue().toLocaleString(
                              undefined,
                              {
                                maximumFractionDigits: 0
                              }
                            )}
                          </span>
                        </div>

                        <div className="flex justify-between text-sm">
                          <span>XNPV Function 2</span>

                          <span className="font-medium">
                            {getDCFMultipleXNPV().toLocaleString(
                              undefined,
                              {
                                maximumFractionDigits: 0
                              }
                            )}
                          </span>
                        </div>

                      </div>

                    </div>


                    {/* ENTERPRISE VALUE BREAKDOWN */}
                    <div className="border rounded-lg p-4">

                      <h3 className="text-sm font-bold mb-3">
                        ENTERPRISE VALUE
                      </h3>

                      <div className="space-y-2">

                        <div className="flex justify-between text-sm">
                          <span>PV of Discrete</span>

                          <span>
                            {getDCFMultiplePVOfDiscrete().toLocaleString(
                              undefined,
                              {
                                maximumFractionDigits: 0
                              }
                            )}
                          </span>
                        </div>

                        <div className="flex justify-between text-sm">
                          <span>PV of Terminal</span>

                          <span>
                            {getDCFMultiplePVOfTerminal().toLocaleString(
                              undefined,
                              {
                                maximumFractionDigits: 0
                              }
                            )}
                          </span>
                        </div>

                        <div className="flex justify-between text-sm font-semibold border-t pt-2">
                          <span>Enterprise Value</span>

                          <span>
                            {getDCFMultipleEnterpriseValue().toLocaleString(
                              undefined,
                              {
                                maximumFractionDigits: 0
                              }
                            )}
                          </span>
                        </div>

                      </div>

                    </div>


                    {/* EQUITY VALUE */}
                    <div className="border rounded-lg p-4">

                      <h3 className="text-sm font-bold mb-3">
                        EQUITY VALUE
                      </h3>

                      <div className="space-y-2">

                        <div className="flex justify-between text-sm">
                          <span>Enterprise Value</span>

                          <span>
                            {getDCFMultipleXNPV().toLocaleString(
                              undefined,
                              {
                                maximumFractionDigits: 0
                              }
                            )}
                          </span>
                        </div>

                        <div className="flex justify-between text-sm">

                          <span>Less: Net Debt</span>

                          <span>
                            {(-getDCFMultipleNetDebt()).toLocaleString(
                              undefined,
                              {
                                maximumFractionDigits: 0
                              }
                            )}
                          </span>

                        </div>

                        <div className="flex justify-between text-sm font-semibold border-t pt-2">

                          <span>
                            Equity Value
                          </span>

                          <span>
                            {getDCFMultipleEquityValue().toLocaleString(
                              undefined,
                              {
                                maximumFractionDigits: 0
                              }
                            )}
                          </span>

                        </div>

                      </div>

                    </div>


                    {/* EQUITY VALUE PER SHARE */}
                    <div className="border rounded-lg p-4">

                      <h3 className="text-sm font-bold mb-3">
                        EQUITY VALUE PER SHARE
                      </h3>

                      <div className="space-y-2">

                        <div className="flex justify-between text-sm">
                          <span>Equity Value</span>

                          <span>
                            {getDCFMultipleEquityValue().toLocaleString(
                              undefined,
                              {
                                maximumFractionDigits: 0
                              }
                            )}
                          </span>
                        </div>

                        <div className="flex justify-between text-sm">
                          <span>Shares Outstanding</span>

                          <span>
                            {getDCFMultipleSharesOutstanding().toLocaleString(
                              undefined,
                              {
                                maximumFractionDigits: 0
                              }
                            )}
                          </span>
                        </div>

                        <div className="flex justify-between text-sm font-semibold border-t pt-2">

                          <span>
                            Equity Value Per Share
                          </span>

                          <span>
                            {getDCFMultipleEquityValuePerShare().toFixed(2)}
                          </span>

                        </div>

                      </div>

                    </div>

                  </div>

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


                {/* ============================================================
    VALUATION BASIS
============================================================ */}

                <div className="space-y-4">

                  <h3 className="text-sm font-bold">
                    VALUATION BASIS (Current Scenario)
                  </h3>

                  <div className="overflow-x-auto">

                    <table className="w-full max-w-[650px]">

                      <tbody>

                        {/* Enterprise Value - Perpetuity Method */}
                        <tr className="border-t">

                          <td className="px-2 py-2 text-xs font-semibold">
                            Enterprise Value – Perpetuity Method
                          </td>

                          <td className="px-2 py-2 text-right text-sm">
                            {formatStep6Number(
                              getStep6PerpetuityEnterpriseValue()
                            )}
                          </td>

                        </tr>


                        {/* Enterprise Value - Exit Multiple */}
                        <tr className="border-t">

                          <td className="px-2 py-2 text-xs font-semibold">
                            Enterprise Value – Exit Multiple
                          </td>

                          <td className="px-2 py-2 text-right text-sm">
                            {formatStep6Number(
                              getStep6MultipleEnterpriseValue()
                            )}
                          </td>

                        </tr>


                        {/* Net Debt */}
                        <tr className="border-t">

                          <td className="px-2 py-2 text-xs font-semibold">
                            Net Debt
                          </td>

                          <td className="px-2 py-2 text-right text-sm text-[#4D5324]">
                            {formatStep6Number(
                              getStep6NetDebt()
                            )}
                          </td>

                        </tr>


                        {/* Total Debt */}
                        <tr className="border-t">

                          <td className="px-2 py-2 text-xs font-semibold">
                            Total Debt
                          </td>

                          <td className="px-2 py-2 text-right text-sm text-[#4D5324]">
                            {formatStep6Number(
                              getStep6TotalDebt()
                            )}
                          </td>

                        </tr>


                        {/* Market Capitalization */}
                        <tr className="border-t">

                          <td className="px-2 py-2 text-xs font-semibold">
                            Market Capitalization (Equity Value)
                          </td>

                          <td className="px-2 py-2 text-right text-sm text-[#4D5324]">
                            {formatStep6Number(
                              getStep6MarketCapitalization()
                            )}
                          </td>

                        </tr>

                      </tbody>

                    </table>

                  </div>

                </div>


                {/* ============================================================
    RATIO ANALYSIS
============================================================ */}

                <div className="space-y-4">

                  <h3 className="text-sm font-bold">
                    RATIO ANALYSIS (Forecast Period)
                  </h3>

                  <div className="overflow-x-auto">

                    <table className="w-full min-w-[1100px]">

                      <thead>

                        <tr className="bg-[#F6F6F2]">

                          <th className="px-2 py-2 text-left text-[10px] uppercase whitespace-nowrap">
                            Year
                          </th>

                          <th className="px-2 py-2 text-center text-[10px] whitespace-nowrap">
                            EV
                          </th>

                          <th className="px-2 py-2 text-center text-[10px] whitespace-nowrap">
                            Net Debt
                          </th>

                          <th className="px-2 py-2 text-center text-[10px] whitespace-nowrap">
                            Quick Ratio
                          </th>

                          <th className="px-2 py-2 text-center text-[10px] whitespace-nowrap">
                            EV/EBITDA
                          </th>

                          <th className="px-2 py-2 text-center text-[10px] whitespace-nowrap">
                            Debt/EBITDA
                          </th>

                          <th className="px-2 py-2 text-center text-[10px] whitespace-nowrap">
                            ROE
                          </th>

                          <th className="px-2 py-2 text-center text-[10px] whitespace-nowrap">
                            Gross Margin
                          </th>

                          <th className="px-2 py-2 text-center text-[10px] whitespace-nowrap">
                            EBITDA Margin
                          </th>

                        </tr>

                      </thead>


                      <tbody>

                        {VISIBLE_YEARS.map(
                          (year, index) => {

                            const displayYear =
                              index ===
                                VISIBLE_YEARS.length - 1
                                ? "Term"
                                : year;

                            return (

                              <tr
                                key={year}
                                className="border-t"
                              >

                                {/* Year */}
                                <td className="px-2 py-2 text-xs font-semibold">
                                  {displayYear}
                                </td>


                                {/* EV */}
                                <td className="px-2 py-2 text-center text-sm">
                                  {formatStep6Number(
                                    getStep6PerpetuityEnterpriseValue()
                                  )}
                                </td>


                                {/* Net Debt */}
                                <td className="px-2 py-2 text-center text-sm">
                                  {formatStep6Number(
                                    getStep6NetDebt()
                                  )}
                                </td>


                                {/* Quick Ratio */}
                                <td className="px-2 py-2 text-center text-sm">
                                  {formatStep6Ratio(
                                    getStep6QuickRatio(year)
                                  )}
                                </td>


                                {/* EV / EBITDA */}
                                <td className="px-2 py-2 text-center text-sm">
                                  {formatStep6Ratio(
                                    getStep6EVEBITDA(year)
                                  )}
                                </td>


                                {/* Debt / EBITDA */}
                                <td className="px-2 py-2 text-center text-sm">
                                  {formatStep6Ratio(
                                    getStep6DebtEBITDA(year)
                                  )}
                                </td>


                                {/* ROE */}
                                <td className="px-2 py-2 text-center text-sm">
                                  {formatStep6Percent(
                                    getStep6ROE(year)
                                  )}
                                </td>


                                {/* Gross Margin */}
                                <td className="px-2 py-2 text-center text-sm">
                                  {formatStep6Percent(
                                    getStep6GrossMargin(year)
                                  )}
                                </td>


                                {/* EBITDA Margin */}
                                <td className="px-2 py-2 text-center text-sm">
                                  {formatStep6Percent(
                                    getStep6EBITDAMargin(year)
                                  )}
                                </td>

                              </tr>

                            );
                          }
                        )}

                      </tbody>

                    </table>

                  </div>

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

      {/* <Footer /> */}
    </>
  );
};

export default CorporateProfileForm;
