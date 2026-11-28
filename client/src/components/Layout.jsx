import { Link, NavLink, useNavigate } from 'react-router-dom';
import { ShieldCheck, LogOut, Menu, X } from 'lucide-react';
import { useState } from 'react';
import { useAuth } from '../context/AuthContext';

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
      isActive ? 'bg-slate-900 text-white' : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
    }`;

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <header className="bg-white border-b border-slate-200 sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2 font-bold text-slate-900 text-lg">
            <ShieldCheck className="w-6 h-6 text-emerald-600" />
            <span>HeaderGuard</span>
            <span className="text-xs font-semibold px-2 py-0.5 rounded bg-slate-100 text-slate-600">
              H-HSHAF
            </span>
          </Link>

          <nav className="hidden md:flex items-center gap-1">
            <NavLink to="/" className={navClass} end>
              Scan
            </NavLink>
            {user && (
              <>
                <NavLink to="/history" className={navClass}>
                  History
                </NavLink>
                <NavLink to="/compare" className={navClass}>
                  Compare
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

          <div className="hidden md:flex items-center gap-3">
            {user ? (
              <>
                <span className="text-xs text-slate-600">
                  {user.name}{' '}
                  <span className="uppercase font-semibold px-1.5 py-0.5 rounded bg-emerald-50 text-emerald-700">
                    {user.role}
                  </span>
                </span>
                <button
                  onClick={handleLogout}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-sm font-medium text-slate-700 hover:bg-slate-100"
                >
                  <LogOut className="w-4 h-4" /> Logout
                </button>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  className="px-3 py-1.5 rounded-md text-sm font-medium text-slate-700 hover:bg-slate-100"
                >
                  Login
                </Link>
                <Link
                  to="/register"
                  className="px-3 py-1.5 rounded-md text-sm font-medium bg-slate-900 text-white hover:bg-slate-800"
                >
                  Register
                </Link>
              </>
            )}
          </div>

          <button
            className="md:hidden p-2 rounded-md text-slate-600 hover:bg-slate-100"
            onClick={() => setOpen((o) => !o)}
            aria-label="Toggle menu"
          >
            {open ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>

        {open && (
          <div className="md:hidden border-t border-slate-200 px-4 py-3 flex flex-col gap-2 bg-white">
            <NavLink to="/" className={navClass} onClick={() => setOpen(false)} end>
              Scan
            </NavLink>
            {user && (
              <>
                <NavLink to="/history" className={navClass} onClick={() => setOpen(false)}>
                  History
                </NavLink>
                <NavLink to="/compare" className={navClass} onClick={() => setOpen(false)}>
                  Compare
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
                className="text-left px-3 py-1.5 text-sm font-medium text-red-600"
              >
                Logout ({user.name})
              </button>
            ) : (
              <Link to="/login" className="px-3 py-1.5 text-sm font-medium text-slate-700">
                Login / Register
              </Link>
            )}
          </div>
        )}
      </header>

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">{children}</main>

      <footer className="border-t border-slate-200 bg-white py-4 text-center text-xs text-slate-500">
        HeaderGuard (H-HSHAF) — Passive HTTP Security Header Analyzer. Header scores do not replace a
        full application security assessment.
      </footer>
    </div>
  );
}
