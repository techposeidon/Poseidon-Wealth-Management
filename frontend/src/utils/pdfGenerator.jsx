import jsPDF from 'jspdf'
import { autoTable } from 'jspdf-autotable'

const YEARS = ['2020A', '2021A', '2022A', '2023F', '2024F', '2025F', '2026F', '2027F', 'Term']
const FORECAST_YEARS = ['2023F', '2024F', '2025F', '2026F', '2027F', 'Term']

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
  
  const totalCostPerUnit = varMaterials + varPackaging + varTransport + fixLabor + fixUtilities + fixInsurance
  return totalCostPerUnit * salesVolumeUnits
}

const calculateEBITDA = (finData, year) => {
  const revenue = calculateRevenue(finData, year)
  const cogs = calculateCOGS(finData, year)
  const grossProfit = revenue - cogs
  const sgna = getNum(finData.incomeStatement?.sgna?.[year])
  const other = getNum(finData.incomeStatement?.other?.[year])
  return grossProfit - sgna - other
}

const calculateNetIncome = (finData, year) => {
  const ebitda = calculateEBITDA(finData, year)
  const depreciation = getNum(finData.incomeStatement?.depreciation?.[year])
  const interest = getNum(finData.incomeStatement?.interest?.[year])
  const ebit = ebitda - depreciation
  const ebt = ebit - interest
  const currentTax = getNum(finData.incomeStatement?.currentTax?.[year])
  const deferredTax = getNum(finData.incomeStatement?.deferredTax?.[year])
  return ebt - currentTax - deferredTax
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
  const drivers = finData.drivers || {}
  const revenue = finData.revenue || {}
  const costs = finData.costs || {}
  const incomeStatement = finData.incomeStatement || {}
  const workingCapital = finData.workingCapital || {}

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

  // COMPANY INFORMATION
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

  // DRIVERS
  if (Object.keys(drivers).length > 0) {
    doc.setFontSize(11)
    doc.setFont('helvetica', 'bold')
    doc.setTextColor(4, 39, 19)
    doc.text('Drivers', 15, yPosition)
    doc.setDrawColor(255, 217, 0)
    doc.line(15, yPosition + 2, pageWidth - 15, yPosition + 2)
    yPosition += 8

    const driverSwitch = drivers.driverSwitch || 'Base'
    doc.setFontSize(9)
    doc.setFont('helvetica', 'normal')
    doc.text(`Model Running: ${driverSwitch} Case Drivers`, 15, yPosition)
    yPosition += 5

    const salesGrowth = drivers.salesVolumeGrowth || {}
    if (Object.keys(salesGrowth).length > 0) {
      const growthData = ['best', 'base', 'worst'].map(caseType => [
        caseType.charAt(0).toUpperCase() + caseType.slice(1),
        ...FORECAST_YEARS.map(y => salesGrowth[caseType]?.[y] !== undefined && salesGrowth[caseType]?.[y] !== '' ? salesGrowth[caseType][y] : '-')
      ])
      
      autoTable(doc, {
        startY: yPosition,
        head: [['Sales Volume Growth', ...FORECAST_YEARS]],
        body: growthData,
        theme: 'striped',
        headStyles: { fillColor: [4, 39, 19], textColor: [255, 217, 0], fontSize: 8, fontStyle: 'bold' },
        styles: { fontSize: 7, cellPadding: 2 },
        columnStyles: { 0: { cellWidth: 30, fontStyle: 'bold' } },
        margin: { left: 15, right: 15 }
      })
      yPosition = doc.lastAutoTable.finalY + 8
    }

    const pricing = drivers.pricingIncreases || {}
    if (Object.keys(pricing).length > 0) {
      const pricingData = ['best', 'base', 'worst'].map(caseType => [
        caseType.charAt(0).toUpperCase() + caseType.slice(1),
        ...FORECAST_YEARS.map(y => pricing[caseType]?.[y] !== undefined && pricing[caseType]?.[y] !== '' ? pricing[caseType][y] : '-')
      ])
      
      autoTable(doc, {
        startY: yPosition,
        head: [['Pricing Increases', ...FORECAST_YEARS]],
        body: pricingData,
        theme: 'striped',
        headStyles: { fillColor: [4, 39, 19], textColor: [255, 217, 0], fontSize: 8, fontStyle: 'bold' },
        styles: { fontSize: 7, cellPadding: 2 },
        columnStyles: { 0: { cellWidth: 30, fontStyle: 'bold' } },
        margin: { left: 15, right: 15 }
      })
      yPosition = doc.lastAutoTable.finalY + 8
    }

    const capex = drivers.capex || {}
    if (Object.keys(capex).length > 0) {
      const capexData = ['best', 'base', 'worst'].map(caseType => [
        caseType.charAt(0).toUpperCase() + caseType.slice(1),
        ...FORECAST_YEARS.map(y => capex[caseType]?.[y] !== undefined && capex[caseType]?.[y] !== '' ? formatCurrency(capex[caseType][y]) : '-')
      ])
      
      autoTable(doc, {
        startY: yPosition,
        head: [['Capital Expenditure', ...FORECAST_YEARS]],
        body: capexData,
        theme: 'striped',
        headStyles: { fillColor: [4, 39, 19], textColor: [255, 217, 0], fontSize: 8, fontStyle: 'bold' },
        styles: { fontSize: 7, cellPadding: 2 },
        columnStyles: { 0: { cellWidth: 30, fontStyle: 'bold' } },
        margin: { left: 15, right: 15 }
      })
      yPosition = doc.lastAutoTable.finalY + 10
    }
  }

  // REVENUE SCHEDULE
  if (Object.keys(revenue).length > 0) {
    if (yPosition > pageHeight - 40) { doc.addPage(); yPosition = 20 }

    doc.setFontSize(11)
    doc.setFont('helvetica', 'bold')
    doc.setTextColor(4, 39, 19)
    doc.text('Revenue Schedule', 15, yPosition)
    doc.setDrawColor(255, 217, 0)
    doc.line(15, yPosition + 2, pageWidth - 15, yPosition + 2)
    yPosition += 8

    const revenueRows = [
      ['Days in Period', ...YEARS.map(y => revenue.daysInPeriod?.[y] || '365')],
      ['Sales Volume Growth (%)', ...YEARS.map(y => revenue.salesVolumeGrowth?.[y] || '-')],
      ['Sales Volume (Units/Day)', ...YEARS.map(y => revenue.salesVolumePerDay?.[y] || '-')],
      ['Pricing Increases (%)', ...YEARS.map(y => revenue.pricingIncreases?.[y] || '-')],
      ['Unit Price (USD/Unit)', ...YEARS.map(y => revenue.unitPrice?.[y] || '-')]
    ]

    autoTable(doc, {
      startY: yPosition,
      head: [['Item', ...YEARS]],
      body: revenueRows,
      theme: 'striped',
      headStyles: { fillColor: [4, 39, 19], textColor: [255, 217, 0], fontSize: 8, fontStyle: 'bold' },
      styles: { fontSize: 7, cellPadding: 2 },
      columnStyles: { 0: { cellWidth: 50, fontStyle: 'bold' } },
      margin: { left: 15, right: 15 }
    })
    yPosition = doc.lastAutoTable.finalY + 6

    const revenueCalcRow = ['Revenue (Auto)', ...YEARS.map(y => formatCurrency(calculateRevenue(finData, y)))]
    autoTable(doc, {
      startY: yPosition,
      head: [['Item', ...YEARS]],
      body: [revenueCalcRow],
      theme: 'striped',
      headStyles: { fillColor: [4, 39, 19], textColor: [255, 217, 0], fontSize: 8, fontStyle: 'bold' },
      styles: { fontSize: 7, cellPadding: 2, fontStyle: 'bold' },
      columnStyles: { 0: { cellWidth: 50, fontStyle: 'bold' } },
      margin: { left: 15, right: 15 }
    })
    yPosition = doc.lastAutoTable.finalY + 10
  }

  // COST SCHEDULE
  if (Object.keys(costs).length > 0) {
    if (yPosition > pageHeight - 40) { doc.addPage(); yPosition = 20 }

    doc.setFontSize(11)
    doc.setFont('helvetica', 'bold')
    doc.setTextColor(4, 39, 19)
    doc.text('Cost Schedule', 15, yPosition)
    doc.setDrawColor(255, 217, 0)
    doc.line(15, yPosition + 2, pageWidth - 15, yPosition + 2)
    yPosition += 8

    const variable = costs.variable || {}
    if (Object.keys(variable).length > 0) {
      const varData = ['materials', 'packaging', 'transportation'].map(item => [
        item.charAt(0).toUpperCase() + item.slice(1),
        ...YEARS.map(y => variable[item]?.[y] !== undefined && variable[item]?.[y] !== '' ? variable[item][y] : '-')
      ])

      autoTable(doc, {
        startY: yPosition,
        head: [['Variable Costs (USD/Unit)', ...YEARS]],
        body: varData,
        theme: 'striped',
        headStyles: { fillColor: [4, 39, 19], textColor: [255, 217, 0], fontSize: 8, fontStyle: 'bold' },
        styles: { fontSize: 7, cellPadding: 2 },
        columnStyles: { 0: { cellWidth: 50, fontStyle: 'bold' } },
        margin: { left: 15, right: 15 }
      })
      yPosition = doc.lastAutoTable.finalY + 6
    }

    const fixed = costs.fixed || {}
    if (Object.keys(fixed).length > 0) {
      const fixedData = ['labor', 'utilities', 'insurance'].map(item => [
        item.charAt(0).toUpperCase() + item.slice(1),
        ...YEARS.map(y => fixed[item]?.[y] !== undefined && fixed[item]?.[y] !== '' ? fixed[item][y] : '-')
      ])

      autoTable(doc, {
        startY: yPosition,
        head: [['Fixed Costs (USD/Unit)', ...YEARS]],
        body: fixedData,
        theme: 'striped',
        headStyles: { fillColor: [4, 39, 19], textColor: [255, 217, 0], fontSize: 8, fontStyle: 'bold' },
        styles: { fontSize: 7, cellPadding: 2 },
        columnStyles: { 0: { cellWidth: 50, fontStyle: 'bold' } },
        margin: { left: 15, right: 15 }
      })
      yPosition = doc.lastAutoTable.finalY + 6
    }

    const cogsRow = ['Total COGS (Auto)', ...YEARS.map(y => formatCurrency(calculateCOGS(finData, y)))]
    autoTable(doc, {
      startY: yPosition,
      head: [['Item', ...YEARS]],
      body: [cogsRow],
      theme: 'striped',
      headStyles: { fillColor: [4, 39, 19], textColor: [255, 217, 0], fontSize: 8, fontStyle: 'bold' },
      styles: { fontSize: 7, cellPadding: 2, fontStyle: 'bold' },
      columnStyles: { 0: { cellWidth: 50, fontStyle: 'bold' } },
      margin: { left: 15, right: 15 }
    })
    yPosition = doc.lastAutoTable.finalY + 10
  }

  // INCOME STATEMENT
  if (Object.keys(incomeStatement).length > 0 || Object.keys(revenue).length > 0) {
    if (yPosition > pageHeight - 40) { doc.addPage(); yPosition = 20 }

    doc.setFontSize(11)
    doc.setFont('helvetica', 'bold')
    doc.setTextColor(4, 39, 19)
    doc.text('Income Statement', 15, yPosition)
    doc.setDrawColor(255, 217, 0)
    doc.line(15, yPosition + 2, pageWidth - 15, yPosition + 2)
    yPosition += 8

    const incomeRows = [
      ['Revenue (Auto)', ...YEARS.map(y => formatCurrency(calculateRevenue(finData, y)))],
      ['COGS (Auto)', ...YEARS.map(y => formatCurrency(calculateCOGS(finData, y)))],
      ['Gross Profit (Auto)', ...YEARS.map(y => formatCurrency(calculateRevenue(finData, y) - calculateCOGS(finData, y)))],
      ['SG&A', ...YEARS.map(y => incomeStatement.sgna?.[y] || '-')],
      ['Other', ...YEARS.map(y => incomeStatement.other?.[y] || '-')],
      ['EBITDA (Auto)', ...YEARS.map(y => formatCurrency(calculateEBITDA(finData, y)))],
      ['Depreciation', ...YEARS.map(y => incomeStatement.depreciation?.[y] || '-')],
      ['Interest', ...YEARS.map(y => incomeStatement.interest?.[y] || '-')],
      ['Current Tax', ...YEARS.map(y => incomeStatement.currentTax?.[y] || '-')],
      ['Deferred Tax', ...YEARS.map(y => incomeStatement.deferredTax?.[y] || '-')],
      ['Net Income (Auto)', ...YEARS.map(y => formatCurrency(calculateNetIncome(finData, y)))]
    ]

    autoTable(doc, {
      startY: yPosition,
      head: [['Item', ...YEARS]],
      body: incomeRows,
      theme: 'striped',
      headStyles: { fillColor: [4, 39, 19], textColor: [255, 217, 0], fontSize: 8, fontStyle: 'bold' },
      styles: { fontSize: 7, cellPadding: 2 },
      columnStyles: { 0: { cellWidth: 50, fontStyle: 'bold' } },
      margin: { left: 15, right: 15 }
    })
    yPosition = doc.lastAutoTable.finalY + 10
  }

  // WORKING CAPITAL
  if (Object.keys(workingCapital).length > 0) {
    if (yPosition > pageHeight - 40) { doc.addPage(); yPosition = 20 }

    doc.setFontSize(11)
    doc.setFont('helvetica', 'bold')
    doc.setTextColor(4, 39, 19)
    doc.text('Working Capital Schedule', 15, yPosition)
    doc.setDrawColor(255, 217, 0)
    doc.line(15, yPosition + 2, pageWidth - 15, yPosition + 2)
    yPosition += 8

    const wcRows = [
      ['Days in Period', ...YEARS.map(y => workingCapital.daysInPeriod?.[y] || '365')],
      ['AR Days', ...YEARS.map(y => workingCapital.arDays?.[y] || '-')],
      ['Inventory Days', ...YEARS.map(y => workingCapital.inventoryDays?.[y] || '-')],
      ['AP Days', ...YEARS.map(y => workingCapital.apDays?.[y] || '-')]
    ]

    autoTable(doc, {
      startY: yPosition,
      head: [['Item', ...YEARS]],
      body: wcRows,
      theme: 'striped',
      headStyles: { fillColor: [4, 39, 19], textColor: [255, 217, 0], fontSize: 8, fontStyle: 'bold' },
      styles: { fontSize: 7, cellPadding: 2 },
      columnStyles: { 0: { cellWidth: 50, fontStyle: 'bold' } },
      margin: { left: 15, right: 15 }
    })
    yPosition = doc.lastAutoTable.finalY + 10
  }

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
        r.year,
        r.evEbitda || 'N/A',
        r.debtEbitda || 'N/A',
        r.quickRatio || 'N/A',
        r.roe || 'N/A',
        r.grossMargin || 'N/A',
        r.ebitdaMargin || 'N/A'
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
      yPosition = doc.lastAutoTable.finalY + 10
    }
  }

  // FOOTER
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
    try {
      const imgData = client.photo
      doc.addImage(imgData, 'JPEG', 160, 45, 30, 30)
    } catch (e) {
      console.log('Could not add photo to PDF')
    }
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
    headStyles: {
      fillColor: [4, 39, 19],
      textColor: [255, 217, 0],
      fontSize: 10,
      fontStyle: 'bold'
    },
    columnStyles: {
      0: { cellWidth: 70, fontStyle: 'bold' },
      1: { cellWidth: 100 }
    },
    styles: {
      fontSize: 9,
      cellPadding: 4
    }
  })

  let yPosition = doc.lastAutoTable.finalY + 10

  doc.setFontSize(12)
  doc.setFont('helvetica', 'bold')
  doc.setTextColor(4, 39, 19)
  doc.text('Financial Details', 20, yPosition)

  yPosition += 3
  doc.setDrawColor(255, 217, 0)
  doc.line(20, yPosition, 190, yPosition)

  const incomeTypesDisplay = Array.isArray(client.incomeTypes)
    ? client.incomeTypes.join(', ')
    : (client.incomeTypes || 'N/A')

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
    headStyles: {
      fillColor: [4, 39, 19],
      textColor: [255, 217, 0],
      fontSize: 10,
      fontStyle: 'bold'
    },
    columnStyles: {
      0: { cellWidth: 70, fontStyle: 'bold' },
      1: { cellWidth: 100 }
    },
    styles: {
      fontSize: 9,
      cellPadding: 4
    }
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
    headStyles: {
      fillColor: [4, 39, 19],
      textColor: [255, 217, 0],
      fontSize: 10,
      fontStyle: 'bold'
    },
    columnStyles: {
      0: { cellWidth: 70, fontStyle: 'bold' },
      1: { cellWidth: 100 }
    },
    styles: {
      fontSize: 9,
      cellPadding: 4
    }
  })

  const pageCount = doc.internal.getNumberOfPages()
  for (let i = 1; i <= pageCount; i++) {
    doc.setPage(i)
    doc.setFontSize(8)
    doc.setTextColor(128, 128, 128)
    doc.text(
      `Generated on ${new Date().toLocaleDateString()} | Page ${i} of ${pageCount}`,
      105,
      doc.internal.pageSize.height - 10,
      { align: 'center' }
    )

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
  doc.text(
    `Retail: ${clients.filter(c => (c.clientType || '').toLowerCase() === 'retail').length}`,
    20, 56
  )
  doc.text(
    `Corporate: ${clients.filter(c => (c.clientType || '').toLowerCase() === 'corporate').length}`,
    20, 62
  )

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
    headStyles: {
      fillColor: [4, 39, 19],
      textColor: [255, 217, 0],
      fontSize: 10,
      fontStyle: 'bold'
    },
    styles: {
      fontSize: 8,
      cellPadding: 3
    },
    columnStyles: {
      0: { cellWidth: 40 },
      1: { cellWidth: 35 },
      2: { cellWidth: 25 },
      3: { cellWidth: 35 },
      4: { cellWidth: 35 }
    }
  })

  const pageCount = doc.internal.getNumberOfPages()
  for (let i = 1; i <= pageCount; i++) {
    doc.setPage(i)
    doc.setFontSize(8)
    doc.setTextColor(128, 128, 128)
    doc.text(
      `Generated on ${new Date().toLocaleDateString()} | Page ${i} of ${pageCount}`,
      105,
      doc.internal.pageSize.height - 10,
      { align: 'center' }
    )
  }

  doc.save('all_clients_summary_report.pdf')
}