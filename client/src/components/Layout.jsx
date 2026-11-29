import { Link, NavLink, useNavigate } from 'react-router-dom';
import { ShieldCheck, LogOut, Menu, X } from 'lucide-react';
import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import ThemeToggle from './ThemeToggle';

export default function Layout({ children }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const navClass = ({ isActive }) =>
    `px-3 py-1.5 rounded-md text-sm font-medium transition ${
      isActive
        ? 'bg-slate-900 text-white dark:bg-emerald-600 dark:text-white'
        : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-white'
    }`;

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100">
      <header className="bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2 font-bold text-slate-900 dark:text-slate-100 text-lg">
            <ShieldCheck className="w-6 h-6 text-emerald-600" />
            <span>HeaderGuard</span>
            <span className="text-xs font-semibold px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
              H-HSHAF
            </span>
          </Link>

          <nav className="hidden lg:flex items-center gap-1">
            <NavLink to="/" className={navClass} end>
              Scan
            </NavLink>
            <NavLink to="/learn" className={navClass}>
              Learn
            </NavLink>
            <NavLink to="/csp-builder" className={navClass}>
              CSP Builder
            </NavLink>
            <NavLink to="/about" className={navClass}>
              About
            </NavLink>
            {user && (
              <>
                <NavLink to="/history" className={navClass}>
                  History
                </NavLink>
                <NavLink to="/compare" className={navClass}>
                  Compare
                </NavLink>
                <NavLink to="/monitoring" className={navClass}>
                  Monitoring
                </NavLink>
              </>
            )}
            {(user?.role === 'analyst' || user?.role === 'admin') && (
              <>
                <NavLink to="/batches" className={navClass}>
                  Batches
                </NavLink>
                <NavLink to="/labels" className={navClass}>
                  Label Tool
                </NavLink>
              </>
            )}
            {user?.role === 'admin' && (
              <NavLink to="/models" className={navClass}>
                Model Lab
              </NavLink>
            )}
          </nav>

          <div className="hidden lg:flex items-center gap-3">
            <ThemeToggle />
            {user ? (
              <>
                <span className="text-xs text-slate-600 dark:text-slate-300">
                  {user.name}{' '}
                  <span className="uppercase font-semibold px-1.5 py-0.5 rounded bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300">
                    {user.role}
                  </span>
                </span>
                <button
                  onClick={handleLogout}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  <LogOut className="w-4 h-4" /> Logout
                </button>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  className="px-3 py-1.5 rounded-md text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  Login
                </Link>
                <Link
                  to="/register"
                  className="px-3 py-1.5 rounded-md text-sm font-medium bg-slate-900 dark:bg-emerald-600 text-white hover:bg-slate-800 dark:hover:bg-emerald-700"
                >
                  Register
                </Link>
              </>
            )}
          </div>

          <div className="flex lg:hidden items-center gap-2">
            <ThemeToggle />
            <button
              className="p-2 rounded-md text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
              onClick={() => setOpen((o) => !o)}
              aria-label="Toggle menu"
            >
              {open ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {open && (
          <div className="lg:hidden border-t border-slate-200 dark:border-slate-800 px-4 py-3 flex flex-col gap-2 bg-white dark:bg-slate-900">
            <NavLink to="/" className={navClass} onClick={() => setOpen(false)} end>
              Scan
            </NavLink>
            <NavLink to="/learn" className={navClass} onClick={() => setOpen(false)}>
              Learn
            </NavLink>
            <NavLink to="/csp-builder" className={navClass} onClick={() => setOpen(false)}>
              CSP Builder
            </NavLink>
            <NavLink to="/about" className={navClass} onClick={() => setOpen(false)}>
              About
            </NavLink>
            {user && (
              <>
                <NavLink to="/history" className={navClass} onClick={() => setOpen(false)}>
                  History
                </NavLink>
                <NavLink to="/compare" className={navClass} onClick={() => setOpen(false)}>
                  Compare
                </NavLink>
                <NavLink to="/monitoring" className={navClass} onClick={() => setOpen(false)}>
                  Monitoring
                </NavLink>
              </>
            )}
            {(user?.role === 'analyst' || user?.role === 'admin') && (
              <>
                <NavLink to="/batches" className={navClass} onClick={() => setOpen(false)}>
                  Batches
                </NavLink>
                <NavLink to="/labels" className={navClass} onClick={() => setOpen(false)}>
                  Label Tool
                </NavLink>
              </>
            )}
            {user?.role === 'admin' && (
              <NavLink to="/models" className={navClass} onClick={() => setOpen(false)}>
                Model Lab
              </NavLink>
            )}
            {user ? (
              <button
                onClick={handleLogout}
                className="text-left px-3 py-1.5 text-sm font-medium text-red-600 dark:text-red-400"
              >
                Logout ({user.name})
              </button>
            ) : (
              <Link to="/login" onClick={() => setOpen(false)} className="px-3 py-1.5 text-sm font-medium text-slate-700 dark:text-slate-200">
                Login / Register
              </Link>
            )}
          </div>
        )}
      </header>

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">{children}</main>

      <footer className="border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 py-4 text-center text-xs text-slate-500 dark:text-slate-400">
        HeaderGuard (H-HSHAF) — Passive HTTP Security Header Analyzer. Header scores do not replace a
        full application security assessment.
      </footer>
    </div>
  );
}
