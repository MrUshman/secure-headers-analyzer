function statusMeta(q) {
  if (q === null || q === undefined) {
    return { label: 'Not Applicable', cls: 'bg-slate-100 text-slate-600 border-slate-200' };
  }
  if (q >= 0.99) {
    return { label: 'Present (Strong)', cls: 'bg-emerald-100 text-emerald-800 border-emerald-200' };
  }
  if (q > 0) {
    return { label: 'Weak / Partial', cls: 'bg-amber-100 text-amber-800 border-amber-200' };
  }
  return { label: 'Missing / Fail', cls: 'bg-red-100 text-red-800 border-red-200' };
}

export default function HeaderCard({ title, quality, rawValue, notes }) {
  const meta = statusMeta(quality);

  return (
    <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm flex flex-col justify-between gap-3">
      <div className="flex items-start justify-between gap-2">
        <h4 className="font-semibold text-slate-900 text-sm">{title}</h4>
        <span className={`px-2 py-0.5 rounded-full text-xs font-semibold border shrink-0 ${meta.cls}`}>
          {meta.label}
        </span>
      </div>

      {/* Render raw untrusted header value strictly as plain text (never dangerouslySetInnerHTML) */}
      <div className="bg-slate-50 border border-slate-200 rounded-md p-2.5 text-xs font-mono text-slate-700 break-all max-h-28 overflow-y-auto">
        {rawValue ? String(rawValue) : '(header not returned)'}
      </div>

      <div className="flex items-center justify-between text-xs text-slate-500">
        <span>Quality (q): {quality === null || quality === undefined ? 'N/A' : quality}</span>
        {notes && <span className="truncate ml-2">{notes}</span>}
      </div>
    </div>
  );
}
