// services/riskCalculationService.js

class RiskCalculationService {
  constructor() {
    // Default weights for Composite Score (sum to 1)
    this.defaultWeights = {
      liquidity: 0.30,
      passiveIncome: 0.25,
      debtBurden: 0.25,
      solvency: 0.20
    };
  }

  /**
   * Calculate all risk metrics for a user
   */
  calculateAllMetrics(userData) {
    const {
      netActiveIncomeYearly,
      netPassiveIncomeYearly,
      netDebtYearly,
      netWorth,
      realEstateAsset,
      equity,
      alternatives,
      cash,
      annualLivingExpenses = null // Optional
    } = userData;

    // Calculate derived values
    const totalIncomeYearly = netActiveIncomeYearly + netPassiveIncomeYearly;
    const liquidAssets = equity + alternatives + cash;
    const totalAssets = realEstateAsset + equity + alternatives + cash;

    const metrics = {
      // Tier 1: Best
      weightedCompositeScore: this.calculateWeightedCompositeScore(
        liquidAssets,
        netWorth,
        netPassiveIncomeYearly,
        totalIncomeYearly,
        netDebtYearly
      ),
      survivalRunway: this.calculateSurvivalRunway(
        liquidAssets,
        annualLivingExpenses,
        netPassiveIncomeYearly,
        netDebtYearly
      ),

      // Tier 2: Strong
      debtAdjustedNetWorthRatio: this.calculateDebtAdjustedNetWorthRatio(
        netWorth,
        netDebtYearly
      ),
      liquidNetWorthToIncomeRatio: this.calculateLiquidNetWorthToIncomeRatio(
        liquidAssets,
        totalIncomeYearly
      ),
      passiveIncomeCoverageRatio: this.calculatePassiveIncomeCoverageRatio(
        netPassiveIncomeYearly,
        netDebtYearly
      ),

      // Tier 3: Moderate
      netWorthToAnnualDebtRatio: this.calculateNetWorthToAnnualDebtRatio(
        netWorth,
        netDebtYearly
      ),
      liquidityRatio: this.calculateLiquidityRatio(
        cash,
        netDebtYearly
      ),
      equityConcentrationRatio: this.calculateEquityConcentrationRatio(
        equity,
        netWorth
      ),

      // Tier 4: Weak
      incomeReplacementRatio: this.calculateIncomeReplacementRatio(
        netPassiveIncomeYearly,
        netActiveIncomeYearly
      ),
      debtToIncomeRatio: this.calculateDebtToIncomeRatio(
        netDebtYearly,
        totalIncomeYearly
      ),
      savingsCapacityRate: this.calculateSavingsCapacityRate(
        totalIncomeYearly,
        netDebtYearly
      ),

      // Tier 5: Worst (still included for reference)
      netWorthMultipleOfIncome: this.calculateNetWorthMultipleOfIncome(
        netWorth,
        totalIncomeYearly
      ),
      flatAssetSum: this.calculateFlatAssetSum(
        totalAssets,
        netDebtYearly
      ),

      // Raw data for transparency
      raw: {
        totalIncomeYearly,
        liquidAssets,
        totalAssets
      }
    };

    // Add risk interpretation
    metrics.interpretation = this.interpretResults(metrics);

    return metrics;
  }

  // ============= TIER 1: BEST =============

  /**
   * Formula 1: Weighted Composite Risk Capacity Score
   * Balances liquidity, income quality, debt burden, and solvency
   */
  calculateWeightedCompositeScore(liquidAssets, netWorth, passiveIncome, totalIncome, debt) {
    const weights = this.defaultWeights;
    
    // Component 1: Liquidity ratio
    const liquidityRatio = netWorth > 0 ? liquidAssets / netWorth : 0;
    
    // Component 2: Passive income quality
    const passiveIncomeRatio = totalIncome > 0 ? passiveIncome / totalIncome : 0;
    
    // Component 3: Debt burden (inverse)
    const debtBurden = totalIncome > 0 ? 1 - (debt / totalIncome) : 0;
    
    // Component 4: Solvency cushion
    const solvencyCushion = (debt * 5) > 0 ? netWorth / (debt * 5) : 0;
    
    // Calculate weighted score (cap at 1 for each component)
    const score = 
      (weights.liquidity * Math.min(liquidityRatio, 1)) +
      (weights.passiveIncome * Math.min(passiveIncomeRatio, 1)) +
      (weights.debtBurden * Math.min(Math.max(debtBurden, 0), 1)) +
      (weights.solvency * Math.min(solvencyCushion, 1));
    
    return {
      score: Number((score * 100).toFixed(2)), // Return as percentage
      components: {
        liquidityRatio: Number((liquidityRatio * 100).toFixed(2)),
        passiveIncomeRatio: Number((passiveIncomeRatio * 100).toFixed(2)),
        debtBurden: Number((Math.max(debtBurden, 0) * 100).toFixed(2)),
        solvencyCushion: Number((Math.min(solvencyCushion, 1) * 100).toFixed(2))
      }
    };
  }

  /**
   * Formula 2: Survival Runway Adjusted for Passive Income
   * How many years can you survive with liquid assets
   */
  calculateSurvivalRunway(liquidAssets, annualLivingExpenses, passiveIncome, debt) {
    // If annual living expenses not provided, estimate it
    const estimatedExpenses = annualLivingExpenses || (debt + (debt * 0.5)); // Rough estimate
    
    const netExpenses = estimatedExpenses - passiveIncome;
    
    if (netExpenses <= 0) {
      return {
        years: Infinity,
        message: "Passive income covers all expenses - indefinite survival"
      };
    }
    
    const years = liquidAssets / netExpenses;
    
    return {
      years: Number(years.toFixed(2)),
      monthlyRunway: Number((years * 12).toFixed(2)),
      annualExpenses: estimatedExpenses,
      netExpenses: Number(netExpenses.toFixed(2))
    };
  }

  // ============= TIER 2: STRONG =============

  /**
   * Formula 3: Debt-Adjusted Net Worth Ratio
   */
  calculateDebtAdjustedNetWorthRatio(netWorth, debt) {
    const adjustedNetWorth = netWorth - (debt * 5);
    const ratio = netWorth > 0 ? adjustedNetWorth / netWorth : 0;
    
    return {
      ratio: Number((ratio * 100).toFixed(2)),
      adjustedNetWorth: Number(adjustedNetWorth.toFixed(2)),
      interpretation: ratio > 0.5 ? 'Strong' : ratio > 0.2 ? 'Moderate' : 'Weak'
    };
  }

  /**
   * Formula 4: Liquid Net Worth to Income Ratio
   */
  calculateLiquidNetWorthToIncomeRatio(liquidAssets, totalIncome) {
    const ratio = totalIncome > 0 ? liquidAssets / totalIncome : 0;
    
    return {
      ratio: Number(ratio.toFixed(2)),
      interpretation: ratio >= 5 ? 'High risk capacity' : ratio >= 3 ? 'Good' : 'Limited'
    };
  }

  /**
   * Formula 5: Passive Income Coverage Ratio
   */
  calculatePassiveIncomeCoverageRatio(passiveIncome, debt) {
    const ratio = debt > 0 ? passiveIncome / debt : (passiveIncome > 0 ? Infinity : 0);
    
    return {
      ratio: ratio === Infinity ? Infinity : Number(ratio.toFixed(2)),
      interpretation: ratio >= 1 ? 'Passive income covers debt' : 'Active income needed for debt'
    };
  }

  // ============= TIER 3: MODERATE =============

  /**
   * Formula 6: Net Worth To Annual Debt Ratio
   */
  calculateNetWorthToAnnualDebtRatio(netWorth, debt) {
    const ratio = debt > 0 ? netWorth / debt : (netWorth > 0 ? Infinity : 0);
    
    return {
      ratio: ratio === Infinity ? Infinity : Number(ratio.toFixed(2)),
      interpretation: ratio >= 10 ? 'Excellent' : ratio >= 5 ? 'Good' : ratio >= 2 ? 'Moderate' : 'Concerning'
    };
  }

  /**
   * Formula 7: Liquidity Ratio (Emergency Capacity)
   */
  calculateLiquidityRatio(cash, debt) {
    const ratio = debt > 0 ? cash / debt : (cash > 0 ? Infinity : 0);
    
    return {
      ratio: ratio === Infinity ? Infinity : Number(ratio.toFixed(2)),
      monthsOfDebt: ratio === Infinity ? Infinity : Number((ratio * 12).toFixed(2)),
      interpretation: ratio >= 0.5 ? 'Strong emergency buffer' : 'Limited emergency buffer'
    };
  }

  /**
   * Formula 8: Equity Concentration Ratio
   */
  calculateEquityConcentrationRatio(equity, netWorth) {
    const ratio = netWorth > 0 ? equity / netWorth : 0;
    
    return {
      ratio: Number((ratio * 100).toFixed(2)),
      interpretation: ratio > 0.7 ? 'Highly concentrated in equity' : ratio > 0.4 ? 'Moderate concentration' : 'Diversified'
    };
  }

  // ============= TIER 4: WEAK =============

  /**
   * Formula 9: Income Replacement Ratio
   */
  calculateIncomeReplacementRatio(passiveIncome, activeIncome) {
    const ratio = activeIncome > 0 ? passiveIncome / activeIncome : (passiveIncome > 0 ? Infinity : 0);
    
    return {
      ratio: ratio === Infinity ? Infinity : Number(ratio.toFixed(2)),
      interpretation: ratio >= 1 ? 'Passive income equals or exceeds active income' : 'Active income still primary'
    };
  }

  /**
   * Formula 10: Debt-To-Income Ratio
   */
  calculateDebtToIncomeRatio(debt, totalIncome) {
    const ratio = totalIncome > 0 ? debt / totalIncome : 0;
    
    return {
      ratio: Number((ratio * 100).toFixed(2)),
      interpretation: ratio <= 0.3 ? 'Healthy debt level' : ratio <= 0.4 ? 'Moderate' : 'High debt burden'
    };
  }

  /**
   * Formula 11: Savings Capacity Rate
   */
  calculateSavingsCapacityRate(totalIncome, debt) {
    const savings = totalIncome - debt;
    const rate = totalIncome > 0 ? savings / totalIncome : 0;
    
    return {
      rate: Number((rate * 100).toFixed(2)),
      annualSavings: Number(savings.toFixed(2)),
      interpretation: rate > 0.3 ? 'High savings capacity' : rate > 0.15 ? 'Moderate' : 'Limited'
    };
  }

  // ============= TIER 5: WORST =============

  /**
   * Formula 12: Net Worth Multiple Of Income
   */
  calculateNetWorthMultipleOfIncome(netWorth, totalIncome) {
    const multiple = totalIncome > 0 ? netWorth / totalIncome : 0;
    
    return {
      multiple: Number(multiple.toFixed(2)),
      interpretation: multiple >= 5 ? 'Strong accumulation' : multiple >= 2 ? 'On track' : 'Building phase'
    };
  }

  /**
   * Formula 13: Flat Asset Sum
   */
  calculateFlatAssetSum(totalAssets, debt) {
    const net = totalAssets - debt;
    
    return {
      netAssets: Number(net.toFixed(2)),
      interpretation: net > 0 ? 'Positive net position' : 'Net debt position'
    };
  }

  // ============= INTERPRETATION =============

  /**
   * Overall interpretation of risk capacity
   */
  interpretResults(metrics) {
    const compositeScore = metrics.weightedCompositeScore.score;
    const survivalRunway = metrics.survivalRunway.years;
    const debtAdjusted = metrics.debtAdjustedNetWorthRatio.ratio;
    
    let overallRiskCapacity = 'Moderate';
    let recommendation = 'Consider increasing liquidity and reducing debt';

    if (compositeScore >= 70 && survivalRunway >= 5 && debtAdjusted >= 50) {
      overallRiskCapacity = 'High';
      recommendation = 'You have strong risk capacity. Consider growth-oriented investments.';
    } else if (compositeScore >= 50 && survivalRunway >= 3 && debtAdjusted >= 30) {
      overallRiskCapacity = 'Moderate';
      recommendation = 'You have balanced risk capacity. Maintain diversified portfolio.';
    } else if (compositeScore < 40 || survivalRunway < 2 || debtAdjusted < 20) {
      overallRiskCapacity = 'Limited';
      recommendation = 'Consider focusing on building emergency fund and reducing debt before taking additional risks.';
    }

    return {
      overallRiskCapacity,
      recommendation,
      keyMetrics: {
        compositeScore: compositeScore,
        survivalRunway: survivalRunway,
        debtAdjustedNetWorth: debtAdjusted
      }
    };
  }
}

module.exports = new RiskCalculationService();