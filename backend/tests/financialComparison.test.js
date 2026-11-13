// Run with: npm test (from backend/)
const { test, describe } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const express = require('express');
const ExcelJS = require('exceljs');
const comparisonRoutes = require('../routes/comparison');
const { compareFinancialReports, pairwiseScores, ComparisonError } = require('../utils/financialComparison');

const fixture = (name) => ({
  originalname: name,
  buffer: fs.readFileSync(path.join(__dirname, 'fixtures', name)),
});
const RELIANCE = 'Reliance_Electric_Financial_Report.xlsm';
const SMALL = 'Small_Electric_Co_Financial_Report.xlsm';

const HEADER = ['Company', 'Year', 'Revenue', 'EBITDA', 'Net_Income', 'Current_Assets', 'Current_Liabilities', 'Total_Debt', 'Shareholders_Equity'];

const workbookFile = async (name, rows, sheetName = 'Data') => {
  const workbook = new ExcelJS.Workbook();
  const sheet = workbook.addWorksheet(sheetName);
  rows.forEach((row) => sheet.addRow(row));
  return { originalname: name, buffer: Buffer.from(await workbook.xlsx.writeBuffer()) };
};

const assertClose = (actual, expected, message) => {
  assert.ok(Math.abs(actual - expected) < 1e-9, `${message}: expected ${expected}, got ${actual}`);
};

const rejectsWith = async (promise, status, pattern) => {
  await assert.rejects(promise, (error) => {
    assert.ok(error instanceof ComparisonError, `expected ComparisonError, got ${error}`);
    assert.equal(error.status, status);
    assert.match(error.message, pattern);
    return true;
  });
};

describe('demo reports (same results as the standalone comparison service)', () => {
  test('blank year compares the latest common year with ratios from the raw values', async () => {
    const data = await compareFinancialReports({ fileA: fixture(RELIANCE), fileB: fixture(SMALL) });
    const { comparison } = data;
    assert.equal(comparison.year, 2025);
    assert.equal(comparison.year_selection, 'latest_common');
    assert.equal(data.company_a.company, 'Reliance Electric');
    assert.equal(data.company_b.company, 'Small Electric Co');

    const expected = {
      current_ratio: [7350 / 3800, 198 / 195],
      debt_ebitda: [6500 / 4400, 430 / 64],
      roe: [2200 / 12700, 22 / 295],
      net_margin: [2200 / 17150, 22 / 555],
      ebitda_margin: [4400 / 17150, 64 / 555],
      revenue_growth: [(17150 - 15100) / 15100, (555 - 510) / 510],
    };
    assert.deepEqual(comparison.metrics.map((row) => row.metric), Object.keys(expected));
    for (const row of comparison.metrics) {
      const [a, b] = expected[row.metric];
      assertClose(row.company_a_value, a, `${row.metric} A`);
      assertClose(row.company_b_value, b, `${row.metric} B`);
      assertClose(row.difference_a_minus_b, a - b, `${row.metric} difference`);
      const share = row.direction === 'lower_is_better' ? b / (a + b) : a / (a + b);
      assertClose(row.company_a_score, share * 100, `${row.metric} score A`);
      assertClose(row.company_a_score + row.company_b_score, 100, `${row.metric} scores sum`);
      assert.equal(row.winner, 'Reliance Electric');
    }

    // Overall score reported by the standalone service for this pair.
    assert.equal(comparison.overall.company_a_score.toFixed(4), '70.2139');
    assert.equal(comparison.overall.company_b_score.toFixed(4), '29.7861');
    assert.equal(comparison.overall.winner, 'Reliance Electric');
    assert.equal(comparison.overall.winner_side, 'A');
    assert.deepEqual(comparison.notes, []);
  });

  test('earliest year has no revenue growth and scores the remaining ratios', async () => {
    const { comparison } = await compareFinancialReports({ fileA: fixture(RELIANCE), fileB: fixture(SMALL), requestedYear: '2022' });
    const growth = comparison.metrics.find((row) => row.metric === 'revenue_growth');
    assert.equal(growth.company_a_value, null);
    assert.equal(growth.company_a_score, null);
    assert.equal(growth.winner, 'N/A');
    assert.equal(comparison.overall.company_a_score.toFixed(4), '65.2925');
    assert.match(comparison.notes[0], /no year before 2022/);
  });

  test('company names override the names in the files and identical names are told apart', async () => {
    const named = await compareFinancialReports({ fileA: fixture(SMALL), fileB: fixture(RELIANCE), companyAName: ' Alpha ', companyBName: 'Beta' });
    assert.equal(named.comparison.company_a, 'Alpha');
    assert.equal(named.comparison.overall.winner, 'Beta');
    assert.equal(named.comparison.overall.winner_side, 'B');

    const same = await compareFinancialReports({ fileA: fixture(RELIANCE), fileB: fixture(RELIANCE) });
    assert.equal(same.company_a.company, 'Reliance Electric (A)');
    assert.equal(same.company_b.company, 'Reliance Electric (B)');
    assert.equal(same.comparison.overall.winner, 'Tie');
  });

  test('requested year accepts FY prefixes and rejects years missing from a report', async () => {
    const { comparison } = await compareFinancialReports({ fileA: fixture(RELIANCE), fileB: fixture(SMALL), requestedYear: 'FY2024' });
    assert.equal(comparison.year, 2024);
    assert.equal(comparison.year_selection, 'requested');
    await rejectsWith(compareFinancialReports({ fileA: fixture(RELIANCE), fileB: fixture(SMALL), requestedYear: '2030' }), 422, /Year 2030 was not found.*Available years: 2022, 2023, 2024, 2025/);
    await rejectsWith(compareFinancialReports({ fileA: fixture(RELIANCE), fileB: fixture(SMALL), requestedYear: 'last year' }), 400, /four-digit year/);
  });
});

describe('differently structured reports', () => {
  test('finds the table below title rows with other column names, text numbers and formulas', async () => {
    const fileA = await workbookFile('a.xlsx', [
      ['Annual report'],
      [],
      ['Sales', 'Fiscal Year', 'PAT', "Shareholders' Equity", 'Borrowings', 'EBITDA', 'Total Current Assets', 'Total Current Liabilities'],
      ['1,000', 2023, 50, 400, 300, 120, 500, 250],
      [1200, 2024, { formula: 'B5/20', result: 60 }, 420, 280, 150, 520, 260],
    ]);
    const fileB = await workbookFile('Beta Ltd.xlsx', [HEADER, ['', 2024, 800, 100, 40, 300, 200, 400, 500]]);
    const data = await compareFinancialReports({ fileA, fileB });

    assert.equal(data.comparison.year, 2024);
    assert.equal(data.company_a.company, 'a');
    assert.equal(data.company_b.company, 'Beta Ltd');
    const value = (metric) => data.comparison.metrics.find((row) => row.metric === metric);
    assertClose(value('net_margin').company_a_value, 60 / 1200, 'formula cell result used');
    assertClose(value('revenue_growth').company_a_value, 0.2, 'growth from text "1,000"');
    assertClose(value('current_ratio').company_a_value, 2, 'current ratio');
    assert.equal(value('revenue_growth').company_b_value, null);
  });

  test('blank inputs and zero denominators give N/A instead of zero', async () => {
    const fileA = await workbookFile('a.xlsx', [HEADER, ['A', 2024, 1000, 0, null, 500, 250, 300, 400]]);
    const fileB = await workbookFile('b.xlsx', [HEADER, ['B', 2024, 800, 100, 40, 300, 200, 400, 500]]);
    const { comparison } = await compareFinancialReports({ fileA, fileB });
    const row = (metric) => comparison.metrics.find((r) => r.metric === metric);

    assert.equal(row('roe').company_a_value, null);
    assert.equal(row('debt_ebitda').company_a_value, null);
    assert.equal(row('ebitda_margin').company_a_value, 0);
    assert.ok(comparison.notes.some((note) => /A: Return on Equity \(ROE\) is N\/A because Net Income is blank/.test(note)));
    assert.ok(comparison.notes.some((note) => /A: Debt\/EBITDA is N\/A because EBITDA is zero/.test(note)));
  });

  test('reports with no year in common are rejected', async () => {
    const fileA = await workbookFile('a.xlsx', [HEADER, ['A', 2023, 1000, 100, 50, 500, 250, 300, 400]]);
    const fileB = await workbookFile('b.xlsx', [HEADER, ['B', 2024, 800, 100, 40, 300, 200, 400, 500]]);
    await rejectsWith(compareFinancialReports({ fileA, fileB }), 422, /no financial year in common/);
  });
});

describe('invalid uploads', () => {
  test('missing, unsupported, empty and corrupted files', async () => {
    await rejectsWith(compareFinancialReports({ fileA: fixture(RELIANCE) }), 400, /Company B/);
    await rejectsWith(compareFinancialReports({ fileA: { originalname: 'a.csv', buffer: Buffer.from('x') }, fileB: fixture(SMALL) }), 400, /Unsupported file type/);
    await rejectsWith(compareFinancialReports({ fileA: { originalname: 'a.xlsx', buffer: Buffer.alloc(0) }, fileB: fixture(SMALL) }), 400, /empty/);
    await rejectsWith(compareFinancialReports({ fileA: { originalname: 'a.xlsx', buffer: Buffer.from('not a workbook') }, fileB: fixture(SMALL) }), 422, /corrupted/);
  });

  test('a workbook without the financial table names the missing columns', async () => {
    const fileA = await workbookFile('a.xlsx', [['Company', 'Year', 'Revenue', 'EBITDA', 'Net Income', 'Equity'], ['A', 2024, 1, 2, 3, 4]]);
    await rejectsWith(compareFinancialReports({ fileA, fileB: fixture(SMALL) }), 422, /missing: Total Debt, Current Assets, Current Liabilities/);
  });
});

describe('pairwise normalization', () => {
  test('scores stay within 0-100, sum to 100 and follow the ratio direction', () => {
    const cases = [
      [[0.2, 0.1, 'higher_is_better'], 'A'],
      [[-0.05, 0.1, 'higher_is_better'], 'B'],
      [[-0.05, -0.2, 'higher_is_better'], 'A'],
      [[1.5, 6.7, 'lower_is_better'], 'A'],
      [[0, 2, 'lower_is_better'], 'A'],
      [[-3, 2, 'lower_is_better'], 'B'],
    ];
    for (const [[a, b, direction], better] of cases) {
      const [scoreA, scoreB] = pairwiseScores(a, b, direction);
      assert.ok(scoreA >= 0 && scoreA <= 100 && scoreB >= 0 && scoreB <= 100, `${a} vs ${b} in range`);
      assertClose(scoreA + scoreB, 100, `${a} vs ${b} sum`);
      assert.equal(scoreA > scoreB ? 'A' : 'B', better, `${a} vs ${b} (${direction})`);
    }
    assert.deepEqual(pairwiseScores(0, 0, 'higher_is_better'), [50, 50]);
    assert.deepEqual(pairwiseScores(null, 1, 'higher_is_better'), [null, null]);
  });
});

describe('POST /compare', () => {
  const post = async (form) => {
    const app = express();
    app.use('/api/admin/comparison', comparisonRoutes);
    const server = app.listen(0);
    try {
      const response = await fetch(`http://127.0.0.1:${server.address().port}/api/admin/comparison/compare`, { method: 'POST', body: form });
      return { status: response.status, body: await response.json() };
    } finally {
      server.close();
    }
  };
  const formWith = (files, fields = {}) => {
    const form = new FormData();
    for (const [field, file] of Object.entries(files)) form.append(field, new Blob([file.buffer]), file.originalname);
    for (const [field, value] of Object.entries(fields)) form.append(field, value);
    return form;
  };

  test('returns the comparison for two uploaded reports', async () => {
    const { status, body } = await post(formWith({ file_a: fixture(RELIANCE), file_b: fixture(SMALL) }, { requested_year: '2024' }));
    assert.equal(status, 200);
    assert.equal(body.success, true);
    assert.equal(body.data.comparison.year, 2024);
    assert.equal(body.data.comparison.metrics.length, 6);
  });

  test('returns readable JSON errors', async () => {
    const missing = await post(formWith({ file_a: fixture(RELIANCE) }));
    assert.deepEqual([missing.status, missing.body.success], [400, false]);
    assert.match(missing.body.message, /Company B/);

    const extra = await post(formWith({ file_a: fixture(RELIANCE), file_c: fixture(SMALL) }));
    assert.equal(extra.status, 400);

    const large = await post(formWith({ file_a: { originalname: 'big.xlsx', buffer: Buffer.alloc(11 * 1024 * 1024) }, file_b: fixture(SMALL) }));
    assert.equal(large.status, 413);
    assert.match(large.body.message, /10 MB/);
  });
});
