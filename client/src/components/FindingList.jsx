import FixSnippet from './FixSnippet';

const SEV_STYLE = {
  critical: 'bg-red-100 text-red-800 border-red-200 dark:bg-red-950/60 dark:text-red-300 dark:border-red-800',
  high: 'bg-orange-100 text-orange-800 border-orange-200 dark:bg-orange-950/60 dark:text-orange-300 dark:border-orange-800',
  medium: 'bg-amber-100 text-amber-800 border-amber-200 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-800',
  low: 'bg-blue-100 text-blue-800 border-blue-200 dark:bg-blue-950/60 dark:text-blue-300 dark:border-blue-800'
};

export default function FindingList({ findings = [] }) {
  if (findings.length === 0) {
    return (
      <div className="bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 rounded-xl p-6 text-emerald-800 dark:text-emerald-200 text-sm">
        No security header misconfigurations were found for the evaluated controls.
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {findings.map((finding, idx) => (
        <div
          key={`${finding.id}-${idx}`}
          className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-5 shadow-sm"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <span
                className={`px-2.5 py-0.5 rounded-full text-xs font-semibold uppercase border ${
                  SEV_STYLE[finding.severity] || 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300'
                }`}
              >
                {finding.severity}
              </span>
              <h4 className="font-semibold text-slate-900 dark:text-slate-100">{finding.title}</h4>
            </div>
            <span className="text-xs font-mono text-slate-500 dark:text-slate-400">{finding.header}</span>
          </div>

          <div className="mt-3 text-xs font-mono bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded p-2.5 text-slate-700 dark:text-slate-300 break-all">
            Evidence: {String(finding.evidence || '(missing)')}
          </div>

          <p className="mt-3 text-sm text-slate-600 dark:text-slate-300">
            <strong className="text-slate-800 dark:text-slate-100">Why it matters:</strong> {finding.why}
          </p>
          <p className="mt-1.5 text-sm text-emerald-800 dark:text-emerald-300">
            <strong className="text-emerald-900 dark:text-emerald-200">Recommended fix:</strong> {finding.fix}
          </p>

          {finding.snippets && <FixSnippet snippets={finding.snippets} />}
        </div>
      ))}
    </div>
  );
}
