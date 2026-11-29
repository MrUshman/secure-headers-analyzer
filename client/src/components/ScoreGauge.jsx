import RiskBadge from './RiskBadge';
import { getLetterGrade } from '../utils/grade';

export default function ScoreGauge({ score = 0, riskIndex = 100, riskClass = 'critical' }) {
  const clamped = Math.max(0, Math.min(100, Number(score) || 0));
  const radius = 58;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (clamped / 100) * circumference;
  const gradeInfo = getLetterGrade(clamped);

  return (
    <div className="flex flex-col items-center justify-center p-6 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm">
      <div className="relative w-40 h-40 flex items-center justify-center">
        <svg className="w-40 h-40 -rotate-90" viewBox="0 0 140 140">
          <circle
            cx="70"
            cy="70"
            r={radius}
            fill="none"
            className="stroke-slate-200 dark:stroke-slate-800"
            strokeWidth="12"
          />
          <circle
            cx="70"
            cy="70"
            r={radius}
            fill="none"
            stroke={gradeInfo.color}
            strokeWidth="12"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            className="transition-all duration-700"
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-4xl font-extrabold text-slate-900 dark:text-slate-100 leading-none">
            {gradeInfo.grade}
          </span>
          <span className="text-sm font-bold text-slate-600 dark:text-slate-300 mt-1">
            {clamped}/100
          </span>
        </div>
      </div>
      <div className="mt-3 flex flex-col items-center gap-1.5">
        <RiskBadge riskClass={riskClass} size="lg" />
        <p className="text-xs font-medium text-slate-600 dark:text-slate-300">{gradeInfo.label}</p>
        <p className="text-xs text-slate-500 dark:text-slate-400">
          Risk Index (R = 100 - S): {riskIndex}
        </p>
      </div>
    </div>
  );
}
