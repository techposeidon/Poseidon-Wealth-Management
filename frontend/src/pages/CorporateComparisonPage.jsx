import { useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-hot-toast';
import {
  ArrowLeft, FileSpreadsheet, LoaderCircle, TrendingUp, CircleX, TriangleAlert, Trophy, CalendarDays, X, Info
} from 'lucide-react';
import { compareCompanies } from '../services/api';
import { NormalizedComparisonChart, PerformanceDifferenceChart } from '../components/Comparison/ComparisonCharts';
import { COMPANY_COLORS } from '../components/Comparison/chartColors';

const ACCEPTED_EXTENSIONS = ['.xlsx', '.xlsm', '.xltx', '.xltm', '.csv', '.xls'];
const MAX_FILE_MB = 10;

const fileProblem = (file) => {
  const extension = file.name.slice(file.name.lastIndexOf('.')).toLowerCase();
  if (!ACCEPTED_EXTENSIONS.includes(extension)) {
    return `"${file.name}" is not an Excel workbook. Use ${ACCEPTED_EXTENSIONS.join(', ')}.`;
  }
  if (file.size > MAX_FILE_MB * 1024 * 1024) return `"${file.name}" is larger than ${MAX_FILE_MB} MB.`;
  if (file.size === 0) return `"${file.name}" is empty.`;
  return null;
};

const formatValue = (value, format) => {
  if (value === null || value === undefined) return 'N/A';
  return format === 'multiple' ? `${value.toFixed(2)}x` : `${(value * 100).toFixed(2)}%`;
};

const formatDifference = (value, format) => {
  if (value === null || value === undefined) return 'N/A';
  const sign = value > 0 ? '+' : value < 0 ? '−' : '';
  const size = Math.abs(value);
  return format === 'multiple' ? `${sign}${size.toFixed(2)}x` : `${sign}${(size * 100).toFixed(2)} pp`;
};

const formatScore = (score) => (score === null || score === undefined ? 'N/A' : score.toFixed(1));

const errorMessage = (err) => {
  if (err.response?.data?.message) return err.response.data.message;
  if (err.code === 'ECONNABORTED') return 'The comparison took too long to finish. Please try again.';
  if (!err.response) return 'Could not reach the server. Check your connection and try again.';
  if (err.response.status === 401 || err.response.status === 403) return 'Your session has expired. Please log in again.';
  return err.message || 'Comparison failed. Please try again.';
};

const NORMALIZE_STEPS = [
  {
    title: 'Calculate',
    text: 'Raw financial values from each report are converted into comparable ratios such as Current Ratio, ROE, Net Profit Margin and EBITDA Margin.',
  },
  {
    title: 'Direction-aware',
    text: 'Higher is better for liquidity, profitability and growth ratios. Lower is better for Debt/EBITDA, so the company carrying less debt per unit of EBITDA scores higher.',
  },
  {
    title: 'Pairwise 0–100',
    text: 'Each ratio is converted into a relative score between the two companies. The two scores always add up to 100, so 50 / 50 means equal performance on that ratio.',
  },
];

const ReportUpload = ({ side, file, onSelect, onClear, disabled }) => {
  const inputId = `report-${side}`;
  const [dragging, setDragging] = useState(false);
  const pick = (selected) => {
    if (!selected) return;
    const problem = fileProblem(selected);
    if (problem) {
      toast.error(problem);
      return;
    }
    onSelect(selected);
  };

  return (
    <div
      className={`relative border-2 border-dashed rounded-xl p-6 text-center transition-colors ${dragging ? 'border-[#4D5324] bg-[#4D5324]/5' : file ? 'border-[#4D5324]/40 bg-[#4D5324]/[0.03]' : 'border-[#191919]/20 hover:border-[#4D5324]/40'
        }`}
      onDragOver={(e) => { e.preventDefault(); if (!disabled) setDragging(true); }}
      onDragLeave={() => setDragging(false)}
      onDrop={(e) => {
        e.preventDefault();
        setDragging(false);
        if (!disabled) pick(e.dataTransfer.files[0]);
      }}
    >
      <input
        type="file"
        id={inputId}
        accept={ACCEPTED_EXTENSIONS.join(',')}
        disabled={disabled}
        onChange={(e) => {
          pick(e.target.files[0]);
          e.target.value = ''; // allow choosing the same file again after clearing it
        }}
        className="hidden"
      />
      <label htmlFor={inputId} className={disabled ? 'cursor-not-allowed' : 'cursor-pointer'}>
        <FileSpreadsheet size={40} className="mx-auto text-[#4D5324]/60 mb-3" />
        <p className="font-sans text-xs font-semibold uppercase tracking-wide text-[#191919]/40 mb-1">Company {side} Excel report</p>
        <p className="font-sans font-semibold text-sm text-[#191919] break-all">{file ? file.name : `Upload Company ${side} Excel`}</p>
        <p className="text-xs text-[#191919]/40 mt-1">
          {file ? `${(file.size / 1024).toFixed(1)} KB · click to replace` : `${ACCEPTED_EXTENSIONS.join(', ')} · up to ${MAX_FILE_MB} MB`}
        </p>
      </label>
      {file && !disabled && (
        <button
          type="button"
          onClick={onClear}
          aria-label={`Remove Company ${side} file`}
          className="absolute top-3 right-3 p-1 rounded-lg text-[#191919]/40 hover:text-[#191919] hover:bg-[#191919]/5 transition-colors"
        >
          <X size={16} />
        </button>
      )}
    </div>
  );
};

const CorporateComparisonPage = () => {
  const navigate = useNavigate();
  const [companyAName, setCompanyAName] = useState('');
  const [companyBName, setCompanyBName] = useState('');
  const [year, setYear] = useState('');
  const [fileA, setFileA] = useState(null);
  const [fileB, setFileB] = useState(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [resultInputs, setResultInputs] = useState(null);
  const [runCount, setRunCount] = useState(0);
  const [error, setError] = useState(null);
  const inFlight = useRef(false);

  const inputsChanged = resultInputs && (
    resultInputs.fileA !== fileA ||
    resultInputs.fileB !== fileB ||
    resultInputs.year !== year.trim() ||
    resultInputs.companyAName !== companyAName.trim() ||
    resultInputs.companyBName !== companyBName.trim()
  );

  const handleCompare = async () => {
    if (inFlight.current) return;
    if (!fileA || !fileB) {
      const missing = !fileA && !fileB ? 'both Excel reports' : `the Company ${fileA ? 'B' : 'A'} Excel report`;
      setError(`Please upload ${missing}.`);
      toast.error(`Please upload ${missing}`);
      return;
    }
    if (year.trim() && !/^(FY\s*)?\d{4}$/i.test(year.trim())) {
      setError('Comparison year must be a four-digit year such as 2025, or left blank for the latest common year.');
      return;
    }

    inFlight.current = true;
    setLoading(true);
    setError(null);
    setResult(null);

    const inputs = { fileA, fileB, year: year.trim(), companyAName: companyAName.trim(), companyBName: companyBName.trim() };
    try {
      const formData = new FormData();
      if (inputs.companyAName) formData.append('company_a_name', inputs.companyAName);
      if (inputs.companyBName) formData.append('company_b_name', inputs.companyBName);
      if (inputs.year) formData.append('requested_year', inputs.year);
      formData.append('file_a', fileA);
      formData.append('file_b', fileB);

      const response = await compareCompanies(formData);
      if (!response?.success || !Array.isArray(response.data?.comparison?.metrics)) {
        throw new Error('The server returned an unexpected response. Please try again.');
      }
      setResult(response.data);
      setResultInputs(inputs);
      setRunCount((count) => count + 1);
      toast.success('Comparison completed!');
    } catch (err) {
      console.error('Comparison error:', err);
      setError(errorMessage(err));
      setResultInputs(null);
      toast.error('Comparison failed');
    } finally {
      inFlight.current = false;
      setLoading(false);
    }
  };

  const comparison = result?.comparison;
  const nameA = comparison?.company_a;
  const nameB = comparison?.company_b;
  const winnerColor = (side) => (side === 'A' ? COMPANY_COLORS.A : side === 'B' ? COMPANY_COLORS.B : null);
  const scoredMetrics = comparison?.metrics.filter((row) => row.available) ?? [];

  return (
    <>
      <div className="min-h-screen bg-[#F6F6F2] pt-28 pb-12">
        <div className="container-custom max-w-6xl mx-auto px-4">
          {/* Header */}
          <div className="mb-6">
            <button onClick={() => navigate('/dashboard')} className="inline-flex items-center gap-2 text-[#191919]/60 hover:text-[#191919] text-sm font-sans transition-colors mb-4">
              <ArrowLeft size={16} /> Back to Dashboard
            </button>
            <div className="bg-[#191919] rounded-2xl p-6 md:p-8 text-white relative overflow-hidden">
              <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(77,83,36,0.15),transparent_50%)]" />
              <div className="relative z-10">
                <h1 className="font-serif text-2xl md:text-3xl tracking-tight">Financial Ratio Comparison</h1>
                <p className="font-sans text-[#AAA] text-sm mt-2">Upload two Excel financial reports to compare and visualize company performance</p>
              </div>
            </div>
          </div>

          {/* Upload Section */}
          <div className="bg-white rounded-2xl shadow-sm border border-[#191919]/5 p-6 md:p-8">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label htmlFor="companyAName" className="block font-sans font-semibold text-sm mb-2">Company A Name (Optional)</label>
                <input id="companyAName" type="text" value={companyAName} disabled={loading} onChange={(e) => setCompanyAName(e.target.value)} className="w-full px-4 py-3 bg-[#F6F6F2] border rounded-xl" placeholder="e.g., Reliance Electric" />
              </div>
              <div>
                <label htmlFor="companyBName" className="block font-sans font-semibold text-sm mb-2">Company B Name (Optional)</label>
                <input id="companyBName" type="text" value={companyBName} disabled={loading} onChange={(e) => setCompanyBName(e.target.value)} className="w-full px-4 py-3 bg-[#F6F6F2] border rounded-xl" placeholder="e.g., Small Electric Co" />
              </div>
            </div>

            <div className="mt-4">
              <label htmlFor="comparisonYear" className="block font-sans font-semibold text-sm mb-2">Comparison Year (Optional)</label>
              <input id="comparisonYear" type="text" inputMode="numeric" value={year} disabled={loading} onChange={(e) => setYear(e.target.value)} className="w-full md:w-64 px-4 py-3 bg-[#F6F6F2] border rounded-xl" placeholder="Leave blank for latest" />
              <p className="text-xs text-[#191919]/40 mt-1">Blank uses the latest financial year present in both reports.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-6">
              <ReportUpload side="A" file={fileA} onSelect={setFileA} onClear={() => setFileA(null)} disabled={loading} />
              <ReportUpload side="B" file={fileB} onSelect={setFileB} onClear={() => setFileB(null)} disabled={loading} />
            </div>

            <div className="mt-6 flex flex-col items-center gap-2">
              <button onClick={handleCompare} disabled={loading} className="px-8 py-3 bg-[#4D5324] text-white rounded-xl font-sans font-bold hover:bg-[#3d421e] transition-all flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed">
                {loading ? <LoaderCircle size={18} className="animate-spin" /> : <TrendingUp size={18} />}
                {loading ? 'Comparing...' : 'Compare Companies'}
              </button>
              {loading && <p className="text-xs text-[#191919]/50" role="status">Reading both reports and calculating ratios…</p>}
            </div>
          </div>

          {/* Error Display */}
          {error && (
            <div role="alert" className="mt-6 p-4 bg-red-50 border border-red-200 rounded-xl flex items-start gap-3">
              <CircleX className="w-5 h-5 text-red-500 shrink-0 mt-0.5" />
              <p className="text-sm text-red-700">{error}</p>
            </div>
          )}

          {/* Results Section */}
          {result && (
            <div className="mt-8 space-y-6">
              {inputsChanged && (
                <div className="p-4 bg-[#4D5324]/5 border border-[#4D5324]/20 rounded-xl flex items-start gap-3">
                  <Info className="w-5 h-5 text-[#4D5324] shrink-0 mt-0.5" />
                  <p className="text-sm text-[#191919]/70">The inputs have changed since this comparison. Click <span className="font-semibold">Compare Companies</span> to update the results.</p>
                </div>
              )}

              {/* Summary Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {[['A', nameA, comparison.overall.company_a_score], ['B', nameB, comparison.overall.company_b_score]].map(([side, name, score]) => (
                  <div key={side} className="bg-white p-6 rounded-2xl shadow-sm border border-[#191919]/5 text-center">
                    <p className="text-xs font-semibold text-[#191919]/40 uppercase inline-flex items-center gap-2">
                      <span className="w-2.5 h-2.5 rounded-sm" style={{ backgroundColor: COMPANY_COLORS[side] }} />
                      Company {side}
                    </p>
                    <p className="font-serif text-xl mt-1 break-words">{name}</p>
                    <p className="mt-3 font-sans">
                      <span className="text-3xl font-bold text-[#4D5324] tabular-nums">{formatScore(score)}</span>
                      <span className="text-sm text-[#191919]/40"> / 100</span>
                    </p>
                    <p className="text-xs text-[#191919]/40 mt-1">Overall normalized score</p>
                  </div>
                ))}
                <div className="bg-white p-6 rounded-2xl shadow-sm border border-[#191919]/5 text-center">
                  <p className="text-xs font-semibold text-[#191919]/40 uppercase inline-flex items-center gap-2"><Trophy size={14} /> Overall Winner</p>
                  <p className="font-serif text-xl mt-1 break-words flex items-center justify-center gap-2">
                    {winnerColor(comparison.overall.winner_side) && (
                      <span className="w-2.5 h-2.5 rounded-sm shrink-0" style={{ backgroundColor: winnerColor(comparison.overall.winner_side) }} />
                    )}
                    {comparison.overall.winner}
                  </p>
                  {comparison.overall.winner_side && comparison.overall.winner_side !== 'tie' && (
                    <p className="text-xs text-[#191919]/40 mt-3">
                      Leads by {Math.abs(comparison.overall.company_a_score - comparison.overall.company_b_score).toFixed(1)} points
                    </p>
                  )}
                </div>
                <div className="bg-white p-6 rounded-2xl shadow-sm border border-[#191919]/5 text-center">
                  <p className="text-xs font-semibold text-[#191919]/40 uppercase inline-flex items-center gap-2"><CalendarDays size={14} /> Financial Year</p>
                  <p className="font-serif text-3xl mt-1 tabular-nums">{comparison.year}</p>
                  <p className="text-xs text-[#191919]/40 mt-3">
                    {comparison.year_selection === 'requested' ? 'Selected year' : 'Latest year in both reports'}
                  </p>
                </div>
              </div>

              {/* Ratio Table */}
              <div className="bg-white rounded-2xl shadow-sm border border-[#191919]/5 overflow-hidden">
                <div className="p-4 border-b bg-[#F6F6F2]">
                  <h3 className="font-serif text-lg">Ratio Comparison</h3>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[760px]">
                    <thead>
                      <tr className="bg-[#F6F6F2] text-left">
                        <th className="px-4 py-3 text-xs font-semibold uppercase">Ratio</th>
                        <th className="px-4 py-3 text-xs font-semibold uppercase">{nameA}</th>
                        <th className="px-4 py-3 text-xs font-semibold uppercase">{nameB}</th>
                        <th className="px-4 py-3 text-xs font-semibold uppercase">Difference (A − B)</th>
                        <th className="px-4 py-3 text-xs font-semibold uppercase">Normalized A</th>
                        <th className="px-4 py-3 text-xs font-semibold uppercase">Normalized B</th>
                        <th className="px-4 py-3 text-xs font-semibold uppercase">Better</th>
                      </tr>
                    </thead>
                    <tbody>
                      {comparison.metrics.map((metric) => (
                        <tr key={metric.metric} className="border-t">
                          <td className="px-4 py-3 text-sm">
                            <p className="font-semibold">{metric.label}</p>
                            <p className="text-xs text-[#191919]/40" title={metric.formula}>
                              {metric.direction === 'lower_is_better' ? 'Lower is better' : 'Higher is better'}
                            </p>
                          </td>
                          <td className="px-4 py-3 text-sm tabular-nums">{formatValue(metric.company_a_value, metric.format)}</td>
                          <td className="px-4 py-3 text-sm tabular-nums">{formatValue(metric.company_b_value, metric.format)}</td>
                          <td className="px-4 py-3 text-sm tabular-nums">{formatDifference(metric.difference_a_minus_b, metric.format)}</td>
                          <td className="px-4 py-3 text-sm tabular-nums">{formatScore(metric.company_a_score)}</td>
                          <td className="px-4 py-3 text-sm tabular-nums">{formatScore(metric.company_b_score)}</td>
                          <td className="px-4 py-3 text-sm font-semibold text-[#4D5324]">
                            <span className="inline-flex items-center gap-2">
                              {winnerColor(metric.winner_side) && (
                                <span className="w-2.5 h-2.5 rounded-sm shrink-0" style={{ backgroundColor: winnerColor(metric.winner_side) }} />
                              )}
                              {metric.winner}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <p className="px-4 py-3 border-t text-xs text-[#191919]/50">
                  Overall score is the weighted average of the normalized scores ({comparison.metrics.map((row) => `${row.label} ${Math.round(row.weight * 100)}%`).join(', ')}).
                  {scoredMetrics.length < comparison.metrics.length && ' Ratios that are N/A for either company are left out and the remaining weights rescaled.'}
                  {' '}pp = percentage points.
                </p>
              </div>

              {/* Data Notes */}
              {comparison.notes?.length > 0 && (
                <div className="p-4 bg-amber-50 border border-amber-200 rounded-xl flex items-start gap-3">
                  <TriangleAlert className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
                  <div>
                    <p className="text-sm font-semibold text-amber-900">Some ratios could not be calculated</p>
                    <ul className="mt-1 text-sm text-amber-900/80 list-disc pl-5 space-y-0.5">
                      {comparison.notes.map((note) => <li key={note}>{note}</li>)}
                    </ul>
                  </div>
                </div>
              )}

              {/* Normalization Explanation */}
              <div className="bg-white rounded-2xl shadow-sm border border-[#191919]/5 p-6">
                <h3 className="font-serif text-lg mb-4">What Normalize Means</h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {NORMALIZE_STEPS.map((step, index) => (
                    <div key={step.title} className="bg-[#F6F6F2] rounded-xl p-4">
                      <p className="font-sans font-semibold text-sm flex items-center gap-2">
                        <span className="w-6 h-6 rounded-full bg-[#4D5324] text-white text-xs flex items-center justify-center shrink-0">{index + 1}</span>
                        {step.title}
                      </p>
                      <p className="text-sm text-[#191919]/60 mt-2">{step.text}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Visualizations */}
              <div className="bg-white rounded-2xl shadow-sm border border-[#191919]/5 p-6 space-y-8">
                <h3 className="font-serif text-lg">Visual Analysis</h3>
                <section>
                  <h4 className="font-sans font-semibold text-sm">Normalized 0–100 Comparison</h4>
                  <p className="text-xs text-[#191919]/50 mt-1 mb-4">Pairwise score for each ratio, direction-aware. A higher bar is better; the two bars of each ratio add up to 100.</p>
                  <NormalizedComparisonChart key={`normalized-${runCount}`} metrics={comparison.metrics} companyA={nameA} companyB={nameB} />
                </section>
                <section>
                  <h4 className="font-sans font-semibold text-sm">Relative Performance Difference</h4>
                  <p className="text-xs text-[#191919]/50 mt-1 mb-4">Normalized A minus normalized B, in points. Above zero, {nameA} is ahead; below zero, {nameB} is ahead.</p>
                  <PerformanceDifferenceChart key={`difference-${runCount}`} metrics={comparison.metrics} companyA={nameA} companyB={nameB} />
                </section>
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  );
};

export default CorporateComparisonPage;
