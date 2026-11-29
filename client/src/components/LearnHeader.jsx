import { Link } from 'react-router-dom';
import { BookOpen, ArrowRight } from 'lucide-react';

export default function LearnHeader() {
  return (
    <div className="mt-4 p-4 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 flex flex-wrap items-center justify-between gap-3">
      <div className="flex items-center gap-2.5">
        <BookOpen className="w-5 h-5 text-emerald-700 dark:text-emerald-400 shrink-0" />
        <div>
          <div className="text-sm font-semibold text-emerald-950 dark:text-emerald-200">
            Want to understand each header&apos;s threat model?
          </div>
          <div className="text-xs text-emerald-800 dark:text-emerald-300">
            Browse the Learn Hub for OWASP/MDN recommendations, Nginx, Apache, and Cloudflare examples.
          </div>
        </div>
      </div>
      <Link
        to="/learn"
        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-emerald-700 text-white text-xs font-semibold hover:bg-emerald-800"
      >
        Open Learn Hub <ArrowRight className="w-3.5 h-3.5" />
      </Link>
    </div>
  );
}
