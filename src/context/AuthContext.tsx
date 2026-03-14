import {
  createContext,
  useCallback,
  useEffect,
  useState,
  type ReactNode,
} from 'react';
import { useNavigate } from 'react-router-dom';
import * as authApi from '@/api/auth';
import { setAuthToken, setRefreshToken as setAxiosRefreshToken } from '@/api/client';
import { USE_MOCKS } from '@/utils/constants';
import type { Admin } from '@/types';

/* ─── Mock admin used when USE_MOCKS=true ─── */
const MOCK_ADMIN: Admin = {
  id: 'mock-admin-001',
  email: 'admin@attacksimulator.dev',
  full_name: 'Demo Admin',
};

/* ─────────────────── Context shape ─────────────────── */
export interface AuthContextValue {
  accessToken: string | null;
  refreshToken: string | null;
  admin: Admin | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
  refreshAccessToken: () => Promise<string | null>;
  updateAdminName: (name: string) => void;
}

export const AuthContext = createContext<AuthContextValue | null>(null);

/* ─────────────────── Provider ─────────────────── */
interface AuthProviderProps {
  children: ReactNode;
}

export function AuthProvider({ children }: AuthProviderProps) {
  const navigate = useNavigate();

  const [accessToken, setAccessToken] = useState<string | null>(null);
  const [refreshToken, setRefreshToken] = useState<string | null>(null);
  const [admin, setAdmin] = useState<Admin | null>(null);
  // On mount, no persisted tokens exist (in-memory only), so loading is false immediately.
  const [isLoading, setIsLoading] = useState<boolean>(false);

  const isAuthenticated = accessToken !== null && admin !== null;

  /* Sync access token with Axios on change */
  useEffect(() => {
    setAuthToken(accessToken);
  }, [accessToken]);

  /* Sync refresh token with Axios on change */
  useEffect(() => {
    setAxiosRefreshToken(refreshToken);
  }, [refreshToken]);

  /* ── login ── */
  const login = useCallback(
    async (email: string, password: string): Promise<void> => {
      setIsLoading(true);
      try {
        if (USE_MOCKS) {
          // Mock bypass — any credentials work, no backend needed
          const fakeToken = 'mock-access-token';
          const fakeRefresh = 'mock-refresh-token';
          setAccessToken(fakeToken);
          setRefreshToken(fakeToken);
          setAuthToken(fakeToken);
          setAxiosRefreshToken(fakeRefresh);
          setAdmin({ ...MOCK_ADMIN, email: email || MOCK_ADMIN.email });
          navigate('/dashboard', { replace: true });
          return;
        }

        const tokenResp = await authApi.login(email, password);
        setAccessToken(tokenResp.access_token);
        setRefreshToken(tokenResp.refresh_token);
        setAuthToken(tokenResp.access_token);
        setAxiosRefreshToken(tokenResp.refresh_token);

        const me = await authApi.getMe();
        setAdmin(me);

        navigate('/dashboard', { replace: true });
      } finally {
        setIsLoading(false);
      }
    },
    [navigate],
  );

  /* ── logout ── */
  const logout = useCallback((): void => {
    setAccessToken(null);
    setRefreshToken(null);
    setAdmin(null);
    setAuthToken(null);
    setAxiosRefreshToken(null);
    navigate('/login', { replace: true });
  }, [navigate]);

  /* ── refreshAccessToken ── */
  const refreshAccessToken = useCallback(async (): Promise<string | null> => {
    if (!refreshToken) return null;
    try {
      const resp = await authApi.refreshToken(refreshToken);
      setAccessToken(resp.access_token);
      setAuthToken(resp.access_token);
      return resp.access_token;
    } catch {
      logout();
      return null;
    }
  }, [refreshToken, logout]);

  const updateAdminName = useCallback((name: string): void => {
    // TODO: call PUT /api/auth/me
    setAdmin((prev) => (prev ? { ...prev, full_name: name } : prev));
  }, []);

  const value: AuthContextValue = {
    accessToken,
    refreshToken,
    admin,
    isAuthenticated,
    isLoading,
    login,
    logout,
    refreshAccessToken,
    updateAdminName,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
