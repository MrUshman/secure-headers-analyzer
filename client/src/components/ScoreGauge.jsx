import RiskBadge from './RiskBadge';

function strokeColor(score) {
  if (score >= 76) return '#10b981';
  if (score >= 51) return '#f59e0b';
  if (score >= 26) return '#f97316';
  return '#ef4444';
}

export default function ScoreGauge({ score = 0, riskIndex = 100, riskClass = 'critical' }) {
  const clamped = Math.max(0, Math.min(100, Number(score) || 0));
  const radius = 58;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (clamped / 100) * circumference;

  return (
    <div className="flex flex-col items-center justify-center p-6 bg-white rounded-xl border border-slate-200 shadow-sm">
      <div className="relative w-40 h-40 flex items-center justify-center">
        <svg className="w-40 h-40 -rotate-90" viewBox="0 0 140 140">
          <circle
            cx="70"
            cy="70"
            r={radius}
            fill="none"
            stroke="#e2e8f0"
            strokeWidth="12"
          />
          <circle
            cx="70"
            cy="70"
            r={radius}
            fill="none"
            stroke={strokeColor(clamped)}
            strokeWidth="12"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            className="transition-all duration-700"
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-4xl font-extrabold text-slate-900">{clamped}</span>
          <span className="text-xs font-medium text-slate-500">out of 100</span>
        </div>
      </div>
      <div className="mt-3 flex flex-col items-center gap-1.5">
        <RiskBadge riskClass={riskClass} size="lg" />
        <p className="text-xs text-slate-500">Risk Index (R = 100 - S): {riskIndex}</p>
      </div>
    </div>
  );
}
