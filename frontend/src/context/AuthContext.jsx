import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import {
  registerUser,
  loginUser,
  getCurrentUser,
  logoutUser,
  AuthApiError,
} from '../services/auth.js';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [authError, setAuthError] = useState(null);

  const checkSession = useCallback(async () => {
    setIsLoading(true);
    setAuthError(null);
    try {
      const data = await getCurrentUser();
      setUser(data?.user ?? null);
    } catch (err) {
      if (err instanceof AuthApiError && err.status === 401) {
        // Normal unauthenticated or expired session
        setUser(null);
        setAuthError(null);
      } else {
        // Network or 5xx server error: do not silently pretend the user is logged out
        setUser(null);
        setAuthError(err?.message || 'Unable to verify session with server.');
      }
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    checkSession();
  }, [checkSession]);

  const signup = useCallback(async ({ username, email, password }) => {
    const data = await registerUser({ username, email, password });
    setUser(data.user);
    setAuthError(null);
    return data.user;
  }, []);

  const login = useCallback(async ({ email, password }) => {
    const data = await loginUser({ email, password });
    setUser(data.user);
    setAuthError(null);
    return data.user;
  }, []);

  const logout = useCallback(async () => {
    await logoutUser();
    setUser(null);
    setAuthError(null);
  }, []);

  const value = {
    user,
    isAuthenticated: Boolean(user),
    isLoading,
    authError,
    signup,
    login,
    logout,
    retrySessionCheck: checkSession,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return ctx;
}
