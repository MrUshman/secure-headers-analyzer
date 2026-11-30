import { Link } from 'react-router-dom';
import { BookOpen, ArrowRight } from 'lucide-react';

export default function LearnHeader() {
  return (
    <div className="mt-5 p-4 rounded-xl bg-gradient-to-r from-emerald-50 to-teal-50 dark:from-emerald-950/40 dark:to-teal-950/30 border border-emerald-200/80 dark:border-emerald-800/70 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
      <div className="flex items-start sm:items-center gap-3">
        <span className="p-2 rounded-lg bg-white dark:bg-slate-900 border border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-400 shrink-0">
          <BookOpen className="w-4 h-4" />
        </span>
        <div>
          <div className="text-sm font-semibold text-emerald-950 dark:text-emerald-200">
            Want to understand each header&apos;s threat model?
          </div>
          <div className="text-xs text-emerald-800 dark:text-emerald-300/90 mt-0.5">
            Browse the Learn Hub for OWASP/MDN recommendations, Nginx, Apache, and Cloudflare examples.
          </div>
        </div>
      </div>
      <Link
        to="/learn"
        className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold shrink-0 transition"
      >
        Open Learn Hub <ArrowRight className="w-3.5 h-3.5" />
      </Link>
    </div>
  );
}
