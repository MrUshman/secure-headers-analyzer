import { createContext, useContext, useEffect, useState } from 'react';
import { authApi } from '../api/endpoints';

const AuthContext = createContext(null);

function readStoredUser() {
  try {
    const token = localStorage.getItem('hg_token');
    const saved = localStorage.getItem('hg_user');
    if (!token || !saved) return null;
    return JSON.parse(saved);
  } catch {
    return null;
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(readStoredUser);
  const [checkingAuth, setCheckingAuth] = useState(() => Boolean(readStoredUser()));

  const persistSession = (data) => {
    localStorage.setItem('hg_token', data.token);
    localStorage.setItem('hg_refresh_token', data.refreshToken);
    localStorage.setItem('hg_user', JSON.stringify(data.user));
    setUser(data.user);
    setCheckingAuth(false);
  };

  const logout = () => {
    localStorage.removeItem('hg_token');
    localStorage.removeItem('hg_refresh_token');
    localStorage.removeItem('hg_user');
    setUser(null);
    setCheckingAuth(false);
  };

  useEffect(() => {
    let cancelled = false;
    const token = localStorage.getItem('hg_token');
    if (!token) {
      setCheckingAuth(false);
      return undefined;
    }

    authApi
      .me()
      .then((res) => {
        if (cancelled) return;
        if (res?.user) {
          localStorage.setItem('hg_user', JSON.stringify(res.user));
          setUser(res.user);
        } else {
          logout();
        }
      })
      .catch((err) => {
        if (cancelled) return;
        if (err?.response?.status === 401) {
          logout();
        }
      })
      .finally(() => {
        if (!cancelled) setCheckingAuth(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const login = async (credentials) => {
    const data = await authApi.login(credentials);
    persistSession(data);
    return data.user;
  };

  const register = async (payload) => {
    const data = await authApi.register(payload);
    persistSession(data);
    return data.user;
  };

  return (
    <AuthContext.Provider
      value={{ user, checkingAuth, login, register, logout, isAuthenticated: Boolean(user) }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
