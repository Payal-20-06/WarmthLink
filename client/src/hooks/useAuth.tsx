import React, { createContext, useContext, useEffect, useState } from 'react';
import { apiRequest, clearAccessToken, getAccessToken, setAccessToken, unwrapData } from '../services/api';
import { User, UserRole } from '../types';

const AUTH_STORAGE_KEY = 'warmthlink_auth_user_v1';

interface RegisterPayload {
  name: string;
  email: string;
  password: string;
  role: Exclude<UserRole, 'admin'>;
  organization?: string;
  location?: string;
  phone?: string;
}
interface AuthResponseUser {
  id: string; name: string; email: string; role: UserRole;
  organization?: string; location?: string; phone?: string; verified?: boolean;
}
interface AuthContextValue {
  user: User | null;
  authLoading: boolean;
  login: (email: string, password: string) => Promise<User>;
  registerUser: (payload: RegisterPayload) => Promise<User>;
  logout: () => Promise<void>;
  getDefaultRouteForRole: (role: UserRole) => string;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function getDefaultRouteForRole(role: UserRole): string {
  switch (role) {
    case 'ngo': return '/ngo';
    case 'volunteer': return '/volunteer';
    case 'donor': return '/donor';
    case 'community': return '/volunteer/report-needs';
    case 'admin': return '/admin';
    default: return '/';
  }
}

function toFrontendUser(raw: AuthResponseUser): User {
  return {
    id: String(raw.id),
    name: raw.name,
    email: raw.email,
    role: raw.role,
    organization: raw.organization,
    location: raw.location || '',
    phone: raw.phone,
    verified: Boolean(raw.verified),
  };
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [authLoading, setAuthLoading] = useState(true);

  useEffect(() => {
    let active = true;
    const restoreSession = async () => {
      const token = getAccessToken();
      if (!token) {
        localStorage.removeItem(AUTH_STORAGE_KEY);
        if (active) setAuthLoading(false);
        return;
      }
      try {
        const response = await apiRequest<any>('/auth/me', { method: 'GET' }, true);
        const currentUser = toFrontendUser(unwrapData<AuthResponseUser>(response));
        if (active) {
          setUser(currentUser);
          localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(currentUser));
        }
      } catch {
        clearAccessToken();
        localStorage.removeItem(AUTH_STORAGE_KEY);
        if (active) setUser(null);
      } finally {
        if (active) setAuthLoading(false);
      }
    };
    restoreSession();
    return () => { active = false; };
  }, []);

  const login = async (email: string, password: string): Promise<User> => {
    const response = await apiRequest<any>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email: email.trim().toLowerCase(), password }),
    });
    const data = unwrapData<any>(response);
    if (!data?.access_token || !data?.user) throw new Error('The API returned an invalid login response.');
    setAccessToken(data.access_token);
    const authenticatedUser = toFrontendUser(data.user);
    setUser(authenticatedUser);
    localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(authenticatedUser));
    return authenticatedUser;
  };

  const registerUser = async (payload: RegisterPayload): Promise<User> => {
    await apiRequest<any>('/auth/register', {
      method: 'POST',
      body: JSON.stringify({
        name: payload.name.trim(),
        email: payload.email.trim().toLowerCase(),
        password: payload.password,
        role: payload.role,
        organization: payload.organization?.trim() || null,
        location: payload.location?.trim() || null,
        phone: payload.phone?.trim() || null,
      }),
    });
    // Registration endpoint creates the account; log in immediately to obtain a JWT.
    return login(payload.email, payload.password);
  };

  const logout = async () => {
    try {
      if (getAccessToken()) await apiRequest('/auth/logout', { method: 'POST' }, true);
    } catch {
      // Logout is local-first: clear the browser session even if the API is unreachable.
    } finally {
      clearAccessToken();
      localStorage.removeItem(AUTH_STORAGE_KEY);
      setUser(null);
    }
  };

  return (
    <AuthContext.Provider value={{ user, authLoading, login, registerUser, logout, getDefaultRouteForRole }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
