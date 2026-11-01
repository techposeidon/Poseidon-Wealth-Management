import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Navbar from '../components/Layout/Navbar';
import Footer from '../components/Layout/Footer';
import { toast } from 'react-hot-toast';
import {
  ArrowLeft, Upload, FileSpreadsheet, Loader2, TrendingUp, BarChart3, CheckCircle2, XCircle
} from 'lucide-react';
import {
  SUPPORTED_EXTENSIONS, validateComparisonFile, compareCompanies, collectVisualizations
} from '../services/comparisonApi';

// Served by comparison_service/ (deployed on Render). For local development run
// `uvicorn comparison_server:app --port 8002` and set VITE_COMPARISON_API_URL=http://localhost:8002.
const COMPARISON_API_URL = import.meta.env.VITE_COMPARISON_API_URL || "https://poseidon-wealth-management.onrender.com";



const CorporateComparisonPage = () => {
  const navigate = useNavigate();
  const [companyAName, setCompanyAName] = useState('');
  const [companyBName, setCompanyBName] = useState('');
  const [year, setYear] = useState('');
  const [fileA, setFileA] = useState(null);
  const [fileB, setFileB] = useState(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);

  const handleCompare = async () => {
    if (!fileA || !fileB) {
      toast.error('Please select both Excel files');
      return;
    }

    const fileError = validateComparisonFile(fileA, 'Company A') || validateComparisonFile(fileB, 'Company B');
    if (fileError) {
      setError(fileError);
      toast.error(fileError);
      return;
    }

    setLoading(true);
    setError(null);
    setResult(null);

    try {
      const data = await compareCompanies(COMPARISON_API_URL, {
        fileA, fileB, companyAName, companyBName, year,
      });
      setResult(data);
      toast.success('Comparison completed!');
    } catch (err) {
      console.error('Comparison error:', err);
      setError(err.message || 'Failed to compare companies');
      toast.error('Comparison failed');
    } finally {
      setLoading(false);
    }
  };

  const formatValue = (value, metric) => {
    if (value === null || value === undefined || isNaN(Number(value))) return 'N/A';
    const n = Number(value);
    if (metric === 'current_ratio' || metric === 'debt_ebitda') {
      return `${n.toFixed(2)}x`;
    }
    return `${(n * 100).toFixed(2)}%`;
  };

  const visualizations = result ? collectVisualizations(result.visualizations, COMPARISON_API_URL) : [];

  return (
    <>
      {/* <Navbar /> */}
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
                <label className="block font-sans font-semibold text-sm mb-2">Company A Name (Optional)</label>
                <input type="text" value={companyAName} onChange={(e) => setCompanyAName(e.target.value)} className="w-full px-4 py-3 bg-[#F6F6F2] border rounded-xl" placeholder="e.g., Reliance Electric" />
              </div>
              <div>
                <label className="block font-sans font-semibold text-sm mb-2">Company B Name (Optional)</label>
                <input type="text" value={companyBName} onChange={(e) => setCompanyBName(e.target.value)} className="w-full px-4 py-3 bg-[#F6F6F2] border rounded-xl" placeholder="e.g., Small Electric Co" />
              </div>
            </div>

            <div className="mt-4">
              <label className="block font-sans font-semibold text-sm mb-2">Comparison Year (Optional)</label>
              <input type="text" value={year} onChange={(e) => setYear(e.target.value)} className="w-full md:w-64 px-4 py-3 bg-[#F6F6F2] border rounded-xl" placeholder="Leave blank for latest" />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-6">
              <div className="border-2 border-dashed border-[#191919]/20 rounded-xl p-6 text-center hover:border-[#4D5324]/40 transition-colors">
                <input type="file" id="fileA" accept={SUPPORTED_EXTENSIONS.join(',')} onChange={(e) => setFileA(e.target.files[0])} className="hidden" />
                <label htmlFor="fileA" className="cursor-pointer">
                  <FileSpreadsheet size={40} className="mx-auto text-[#4D5324]/60 mb-3" />
                  <p className="font-sans font-semibold text-sm text-[#191919]">{fileA ? fileA.name : 'Upload Company A Excel'}</p>
                  <p className="text-xs text-[#191919]/40 mt-1">{SUPPORTED_EXTENSIONS.join(', ')}</p>
                </label>
              </div>

              <div className="border-2 border-dashed border-[#191919]/20 rounded-xl p-6 text-center hover:border-[#4D5324]/40 transition-colors">
                <input type="file" id="fileB" accept={SUPPORTED_EXTENSIONS.join(',')} onChange={(e) => setFileB(e.target.files[0])} className="hidden" />
                <label htmlFor="fileB" className="cursor-pointer">
                  <FileSpreadsheet size={40} className="mx-auto text-[#4D5324]/60 mb-3" />
                  <p className="font-sans font-semibold text-sm text-[#191919]">{fileB ? fileB.name : 'Upload Company B Excel'}</p>
                  <p className="text-xs text-[#191919]/40 mt-1">{SUPPORTED_EXTENSIONS.join(', ')}</p>
                </label>
              </div>
            </div>

            <div className="mt-6 flex justify-center">
              <button onClick={handleCompare} disabled={loading} className="px-8 py-3 bg-[#4D5324] text-white rounded-xl font-sans font-bold hover:bg-[#3d421e] transition-all flex items-center gap-2 disabled:opacity-50">
                {loading ? <Loader2 size={18} className="animate-spin" /> : <TrendingUp size={18} />}
                {loading ? 'Comparing...' : 'Compare Companies'}
              </button>
            </div>
          </div>

          {/* Error Display */}
          {error && (
            <div className="mt-6 p-4 bg-red-50 border border-red-200 rounded-xl flex items-start gap-3">
              <XCircle className="w-5 h-5 text-red-500 shrink-0 mt-0.5" />
              <p className="text-sm text-red-700">{error}</p>
            </div>
          )}

          {/* Results Section */}
          {result && (
            <div className="mt-8 space-y-6">
              {/* Summary Cards */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="bg-white p-6 rounded-2xl shadow-sm border text-center">
                  <p className="text-xs font-semibold text-[#191919]/40 uppercase">Company A</p>
                  <p className="font-serif text-2xl mt-1">{result.company_a.company}</p>
                  <p className="text-sm font-bold text-[#4D5324] mt-2">{result.comparison.overall.company_a_score != null ? result.comparison.overall.company_a_score.toFixed(1) : 'N/A'}</p>
                </div>
                <div className="bg-white p-6 rounded-2xl shadow-sm border text-center">
                  <p className="text-xs font-semibold text-[#191919]/40 uppercase">Company B</p>
                  <p className="font-serif text-2xl mt-1">{result.company_b.company}</p>
                  <p className="text-sm font-bold text-[#4D5324] mt-2">{result.comparison.overall.company_b_score != null ? result.comparison.overall.company_b_score.toFixed(1) : 'N/A'}</p>
                </div>
                <div className="bg-white p-6 rounded-2xl shadow-sm border text-center">
                  <p className="text-xs font-semibold text-[#191919]/40 uppercase">Winner</p>
                  <p className="font-serif text-xl mt-1">{result.comparison.overall.winner}</p>
                </div>
                <div className="bg-white p-6 rounded-2xl shadow-sm border text-center">
                  <p className="text-xs font-semibold text-[#191919]/40 uppercase">Year</p>
                  <p className="font-serif text-2xl mt-1">{result.comparison.year}</p>
                </div>
              </div>

              {/* Ratio Table */}
              <div className="bg-white rounded-2xl shadow-sm border overflow-hidden">
                <div className="p-4 border-b bg-[#F6F6F2]">
                  <h3 className="font-serif text-lg">Ratio Comparison</h3>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[700px]">
                    <thead>
                      <tr className="bg-[#F6F6F2] text-left">
                        <th className="px-4 py-3 text-xs font-semibold uppercase">Ratio</th>
                        <th className="px-4 py-3 text-xs font-semibold uppercase">{result.company_a.company}</th>
                        <th className="px-4 py-3 text-xs font-semibold uppercase">{result.company_b.company}</th>
                        <th className="px-4 py-3 text-xs font-semibold uppercase">Difference</th>
                        <th className="px-4 py-3 text-xs font-semibold uppercase">Normalized A</th>
                        <th className="px-4 py-3 text-xs font-semibold uppercase">Normalized B</th>
                        <th className="px-4 py-3 text-xs font-semibold uppercase">Better</th>
                      </tr>
                    </thead>
                    <tbody>
                      {result.comparison.metrics.map((metric, idx) => (
                        <tr key={idx} className="border-t">
                          <td className="px-4 py-2 text-sm font-semibold">{metric.label || metric.metric}</td>
                          <td className="px-4 py-2 text-sm">{formatValue(metric.company_a_value, metric.metric)}</td>
                          <td className="px-4 py-2 text-sm">{formatValue(metric.company_b_value, metric.metric)}</td>
                          <td className="px-4 py-2 text-sm">{formatValue(metric.difference_a_minus_b, metric.metric)}</td>
                          <td className="px-4 py-2 text-sm">{metric.company_a_score != null ? metric.company_a_score.toFixed(1) : 'N/A'}</td>
                          <td className="px-4 py-2 text-sm">{metric.company_b_score != null ? metric.company_b_score.toFixed(1) : 'N/A'}</td>
                          <td className="px-4 py-2 text-sm font-semibold text-[#4D5324]">{metric.winner}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Data notes (ratios that could not be calculated, and why) */}
              {result.comparison.warnings?.length > 0 && (
                <div className="bg-white rounded-2xl shadow-sm border p-6">
                  <h3 className="font-serif text-lg mb-2">Data Notes</h3>
                  <ul className="list-disc pl-5 space-y-1 text-sm text-[#191919]/70">
                    {result.comparison.warnings.map((warning) => (
                      <li key={warning}>{warning}</li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Visualizations */}
              {visualizations.length > 0 && (
                <div className="bg-white rounded-2xl shadow-sm border p-6">
                  <h3 className="font-serif text-lg mb-4">Visual Analysis</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {visualizations.map(({ key, src }) => (
                      <div key={key} className="border rounded-xl p-4">
                        <img src={src} alt={key} className="w-full h-auto rounded-lg" />
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

    </>
  );
};

export default CorporateComparisonPage;