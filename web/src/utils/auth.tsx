/**
 * @file auth.tsx
 * @description
 * Authentication utilities for Aura.
 *
 * This module provides:
 * - `AuthProvider`: React context provider to manage authentication state
 * - `useAuth`: Hook to access the current user, token, and auth actions
 * - Login and logout functionality with localStorage persistence
 *
 * Features:
 * - Stores JWT token and user info in localStorage (`resto_token` / `resto_user`)
 * - Supports login with email/password via API
 * - Clears auth state on logout
 * - Provides typed access to user role (`MANAGER` | `STAFF`)
 *
 * Usage:
 * Wrap your app with `AuthProvider` to enable authentication context:
 * ```tsx
 * import { AuthProvider } from './utils/auth';
 *
 * <AuthProvider>
 *   <App />
 * </AuthProvider>
 * ```
 *
 * Access the current user and actions via the `useAuth` hook:
 * ```ts
 * const { user, token, login, logout } = useAuth();
 * ```
 */

import React, { createContext, useContext, useMemo, useState } from 'react';
import { api } from '../api/client';

export type Role = 'MANAGER' | 'STAFF';
export type AuthUser = { id: string; email: string; role: Role };

type AuthCtx = {
  token: string | null;
  user: AuthUser | null;
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
};

const AuthContext = createContext<AuthCtx | null>(null);

const TOKEN_KEY = 'resto_token';
const USER_KEY = 'resto_user';

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [token, setToken] = useState<string | null>(() => localStorage.getItem(TOKEN_KEY));
  const [user, setUser] = useState<AuthUser | null>(() => {
    const raw = localStorage.getItem(USER_KEY);
    return raw ? (JSON.parse(raw) as AuthUser) : null;
  });

  const value = useMemo<AuthCtx>(() => ({
    token,
    user,
    login: async (email, password) => {
      const res = await api.post('/api/auth/login', { email, password });
      const nextToken = res.data.token as string;
      const nextUser = res.data.user as AuthUser;
      localStorage.setItem(TOKEN_KEY, nextToken);
      localStorage.setItem(USER_KEY, JSON.stringify(nextUser));
      setToken(nextToken);
      setUser(nextUser);
    },
    logout: () => {
      localStorage.removeItem(TOKEN_KEY);
      localStorage.removeItem(USER_KEY);
      setToken(null);
      setUser(null);
    }
  }), [token, user]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
