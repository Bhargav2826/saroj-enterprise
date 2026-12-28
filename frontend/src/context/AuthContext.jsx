import { createContext, useContext, useEffect, useState } from 'react';
import { fetchCurrentAdmin, loginAdmin } from '../services/authService';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [admin, setAdmin] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    localStorage.removeItem('saroj_temp_admin');

    const verifySession = async () => {
      const token = localStorage.getItem('saroj_admin_token');
      if (!token) {
        setLoading(false);
        return;
      }
      try {
        const res = await fetchCurrentAdmin();
        setAdmin(res.admin);
      } catch {
        localStorage.removeItem('saroj_admin_token');
        setAdmin(null);
      } finally {
        setLoading(false);
      }
    };

    verifySession();
  }, []);

  const login = async (email, password) => {
    const res = await loginAdmin({ email, password });
    localStorage.setItem('saroj_admin_token', res.token);
    setAdmin(res.admin);
    return res;
  };

  const logout = () => {
    localStorage.removeItem('saroj_admin_token');
    setAdmin(null);
  };

  return (
    <AuthContext.Provider value={{ admin, isAuthenticated: Boolean(admin), loading, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return ctx;
};
