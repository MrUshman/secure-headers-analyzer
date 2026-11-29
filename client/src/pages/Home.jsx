import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useMutation, useQuery } from '@tanstack/react-query';
import { Shield, Lock, ArrowRight, AlertTriangle } from 'lucide-react';
import { scanApi } from '../api/endpoints';
import RiskBadge from '../components/RiskBadge';
import LearnHeader from '../components/LearnHeader';
import { getLetterGrade } from '../utils/grade';

const HEADER_EXPLANATIONS = [
  { name: 'Content-Security-Policy (25%)', desc: 'Restricts script, style, and frame sources to mitigate XSS and data injection.' },
  { name: 'Strict-Transport-Security (20%)', desc: 'Enforces HTTPS connections and prevents SSL-stripping downgrade attacks.' },
  { name: 'HTTP -> HTTPS Redirect (13%)', desc: 'Ensures plaintext port 80 requests upgrade permanently (301/308) to HTTPS.' },
  { name: 'X-Frame-Options / frame-ancestors (8%)', desc: 'Prevents clickjacking by controlling iframe embedding.' },
  { name: 'X-Content-Type-Options (8%)', desc: 'Stops MIME-type sniffing with nosniff.' },
  { name: 'Referrer-Policy (8%)', desc: 'Limits sensitive URL leakage across origins.' },
  { name: 'Permissions-Policy (8%)', desc: 'Restricts camera, microphone, geolocation, and other powerful APIs.' },
  { name: 'COOP & CORP (10%)', desc: 'Isolates browsing contexts and protects cross-origin resources.' }
];

export default function Home() {
  const navigate = useNavigate();
  const [url, setUrl] = useState('');
  const [authorized, setAuthorized] = useState(false);
  const [multiPage, setMultiPage] = useState(false);
  const [hasLoginForm, setHasLoginForm] = useState(false);
  const [coopApplicable, setCoopApplicable] = useState(true);
  const [corpApplicable, setCorpApplicable] = useState(true);
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const recentQuery = useQuery({
    queryKey: ['recent-scans'],
    queryFn: scanApi.recent
  });

  const scanMutation = useMutation({
    mutationFn: scanApi.create,
    onSuccess: (data) => {
      navigate(`/scans/${data.scanId}`);
    },
    onError: (err) => {
      setErrorMsg(err.response?.data?.error || 'Failed to start scan');
    }
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    setErrorMsg('');
    if (!authorized) {
      setErrorMsg('You must confirm authorization to scan this site.');
      return;
    }

    scanMutation.mutate({
      url: url.trim(),
      authorized: true,
      endpoints: multiPage ? ['/', '/login', '/about', '/nonexistent-404'] : ['/'],
      hasLoginForm,
      applicability: { coop: coopApplicable, corp: corpApplicable }
    });
  };

  return (
    <div className="space-y-10">
      <section className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 sm:p-10 shadow-sm">
        <div className="max-w-3xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 text-xs font-semibold mb-4">
            <Shield className="w-4 h-4" /> H-HSHAF Security Header Analyzer
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-slate-100 tracking-tight">
            Audit HTTP Security Headers with Evidence & Exact Fixes
          </h1>
          <p className="mt-3 text-slate-600 dark:text-slate-300 text-base">
            Enter a target URL to safely inspect its HTTP response headers, compute a 0–100 RBSA
            score and risk level, and generate copy-paste server configurations.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="mt-8 space-y-4 max-w-3xl">
          {errorMsg && (
            <div className="p-3 rounded-lg bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-800 text-sm text-red-700 dark:text-red-300 flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          <div className="flex flex-col sm:flex-row gap-3">
            <input
              type="url"
              required
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="https://example.com"
              className="flex-1 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 px-4 py-3 text-sm focus:ring-2 focus:ring-emerald-500 focus:outline-none"
            />
            <button
              type="submit"
              disabled={scanMutation.isPending}
              className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-slate-900 dark:bg-emerald-600 text-white font-semibold text-sm hover:bg-slate-800 dark:hover:bg-emerald-700 disabled:opacity-50"
            >
              {scanMutation.isPending ? 'Queuing...' : 'Scan Headers'}
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <label className="flex items-start gap-2.5 text-sm text-slate-700 dark:text-slate-300 cursor-pointer">
            <input
              type="checkbox"
              checked={authorized}
              onChange={(e) => setAuthorized(e.target.checked)}
              className="mt-1 rounded border-slate-300 dark:border-slate-700 text-emerald-600 focus:ring-emerald-500"
            />
            <span>
              I confirm that <strong>I am authorized to scan this site</strong> and understand
              HeaderGuard performs passive HTTP header checks only.
            </span>
          </label>

          <div>
            <button
              type="button"
              onClick={() => setShowAdvanced((s) => !s)}
              className="text-xs font-semibold text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200 underline"
            >
              {showAdvanced ? 'Hide advanced scan options' : 'Show advanced scan options'}
            </button>

            {showAdvanced && (
              <div className="mt-3 p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs text-slate-700 dark:text-slate-300">
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={multiPage}
                    onChange={(e) => setMultiPage(e.target.checked)}
                  />
                  Multi-page consistency check (/, /login, /about, 404)
                </label>
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={hasLoginForm}
                    onChange={(e) => setHasLoginForm(e.target.checked)}
                  />
                  Site includes login / authentication form
                </label>
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={coopApplicable}
                    onChange={(e) => setCoopApplicable(e.target.checked)}
                  />
                  COOP applicable to this app
                </label>
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={corpApplicable}
                    onChange={(e) => setCorpApplicable(e.target.checked)}
                  />
                  CORP applicable to this app
                </label>
              </div>
            )}
          </div>
        </form>
      </section>

      <section className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-6 shadow-sm">
          <div className="flex items-center gap-2 mb-4">
            <Lock className="w-5 h-5 text-emerald-600" />
            <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">Evaluated Security Headers</h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {HEADER_EXPLANATIONS.map((h) => (
              <div key={h.name} className="p-3 rounded-lg bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700">
                <div className="font-semibold text-xs text-slate-900 dark:text-slate-100">{h.name}</div>
                <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">{h.desc}</p>
              </div>
            ))}
          </div>
          <LearnHeader />
        </div>

        <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-6 shadow-sm">
          <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100 mb-4">Recent Scans</h2>
          {recentQuery.isLoading ? (
            <p className="text-sm text-slate-500 dark:text-slate-400">Loading recent scans...</p>
          ) : (recentQuery.data?.items || []).length === 0 ? (
            <p className="text-sm text-slate-500 dark:text-slate-400">No completed scans yet. Start one above!</p>
          ) : (
            <ul className="space-y-3">
              {recentQuery.data.items.map((item) => (
                <li key={item.id}>
                  <Link
                    to={`/scans/${item.id}`}
                    className="block p-3 rounded-lg border border-slate-200 dark:border-slate-700 hover:border-slate-400 dark:hover:border-slate-500 transition"
                  >
                    <div className="text-sm font-medium text-slate-900 dark:text-slate-100 truncate">{item.url}</div>
                    <div className="mt-1.5 flex items-center justify-between gap-2">
                      <span className="text-xs font-bold text-slate-700 dark:text-slate-200 flex items-center gap-1.5">
                        {typeof item.score === 'number' && (
                          <span className={`px-1.5 py-0.5 rounded border text-[11px] font-bold ${getLetterGrade(item.score).badgeClass}`}>
                            {getLetterGrade(item.score).grade}
                          </span>
                        )}
                        Score: {item.score ?? '-'}/100
                      </span>
                      <RiskBadge riskClass={item.riskClass} />
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>
    </div>
  );
}
