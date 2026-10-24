import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { authService } from '@/services/authService';
import { onUnauthorized, tokenStore } from '@/services/apiClient';

const AuthContext = createContext(null);

/**
 * Holds the Sanctum token + current user. The token lives in localStorage and
 * is attached to every request by the axios interceptor in apiClient.js.
 */
export function AuthProvider({ children }) {
  const queryClient = useQueryClient();
  const [user, setUser] = useState(() => tokenStore.getUser());
  const [token, setToken] = useState(() => tokenStore.get());
  const [booting, setBooting] = useState(Boolean(tokenStore.get()));

  const clearSession = useCallback(() => {
    tokenStore.clear();
    setToken(null);
    setUser(null);
    queryClient.clear();
  }, [queryClient]);

  const startSession = useCallback((newToken, newUser) => {
    tokenStore.set(newToken);
    tokenStore.setUser(newUser);
    setToken(newToken);
    setUser(newUser);
  }, []);

  const updateUser = useCallback((next) => {
    setUser((prev) => {
      const merged = typeof next === 'function' ? next(prev) : { ...prev, ...next };
      tokenStore.setUser(merged);
      return merged;
    });
  }, []);

  // Validate a stored token on first load.
  useEffect(() => {
    let cancelled = false;
    if (!tokenStore.get()) {
      setBooting(false);
      return undefined;
    }
    authService
      .me()
      .then((me) => {
        if (!cancelled) {
          tokenStore.setUser(me);
          setUser(me);
        }
      })
      .catch((err) => {
        if (!cancelled && err?.response?.status === 401) clearSession();
      })
      .finally(() => !cancelled && setBooting(false));
    return () => {
      cancelled = true;
    };
  }, [clearSession]);

  useEffect(() => {
    onUnauthorized(() => {
      setToken(null);
      setUser(null);
      queryClient.clear();
    });
  }, [queryClient]);

  const login = useCallback(
    async (credentials) => {
      const data = await authService.login(credentials);
      startSession(data.token, data.user);
      return data.user;
    },
    [startSession],
  );

  const logout = useCallback(async () => {
    try {
      await authService.logout();
    } catch {
      /* token may already be revoked */
    }
    clearSession();
  }, [clearSession]);

  const refreshUser = useCallback(async () => {
    const me = await authService.me();
    tokenStore.setUser(me);
    setUser(me);
    return me;
  }, []);

  const value = useMemo(
    () => ({
      user,
      token,
      booting,
      isAuthenticated: Boolean(token && user),
      isAdmin: user?.role === 'admin',
      isVerified: Boolean(user?.email_verified_at),
      login,
      logout,
      startSession,
      updateUser,
      refreshUser,
      clearSession,
    }),
    [user, token, booting, login, logout, startSession, updateUser, refreshUser, clearSession],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside <AuthProvider>');
  return ctx;
}
