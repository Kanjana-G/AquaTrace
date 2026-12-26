import React from 'react';
import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import api from '../services/api';

const AuthContext = createContext(null);

function normalizeUser(payload) {
  return payload?.user || payload?.data?.user || payload?.data || null;
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try { return JSON.parse(localStorage.getItem('aquatrace_user') || 'null'); }
    catch { return null; }
  });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const token = localStorage.getItem('aquatrace_token');
    if (!token) return;
    setLoading(true);
    api.get('/api/auth/profile')
      .then((res) => {
        const nextUser = normalizeUser(res.data);
        if (nextUser) {
          setUser(nextUser);
          localStorage.setItem('aquatrace_user', JSON.stringify(nextUser));
        }
      })
      .catch(() => {
        localStorage.removeItem('aquatrace_token');
        localStorage.removeItem('aquatrace_user');
        setUser(null);
      })
      .finally(() => setLoading(false));
  }, []);

  const saveSession = (data) => {
    const token = data?.token || data?.data?.token;
    const nextUser = normalizeUser(data);
    if (!token) throw new Error('The API response did not include a token.');
    localStorage.setItem('aquatrace_token', token);
    if (nextUser) localStorage.setItem('aquatrace_user', JSON.stringify(nextUser));
    setUser(nextUser);
  };

  const register = async (form) => {
    const { data } = await api.post('/api/auth/register', form);
    saveSession(data);
    return data;
  };

  const login = async (form) => {
    const { data } = await api.post('/api/auth/login', form);
    saveSession(data);
    return data;
  };

  const logout = () => {
    localStorage.removeItem('aquatrace_token');
    localStorage.removeItem('aquatrace_user');
    setUser(null);
  };

  const value = useMemo(() => ({
    user, loading, isAuthenticated: Boolean(user && localStorage.getItem('aquatrace_token')),
    isAdmin: user?.role === 'admin', register, login, logout,
  }), [user, loading]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);
