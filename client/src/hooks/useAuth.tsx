import React, { createContext, useContext, useEffect, useState } from 'react';
import { DEMO_USERS } from '../data/mockData';
import { User, UserRole } from '../types';

const AUTH_STORAGE_KEY = 'warmthlink_auth_user_v1';
const TOKEN_KEY = 'warmthlink_token';
const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || '').replace(/\/$/, '');

interface RegisterPayload {
  name: string;
  email: string;
  password?: string;
  role: UserRole;
  organization?: string;
  location: string;
  phone?: string;
}

interface AuthContextValue {
  user: User | null;
  loginAsRole: (role: UserRole, email?: string, password?: string) => Promise<User>;
  registerUser: (payload: RegisterPayload) => Promise<User>;
  logout: () => void;
  getDefaultRouteForRole: (role: UserRole) => string;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function getDefaultRouteForRole(role: UserRole): string {
  switch (role) {
    case 'ngo':
      return '/ngo';
    case 'volunteer':
      return '/volunteer';
    case 'donor':
      return '/donor';
    case 'community':
      return '/volunteer/report-needs';
    case 'admin':
      return '/admin';
    default:
      return '/';
  }
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(() => {
    try {
      const saved = localStorage.getItem(AUTH_STORAGE_KEY);
      return saved ? (JSON.parse(saved) as User) : null;
    } catch {
      return null;
    }
  });

  useEffect(() => {
    try {
      if (user) {
        localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(user));
      } else {
        localStorage.removeItem(AUTH_STORAGE_KEY);
      }
    } catch {
      // Ignore storage errors in restricted environments
    }
  }, [user]);

  const loginAsRole = async (role: UserRole, email?: string, password?: string): Promise<User> => {
    if (API_BASE_URL && email && password) {
      try {
        const res = await fetch(`${API_BASE_URL}/api/auth/login`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email, password }),
        });
        if (res.ok) {
          const json = await res.json();
          const u = json.data.user;
          localStorage.setItem(TOKEN_KEY, json.data.access_token);
          const sessionUser: User = {
            id: u.id, name: u.name, email: u.email, role: u.role,
            organization: u.organization, location: u.location, phone: u.phone, verified: u.verified,
          };
          setUser(sessionUser);
          return sessionUser;
        }
      } catch { /* fall through to demo */ }
    }
    const base = DEMO_USERS[role] || DEMO_USERS.ngo;
    const sessionUser: User = { ...base, email: email?.trim() || base.email };
    setUser(sessionUser);
    return sessionUser;
  };

  const registerUser = async (payload: RegisterPayload): Promise<User> => {
    if (API_BASE_URL && payload.password) {
      try {
        const res = await fetch(`${API_BASE_URL}/api/auth/register`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
        if (res.ok) {
          const json = await res.json();
          const u = json.data;
          const newUser: User = {
            id: u.id, name: u.name, email: u.email, role: u.role,
            organization: u.organization, location: u.location, phone: u.phone, verified: u.verified,
          };
          setUser(newUser);
          return newUser;
        }
      } catch { /* fall through to demo */ }
    }
    const newUser: User = {
      id: `${payload.role}-${Date.now()}`, name: payload.name.trim(), email: payload.email.trim(),
      role: payload.role, organization: payload.organization?.trim() || undefined,
      location: payload.location.trim(), phone: payload.phone?.trim() || undefined,
      verified: payload.role === 'donor',
    };
    setUser(newUser);
    return newUser;
  };

  const logout = () => {
    localStorage.removeItem(TOKEN_KEY);
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loginAsRole,
        registerUser,
        logout,
        getDefaultRouteForRole,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return ctx;
}
