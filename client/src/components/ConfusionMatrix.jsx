const LABELS = ['Low', 'Mod', 'High', 'Crit'];

export default function ConfusionMatrix({ title, matrix }) {
  if (!Array.isArray(matrix) || matrix.length === 0) return null;

  return (
    <div className="bg-white rounded-xl border border-slate-200 p-4">
      <h4 className="text-sm font-semibold text-slate-800 mb-3">{title}</h4>
      <div className="overflow-x-auto">
        <table className="text-xs text-center border-collapse w-full">
          <thead>
            <tr>
              <th className="p-1.5 text-slate-500">True \ Pred</th>
              {LABELS.map((l) => (
                <th key={l} className="p-1.5 font-semibold text-slate-700">
                  {l}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {matrix.map((row, rIdx) => (
              <tr key={rIdx}>
                <td className="p-1.5 font-semibold text-slate-700">{LABELS[rIdx] || rIdx}</td>
                {row.map((val, cIdx) => (
                  <td
                    key={cIdx}
                    className={`p-2 border border-slate-200 font-mono ${
                      rIdx === cIdx ? 'bg-emerald-50 font-bold text-emerald-900' : 'bg-slate-50'
                    }`}
                  >
                    {val}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
