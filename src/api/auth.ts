import apiClient from './client';
import type { Admin, TokenResponse } from '@/types';

/**
 * Authenticate with email + password.
 * POST /api/auth/login
 */
export async function login(email: string, password: string): Promise<TokenResponse> {
  const response = await apiClient.post<any>('/api/auth/login', { email, password });
  const data = response.data;
  return {
    access_token: data.access_token || data.token || data.accessToken,
    refresh_token: data.refresh_token || data.refreshToken || '',
    token_type: data.token_type || 'Bearer',
  };
}

/**
 * Refresh the access token using a refresh token.
 * POST /api/auth/refresh
 */
export async function refreshToken(
  token: string,
): Promise<{ access_token: string; token_type: string }> {
  const response = await apiClient.post<{ access_token: string; token_type: string }>(
    '/api/auth/refresh',
    {},
    { headers: { Authorization: `Bearer ${token}` } },
  );
  return response.data;
}

/**
 * Get the currently authenticated admin.
 * GET /api/auth/me
 */
export async function getMe(): Promise<Admin> {
  const response = await apiClient.get<Admin>('/api/auth/me');
  return response.data;
}
