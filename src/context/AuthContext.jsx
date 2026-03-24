import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { api, authStorage } from '../lib/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const token = authStorage.getToken();
    if (!token) {
      setIsLoading(false);
      return;
    }
    api.me()
      .then((res) => setUser(res.user))
      .catch(() => authStorage.clear())
      .finally(() => setIsLoading(false));
  }, []);

  const value = useMemo(
    () => ({
      user,
      isAuthenticated: Boolean(user),
      isLoading,
      async login(payload) {
        const res = await api.login(payload);
        authStorage.setToken(res.token);
        setUser(res.user);
        return res.user;
      },
      async register(payload) {
        const res = await api.register(payload);
        authStorage.setToken(res.token);
        setUser(res.user);
        return res.user;
      },
      logout() {
        authStorage.clear();
        setUser(null);
      },
      refreshUser: async () => {
        const res = await api.me();
        setUser(res.user);
        return res.user;
      },
    }),
    [user, isLoading],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
}
