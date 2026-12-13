import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { authApi } from '../services/api';
import { User } from '../types';

interface AuthContextType {
  user: User | null;
  loading: boolean;
  isAuthenticated: boolean;
  authError: string | null;
  login: (credentials: any) => Promise<{ success: boolean; user: User }>;
  register: (userData: any) => Promise<{ success: boolean; user: User }>;
  logout: () => Promise<void>;
  refreshUser: () => Promise<User | null>;
}

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(() => {
    try {
      const saved = localStorage.getItem('civicwatch_user');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });
  const [loading, setLoading] = useState<boolean>(true);
  const [authError, setAuthError] = useState<string | null>(null);

  useEffect(() => {
    async function initAuth() {
      try {
        await authApi.getCsrfToken().catch(() => {});
        const response = await authApi.getMe();
        const currentUser = response.user || response.data?.user;
        if (response.success && currentUser) {
          setUser(currentUser);
          localStorage.setItem('civicwatch_user', JSON.stringify(currentUser));
        } else {
          setUser(null);
          localStorage.removeItem('civicwatch_user');
        }
      } catch {
        // Keep cached user if offline or unauthenticated
        if (!localStorage.getItem('civicwatch_token')) {
          setUser(null);
          localStorage.removeItem('civicwatch_user');
        }
      } finally {
        setLoading(false);
      }
    }

    initAuth();
  }, []);

  async function login(credentials: any) {
    setAuthError(null);
    try {
      const result = await authApi.login(credentials);
      const loggedUser = result.user || result.data?.user;
      if (result.success && loggedUser) {
        setUser(loggedUser);
        localStorage.setItem('civicwatch_user', JSON.stringify(loggedUser));
        return { success: true, user: loggedUser };
      }
      throw new Error(result.message || 'Login failed.');
    } catch (err: any) {
      setAuthError(err.message || 'Login failed.');
      throw err;
    }
  }

  async function register(userData: any) {
    setAuthError(null);
    try {
      const result = await authApi.register(userData);
      const loggedUser = result.user || result.data?.user;
      if (result.success && loggedUser) {
        setUser(loggedUser);
        localStorage.setItem('civicwatch_user', JSON.stringify(loggedUser));
        return { success: true, user: loggedUser };
      }
      throw new Error(result.message || 'Registration failed.');
    } catch (err: any) {
      setAuthError(err.message || 'Registration failed.');
      throw err;
    }
  }

  async function logout() {
    try {
      await authApi.logout();
    } catch (err: any) {
      console.warn('[Auth] Logout API call failed:', err.message);
    } finally {
      setUser(null);
      setAuthError(null);
      localStorage.removeItem('civicwatch_user');
      localStorage.removeItem('civicwatch_token');
      window.location.href = '/login';
    }
  }

  async function refreshUser(): Promise<User | null> {
    try {
      const response = await authApi.getMe();
      const currentUser = response.user || response.data?.user;
      if (response.success && currentUser) {
        setUser(currentUser);
        localStorage.setItem('civicwatch_user', JSON.stringify(currentUser));
        return currentUser;
      }
      setUser(null);
      localStorage.removeItem('civicwatch_user');
      return null;
    } catch {
      setUser(null);
      localStorage.removeItem('civicwatch_user');
      return null;
    }
  }

  const value: AuthContextType = {
    user,
    loading,
    isAuthenticated: Boolean(user),
    authError,
    login,
    register,
    logout,
    refreshUser
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextType {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}

export default AuthContext;
