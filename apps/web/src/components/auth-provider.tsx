'use client';

import * as React from 'react';
import type { AuthUserDto } from '@bodifind/contracts';
import { apiFetch } from '@/lib/api';

interface AuthContextValue {
  user: AuthUserDto | null;
  loading: boolean;
  refreshUser: () => Promise<AuthUserDto | null>;
  logout: () => Promise<void>;
  setUser: (user: AuthUserDto | null) => void;
}

const AuthContext = React.createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = React.useState<AuthUserDto | null>(null);
  const [loading, setLoading] = React.useState(true);

  const refreshUser = React.useCallback(async () => {
    try {
      const res = await apiFetch<AuthUserDto>('/me');
      setUser(res.data);
      return res.data;
    } catch {
      setUser(null);
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  React.useEffect(() => {
    refreshUser();
  }, [refreshUser]);

  const logout = React.useCallback(async () => {
    try {
      await apiFetch('/auth/logout', { method: 'POST', skipRefresh: true });
    } finally {
      setUser(null);
    }
  }, []);

  const value = React.useMemo(
    () => ({ user, loading, refreshUser, logout, setUser }),
    [user, loading, refreshUser, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = React.useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
