import FixSnippet from './FixSnippet';

const SEV_STYLE = {
  critical: 'bg-red-100 text-red-800 border-red-200',
  high: 'bg-orange-100 text-orange-800 border-orange-200',
  medium: 'bg-amber-100 text-amber-800 border-amber-200',
  low: 'bg-blue-100 text-blue-800 border-blue-200'
};

export default function FindingList({ findings = [] }) {
  if (findings.length === 0) {
    return (
      <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-6 text-emerald-800 text-sm">
        No security header misconfigurations were found for the evaluated controls.
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {findings.map((finding, idx) => (
        <div
          key={`${finding.id}-${idx}`}
          className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <span
                className={`px-2.5 py-0.5 rounded-full text-xs font-semibold uppercase border ${
                  SEV_STYLE[finding.severity] || 'bg-slate-100 text-slate-700'
                }`}
              >
                {finding.severity}
              </span>
              <h4 className="font-semibold text-slate-900">{finding.title}</h4>
            </div>
            <span className="text-xs font-mono text-slate-500">{finding.header}</span>
          </div>

          <div className="mt-3 text-xs font-mono bg-slate-50 border border-slate-200 rounded p-2.5 text-slate-700 break-all">
            Evidence: {String(finding.evidence || '(missing)')}
          </div>

          <p className="mt-3 text-sm text-slate-600">
            <strong className="text-slate-800">Why it matters:</strong> {finding.why}
          </p>
          <p className="mt-1.5 text-sm text-emerald-800">
            <strong className="text-emerald-900">Recommended fix:</strong> {finding.fix}
          </p>

          {finding.snippets && <FixSnippet snippets={finding.snippets} />}
        </div>
      ))}
    </div>
  );
}
