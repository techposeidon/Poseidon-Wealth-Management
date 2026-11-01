// Run with: node --test src/services/comparisonApi.test.js  (from the frontend folder)
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import { Readable } from 'node:stream';
import {
  SUPPORTED_EXTENSIONS, validateComparisonFile, extractErrorMessage,
  validateComparisonResult, collectVisualizations, compareCompanies,
} from './comparisonApi.js';

// Response shape returned by the comparison service (see its /static/app.js).
const SUCCESS_PAYLOAD = {
  success: true,
  data: {
    company_a: { company: 'Reliance Industries' },
    company_b: { company: 'Small Business Co' },
    comparison: {
      year: '2024',
      overall: { company_a_score: 71.25, company_b_score: 48.5, winner: 'Reliance Industries' },
      metrics: [
        { metric: 'current_ratio', company_a_value: 1.19, company_b_value: 1.7, difference_a_minus_b: -0.51, company_a_score: 0, company_b_score: 100, winner: 'Small Business Co' },
        { metric: 'roe', company_a_value: 0.084, company_b_value: 0.174, difference_a_minus_b: -0.09, company_a_score: 0, company_b_score: 100, winner: 'Small Business Co' },
        { metric: 'debt_ebitda', company_a_value: 2.0, company_b_value: 1.15, difference_a_minus_b: 0.85, company_a_score: 0, company_b_score: 100, winner: 'Small Business Co' },
      ],
    },
    visualizations: {
      bar_comparison: '/reports/abc/bar.png',
      heatmap: '/reports/abc/heatmap.png',
      histogram: null,
      industry_distributions: { roe: '/reports/abc/dist_roe.png', current_ratio: '' },
    },
  },
};

const XLSX_BYTES = new Uint8Array([0x50, 0x4b, 0x03, 0x04, 1, 2, 3, 4]); // zip magic + payload
const xlsxFile = (name) => new File([XLSX_BYTES], name, {
  type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
});

let server;
let baseUrl;
let lastForm = null;

// Each test picks a behaviour through the first path segment: <baseUrl>/<scenario>/client/compare
const scenarios = {
  success: (res) => send(res, 200, 'application/json', JSON.stringify(SUCCESS_PAYLOAD)),
  'server-crash': (res) => send(res, 500, 'text/plain; charset=utf-8', 'Internal Server Error'),
  'validation-error': (res) => send(res, 422, 'application/json', JSON.stringify({
    detail: [{ type: 'missing', loc: ['body', 'file_b'], msg: 'Field required', input: null }],
  })),
  'missing-columns': (res) => send(res, 400, 'application/json', JSON.stringify({
    success: false, error: { message: "Company B workbook is missing required rows: 'EBITDA', 'Total Debt'" },
  })),
  'detail-string': (res) => send(res, 400, 'application/json', JSON.stringify({ detail: 'No common year found in both files' })),
  'soft-failure': (res) => send(res, 200, 'application/json', JSON.stringify({ success: false, error: { message: 'Could not parse workbook' } })),
  'not-json': (res) => send(res, 200, 'text/html', '<html>Service waking up</html>'),
  'wrong-shape': (res) => send(res, 200, 'application/json', JSON.stringify({ success: true, data: { company_a: {} } })),
  slow: (res) => setTimeout(() => send(res, 200, 'application/json', JSON.stringify(SUCCESS_PAYLOAD)), 1000),
};

const send = (res, status, type, body) => {
  if (res.writableEnded) return;
  res.writeHead(status, { 'Content-Type': type });
  res.end(body);
};

before(async () => {
  server = http.createServer(async (req, res) => {
    const [, scenario, ...rest] = req.url.split('/');
    if (req.method !== 'POST' || rest.join('/') !== 'client/compare' || !scenarios[scenario]) {
      return send(res, 404, 'text/plain', 'Not Found');
    }
    // Parse the multipart body exactly as sent by the browser-side FormData.
    lastForm = await new Response(Readable.toWeb(req), {
      headers: { 'content-type': req.headers['content-type'] },
    }).formData();
    scenarios[scenario](res);
  });
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  baseUrl = `http://127.0.0.1:${server.address().port}`;
});

after(() => new Promise((resolve) => server.close(resolve)));

// ---------- file validation ----------

test('validateComparisonFile accepts the supported Excel and CSV formats (case-insensitive)', () => {
  for (const ext of SUPPORTED_EXTENSIONS) {
    assert.equal(validateComparisonFile(xlsxFile(`report${ext}`), 'Company A'), null);
  }
  assert.equal(validateComparisonFile(xlsxFile('RELIANCE_FY24.XLSX'), 'Company A'), null);
  assert.equal(validateComparisonFile(new File(['Item,2024'], 'data.csv'), 'Company B'), null);
});

test('validateComparisonFile rejects missing, unsupported and empty files with clear messages', () => {
  assert.match(validateComparisonFile(null, 'Company A'), /select the Company A Excel file/);
  assert.match(validateComparisonFile(new File(['%PDF'], 'report.pdf'), 'Company B'), /Company B file "report.pdf" is not supported/);
  assert.match(validateComparisonFile(new File(['x'], 'legacy.xls'), 'Company B'), /is not supported/);
  assert.match(validateComparisonFile(new File(['x'], 'report'), 'Company A'), /is not supported/);
  assert.match(validateComparisonFile(new File([], 'empty.xlsx'), 'Company A'), /"empty.xlsx" is empty/);
});

// ---------- request + parsing ----------

test('compareCompanies sends both files and trimmed fields, and returns the parsed comparison', async () => {
  const data = await compareCompanies(`${baseUrl}/success`, {
    fileA: xlsxFile('reliance.xlsx'),
    fileB: xlsxFile('small_business.xlsx'),
    companyAName: '  Reliance Industries ',
    companyBName: 'Small Business Co',
    year: ' 2024 ',
  });

  assert.equal(lastForm.get('company_a_name'), 'Reliance Industries');
  assert.equal(lastForm.get('company_b_name'), 'Small Business Co');
  assert.equal(lastForm.get('requested_year'), '2024');
  assert.equal(lastForm.get('file_a').name, 'reliance.xlsx');
  assert.equal(lastForm.get('file_b').name, 'small_business.xlsx');
  assert.deepEqual(new Uint8Array(await lastForm.get('file_a').arrayBuffer()), XLSX_BYTES);

  assert.equal(data.company_a.company, 'Reliance Industries');
  assert.equal(data.comparison.overall.winner, 'Reliance Industries');
  assert.equal(data.comparison.metrics.length, 3);
  assert.equal(data.comparison.metrics[2].metric, 'debt_ebitda');
});

test('compareCompanies omits blank optional fields', async () => {
  await compareCompanies(`${baseUrl}/success`, { fileA: xlsxFile('a.xlsx'), fileB: xlsxFile('b.xlsx') });
  assert.equal(lastForm.has('company_a_name'), false);
  assert.equal(lastForm.has('company_b_name'), false);
  assert.equal(lastForm.has('requested_year'), false);
});

// ---------- backend / API failures ----------

const files = { fileA: xlsxFile('a.xlsx'), fileB: xlsxFile('b.xlsx') };

test('a bare 500 (current live-service behaviour) becomes a readable server-failure message', async () => {
  await assert.rejects(compareCompanies(`${baseUrl}/server-crash`, files),
    /comparison service failed while processing the files \(HTTP 500\)/);
});

test('FastAPI validation errors are shown per field', async () => {
  await assert.rejects(compareCompanies(`${baseUrl}/validation-error`, files), { message: 'file_b: Field required' });
});

test('missing-column / parsing errors from the service are shown verbatim', async () => {
  await assert.rejects(compareCompanies(`${baseUrl}/missing-columns`, files),
    { message: "Company B workbook is missing required rows: 'EBITDA', 'Total Debt'" });
  await assert.rejects(compareCompanies(`${baseUrl}/detail-string`, files), { message: 'No common year found in both files' });
  await assert.rejects(compareCompanies(`${baseUrl}/soft-failure`, files), { message: 'Could not parse workbook' });
});

test('non-JSON and malformed success responses are rejected instead of crashing the results view', async () => {
  await assert.rejects(compareCompanies(`${baseUrl}/not-json`, files), /invalid \(non-JSON\) response/);
  await assert.rejects(compareCompanies(`${baseUrl}/wrong-shape`, files), /unexpected response format/);
});

test('a hung service times out with a clear message', async () => {
  await assert.rejects(compareCompanies(`${baseUrl}/slow`, files, { timeoutMs: 200 }), /did not respond within/);
});

test('an unreachable service (or CORS-blocked error) gives a clear network message', async () => {
  const closed = http.createServer();
  await new Promise((resolve) => closed.listen(0, '127.0.0.1', resolve));
  const deadUrl = `http://127.0.0.1:${closed.address().port}`;
  await new Promise((resolve) => closed.close(resolve));
  await assert.rejects(compareCompanies(deadUrl, files), /Could not reach the comparison service/);
});

test('extractErrorMessage falls back to the response text for non-JSON 4xx errors', () => {
  assert.equal(extractErrorMessage(413, 'Request Entity Too Large'), 'Request Entity Too Large');
  assert.equal(extractErrorMessage(404, ''), 'Comparison failed (HTTP 404).');
});

test('validateComparisonResult requires the fields the results view reads', () => {
  assert.equal(validateComparisonResult(SUCCESS_PAYLOAD), SUCCESS_PAYLOAD.data);
  assert.throws(() => validateComparisonResult({}), /unexpected response format/);
  assert.throws(() => validateComparisonResult({ data: { ...SUCCESS_PAYLOAD.data, comparison: { overall: {} } } }), /unexpected response format/);
});

// ---------- graph data ----------

test('collectVisualizations resolves chart URLs, includes nested industry distributions and skips empty entries', () => {
  const items = collectVisualizations(SUCCESS_PAYLOAD.data.visualizations, 'https://corporate-project.onrender.com');
  assert.deepEqual(items, [
    { key: 'bar_comparison', src: 'https://corporate-project.onrender.com/reports/abc/bar.png' },
    { key: 'heatmap', src: 'https://corporate-project.onrender.com/reports/abc/heatmap.png' },
    { key: 'industry_distributions - roe', src: 'https://corporate-project.onrender.com/reports/abc/dist_roe.png' },
  ]);
});

test('collectVisualizations keeps absolute chart URLs and tolerates missing visualizations', () => {
  assert.deepEqual(
    collectVisualizations({ heatmap: 'https://cdn.example.com/h.png' }, 'https://api.example.com'),
    [{ key: 'heatmap', src: 'https://cdn.example.com/h.png' }],
  );
  assert.deepEqual(collectVisualizations(undefined, 'https://api.example.com'), []);
});
