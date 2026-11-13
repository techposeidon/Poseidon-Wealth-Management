// ============ FINANCIAL RATIO COMPARISON ENGINE ============
// Compares two companies from their financial Excel reports. Ported from the standalone
// comparison service (hiteshgrid/Corporate-project) so results match it: each workbook holds a
// table with one row per year, six ratios are calculated for the selected year, and every ratio
// is scored 0-100 between the two companies, respecting whether higher or lower is better.
const path = require('path');
const ExcelJS = require('exceljs');

const ALLOWED_EXTENSIONS = ['.xlsx', '.xlsm', '.xltx', '.xltm'];
const MAX_FILE_BYTES = 10 * 1024 * 1024;
const HEADER_SCAN_ROWS = 30;

class ComparisonError extends Error {
  constructor(message, status = 422) {
    super(message);
    this.name = 'ComparisonError';
    this.status = status;
  }
}

// Header names recognised for each column (compared case- and punctuation-insensitively).
const COLUMN_ALIASES = {
  company: ['company', 'company name', 'name'],
  industry: ['industry', 'sector'],
  year: ['year', 'financial year', 'fiscal year', 'fy'],
  revenue: ['revenue', 'sales', 'net sales', 'total revenue', 'turnover', 'revenue from operations'],
  net_income: ['net income', 'pat', 'profit after tax', 'net profit'],
  equity: ['shareholders equity', 'shareholders funds', 'net worth', 'equity', 'total equity', 'stockholders equity'],
  total_debt: ['total debt', 'debt', 'borrowings', 'total borrowings'],
  ebitda: ['ebitda'],
  current_assets: ['current assets', 'total current assets'],
  current_liabilities: ['current liabilities', 'total current liabilities'],
};
const REQUIRED_COLUMNS = ['year', 'revenue', 'net_income', 'equity', 'total_debt', 'ebitda', 'current_assets', 'current_liabilities'];

const FIELD_LABELS = {
  year: 'Year',
  revenue: 'Revenue',
  revenue_current: 'Revenue',
  revenue_previous: 'previous year Revenue',
  net_income: 'Net Income',
  equity: 'Shareholders Equity',
  total_debt: 'Total Debt',
  ebitda: 'EBITDA',
  current_assets: 'Current Assets',
  current_liabilities: 'Current Liabilities',
};

// Ratios, in display order. Weights set each ratio's share of the overall score.
const METRICS = {
  current_ratio: {
    label: 'Current Ratio',
    format: 'multiple',
    formula: 'Current Assets / Current Liabilities',
    inputs: ['current_assets', 'current_liabilities'],
    numerator: (v) => v.current_assets,
    denominator: 'current_liabilities',
    direction: 'higher_is_better',
    weight: 0.10,
  },
  debt_ebitda: {
    label: 'Debt/EBITDA',
    format: 'multiple',
    formula: 'Total Debt / EBITDA',
    inputs: ['total_debt', 'ebitda'],
    numerator: (v) => v.total_debt,
    denominator: 'ebitda',
    direction: 'lower_is_better',
    weight: 0.15,
  },
  roe: {
    label: 'Return on Equity (ROE)',
    format: 'percent',
    formula: 'Net Income / Shareholders Equity',
    inputs: ['net_income', 'equity'],
    numerator: (v) => v.net_income,
    denominator: 'equity',
    direction: 'higher_is_better',
    weight: 0.20,
  },
  net_margin: {
    label: 'Net Profit Margin',
    format: 'percent',
    formula: 'Net Income / Revenue',
    inputs: ['net_income', 'revenue'],
    numerator: (v) => v.net_income,
    denominator: 'revenue',
    direction: 'higher_is_better',
    weight: 0.15,
  },
  ebitda_margin: {
    label: 'EBITDA Margin',
    format: 'percent',
    formula: 'EBITDA / Revenue',
    inputs: ['ebitda', 'revenue'],
    numerator: (v) => v.ebitda,
    denominator: 'revenue',
    direction: 'higher_is_better',
    weight: 0.20,
  },
  revenue_growth: {
    label: 'Revenue Growth',
    format: 'percent',
    formula: '(Revenue - previous year Revenue) / previous year Revenue',
    inputs: ['revenue_current', 'revenue_previous'],
    numerator: (v) => v.revenue_current - v.revenue_previous,
    denominator: 'revenue_previous',
    direction: 'higher_is_better',
    weight: 0.20,
  },
};

const NORMALIZATION_NOTE = 'Ratios are calculated from financial statement values, then pairwise-normalized to 0–100 for cross-metric visualization. Higher-is-better and lower-is-better directions are respected.';

// ============ READING WORKBOOKS ============
const normalizeLabel = (value) => String(value ?? '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();

const ALIAS_LOOKUP = Object.entries(COLUMN_ALIASES).map(([field, names]) => [field, new Set(names.map(normalizeLabel))]);

// Plain value of an ExcelJS cell: formulas give their cached result, rich text and links their text.
const cellValue = (value) => {
  if (value === null || value === undefined) return null;
  if (value instanceof Date) return value;
  if (typeof value === 'object') {
    if ('result' in value) return cellValue(value.result);
    if (Array.isArray(value.richText)) return value.richText.map((part) => part.text).join('');
    if ('text' in value) return cellValue(value.text);
    return null;
  }
  return value;
};

const NUMBER_PATTERN = /^[+-]?(\d+\.?\d*|\.\d+)(e[+-]?\d+)?$/i;

// Numbers may be stored as text, with thousands separators or as percentages ("12.5%").
const toNumber = (value) => {
  if (typeof value === 'number') return Number.isFinite(value) ? value : null;
  if (typeof value !== 'string') return null;
  let text = value.trim().replace(/,/g, '');
  const isPercent = text.endsWith('%');
  if (isPercent) text = text.slice(0, -1).trim();
  if (!NUMBER_PATTERN.test(text)) return null;
  return isPercent ? Number(text) / 100 : Number(text);
};

const readWorkbook = async (buffer, fileName) => {
  const workbook = new ExcelJS.Workbook();
  try {
    await workbook.xlsx.load(buffer);
  } catch (error) {
    throw new ComparisonError(`Could not read "${fileName}". The file may be corrupted or is not a valid Excel workbook.`);
  }

  const sheets = [];
  workbook.eachSheet((worksheet) => {
    const rows = [];
    worksheet.eachRow({ includeEmpty: true }, (row, rowNumber) => {
      rows[rowNumber - 1] = row.values.slice(1).map(cellValue);
    });
    sheets.push({ name: worksheet.name, rows: Array.from(rows, (row) => row || []) });
  });
  return sheets;
};

// Find the header row: the first row (within the first 30 of any sheet) naming every required column.
const findFinancialTable = (sheets, fileName) => {
  let closest = null;
  for (const sheet of sheets) {
    const scanRows = Math.min(sheet.rows.length, HEADER_SCAN_ROWS);
    for (let r = 0; r < scanRows; r++) {
      const row = sheet.rows[r];
      const columns = {};
      for (let c = 0; c < row.length; c++) {
        const label = normalizeLabel(row[c]);
        for (const [field, names] of ALIAS_LOOKUP) {
          if (names.has(label)) columns[field] = c;
        }
      }
      const missing = REQUIRED_COLUMNS.filter((field) => !(field in columns));
      if (missing.length === 0) return { sheet, columns, headerRow: r };
      if (!closest || missing.length < closest.missing.length) closest = { sheet: sheet.name, missing };
    }
  }

  const required = REQUIRED_COLUMNS.map((field) => FIELD_LABELS[field]).join(', ');
  let message = `Could not find a financial table in "${fileName}". It needs a header row with these columns: ${required}.`;
  if (closest && closest.missing.length < REQUIRED_COLUMNS.length) {
    message += ` Closest match (sheet "${closest.sheet}") is missing: ${closest.missing.map((field) => FIELD_LABELS[field]).join(', ')}.`;
  }
  throw new ComparisonError(message);
};

// Read the yearly rows of the financial table. Blank or non-numeric cells stay null, never zero.
const parseReport = (sheets, fileName) => {
  const { sheet, columns, headerRow } = findFinancialTable(sheets, fileName);
  const rows = [];
  for (const row of sheet.rows.slice(headerRow + 1)) {
    const year = toNumber(row[columns.year]);
    if (year === null) continue;
    const record = {};
    for (const [field, c] of Object.entries(columns)) {
      if (field === 'year') continue;
      const raw = row[c] ?? null;
      if (field === 'company' || field === 'industry') {
        record[field] = raw === null ? null : String(raw).trim();
      } else {
        record[field] = toNumber(raw);
      }
    }
    record.year = Math.trunc(year);
    rows.push(record);
  }

  if (rows.length === 0) {
    throw new ComparisonError(`No financial years found in "${fileName}". The Year column (sheet "${sheet.name}") has no numeric years.`);
  }
  rows.sort((x, y) => x.year - y.year);

  return {
    fileName,
    rows,
    years: [...new Set(rows.map((row) => row.year))],
    sheetNames: sheets.map((s) => s.name),
    selectedSheet: sheet.name,
  };
};

// ============ RATIOS ============
const calculateMetric = (config, values) => {
  const missingInputs = config.inputs.filter((field) => values[field] === null || values[field] === undefined);
  if (missingInputs.length > 0) {
    return { value: null, source: 'missing_input', available: false, warning: 'missing', missing_inputs: missingInputs };
  }
  const denominator = values[config.denominator];
  if (denominator === 0) {
    return { value: null, source: 'formula', available: false, warning: 'division_by_zero', missing_inputs: [] };
  }
  const value = config.numerator(values) / denominator;
  if (!Number.isFinite(value)) {
    return { value: null, source: 'formula', available: false, warning: 'non_finite', missing_inputs: [] };
  }
  return { value, source: 'formula', available: true, warning: null, missing_inputs: [] };
};

const analyzeReport = (report, year) => {
  const selected = report.rows.find((row) => row.year === year);
  const previous = report.rows.filter((row) => row.year < year).pop() || null;
  const values = {
    ...selected,
    revenue_current: selected.revenue,
    revenue_previous: previous ? previous.revenue : null,
  };

  const metrics = {};
  for (const [key, config] of Object.entries(METRICS)) {
    metrics[key] = calculateMetric(config, values);
  }

  const rawValues = { ...selected };
  delete rawValues.year;
  return {
    file: report.fileName,
    company: selected.company || path.parse(report.fileName).name,
    industry: selected.industry || 'Unknown',
    year,
    previous_year: previous ? previous.year : null,
    metrics,
    raw_values: rawValues,
    available_years: report.years,
    workbook: { sheets: report.sheetNames, selected_sheet: report.selectedSheet },
  };
};

// ============ NORMALIZATION ============
// Pairwise 0-100 score: 50 + 50 * (a - b) / (|a| + |b|). For two non-negative values this equals the
// standalone's share formula (100 * a / (a + b)); unlike it, it stays within 0-100 and keeps the
// right order when a value is negative (e.g. falling revenue). The two scores always sum to 100.
const pairwiseScores = (a, b, direction) => {
  if (a === null || b === null) return [null, null];
  let better = a;
  let worse = b;
  if (direction === 'lower_is_better') {
    // A negative Debt/EBITDA means negative EBITDA, which is the weakest position, not the strongest.
    if (a < 0 || b < 0) {
      if (a < 0 && b < 0) return [50, 50];
      return a < 0 ? [0, 100] : [100, 0];
    }
    // Lower is better: swap so the smaller value earns the larger share (equals the inverse share 1/a).
    better = b;
    worse = a;
  }
  const scale = Math.abs(better) + Math.abs(worse);
  if (scale === 0) return [50, 50];
  const scoreA = 50 + (50 * (better - worse)) / scale;
  return [scoreA, 100 - scoreA];
};

const pickWinner = (scoreA, scoreB, nameA, nameB) => {
  if (scoreA === null || scoreB === null) return { winner: 'N/A', winner_side: null };
  if (scoreA > scoreB) return { winner: nameA, winner_side: 'A' };
  if (scoreB > scoreA) return { winner: nameB, winner_side: 'B' };
  return { winner: 'Tie', winner_side: 'tie' };
};

const describeMissing = (analysis, config, metric) => {
  const { company } = analysis;
  if (metric.warning === 'division_by_zero') {
    return `${company}: ${config.label} is N/A because ${FIELD_LABELS[config.denominator]} is zero.`;
  }
  if (metric.warning === 'missing') {
    if (metric.missing_inputs.includes('revenue_previous') && analysis.previous_year === null) {
      return `${company}: ${config.label} is N/A because the report has no year before ${analysis.year}.`;
    }
    const fields = metric.missing_inputs.map((field) => FIELD_LABELS[field]).join(' and ');
    return `${company}: ${config.label} is N/A because ${fields} ${metric.missing_inputs.length > 1 ? 'are' : 'is'} blank or not a number.`;
  }
  return `${company}: ${config.label} could not be calculated from the reported values.`;
};

const compareAnalyses = (a, b, yearSelection) => {
  const rows = [];
  const notes = [];
  let weightedA = 0;
  let weightedB = 0;
  let weightTotal = 0;

  for (const [key, config] of Object.entries(METRICS)) {
    const metricA = a.metrics[key];
    const metricB = b.metrics[key];
    const valueA = metricA.value;
    const valueB = metricB.value;
    const [scoreA, scoreB] = pairwiseScores(valueA, valueB, config.direction);

    if (!metricA.available) notes.push(describeMissing(a, config, metricA));
    if (!metricB.available) notes.push(describeMissing(b, config, metricB));

    rows.push({
      metric: key,
      label: config.label,
      format: config.format,
      formula: config.formula,
      company_a_value: valueA,
      company_b_value: valueB,
      difference_a_minus_b: valueA === null || valueB === null ? null : valueA - valueB,
      company_a_score: scoreA,
      company_b_score: scoreB,
      direction: config.direction,
      weight: config.weight,
      ...pickWinner(scoreA, scoreB, a.company, b.company),
      available: valueA !== null && valueB !== null,
    });

    if (scoreA !== null && scoreB !== null) {
      weightedA += scoreA * config.weight;
      weightedB += scoreB * config.weight;
      weightTotal += config.weight;
    }
  }

  const overallA = weightTotal ? weightedA / weightTotal : null;
  const overallB = weightTotal ? weightedB / weightTotal : null;
  return {
    company_a: a.company,
    company_b: b.company,
    year: a.year,
    year_selection: yearSelection,
    metrics: rows,
    overall: {
      company_a_score: overallA,
      company_b_score: overallB,
      ...pickWinner(overallA, overallB, a.company, b.company),
    },
    notes,
  };
};

// ============ ENTRY POINT ============
const validateUpload = (file, side) => {
  if (!file) {
    throw new ComparisonError(`Please upload the Excel report for Company ${side}.`, 400);
  }
  const fileName = path.basename(file.originalname || `company_${side.toLowerCase()}.xlsx`);
  const extension = path.extname(fileName).toLowerCase();
  if (!ALLOWED_EXTENSIONS.includes(extension)) {
    throw new ComparisonError(`Unsupported file type for Company ${side}: "${fileName}". Upload an Excel workbook (${ALLOWED_EXTENSIONS.join(', ')}).`, 400);
  }
  if (!file.buffer || file.buffer.length === 0) {
    throw new ComparisonError(`The file for Company ${side} ("${fileName}") is empty.`, 400);
  }
  return fileName;
};

const parseRequestedYear = (requestedYear) => {
  const text = String(requestedYear ?? '').trim();
  if (!text) return null;
  const match = text.match(/^(?:FY\s*)?(\d{4})$/i);
  if (!match) {
    throw new ComparisonError(`Comparison year "${text}" is not valid. Enter a four-digit year such as 2025, or leave it blank for the latest common year.`, 400);
  }
  return Number(match[1]);
};

const selectYear = (reportA, reportB, requestedYear) => {
  if (requestedYear !== null) {
    for (const report of [reportA, reportB]) {
      if (!report.years.includes(requestedYear)) {
        throw new ComparisonError(`Year ${requestedYear} was not found in "${report.fileName}". Available years: ${report.years.join(', ')}.`);
      }
    }
    return { year: requestedYear, selection: 'requested' };
  }
  const common = reportA.years.filter((year) => reportB.years.includes(year));
  if (common.length === 0) {
    throw new ComparisonError(`The two reports have no financial year in common ("${reportA.fileName}": ${reportA.years.join(', ')}; "${reportB.fileName}": ${reportB.years.join(', ')}).`);
  }
  return { year: common[common.length - 1], selection: 'latest_common' };
};

const compareFinancialReports = async ({ fileA, fileB, companyAName, companyBName, requestedYear }) => {
  const fileNameA = validateUpload(fileA, 'A');
  const fileNameB = validateUpload(fileB, 'B');
  const year = parseRequestedYear(requestedYear);

  const [sheetsA, sheetsB] = await Promise.all([
    readWorkbook(fileA.buffer, fileNameA),
    readWorkbook(fileB.buffer, fileNameB),
  ]);
  const reportA = parseReport(sheetsA, fileNameA);
  const reportB = parseReport(sheetsB, fileNameB);
  const selected = selectYear(reportA, reportB, year);

  const a = analyzeReport(reportA, selected.year);
  const b = analyzeReport(reportB, selected.year);
  const nameA = String(companyAName ?? '').trim();
  const nameB = String(companyBName ?? '').trim();
  if (nameA) a.company = nameA;
  if (nameB) b.company = nameB;
  // Winners are reported by name, so two identical names would be ambiguous.
  if (a.company.toLowerCase() === b.company.toLowerCase()) {
    a.company = `${a.company} (A)`;
    b.company = `${b.company} (B)`;
  }

  return {
    company_a: a,
    company_b: b,
    comparison: compareAnalyses(a, b, selected.selection),
    normalization: NORMALIZATION_NOTE,
  };
};

module.exports = {
  compareFinancialReports,
  pairwiseScores,
  ComparisonError,
  ALLOWED_EXTENSIONS,
  MAX_FILE_BYTES,
  METRICS,
};
