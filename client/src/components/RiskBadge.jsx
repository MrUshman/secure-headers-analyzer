const STYLES = {
  low: 'bg-emerald-100 text-emerald-800 border-emerald-200 dark:bg-emerald-950/70 dark:text-emerald-300 dark:border-emerald-800',
  moderate: 'bg-amber-100 text-amber-800 border-amber-200 dark:bg-amber-950/70 dark:text-amber-300 dark:border-amber-800',
  high: 'bg-orange-100 text-orange-800 border-orange-200 dark:bg-orange-950/70 dark:text-orange-300 dark:border-orange-800',
  critical: 'bg-red-100 text-red-800 border-red-200 dark:bg-red-950/70 dark:text-red-300 dark:border-red-800'
};

export default function RiskBadge({ riskClass, size = 'md' }) {
  const key = String(riskClass || 'moderate').toLowerCase();
  const cls =
    STYLES[key] ||
    'bg-slate-100 text-slate-700 border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700';
  const padding = size === 'lg' ? 'px-3.5 py-1 text-xs sm:text-sm' : 'px-2.5 py-0.5 text-[11px]';

  return (
    <span
      className={`inline-flex items-center font-bold uppercase tracking-wide rounded-full border whitespace-nowrap ${cls} ${padding}`}
    >
      {key} Risk
    </span>
  );
}
