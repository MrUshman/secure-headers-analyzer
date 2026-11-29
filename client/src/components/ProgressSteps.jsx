import { CheckCircle2, Loader2 } from 'lucide-react';

const STEPS = [
  { key: 'connecting', label: 'Connecting' },
  { key: 'fetching', label: 'Fetching headers' },
  { key: 'analyzing', label: 'Analyzing' },
  { key: 'scoring', label: 'Scoring' }
];

const ORDER = ['queued', 'connecting', 'fetching', 'analyzing', 'scoring', 'done'];

export default function ProgressSteps({ currentStep = 'queued' }) {
  const currentIdx = ORDER.indexOf(currentStep);

  return (
    <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-6 shadow-sm">
      <h3 className="text-sm font-semibold text-slate-700 dark:text-slate-200 mb-4">Scan Progress</h3>
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {STEPS.map((step) => {
          const stepIdx = ORDER.indexOf(step.key);
          const done = currentIdx > stepIdx || currentStep === 'done';
          const active = currentStep === step.key;

          return (
            <div
              key={step.key}
              className={`flex items-center gap-2.5 p-3 rounded-lg border ${
                done
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-800 dark:bg-emerald-950/50 dark:border-emerald-800 dark:text-emerald-300'
                  : active
                    ? 'bg-blue-50 border-blue-200 text-blue-800 dark:bg-blue-950/50 dark:border-blue-800 dark:text-blue-300'
                    : 'bg-slate-50 border-slate-200 text-slate-500 dark:bg-slate-800/60 dark:border-slate-700 dark:text-slate-400'
              }`}
            >
              {done ? (
                <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0" />
              ) : active ? (
                <Loader2 className="w-5 h-5 text-blue-600 dark:text-blue-400 animate-spin shrink-0" />
              ) : (
                <span className="w-5 h-5 rounded-full border-2 border-slate-300 dark:border-slate-600 shrink-0" />
              )}
              <span className="text-sm font-medium">{step.label}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
