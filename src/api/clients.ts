import apiClient from './client';
import { USE_MOCKS } from '@/utils/constants';
import type { Client, ClientCreate, Campaign, TargetGroup, PaginatedResponse } from '@/types';
import { MOCK_CLIENTS, MOCK_CAMPAIGNS, MOCK_RISK_SCORE_HISTORY, MOCK_TARGET_GROUPS } from '@/mocks';

type ClientParams = { status?: string; industry?: string; page?: number; limit?: number };
type HistoryResult = { campaigns: Campaign[]; risk_score_history: Array<{ date: string; score: number }> };

export async function getClients(params?: ClientParams): Promise<PaginatedResponse<Client>> {
  if (USE_MOCKS) {
    let items = [...MOCK_CLIENTS];
    if (params?.status && params.status !== 'all') items = items.filter((c) => c.status === params.status);
    if (params?.industry && params.industry !== 'all') items = items.filter((c) => c.industry === params.industry);
    return { items, total: items.length, page: 1, limit: items.length || 20, total_pages: 1 };
  }
  try {
    const r = await apiClient.get<PaginatedResponse<Client>>('/api/clients', { params });
    return r.data;
  } catch {
    console.warn('[mock fallback] getClients');
    return { items: MOCK_CLIENTS, total: MOCK_CLIENTS.length, page: 1, limit: 20, total_pages: 1 };
  }
}

export async function createClient(data: ClientCreate): Promise<Client> {
  if (USE_MOCKS) {
    const newClient: Client = {
      id: `client-${Date.now()}`,
      name: data.name,
      website_url: data.website_url,
      industry: data.industry ?? '',
      contact_email: data.contact_email,
      description: data.description ?? '',
      risk_score: 0,
      status: 'active',
      onboarded_at: new Date().toISOString(),
      updated_at: null,
    };
    MOCK_CLIENTS.push(newClient);
    return newClient;
  }
  const r = await apiClient.post<Client>('/api/clients', data);
  return r.data;
}

export async function getClient(id: string): Promise<Client> {
  if (USE_MOCKS) {
    const c = MOCK_CLIENTS.find((x) => x.id === id);
    if (c) return c;
    throw new Error(`Client ${id} not found`);
  }
  try {
    const r = await apiClient.get<Client>(`/api/clients/${id}`);
    return r.data;
  } catch {
    const c = MOCK_CLIENTS.find((x) => x.id === id);
    if (c) return c;
    throw new Error(`Client ${id} not found`);
  }
}

export async function updateClient(id: string, data: Partial<Client>): Promise<Client> {
  if (USE_MOCKS) {
    const idx = MOCK_CLIENTS.findIndex((x) => x.id === id);
    if (idx !== -1) {
      MOCK_CLIENTS[idx] = { ...MOCK_CLIENTS[idx], ...data, updated_at: new Date().toISOString() };
      return MOCK_CLIENTS[idx];
    }
    throw new Error(`Client ${id} not found`);
  }
  const r = await apiClient.put<Client>(`/api/clients/${id}`, data);
  return r.data;
}

export async function deleteClient(id: string): Promise<{ message: string }> {
  if (USE_MOCKS) return { message: 'Client deleted' };
  const r = await apiClient.delete<{ message: string }>(`/api/clients/${id}`);
  return r.data;
}

export async function getClientHistory(id: string): Promise<HistoryResult> {
  if (USE_MOCKS) {
    return {
      campaigns: MOCK_CAMPAIGNS.filter((c) => c.client_id === id),
      risk_score_history: MOCK_RISK_SCORE_HISTORY[id] ?? [],
    };
  }
  try {
    const r = await apiClient.get<HistoryResult>(`/api/clients/${id}/history`);
    return r.data;
  } catch {
    return {
      campaigns: MOCK_CAMPAIGNS.filter((c) => c.client_id === id),
      risk_score_history: MOCK_RISK_SCORE_HISTORY[id] ?? [],
    };
  }
}

export async function getTargetGroups(clientId: string): Promise<TargetGroup[]> {
  if (USE_MOCKS) return MOCK_TARGET_GROUPS.filter((tg) => tg.client_id === clientId);
  try {
    const r = await apiClient.get<TargetGroup[]>(`/api/clients/${clientId}/target-groups`);
    return r.data;
  } catch {
    return MOCK_TARGET_GROUPS.filter((tg) => tg.client_id === clientId);
  }
}

export async function createTargetGroup(
  clientId: string,
  data: { name: string; department: string; members: TargetGroup['members'] },
): Promise<TargetGroup> {
  if (USE_MOCKS) {
    return { id: `tg-${Date.now()}`, client_id: clientId, ...data, created_at: new Date().toISOString() };
  }
  const r = await apiClient.post<TargetGroup>(`/api/clients/${clientId}/target-groups`, data);
  return r.data;
}
