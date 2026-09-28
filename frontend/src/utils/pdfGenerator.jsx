import jsPDF from 'jspdf'
import { autoTable } from 'jspdf-autotable'
import ExcelJS from 'exceljs'

// Dynamic Years
const currentYear = new Date().getFullYear();
const ALL_YEARS = [
  `${currentYear - 3}A`, `${currentYear - 2}A`, `${currentYear - 1}A`,
  `${currentYear}F`, `${currentYear + 1}F`, `${currentYear + 2}F`, `${currentYear + 3}F`, `${currentYear + 4}F`,
  'Term'
];
const FORECAST_YEARS = [`${currentYear}F`, `${currentYear + 1}F`, `${currentYear + 2}F`, `${currentYear + 3}F`, `${currentYear + 4}F`, 'Term'];

const formatCurrency = (value) => {
  if (value === null || value === undefined || value === '' || isNaN(value)) return 'N/A'
  return Number(value).toLocaleString()
}

const getNum = (value) => {
  if (value === undefined || value === null || value === '') return 0
  const num = Number(value)
  return isNaN(num) ? 0 : num
}

// ============ CALCULATION HELPERS ============
const calculateRevenue = (finData, year) => {
  const daysInPeriod = getNum(finData.revenue?.daysInPeriod?.[year]) || 365
  const salesVolumePerDay = getNum(finData.revenue?.salesVolumePerDay?.[year])
  const unitPrice = getNum(finData.revenue?.unitPrice?.[year])
  return salesVolumePerDay * daysInPeriod * unitPrice
}

const calculateCOGS = (finData, year) => {
  const daysInPeriod = getNum(finData.revenue?.daysInPeriod?.[year]) || 365
  const salesVolumePerDay = getNum(finData.revenue?.salesVolumePerDay?.[year])
  const salesVolumeUnits = salesVolumePerDay * daysInPeriod

  const varMaterials = getNum(finData.costs?.variable?.materials?.[year])
  const varPackaging = getNum(finData.costs?.variable?.packaging?.[year])
  const varTransport = getNum(finData.costs?.variable?.transportation?.[year])
  const fixLabor = getNum(finData.costs?.fixed?.labor?.[year])
  const fixUtilities = getNum(finData.costs?.fixed?.utilities?.[year])
  const fixInsurance = getNum(finData.costs?.fixed?.insurance?.[year])

  const totalCostPerUnit = varMaterials + varPackaging + varTransport
  const fixedTotal = fixLabor + fixUtilities + fixInsurance
  return (totalCostPerUnit * salesVolumeUnits) + fixedTotal
}

const calculateEBITDA = (finData, year) => {
  const revenue = calculateRevenue(finData, year)
  const cogs = calculateCOGS(finData, year)
  const grossProfit = revenue - cogs
  const sgna = getNum(finData.incomeStatement?.sgna?.[year])
  const other = getNum(finData.incomeStatement?.other?.[year])
  return grossProfit - sgna - other
}

const calculateEBIT = (finData, year) => {
  return calculateEBITDA(finData, year) - getNum(finData.incomeStatement?.depreciation?.[year])
}

const calculateEBT = (finData, year) => {
  return calculateEBIT(finData, year) - getNum(finData.incomeStatement?.interest?.[year])
}

const calculateNetIncome = (finData, year) => {
  const ebt = calculateEBT(finData, year)
  const currentTax = getNum(finData.incomeStatement?.currentTax?.[year])
  const deferredTax = getNum(finData.incomeStatement?.deferredTax?.[year])
  return ebt - currentTax - deferredTax
}

const calculateWorkingCapital = (finData, year) => {
  const revenue = calculateRevenue(finData, year)
  const cogs = calculateCOGS(finData, year)
  const days = getNum(finData.workingCapital?.daysInPeriod?.[year]) || 365
  const arDays = getNum(finData.workingCapital?.arDays?.[year]) || getNum(finData.drivers?.workingCapital?.arDays?.[year])
  const invDays = getNum(finData.workingCapital?.inventoryDays?.[year]) || getNum(finData.drivers?.workingCapital?.inventoryDays?.[year])
  const apDays = getNum(finData.workingCapital?.apDays?.[year]) || getNum(finData.drivers?.workingCapital?.apDays?.[year])

  const ar = (revenue * arDays) / days
  const inventory = (cogs * invDays) / days
  const ap = (cogs * apDays) / days
  const currentAssets = ar + inventory
  const currentLiabilities = ap
  const netWC = currentAssets - currentLiabilities

  return { ar, inventory, ap, currentAssets, currentLiabilities, netWC }
}

// ============ EXCEL EXPORT FOR CORPORATE CLIENTS ============
export const generateCorporateClientExcel = async (client) => {
  const workbook = new ExcelJS.Workbook()
  workbook.creator = 'Poseidon Wealth Planners'
  workbook.created = new Date()

  let corporateNotes = {}
  if (client.notes) {
    try { corporateNotes = JSON.parse(client.notes) } catch (e) { corporateNotes = {} }
  }

  const finData = client.corporateFinancialData || {}
  const drivers = finData.drivers || {}
  const revenue = finData.revenue || {}
  const costs = finData.costs || {}
  const incomeStatement = finData.incomeStatement || {}
  const workingCapital = finData.workingCapital || {}
  const otherInputs = drivers.otherInputs || {}
  const wacc = drivers.wacc || {}

  const headerStyle = {
    font: { bold: true, color: { argb: 'FFFFFFFF' }, size: 10 },
    fill: { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF042719' } },
    alignment: { horizontal: 'center', vertical: 'middle' }
  }

  const sectionStyle = {
    font: { bold: true, color: { argb: 'FF042719' }, size: 12 }
  }

  const autoCellStyle = {
    font: { italic: true, color: { argb: 'FF666666' } },
    fill: { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFF5F5F5' } }
  }

  // ============ SHEET 1: COMPANY INFO ============
  const companySheet = workbook.addWorksheet('Company Info')
  companySheet.columns = [{ width: 30 }, { width: 50 }]
  companySheet.addRow(['Poseidon Wealth Planners - Corporate Financial Model']).font = { bold: true, size: 14 }
  companySheet.addRow([`Generated on ${new Date().toLocaleDateString()}`]).font = { italic: true, size: 9, color: { argb: 'FF888888' } }
  companySheet.addRow([])
  companySheet.addRow(['Field', 'Value']).eachCell((cell) => { cell.style = { ...headerStyle } })

  const companyData = [
    ['Company Name', client.name || 'N/A'],
    ['Email', client.email || 'N/A'],
    ['Phone', client.phone || 'N/A'],
    ['CEO Name', corporateNotes.ceoName || 'N/A'],
    ['Industry', corporateNotes.industry || 'N/A'],
    ['Sub-Industry', corporateNotes.subIndustry || 'N/A'],
    ['Service Type', corporateNotes.serviceType || 'N/A'],
    ['CIN', client.cinNumber || corporateNotes.cin || 'N/A'],
    ['Company PAN', client.companyPAN || 'N/A'],
    ['DUNS', corporateNotes.duns || 'N/A'],
    ['TAN', corporateNotes.tan || 'N/A'],
    ['Website', client.website || 'N/A'],
    ['Address', client.companyAddress || 'N/A']
  ]
  companyData.forEach(row => companySheet.addRow(row))

  // ============ SHEET 2: DRIVERS ============
  const driversSheet = workbook.addWorksheet('Drivers')
  driversSheet.columns = [{ width: 30 }, ...FORECAST_YEARS.map(() => ({ width: 15 }))]

  driversSheet.addRow(['Drivers']).font = { ...sectionStyle }
  driversSheet.addRow([])

  driversSheet.addRow(['Driver Switch', drivers.driverSwitch || '2'])
  driversSheet.addRow([])

  // Sales Volume Growth
  driversSheet.addRow(['Sales Volume Growth']).font = { bold: true }
  driversSheet.addRow(['Case', ...FORECAST_YEARS]).eachCell((cell) => { cell.style = { ...headerStyle } })
    ;['best', 'base', 'worst'].forEach(caseType => {
      driversSheet.addRow([caseType.toUpperCase(), ...FORECAST_YEARS.map(y => drivers.salesVolumeGrowth?.[caseType]?.[y] || '')])
    })

  driversSheet.addRow([])
  driversSheet.addRow(['Pricing Increases']).font = { bold: true }
  driversSheet.addRow(['Case', ...FORECAST_YEARS]).eachCell((cell) => { cell.style = { ...headerStyle } })
    ;['best', 'base', 'worst'].forEach(caseType => {
      driversSheet.addRow([caseType.toUpperCase(), ...FORECAST_YEARS.map(y => drivers.pricingIncreases?.[caseType]?.[y] || '')])
    })

  driversSheet.addRow([])
  driversSheet.addRow(['Capital Expenditure (USD thousands)']).font = { bold: true }
  driversSheet.addRow(['Case', ...FORECAST_YEARS]).eachCell((cell) => { cell.style = { ...headerStyle } })
    ;['best', 'base', 'worst'].forEach(caseType => {
      driversSheet.addRow([caseType.toUpperCase(), ...FORECAST_YEARS.map(y => drivers.capex?.[caseType]?.[y] || '')])
    })

  driversSheet.addRow([])
  driversSheet.addRow(['Inflation Rate (%)']).font = { bold: true }
  driversSheet.addRow(['', ...ALL_YEARS]).eachCell((cell) => { cell.style = { ...headerStyle } })
  driversSheet.addRow(['Inflation', ...ALL_YEARS.map(y => drivers.inflationRate?.[y] || '')])

  driversSheet.addRow([])
  driversSheet.addRow(['Working Capital (Days)']).font = { bold: true }
  driversSheet.addRow(['Item', ...FORECAST_YEARS]).eachCell((cell) => { cell.style = { ...headerStyle } })
  driversSheet.addRow(['AR Days', ...FORECAST_YEARS.map(y => drivers.workingCapital?.arDays?.[y] || '')])
  driversSheet.addRow(['Inventory Days', ...FORECAST_YEARS.map(y => drivers.workingCapital?.inventoryDays?.[y] || '')])
  driversSheet.addRow(['AP Days', ...FORECAST_YEARS.map(y => drivers.workingCapital?.apDays?.[y] || '')])

  driversSheet.addRow([])
  driversSheet.addRow(['WACC Components']).font = { bold: true }
  driversSheet.addRow(['Risk Free Rate (%)', wacc.riskFreeRate || ''])
  driversSheet.addRow(['Market Risk Premium (%)', wacc.marketRiskPremium || ''])
  driversSheet.addRow(['Country Risk Premium (%)', wacc.countryRiskPremium || ''])
  driversSheet.addRow(['Pre-Tax Cost of Debt (%)', wacc.preTaxCostOfDebt || ''])
  driversSheet.addRow(['Tax Rate (%)', wacc.taxRate || ''])
  driversSheet.addRow(['Target Debt Ratio (%)', wacc.targetDebtRatio || ''])

  driversSheet.addRow([])
  driversSheet.addRow(['Other Inputs']).font = { bold: true }
  driversSheet.addRow(['Plant Capacity', otherInputs.plantCapacity || ''])
  driversSheet.addRow(['Interest Expense', otherInputs.interestExpense || ''])
  driversSheet.addRow(['Terminal Growth Rate (%)', otherInputs.terminalGrowthRate || ''])
  driversSheet.addRow(['Terminal EBITDA Multiple', otherInputs.terminalEbitdaMultiple || ''])
  driversSheet.addRow(['Shares Outstanding', otherInputs.sharesOutstanding || ''])
  driversSheet.addRow(['Current Stock Price', otherInputs.currentStockPrice || ''])

  // ============ SHEET 3: REVENUE SCHEDULE ============
  const revenueSheet = workbook.addWorksheet('Revenue Schedule')
  revenueSheet.columns = [{ width: 35 }, ...ALL_YEARS.map(() => ({ width: 15 }))]

  revenueSheet.addRow(['Revenue Schedule']).font = { ...sectionStyle }
  revenueSheet.addRow([])

  revenueSheet.addRow(['OPERATIONS']).font = { bold: true, color: { argb: 'FF042719' } }
  revenueSheet.addRow(['Item', ...ALL_YEARS]).eachCell((cell) => { cell.style = { ...headerStyle } })
  revenueSheet.addRow(['Days in Period', ...ALL_YEARS.map(y => revenue.daysInPeriod?.[y] || '365')])
  revenueSheet.addRow(['Sales Volume Growth (%)', ...ALL_YEARS.map(y => revenue.salesVolumeGrowth?.[y] || '')])
  revenueSheet.addRow(['Sales Volume (Units/Day)', ...ALL_YEARS.map(y => revenue.salesVolumePerDay?.[y] || '')])

  const plantCapacity = otherInputs.plantCapacity || '1600'
  revenueSheet.addRow(['Plant Capacity (Units/Day)', ...ALL_YEARS.map(() => plantCapacity)])

  const operationalEffRow = revenueSheet.addRow(['Operational Efficiency', ...ALL_YEARS.map(y => {
    const sales = getNum(revenue.salesVolumePerDay?.[y])
    const capacity = getNum(plantCapacity)
    return capacity > 0 ? `${((sales / capacity) * 100).toFixed(1)}%` : '—'
  })])
  operationalEffRow.eachCell((cell, col) => { if (col > 1) cell.style = { ...autoCellStyle } })

  revenueSheet.addRow([])
  revenueSheet.addRow(['PRICING']).font = { bold: true, color: { argb: 'FF042719' } }
  revenueSheet.addRow(['Item', ...ALL_YEARS]).eachCell((cell) => { cell.style = { ...headerStyle } })
  revenueSheet.addRow(['Pricing Increases (%)', ...ALL_YEARS.map(y => revenue.pricingIncreases?.[y] || '')])
  revenueSheet.addRow(['Unit Price (USD/Unit)', ...ALL_YEARS.map(y => revenue.unitPrice?.[y] || '')])

  revenueSheet.addRow([])
  revenueSheet.addRow(['REVENUE']).font = { bold: true, color: { argb: 'FF042719' } }
  revenueSheet.addRow(['Item', ...ALL_YEARS]).eachCell((cell) => { cell.style = { ...headerStyle } })

  const salesVolumeRow = revenueSheet.addRow(['Sales Volume (Units)', ...ALL_YEARS.map(y => {
    const days = getNum(revenue.daysInPeriod?.[y]) || 365
    const perDay = getNum(revenue.salesVolumePerDay?.[y])
    return perDay * days
  })])
  salesVolumeRow.eachCell((cell, col) => { if (col > 1) cell.style = { ...autoCellStyle } })

  const revenueRow = revenueSheet.addRow(['Revenue (USD thousands)', ...ALL_YEARS.map(y => (calculateRevenue(finData, y) / 1000).toFixed(1))])
  revenueRow.eachCell((cell, col) => { if (col > 1) cell.style = { ...autoCellStyle } })

  // ============ SHEET 4: COST SCHEDULE ============
  const costsSheet = workbook.addWorksheet('Cost Schedule')
  costsSheet.columns = [{ width: 35 }, ...ALL_YEARS.map(() => ({ width: 15 }))]

  costsSheet.addRow(['Cost Schedule']).font = { ...sectionStyle }
  costsSheet.addRow([])

  costsSheet.addRow(['VARIABLE COSTS (USD/Unit)']).font = { bold: true, color: { argb: 'FF042719' } }
  costsSheet.addRow(['Item', ...ALL_YEARS]).eachCell((cell) => { cell.style = { ...headerStyle } })

  const variableItems = ['materials', 'packaging', 'transportation']
  variableItems.forEach(item => {
    costsSheet.addRow([item.charAt(0).toUpperCase() + item.slice(1) + ' (USD/Unit)', ...ALL_YEARS.map(y => costs.variable?.[item]?.[y] || '')])
  })

  const varSubtotalRow = costsSheet.addRow(['Subtotal (USD/Unit)', ...ALL_YEARS.map(y => {
    return variableItems.reduce((sum, item) => sum + getNum(costs.variable?.[item]?.[y]), 0)
  })])
  varSubtotalRow.eachCell((cell, col) => { if (col > 1) cell.style = { ...autoCellStyle } })

  costsSheet.addRow([])
  costsSheet.addRow(['FIXED COSTS (Total USD thousands)']).font = { bold: true, color: { argb: 'FF042719' } }
  costsSheet.addRow(['Item', ...ALL_YEARS]).eachCell((cell) => { cell.style = { ...headerStyle } })

  const fixedItems = ['labor', 'utilities', 'insurance']
  fixedItems.forEach(item => {
    costsSheet.addRow([item.charAt(0).toUpperCase() + item.slice(1) + ' (Total)', ...ALL_YEARS.map(y => costs.fixed?.[item]?.[y] || '')])
  })

  const fixedSubtotalRow = costsSheet.addRow(['Subtotal (Total)', ...ALL_YEARS.map(y => {
    return fixedItems.reduce((sum, item) => sum + getNum(costs.fixed?.[item]?.[y]), 0)
  })])
  fixedSubtotalRow.eachCell((cell, col) => { if (col > 1) cell.style = { ...autoCellStyle } })

  costsSheet.addRow([])
  costsSheet.addRow(['SUMMARY']).font = { bold: true, color: { argb: 'FF042719' } }
  costsSheet.addRow(['Item', ...ALL_YEARS]).eachCell((cell) => { cell.style = { ...headerStyle } })

  const varPerUnitRow = costsSheet.addRow(['Variable Costs (USD/Unit)', ...ALL_YEARS.map(y => {
    return variableItems.reduce((sum, item) => sum + getNum(costs.variable?.[item]?.[y]), 0)
  })])
  varPerUnitRow.eachCell((cell, col) => { if (col > 1) cell.style = { ...autoCellStyle } })

  const fixPerUnitRow = costsSheet.addRow(['Fixed Costs (USD/Unit)', ...ALL_YEARS.map(y => {
    const fixTotal = fixedItems.reduce((sum, item) => sum + getNum(costs.fixed?.[item]?.[y]), 0)
    const units = getNum(revenue.salesVolumePerDay?.[y]) * (getNum(revenue.daysInPeriod?.[y]) || 365)
    return units > 0 ? (fixTotal / units).toFixed(2) : '—'
  })])
  fixPerUnitRow.eachCell((cell, col) => { if (col > 1) cell.style = { ...autoCellStyle } })

  const totalPerUnitRow = costsSheet.addRow(['Total Costs (USD/Unit)', ...ALL_YEARS.map(y => {
    const varPerUnit = variableItems.reduce((sum, item) => sum + getNum(costs.variable?.[item]?.[y]), 0)
    const fixTotal = fixedItems.reduce((sum, item) => sum + getNum(costs.fixed?.[item]?.[y]), 0)
    const units = getNum(revenue.salesVolumePerDay?.[y]) * (getNum(revenue.daysInPeriod?.[y]) || 365)
    return (varPerUnit + (units > 0 ? fixTotal / units : 0)).toFixed(2)
  })])
  totalPerUnitRow.eachCell((cell, col) => { if (col > 1) cell.style = { ...autoCellStyle } })

  const varTotalRow = costsSheet.addRow(['Variable Costs (Total)', ...ALL_YEARS.map(y => {
    const varTotal = variableItems.reduce((sum, item) => sum + getNum(costs.variable?.[item]?.[y]), 0)
    const units = getNum(revenue.salesVolumePerDay?.[y]) * (getNum(revenue.daysInPeriod?.[y]) || 365)
    return (varTotal * units / 1000).toFixed(1)
  })])
  varTotalRow.eachCell((cell, col) => { if (col > 1) cell.style = { ...autoCellStyle } })

  const fixTotalRow = costsSheet.addRow(['Fixed Costs (Total)', ...ALL_YEARS.map(y => {
    return fixedItems.reduce((sum, item) => sum + getNum(costs.fixed?.[item]?.[y]), 0)
  })])
  fixTotalRow.eachCell((cell, col) => { if (col > 1) cell.style = { ...autoCellStyle } })

  const totalCostsRow = costsSheet.addRow(['Total Costs (Total)', ...ALL_YEARS.map(y => (calculateCOGS(finData, y) / 1000).toFixed(1))])
  totalCostsRow.eachCell((cell, col) => { if (col > 1) cell.style = { ...autoCellStyle } })

  // ============ SHEET 5: INCOME STATEMENT ============
  const incomeSheet = workbook.addWorksheet('Income Statement')
  incomeSheet.columns = [{ width: 30 }, ...ALL_YEARS.map(() => ({ width: 15 }))]

  incomeSheet.addRow(['Income Statement']).font = { ...sectionStyle }
  incomeSheet.addRow([])
  incomeSheet.addRow(['Item', ...ALL_YEARS]).eachCell((cell) => { cell.style = { ...headerStyle } })

  const revRow = incomeSheet.addRow(['Revenue', ...ALL_YEARS.map(y => (calculateRevenue(finData, y) / 1000).toFixed(1))])
  revRow.eachCell((cell, col) => { if (col > 1) cell.style = { ...autoCellStyle } })

  const cogsRow = incomeSheet.addRow(['COGS', ...ALL_YEARS.map(y => (calculateCOGS(finData, y) / 1000).toFixed(1))])
  cogsRow.eachCell((cell, col) => { if (col > 1) cell.style = { ...autoCellStyle } })

  const gpRow = incomeSheet.addRow(['Gross Profit', ...ALL_YEARS.map(y => ((calculateRevenue(finData, y) - calculateCOGS(finData, y)) / 1000).toFixed(1))])
  gpRow.eachCell((cell, col) => { if (col > 1) cell.style = { ...autoCellStyle } })

  incomeSheet.addRow(['SG&A', ...ALL_YEARS.map(y => incomeStatement.sgna?.[y] || '')])
  incomeSheet.addRow(['Other', ...ALL_YEARS.map(y => incomeStatement.other?.[y] || '')])

  const ebitdaRow = incomeSheet.addRow(['EBITDA', ...ALL_YEARS.map(y => (calculateEBITDA(finData, y) / 1000).toFixed(1))])
  ebitdaRow.eachCell((cell, col) => { if (col > 1) cell.style = { ...autoCellStyle } })

  incomeSheet.addRow(['Depreciation', ...ALL_YEARS.map(y => incomeStatement.depreciation?.[y] || '')])

  const ebitRow = incomeSheet.addRow(['EBIT', ...ALL_YEARS.map(y => (calculateEBIT(finData, y) / 1000).toFixed(1))])
  ebitRow.eachCell((cell, col) => { if (col > 1) cell.style = { ...autoCellStyle } })

  incomeSheet.addRow(['Interest', ...ALL_YEARS.map(y => incomeStatement.interest?.[y] || '')])

  const ebtRow = incomeSheet.addRow(['EBT', ...ALL_YEARS.map(y => (calculateEBT(finData, y) / 1000).toFixed(1))])
  ebtRow.eachCell((cell, col) => { if (col > 1) cell.style = { ...autoCellStyle } })

  incomeSheet.addRow(['Current Tax', ...ALL_YEARS.map(y => incomeStatement.currentTax?.[y] || '')])
  incomeSheet.addRow(['Deferred Tax', ...ALL_YEARS.map(y => incomeStatement.deferredTax?.[y] || '')])

  const totalTaxRow = incomeSheet.addRow(['Total Tax', ...ALL_YEARS.map(y => {
    const ct = getNum(incomeStatement.currentTax?.[y])
    const dt = getNum(incomeStatement.deferredTax?.[y])
    return ct + dt
  })])
  totalTaxRow.eachCell((cell, col) => { if (col > 1) cell.style = { ...autoCellStyle } })

  const niRow = incomeSheet.addRow(['Net Income', ...ALL_YEARS.map(y => (calculateNetIncome(finData, y) / 1000).toFixed(1))])
  niRow.eachCell((cell, col) => { if (col > 1) cell.style = { ...autoCellStyle } })

  // ============ SHEET 6: WORKING CAPITAL ============
  const wcSheet = workbook.addWorksheet('Working Capital')
  wcSheet.columns = [{ width: 30 }, ...ALL_YEARS.map(() => ({ width: 15 }))]

  wcSheet.addRow(['Working Capital Schedule']).font = { ...sectionStyle }
  wcSheet.addRow([])
  wcSheet.addRow(['Item', ...ALL_YEARS]).eachCell((cell) => { cell.style = { ...headerStyle } })

  wcSheet.addRow(['Days in Period', ...ALL_YEARS.map(y => workingCapital.daysInPeriod?.[y] || '365')])

  const wcRevRow = wcSheet.addRow(['Revenue', ...ALL_YEARS.map(y => (calculateRevenue(finData, y) / 1000).toFixed(1))])
  wcRevRow.eachCell((cell, col) => { if (col > 1) cell.style = { ...autoCellStyle } })

  const wcCogsRow = wcSheet.addRow(['COGS', ...ALL_YEARS.map(y => (calculateCOGS(finData, y) / 1000).toFixed(1))])
  wcCogsRow.eachCell((cell, col) => { if (col > 1) cell.style = { ...autoCellStyle } })

  wcSheet.addRow(['AR Days', ...ALL_YEARS.map(y => workingCapital.arDays?.[y] || drivers.workingCapital?.arDays?.[y] || '')])
  wcSheet.addRow(['Inventory Days', ...ALL_YEARS.map(y => workingCapital.inventoryDays?.[y] || drivers.workingCapital?.inventoryDays?.[y] || '')])
  wcSheet.addRow(['AP Days', ...ALL_YEARS.map(y => workingCapital.apDays?.[y] || drivers.workingCapital?.apDays?.[y] || '')])

  const arTotalRow = wcSheet.addRow(['AR Total', ...ALL_YEARS.map(y => (calculateWorkingCapital(finData, y).ar / 1000).toFixed(1))])
  arTotalRow.eachCell((cell, col) => { if (col > 1) cell.style = { ...autoCellStyle } })

  const invTotalRow = wcSheet.addRow(['Inventory Total', ...ALL_YEARS.map(y => (calculateWorkingCapital(finData, y).inventory / 1000).toFixed(1))])
  invTotalRow.eachCell((cell, col) => { if (col > 1) cell.style = { ...autoCellStyle } })

  const apTotalRow = wcSheet.addRow(['AP Total', ...ALL_YEARS.map(y => (calculateWorkingCapital(finData, y).ap / 1000).toFixed(1))])
  apTotalRow.eachCell((cell, col) => { if (col > 1) cell.style = { ...autoCellStyle } })

  const caRow = wcSheet.addRow(['Current Assets', ...ALL_YEARS.map(y => (calculateWorkingCapital(finData, y).currentAssets / 1000).toFixed(1))])
  caRow.eachCell((cell, col) => { if (col > 1) cell.style = { ...autoCellStyle } })

  const clRow = wcSheet.addRow(['Current Liabilities', ...ALL_YEARS.map(y => (calculateWorkingCapital(finData, y).currentLiabilities / 1000).toFixed(1))])
  clRow.eachCell((cell, col) => { if (col > 1) cell.style = { ...autoCellStyle } })

  const nwcRow = wcSheet.addRow(['Net Working Capital', ...ALL_YEARS.map(y => (calculateWorkingCapital(finData, y).netWC / 1000).toFixed(1))])
  nwcRow.eachCell((cell, col) => { if (col > 1) cell.style = { ...autoCellStyle } })

  // ============ SHEET 7: RATIOS ============
  if (client.corporateRatios) {
    const ratiosSheet = workbook.addWorksheet('Ratios')
    ratiosSheet.columns = [{ width: 30 }, ...FORECAST_YEARS.map(() => ({ width: 15 }))]

    ratiosSheet.addRow(['Ratio Analysis']).font = { ...sectionStyle }
    ratiosSheet.addRow([])

    if (client.corporateRatios.valuationBasis) {
      ratiosSheet.addRow(['Valuation Basis']).font = { bold: true }
      const vb = client.corporateRatios.valuationBasis
      ratiosSheet.addRow(['Enterprise Value (Perpetuity)', vb.enterpriseValuePerpetuity || ''])
      ratiosSheet.addRow(['Enterprise Value (Exit Multiple)', vb.enterpriseValueExitMultiple || ''])
      ratiosSheet.addRow(['Net Debt', vb.netDebt || ''])
      ratiosSheet.addRow(['Total Debt', vb.totalDebt || ''])
      ratiosSheet.addRow(['Market Capitalization', vb.marketCap || ''])
    }

    ratiosSheet.addRow([])
    ratiosSheet.addRow(['Year', ...FORECAST_YEARS]).eachCell((cell) => { cell.style = { ...headerStyle } })

    const ratioRows = ['evEbitda', 'debtEbitda', 'quickRatio', 'roe', 'grossMargin', 'ebitdaMargin']
    const ratioLabels = ['EV/EBITDA', 'Debt/EBITDA', 'Quick Ratio', 'ROE', 'Gross Margin', 'EBITDA Margin']

    ratioRows.forEach((ratioKey, idx) => {
      ratiosSheet.addRow([ratioLabels[idx], ...FORECAST_YEARS.map(y => {
        const ratioData = client.corporateRatios.yearlyRatios?.find(r => r.year === y)
        return ratioData?.[ratioKey] || 'N/A'
      })])
    })
  }

  // Save the Excel file
  const buffer = await workbook.xlsx.writeBuffer()
  const blob = new Blob([buffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' })
  const link = document.createElement('a')
  link.href = URL.createObjectURL(blob)
  link.download = `${(client.name || 'client').replace(/\s+/g, '_')}_financial_model.xlsx`
  link.click()
  URL.revokeObjectURL(link.href)
}

// ============================================================
// CORPORATE CLIENT CSV REPORT
// ============================================================

const csvEscape = (value) => {
  if (value === null || value === undefined) {
    return ''
  }

  const stringValue = String(value)

  if (/[",\n\r]/.test(stringValue)) {
    return `"${stringValue.replace(/"/g, '""')}"`
  }

  return stringValue
}


const addCSVRow = (
  rows,
  step,
  section,
  subsection,
  item,
  year,
  value
) => {
  rows.push([
    step,
    section,
    subsection,
    item,
    year || '',
    value ?? ''
  ])
}


const addObjectToCSV = (
  rows,
  step,
  section,
  subsection,
  object
) => {
  if (!object || typeof object !== 'object') {
    return
  }

  Object.entries(object).forEach(([key, value]) => {
    if (
      value !== null &&
      typeof value === 'object' &&
      !Array.isArray(value)
    ) {
      addObjectToCSV(
        rows,
        step,
        section,
        subsection
          ? `${subsection} / ${key}`
          : key,
        value
      )
    } else {
      addCSVRow(
        rows,
        step,
        section,
        subsection,
        key,
        '',
        value
      )
    }
  })
}


const addYearlyObjectToCSV = (
  rows,
  step,
  section,
  subsection,
  object,
  years
) => {
  if (!object || typeof object !== 'object') {
    return
  }

  years.forEach((year) => {
    if (Object.prototype.hasOwnProperty.call(object, year)) {
      addCSVRow(
        rows,
        step,
        section,
        subsection,
        subsection,
        year,
        object[year]
      )
    }
  })
}


export const generateCorporateClientCSV = (client) => {
  if (!client) {
    return
  }

  const finData = client.corporateFinancialData || {}

  const drivers = finData.drivers || {}
  const revenue = finData.revenue || {}
  const costs = finData.costs || {}
  const incomeStatement = finData.incomeStatement || {}
  const workingCapital = finData.workingCapital || {}
  const depreciationSchedule = finData.depreciationSchedule || {}
  const dcfSchedule = finData.dcfSchedule || {}
  const otherInputs = drivers.otherInputs || {}
  const wacc = drivers.wacc || {}

  // ------------------------------------------------------------
  // YEARS
  // ------------------------------------------------------------

  const allYears = [
    '2023',
    '2024',
    '2025',
    '2026',
    '2027',
    '2028'
  ]

  const forecastYears = [
    '2023',
    '2024',
    '2025',
    '2026',
    '2027',
    '2028'
  ]


  const rows = [
    [
      'Step',
      'Section',
      'Subsection',
      'Item',
      'Year',
      'Value'
    ]
  ]


  // ============================================================
  // STEP 1 — COMPANY INFORMATION
  // ============================================================

  let corporateNotes = {}

  if (client.notes) {
    try {
      corporateNotes = JSON.parse(client.notes)
    } catch (error) {
      corporateNotes = {}
    }
  }


  addCSVRow(
    rows,
    'Step 1',
    'Company Information',
    '',
    'Company Name',
    '',
    client.name || ''
  )

  addCSVRow(
    rows,
    'Step 1',
    'Company Information',
    '',
    'Email',
    '',
    client.email || ''
  )

  addCSVRow(
    rows,
    'Step 1',
    'Company Information',
    '',
    'Phone',
    '',
    client.phone || ''
  )

  addCSVRow(
    rows,
    'Step 1',
    'Company Information',
    '',
    'CEO Name',
    '',
    corporateNotes.ceoName || ''
  )

  addCSVRow(
    rows,
    'Step 1',
    'Company Information',
    '',
    'Industry',
    '',
    corporateNotes.industry || ''
  )

  addCSVRow(
    rows,
    'Step 1',
    'Company Information',
    '',
    'Sub-Industry',
    '',
    corporateNotes.subIndustry || ''
  )

  addCSVRow(
    rows,
    'Step 1',
    'Company Information',
    '',
    'Service Type',
    '',
    corporateNotes.serviceType || ''
  )

  addCSVRow(
    rows,
    'Step 1',
    'Company Information',
    '',
    'CIN',
    '',
    client.cinNumber || corporateNotes.cin || ''
  )

  addCSVRow(
    rows,
    'Step 1',
    'Company Information',
    '',
    'Company PAN',
    '',
    client.companyPAN || ''
  )

  addCSVRow(
    rows,
    'Step 1',
    'Company Information',
    '',
    'DUNS',
    '',
    corporateNotes.duns || ''
  )

  addCSVRow(
    rows,
    'Step 1',
    'Company Information',
    '',
    'TAN',
    '',
    corporateNotes.tan || ''
  )

  addCSVRow(
    rows,
    'Step 1',
    'Company Information',
    '',
    'Website',
    '',
    client.website || ''
  )

  addCSVRow(
    rows,
    'Step 1',
    'Company Information',
    '',
    'Address',
    '',
    client.companyAddress || ''
  )


  // ============================================================
  // STEP 2 — DRIVERS
  // ============================================================

  addCSVRow(
    rows,
    'Step 2',
    'Drivers',
    '',
    'Driver Switch',
    '',
    drivers.driverSwitch || ''
  )


    // Sales Volume Growth
    ;['best', 'base', 'worst'].forEach((scenario) => {
      addYearlyObjectToCSV(
        rows,
        'Step 2',
        'Drivers',
        `Sales Volume Growth - ${scenario}`,
        drivers.salesVolumeGrowth?.[scenario],
        allYears
      )
    })


    // Pricing Increases
    ;['best', 'base', 'worst'].forEach((scenario) => {
      addYearlyObjectToCSV(
        rows,
        'Step 2',
        'Drivers',
        `Pricing Increases - ${scenario}`,
        drivers.pricingIncreases?.[scenario],
        allYears
      )
    })


    // CAPEX
    ;['best', 'base', 'worst'].forEach((scenario) => {
      addYearlyObjectToCSV(
        rows,
        'Step 2',
        'Drivers',
        `CAPEX - ${scenario}`,
        drivers.capex?.[scenario],
        allYears
      )
    })


  // Inflation
  addYearlyObjectToCSV(
    rows,
    'Step 2',
    'Drivers',
    'Inflation Rate',
    drivers.inflationRate,
    allYears
  )


  // Working Capital Driver Inputs
  addYearlyObjectToCSV(
    rows,
    'Step 2',
    'Drivers',
    'Working Capital',
    drivers.workingCapital?.arDays,
    allYears
  )

  addYearlyObjectToCSV(
    rows,
    'Step 2',
    'Drivers',
    'Working Capital',
    drivers.workingCapital?.inventoryDays,
    allYears
  )

  addYearlyObjectToCSV(
    rows,
    'Step 2',
    'Drivers',
    'Working Capital',
    drivers.workingCapital?.apDays,
    allYears
  )


  // WACC
  addCSVRow(
    rows,
    'Step 2',
    'Drivers',
    'WACC',
    'Risk Free Rate',
    '',
    wacc.riskFreeRate
  )

  addCSVRow(
    rows,
    'Step 2',
    'Drivers',
    'WACC',
    'Market Risk Premium',
    '',
    wacc.marketRiskPremium
  )

  addCSVRow(
    rows,
    'Step 2',
    'Drivers',
    'WACC',
    'Country Risk Premium',
    '',
    wacc.countryRiskPremium
  )

  addCSVRow(
    rows,
    'Step 2',
    'Drivers',
    'WACC',
    'Pre-Tax Cost of Debt',
    '',
    wacc.preTaxCostOfDebt
  )

  addCSVRow(
    rows,
    'Step 2',
    'Drivers',
    'WACC',
    'Tax Rate',
    '',
    wacc.taxRate
  )

  addCSVRow(
    rows,
    'Step 2',
    'Drivers',
    'WACC',
    'Target Debt Ratio',
    '',
    wacc.targetDebtRatio
  )


  // Other Inputs
  Object.entries(otherInputs).forEach(([key, value]) => {
    addCSVRow(
      rows,
      'Step 2',
      'Drivers',
      'Other Inputs',
      key,
      '',
      value
    )
  })


  // ============================================================
  // STEP 3 — REVENUE
  // ============================================================

  addYearlyObjectToCSV(
    rows,
    'Step 3',
    'Revenue',
    'Days in Period',
    revenue.daysInPeriod,
    allYears
  )

  addYearlyObjectToCSV(
    rows,
    'Step 3',
    'Revenue',
    'Sales Volume Growth',
    revenue.salesVolumeGrowth,
    allYears
  )

  addYearlyObjectToCSV(
    rows,
    'Step 3',
    'Revenue',
    'Sales Volume Per Day',
    revenue.salesVolumePerDay,
    allYears
  )

  addYearlyObjectToCSV(
    rows,
    'Step 3',
    'Revenue',
    'Operational Efficiency',
    revenue.operationalEfficiency,
    allYears
  )

  addYearlyObjectToCSV(
    rows,
    'Step 3',
    'Revenue',
    'Pricing Increases',
    revenue.pricingIncreases,
    allYears
  )

  addYearlyObjectToCSV(
    rows,
    'Step 3',
    'Revenue',
    'Unit Price',
    revenue.unitPrice,
    allYears
  )


  // ============================================================
  // STEP 4 — COSTS
  // ============================================================

  addYearlyObjectToCSV(
    rows,
    'Step 4',
    'Costs',
    'Inflation',
    costs.inflation,
    allYears
  )

  addYearlyObjectToCSV(
    rows,
    'Step 4',
    'Costs',
    'Variable Costs - Materials',
    costs.variable?.materials,
    allYears
  )

  addYearlyObjectToCSV(
    rows,
    'Step 4',
    'Costs',
    'Variable Costs - Packaging',
    costs.variable?.packaging,
    allYears
  )

  addYearlyObjectToCSV(
    rows,
    'Step 4',
    'Costs',
    'Variable Costs - Transportation',
    costs.variable?.transportation,
    allYears
  )

  addYearlyObjectToCSV(
    rows,
    'Step 4',
    'Costs',
    'Fixed Costs - Labor',
    costs.fixed?.labor,
    allYears
  )

  addYearlyObjectToCSV(
    rows,
    'Step 4',
    'Costs',
    'Fixed Costs - Utilities',
    costs.fixed?.utilities,
    allYears
  )

  addYearlyObjectToCSV(
    rows,
    'Step 4',
    'Costs',
    'Fixed Costs - Insurance',
    costs.fixed?.insurance,
    allYears
  )


  // ============================================================
  // STEP 5 — INCOME STATEMENT
  // ============================================================

  addYearlyObjectToCSV(
    rows,
    'Step 5',
    'Income Statement',
    'SG&A',
    incomeStatement.sgna,
    allYears
  )

  addYearlyObjectToCSV(
    rows,
    'Step 5',
    'Income Statement',
    'Other',
    incomeStatement.other,
    allYears
  )

  addYearlyObjectToCSV(
    rows,
    'Step 5',
    'Income Statement',
    'Depreciation',
    incomeStatement.depreciation,
    allYears
  )

  addYearlyObjectToCSV(
    rows,
    'Step 5',
    'Income Statement',
    'Interest',
    incomeStatement.interest,
    allYears
  )

  addYearlyObjectToCSV(
    rows,
    'Step 5',
    'Income Statement',
    'Current Tax',
    incomeStatement.currentTax,
    allYears
  )

  addYearlyObjectToCSV(
    rows,
    'Step 5',
    'Income Statement',
    'Deferred Tax',
    incomeStatement.deferredTax,
    allYears
  )


  // ============================================================
  // STEP 5 — DEPRECIATION SCHEDULE
  // ============================================================

  addYearlyObjectToCSV(
    rows,
    'Step 5',
    'Depreciation Schedule',
    'CAPEX',
    depreciationSchedule.capex,
    allYears
  )


  addCSVRow(
    rows,
    'Step 5',
    'Depreciation Schedule',
    'Existing Asset',
    'Useful Life',
    '',
    depreciationSchedule.existingAsset?.usefulLife
  )

  addCSVRow(
    rows,
    'Step 5',
    'Depreciation Schedule',
    'Existing Asset',
    'PPE End of 2022',
    '',
    depreciationSchedule.existingAsset?.ppeEndOf2022
  )


  addCSVRow(
    rows,
    'Step 5',
    'Depreciation Schedule',
    'New Asset',
    'Useful Life',
    '',
    depreciationSchedule.newAsset?.usefulLife
  )

  addCSVRow(
    rows,
    'Step 5',
    'Depreciation Schedule',
    'New Asset',
    'First Year Accounting Depreciation',
    '',
    depreciationSchedule.newAsset?.firstYearAccountingDepreciation
  )


  addCSVRow(
    rows,
    'Step 5',
    'Depreciation Schedule',
    'Tax Depreciation',
    'First Year Tax Depreciation',
    '',
    depreciationSchedule.taxDepreciation?.firstYearTaxDepreciation
  )

  addCSVRow(
    rows,
    'Step 5',
    'Depreciation Schedule',
    'Tax Depreciation',
    'Blended Tax Depreciation Rate',
    '',
    depreciationSchedule.taxDepreciation?.blendedTaxDepreciationRate
  )

  addCSVRow(
    rows,
    'Step 5',
    'Depreciation Schedule',
    'Tax Depreciation',
    'Tax Basis For PPE',
    '',
    depreciationSchedule.taxDepreciation?.taxBasisForPPE
  )

  addCSVRow(
    rows,
    'Step 5',
    'Depreciation Schedule',
    '',
    'Tax Losses',
    '',
    depreciationSchedule.taxLosses
  )


  // ============================================================
  // STEP 5 — DCF SCHEDULE
  // ============================================================

  addCSVRow(
    rows,
    'Step 5',
    'DCF Schedule',
    '',
    'Valuation Date',
    '',
    dcfSchedule.valuationDate
  )

  addCSVRow(
    rows,
    'Step 5',
    'DCF Schedule',
    '',
    'First Expected Cash Flow',
    '',
    dcfSchedule.firstExpectedCashFlow
  )

  addCSVRow(
    rows,
    'Step 5',
    'DCF Schedule',
    '',
    'First Fiscal Year',
    '',
    dcfSchedule.firstFiscalYear
  )

  addYearlyObjectToCSV(
    rows,
    'Step 5',
    'DCF Schedule',
    'Terminal Value',
    dcfSchedule.terminalValue,
    allYears
  )


  // ============================================================
  // STEP 6 — WORKING CAPITAL
  // ============================================================

  addYearlyObjectToCSV(
    rows,
    'Step 6',
    'Working Capital',
    'Days in Period',
    workingCapital.daysInPeriod,
    allYears
  )

  addYearlyObjectToCSV(
    rows,
    'Step 6',
    'Working Capital',
    'AR Days',
    workingCapital.arDays,
    allYears
  )

  addYearlyObjectToCSV(
    rows,
    'Step 6',
    'Working Capital',
    'Inventory Days',
    workingCapital.inventoryDays,
    allYears
  )

  addYearlyObjectToCSV(
    rows,
    'Step 6',
    'Working Capital',
    'AP Days',
    workingCapital.apDays,
    allYears
  )


  // ============================================================
  // STEP 6 — VALUATION BASIS
  // ============================================================

  const corporateRatios = client.corporateRatios || {}
  const valuationBasis = corporateRatios.valuationBasis || {}

  addCSVRow(
    rows,
    'Step 6',
    'Valuation Basis',
    '',
    'Enterprise Value (Perpetuity)',
    '',
    valuationBasis.enterpriseValuePerpetuity
  )

  addCSVRow(
    rows,
    'Step 6',
    'Valuation Basis',
    '',
    'Enterprise Value (Exit Multiple)',
    '',
    valuationBasis.enterpriseValueExitMultiple
  )

  addCSVRow(
    rows,
    'Step 6',
    'Valuation Basis',
    '',
    'Net Debt',
    '',
    valuationBasis.netDebt
  )

  addCSVRow(
    rows,
    'Step 6',
    'Valuation Basis',
    '',
    'Total Debt',
    '',
    valuationBasis.totalDebt
  )

  addCSVRow(
    rows,
    'Step 6',
    'Valuation Basis',
    '',
    'Market Capitalization',
    '',
    valuationBasis.marketCap
  )


  // ============================================================
  // STEP 6 — RATIO ANALYSIS
  // ============================================================

  const yearlyRatios = corporateRatios.yearlyRatios || []

  yearlyRatios.forEach((ratio) => {
    addCSVRow(
      rows,
      'Step 6',
      'Ratio Analysis',
      '',
      'EV/EBITDA',
      ratio.year,
      ratio.evEbitda
    )

    addCSVRow(
      rows,
      'Step 6',
      'Ratio Analysis',
      '',
      'Debt/EBITDA',
      ratio.year,
      ratio.debtEbitda
    )

    addCSVRow(
      rows,
      'Step 6',
      'Ratio Analysis',
      '',
      'Quick Ratio',
      ratio.year,
      ratio.quickRatio
    )

    addCSVRow(
      rows,
      'Step 6',
      'Ratio Analysis',
      '',
      'ROE',
      ratio.year,
      ratio.roe
    )

    addCSVRow(
      rows,
      'Step 6',
      'Ratio Analysis',
      '',
      'Gross Margin',
      ratio.year,
      ratio.grossMargin
    )

    addCSVRow(
      rows,
      'Step 6',
      'Ratio Analysis',
      '',
      'EBITDA Margin',
      ratio.year,
      ratio.ebitdaMargin
    )
  })


  // ============================================================
  // CALCULATED VALUES
  // ============================================================

  const getNum = (value) => {
    if (
      value === undefined ||
      value === null ||
      value === ''
    ) {
      return 0
    }

    const number = Number(value)

    return Number.isNaN(number)
      ? 0
      : number
  }


  const calculateRevenue = (year) => {
    const days =
      getNum(revenue.daysInPeriod?.[year]) || 365

    const salesVolume =
      getNum(revenue.salesVolumePerDay?.[year])

    const unitPrice =
      getNum(revenue.unitPrice?.[year])

    return (
      salesVolume *
      days *
      unitPrice
    )
  }


  const calculateCOGS = (year) => {
    const days =
      getNum(revenue.daysInPeriod?.[year]) || 365

    const salesVolume =
      getNum(revenue.salesVolumePerDay?.[year]) *
      days

    const materials =
      getNum(costs.variable?.materials?.[year])

    const packaging =
      getNum(costs.variable?.packaging?.[year])

    const transportation =
      getNum(costs.variable?.transportation?.[year])

    const labor =
      getNum(costs.fixed?.labor?.[year])

    const utilities =
      getNum(costs.fixed?.utilities?.[year])

    const insurance =
      getNum(costs.fixed?.insurance?.[year])

    const variableCostPerUnit =
      materials +
      packaging +
      transportation

    const fixedCost =
      labor +
      utilities +
      insurance

    return (
      variableCostPerUnit *
      salesVolume
    ) + fixedCost
  }


  const calculateEBITDA = (year) => {
    const revenueValue =
      calculateRevenue(year)

    const cogs =
      calculateCOGS(year)

    const grossProfit =
      revenueValue - cogs

    const sgna =
      getNum(incomeStatement.sgna?.[year])

    const other =
      getNum(incomeStatement.other?.[year])

    return (
      grossProfit -
      sgna -
      other
    )
  }


  const calculateEBIT = (year) => {
    return (
      calculateEBITDA(year) -
      getNum(incomeStatement.depreciation?.[year])
    )
  }


  const calculateEBT = (year) => {
    return (
      calculateEBIT(year) -
      getNum(incomeStatement.interest?.[year])
    )
  }


  const calculateNetIncome = (year) => {
    const ebt =
      calculateEBT(year)

    return (
      ebt -
      getNum(incomeStatement.currentTax?.[year]) -
      getNum(incomeStatement.deferredTax?.[year])
    )
  }


  // Add calculated financial statement values
  allYears.forEach((year) => {
    addCSVRow(
      rows,
      'Calculated',
      'Financial Statement',
      '',
      'Revenue',
      year,
      calculateRevenue(year)
    )

    addCSVRow(
      rows,
      'Calculated',
      'Financial Statement',
      '',
      'COGS',
      year,
      calculateCOGS(year)
    )

    addCSVRow(
      rows,
      'Calculated',
      'Financial Statement',
      '',
      'Gross Profit',
      year,
      calculateRevenue(year) - calculateCOGS(year)
    )

    addCSVRow(
      rows,
      'Calculated',
      'Financial Statement',
      '',
      'EBITDA',
      year,
      calculateEBITDA(year)
    )

    addCSVRow(
      rows,
      'Calculated',
      'Financial Statement',
      '',
      'EBIT',
      year,
      calculateEBIT(year)
    )

    addCSVRow(
      rows,
      'Calculated',
      'Financial Statement',
      '',
      'EBT',
      year,
      calculateEBT(year)
    )

    addCSVRow(
      rows,
      'Calculated',
      'Financial Statement',
      '',
      'Net Income',
      year,
      calculateNetIncome(year)
    )
  })


  // ============================================================
  // ADD ANY REMAINING SAVED FINANCIAL DATA
  // ============================================================

  // This makes sure newly added fields in the financial
  // model are not silently omitted from the CSV.

  const exportedSections = {
    revenue,
    costs,
    incomeStatement,
    workingCapital,
    depreciationSchedule,
    dcfSchedule
  }


  Object.entries(exportedSections).forEach(
    ([sectionName, sectionData]) => {
      if (!sectionData) {
        return
      }

      Object.entries(sectionData).forEach(
        ([fieldName, fieldValue]) => {
          if (
            fieldValue !== null &&
            typeof fieldValue === 'object' &&
            !Array.isArray(fieldValue)
          ) {
            Object.entries(fieldValue).forEach(
              ([year, value]) => {
                if (
                  value !== null &&
                  typeof value === 'object'
                ) {
                  return
                }

                addCSVRow(
                  rows,
                  'Saved Data',
                  sectionName,
                  '',
                  fieldName,
                  year,
                  value
                )
              }
            )
          }
        }
      )
    }
  )


  // ============================================================
  // CREATE CSV
  // ============================================================

  const csvContent =
    '\uFEFF' +
    rows
      .map((row) =>
        row
          .map(csvEscape)
          .join(',')
      )
      .join('\r\n')


  const blob = new Blob(
    [csvContent],
    {
      type: 'text/csv;charset=utf-8;'
    }
  )


  const url =
    URL.createObjectURL(blob)

  const link =
    document.createElement('a')

  const safeName =
    (client.name || 'client')
      .replace(/[<>:"/\\|?*\x00-\x1F]/g, '')
      .replace(/\s+/g, '_')
      .slice(0, 100)


  link.href = url

  link.download =
    `${safeName}_financial_report.csv`

  document.body.appendChild(link)

  link.click()

  document.body.removeChild(link)

  URL.revokeObjectURL(url)
}



// ============ CORPORATE CLIENT PDF ============
export const generateCorporateClientPDF = (client) => {
  const doc = new jsPDF('l', 'mm', 'a4')
  const pageWidth = 297
  const pageHeight = 210

  let corporateNotes = {}
  if (client.notes) {
    try { corporateNotes = JSON.parse(client.notes) } catch (e) { corporateNotes = {} }
  }

  const finData = client.corporateFinancialData || {}

  // HEADER
  doc.setFillColor(4, 39, 19)
  doc.rect(0, 0, pageWidth, 25, 'F')
  doc.setTextColor(255, 217, 0)
  doc.setFontSize(18)
  doc.setFont('helvetica', 'bold')
  doc.text('Poseidon Wealth Planners', pageWidth / 2, 15, { align: 'center' })
  doc.setTextColor(0, 0, 0)
  doc.setFontSize(14)
  doc.text('Corporate Financial Report', pageWidth / 2, 35, { align: 'center' })
  doc.setFontSize(10)
  doc.setTextColor(128, 128, 128)
  doc.text(`${client.name || 'N/A'} | Generated on ${new Date().toLocaleDateString()}`, pageWidth / 2, 42, { align: 'center' })

  let yPosition = 50

  // COMPANY INFO
  doc.setFontSize(11)
  doc.setFont('helvetica', 'bold')
  doc.setTextColor(4, 39, 19)
  doc.text('Company Information', 15, yPosition)
  doc.setDrawColor(255, 217, 0)
  doc.line(15, yPosition + 2, pageWidth - 15, yPosition + 2)
  yPosition += 8

  const companyData = [
    ['Company Name', client.name || 'N/A'],
    ['Email', client.email || 'N/A'],
    ['Phone', client.phone || 'N/A'],
    ['CEO Name', corporateNotes.ceoName || 'N/A'],
    ['Industry', corporateNotes.industry || 'N/A'],
    ['Sub-Industry', corporateNotes.subIndustry || 'N/A'],
    ['Service Type', corporateNotes.serviceType || 'N/A'],
    ['CIN', client.cinNumber || corporateNotes.cin || 'N/A'],
    ['Company PAN', client.companyPAN || 'N/A'],
    ['DUNS', corporateNotes.duns || 'N/A'],
    ['TAN', corporateNotes.tan || 'N/A'],
    ['Website', client.website || 'N/A'],
    ['Address', client.companyAddress || 'N/A']
  ]

  autoTable(doc, {
    startY: yPosition,
    head: [['Field', 'Value']],
    body: companyData,
    theme: 'striped',
    headStyles: { fillColor: [4, 39, 19], textColor: [255, 217, 0], fontSize: 9, fontStyle: 'bold' },
    columnStyles: { 0: { cellWidth: 60, fontStyle: 'bold' }, 1: { cellWidth: 180 } },
    styles: { fontSize: 9, cellPadding: 3 },
    margin: { left: 15, right: 15 }
  })
  yPosition = doc.lastAutoTable.finalY + 10

  // RATIO ANALYSIS
  if (client.corporateRatios) {
    if (yPosition > pageHeight - 40) { doc.addPage(); yPosition = 20 }
    doc.setFontSize(11)
    doc.setFont('helvetica', 'bold')
    doc.setTextColor(4, 39, 19)
    doc.text('Ratio Analysis', 15, yPosition)
    doc.setDrawColor(255, 217, 0)
    doc.line(15, yPosition + 2, pageWidth - 15, yPosition + 2)
    yPosition += 8

    if (client.corporateRatios.valuationBasis) {
      const vb = client.corporateRatios.valuationBasis
      const vbData = [
        ['Enterprise Value (Perpetuity)', formatCurrency(vb.enterpriseValuePerpetuity)],
        ['Enterprise Value (Exit Multiple)', formatCurrency(vb.enterpriseValueExitMultiple)],
        ['Net Debt', formatCurrency(vb.netDebt)],
        ['Total Debt', formatCurrency(vb.totalDebt)],
        ['Market Capitalization', formatCurrency(vb.marketCap)]
      ]
      autoTable(doc, {
        startY: yPosition,
        head: [['Valuation Basis', 'Amount']],
        body: vbData,
        theme: 'striped',
        headStyles: { fillColor: [4, 39, 19], textColor: [255, 217, 0], fontSize: 9, fontStyle: 'bold' },
        styles: { fontSize: 8, cellPadding: 3 },
        columnStyles: { 0: { cellWidth: 80, fontStyle: 'bold' }, 1: { cellWidth: 60 } },
        margin: { left: 15, right: 15 }
      })
      yPosition = doc.lastAutoTable.finalY + 8
    }

    if (client.corporateRatios.yearlyRatios) {
      const ratioData = client.corporateRatios.yearlyRatios.map(r => [
        r.year, r.evEbitda || 'N/A', r.debtEbitda || 'N/A', r.quickRatio || 'N/A', r.roe || 'N/A', r.grossMargin || 'N/A', r.ebitdaMargin || 'N/A'
      ])
      autoTable(doc, {
        startY: yPosition,
        head: [['Year', 'EV/EBITDA', 'Debt/EBITDA', 'Quick Ratio', 'ROE', 'Gross Margin', 'EBITDA Margin']],
        body: ratioData,
        theme: 'striped',
        headStyles: { fillColor: [4, 39, 19], textColor: [255, 217, 0], fontSize: 8, fontStyle: 'bold' },
        styles: { fontSize: 7, cellPadding: 2 },
        columnStyles: { 0: { cellWidth: 25, fontStyle: 'bold' } },
        margin: { left: 15, right: 15 }
      })
    }
  }

  const pageCount = doc.internal.getNumberOfPages()
  for (let i = 1; i <= pageCount; i++) {
    doc.setPage(i)
    doc.setFontSize(8)
    doc.setTextColor(128, 128, 128)
    doc.text(`Poseidon Wealth Planners | ${client.name} | Page ${i} of ${pageCount}`, pageWidth / 2, pageHeight - 8, { align: 'center' })
  }

  doc.save(`corporate_${(client.name || 'client').replace(/\s+/g, '_')}_report.pdf`)
}

// ============ RETAIL CLIENT PDF ============
export const generateClientPDF = (client) => {
  const doc = new jsPDF('p', 'mm', 'a4')
  doc.setFillColor(4, 39, 19)
  doc.rect(0, 0, 210, 30, 'F')
  doc.setTextColor(255, 217, 0)
  doc.setFontSize(20)
  doc.setFont('helvetica', 'bold')
  doc.text('Poseidon Wealth Planners', 105, 18, { align: 'center' })
  doc.setTextColor(0, 0, 0)
  doc.setFontSize(16)
  doc.setFont('helvetica', 'bold')
  doc.text('Client Profile Report', 105, 40, { align: 'center' })

  if (client.photo) {
    try { doc.addImage(client.photo, 'JPEG', 160, 45, 30, 30) } catch (e) { }
  }

  doc.setFontSize(12)
  doc.setFont('helvetica', 'bold')
  doc.setTextColor(4, 39, 19)
  doc.text('Client Information', 20, 60)
  doc.setDrawColor(255, 217, 0)
  doc.setLineWidth(0.5)
  doc.line(20, 63, 190, 63)

  const personalData = [
    ['Full Name', client.name || 'N/A'],
    ['Age', client.age || 'N/A'],
    ['PAN Card Number', client.panCardNumber || 'N/A'],
    ['Aadhar Number', client.aadharNumber || 'N/A'],
    ['Education Level', client.educationLevel || 'N/A'],
    ['Professional Qualification', client.professionalQualification || 'N/A'],
    ['Client Type', client.clientType || 'Retail']
  ]

  autoTable(doc, {
    startY: 70,
    head: [['Field', 'Value']],
    body: personalData,
    theme: 'striped',
    headStyles: { fillColor: [4, 39, 19], textColor: [255, 217, 0], fontSize: 10, fontStyle: 'bold' },
    columnStyles: { 0: { cellWidth: 70, fontStyle: 'bold' }, 1: { cellWidth: 100 } },
    styles: { fontSize: 9, cellPadding: 4 }
  })

  let yPosition = doc.lastAutoTable.finalY + 10

  doc.setFontSize(12)
  doc.setFont('helvetica', 'bold')
  doc.setTextColor(4, 39, 19)
  doc.text('Financial Details', 20, yPosition)
  yPosition += 3
  doc.setDrawColor(255, 217, 0)
  doc.line(20, yPosition, 190, yPosition)

  const incomeTypesDisplay = Array.isArray(client.incomeTypes) ? client.incomeTypes.join(', ') : (client.incomeTypes || 'N/A')
  const financialData = [
    ['Debt/Loan Amount', client.debtLoanAmount ?? 'N/A'],
    ['Amount for Investments', client.investmentAmount ?? 'N/A'],
    ['Income Type/s', incomeTypesDisplay || 'N/A'],
    ['Annual Income', client.annualIncome ?? 'N/A'],
    ['Total Net Worth', client.totalNetWorth ?? 'N/A']
  ]

  autoTable(doc, {
    startY: yPosition + 5,
    head: [['Field', 'Value']],
    body: financialData,
    theme: 'striped',
    headStyles: { fillColor: [4, 39, 19], textColor: [255, 217, 0], fontSize: 10, fontStyle: 'bold' },
    columnStyles: { 0: { cellWidth: 70, fontStyle: 'bold' }, 1: { cellWidth: 100 } },
    styles: { fontSize: 9, cellPadding: 4 }
  })

  yPosition = doc.lastAutoTable.finalY + 10
  doc.setFontSize(12)
  doc.setFont('helvetica', 'bold')
  doc.setTextColor(4, 39, 19)
  doc.text('Asset Details', 20, yPosition)
  yPosition += 3
  doc.setDrawColor(255, 217, 0)
  doc.line(20, yPosition, 190, yPosition)

  const assets = client.assets || {}
  const assetData = [
    ['1. Real Estate', assets.realEstate ?? 'N/A'],
    ['2. Equity', assets.equity ?? 'N/A'],
    ['3. Alternatives', assets.alternatives ?? 'N/A'],
    ['4. Fixed Income and Cash', assets.fixedIncomeAndCash ?? 'N/A']
  ]

  autoTable(doc, {
    startY: yPosition + 5,
    head: [['Asset Type', 'Amount']],
    body: assetData,
    theme: 'striped',
    headStyles: { fillColor: [4, 39, 19], textColor: [255, 217, 0], fontSize: 10, fontStyle: 'bold' },
    columnStyles: { 0: { cellWidth: 70, fontStyle: 'bold' }, 1: { cellWidth: 100 } },
    styles: { fontSize: 9, cellPadding: 4 }
  })

  const pageCount = doc.internal.getNumberOfPages()
  for (let i = 1; i <= pageCount; i++) {
    doc.setPage(i)
    doc.setFontSize(8)
    doc.setTextColor(128, 128, 128)
    doc.text(`Generated on ${new Date().toLocaleDateString()} | Page ${i} of ${pageCount}`, 105, doc.internal.pageSize.height - 10, { align: 'center' })
    doc.setDrawColor(255, 217, 0)
    doc.setLineWidth(0.5)
    doc.line(20, doc.internal.pageSize.height - 15, 190, doc.internal.pageSize.height - 15)
  }

  doc.save(`client_${(client.name || 'unknown').replace(/\s+/g, '_')}_report.pdf`)
}

// ============ ALL CLIENTS SUMMARY PDF ============
export const generateAllClientsPDF = (clients) => {
  const doc = new jsPDF('p', 'mm', 'a4')
  doc.setFillColor(4, 39, 19)
  doc.rect(0, 0, 210, 30, 'F')
  doc.setTextColor(255, 217, 0)
  doc.setFontSize(20)
  doc.setFont('helvetica', 'bold')
  doc.text('Poseidon Wealth Planners', 105, 18, { align: 'center' })
  doc.setTextColor(0, 0, 0)
  doc.setFontSize(16)
  doc.setFont('helvetica', 'bold')
  doc.text('All Clients Summary Report', 105, 40, { align: 'center' })
  doc.setFontSize(10)
  doc.setTextColor(128, 128, 128)
  doc.text(`Total Clients: ${clients.length}`, 20, 50)
  doc.text(`Retail: ${clients.filter(c => (c.clientType || '').toLowerCase() === 'retail').length}`, 20, 56)
  doc.text(`Corporate: ${clients.filter(c => (c.clientType || '').toLowerCase() === 'corporate').length}`, 20, 62)

  const tableData = clients.map(client => [
    client.name || 'N/A',
    client.panCardNumber || client.companyPAN || 'N/A',
    client.clientType || 'Retail',
    client.investmentAmount ?? client.annualRevenue ?? 'N/A',
    client.annualIncome ?? client.totalAssets ?? 'N/A'
  ])

  autoTable(doc, {
    startY: 70,
    head: [['Name', 'PAN', 'Type', 'Investment/Revenue', 'Annual Income/Assets']],
    body: tableData,
    theme: 'striped',
    headStyles: { fillColor: [4, 39, 19], textColor: [255, 217, 0], fontSize: 10, fontStyle: 'bold' },
    styles: { fontSize: 8, cellPadding: 3 },
    columnStyles: { 0: { cellWidth: 40 }, 1: { cellWidth: 35 }, 2: { cellWidth: 25 }, 3: { cellWidth: 35 }, 4: { cellWidth: 35 } }
  })

  const pageCount = doc.internal.getNumberOfPages()
  for (let i = 1; i <= pageCount; i++) {
    doc.setPage(i)
    doc.setFontSize(8)
    doc.setTextColor(128, 128, 128)
    doc.text(`Generated on ${new Date().toLocaleDateString()} | Page ${i} of ${pageCount}`, 105, doc.internal.pageSize.height - 10, { align: 'center' })
  }

  doc.save('all_clients_summary_report.pdf')
}