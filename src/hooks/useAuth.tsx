import React, { createContext, useContext, useEffect, useState } from 'react';
import { DEMO_USERS } from '../data/mockData';
import { User, UserRole } from '../types';

const AUTH_STORAGE_KEY = 'warmthlink_auth_user_v1';

interface RegisterPayload {
  name: string;
  email: string;
  role: UserRole;
  organization?: string;
  location: string;
  phone?: string;
}

interface AuthContextValue {
  user: User | null;
  loginAsRole: (role: UserRole, email?: string) => User;
  registerUser: (payload: RegisterPayload) => User;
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

  const loginAsRole = (role: UserRole, email?: string): User => {
    const base = DEMO_USERS[role] || DEMO_USERS.ngo;
    const sessionUser: User = {
      ...base,
      email: email && email.trim() ? email.trim() : base.email,
    };
    setUser(sessionUser);
    return sessionUser;
  };

  const registerUser = (payload: RegisterPayload): User => {
    const newUser: User = {
      id: `${payload.role}-${Date.now()}`,
      name: payload.name.trim(),
      email: payload.email.trim(),
      role: payload.role,
      organization: payload.organization?.trim() || undefined,
      location: payload.location.trim(),
      phone: payload.phone?.trim() || undefined,
      verified: payload.role === 'donor',
    };
    setUser(newUser);
    return newUser;
  };

  const logout = () => {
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
