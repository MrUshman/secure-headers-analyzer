import RiskBadge from './RiskBadge';

export default function DiffView({ comparison }) {
  if (!comparison) return null;
  const { scanA, scanB, scoreDelta, diff } = comparison;

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white rounded-xl border border-slate-200 p-4">
          <div className="text-xs text-slate-500">Baseline Scan (A)</div>
          <div className="font-semibold text-slate-900 truncate mt-1">{scanA.url}</div>
          <div className="mt-2 flex items-center gap-2">
            <span className="text-2xl font-bold">{scanA.score ?? '-'}</span>
            <RiskBadge riskClass={scanA.riskClass} />
          </div>
          <div className="text-xs text-slate-400 mt-1">
            {new Date(scanA.createdAt).toLocaleString()}
          </div>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 p-4 flex flex-col items-center justify-center">
          <div className="text-xs uppercase font-semibold text-slate-500">Score Change</div>
          <div
            className={`text-3xl font-extrabold mt-1 ${
              scoreDelta > 0
                ? 'text-emerald-600'
                : scoreDelta < 0
                  ? 'text-red-600'
                  : 'text-slate-600'
            }`}
          >
            {scoreDelta > 0 ? `+${scoreDelta}` : scoreDelta}
          </div>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 p-4">
          <div className="text-xs text-slate-500">Target Scan (B)</div>
          <div className="font-semibold text-slate-900 truncate mt-1">{scanB.url}</div>
          <div className="mt-2 flex items-center gap-2">
            <span className="text-2xl font-bold">{scanB.score ?? '-'}</span>
            <RiskBadge riskClass={scanB.riskClass} />
          </div>
          <div className="text-xs text-slate-400 mt-1">
            {new Date(scanB.createdAt).toLocaleString()}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white rounded-xl border border-emerald-200 p-4">
          <h4 className="font-semibold text-emerald-800 text-sm mb-2">
            Headers Added ({diff.added.length})
          </h4>
          {diff.added.length === 0 ? (
            <p className="text-xs text-slate-500">None</p>
          ) : (
            <ul className="space-y-2 text-xs font-mono">
              {diff.added.map((item) => (
                <li key={item.header} className="bg-emerald-50 p-2 rounded break-all">
                  <strong>{item.header}:</strong> {String(item.value)}
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="bg-white rounded-xl border border-red-200 p-4">
          <h4 className="font-semibold text-red-800 text-sm mb-2">
            Headers Removed ({diff.removed.length})
          </h4>
          {diff.removed.length === 0 ? (
            <p className="text-xs text-slate-500">None</p>
          ) : (
            <ul className="space-y-2 text-xs font-mono">
              {diff.removed.map((item) => (
                <li key={item.header} className="bg-red-50 p-2 rounded break-all">
                  <strong>{item.header}:</strong> {String(item.value)}
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="bg-white rounded-xl border border-amber-200 p-4">
          <h4 className="font-semibold text-amber-800 text-sm mb-2">
            Headers Changed ({diff.changed.length})
          </h4>
          {diff.changed.length === 0 ? (
            <p className="text-xs text-slate-500">None</p>
          ) : (
            <ul className="space-y-2 text-xs font-mono">
              {diff.changed.map((item) => (
                <li key={item.header} className="bg-amber-50 p-2 rounded break-all space-y-1">
                  <div className="font-bold">{item.header}</div>
                  <div className="text-red-700">- {String(item.before)}</div>
                  <div className="text-emerald-700">+ {String(item.after)}</div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
