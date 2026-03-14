import apiClient from './client';
import { USE_MOCKS, normalizeAttackType } from '@/utils/constants';
import type { Campaign, CampaignCreate, AttackResult, PaginatedResponse } from '@/types';
import { MOCK_CAMPAIGNS, MOCK_ATTACK_RESULTS } from '@/mocks';

type CampaignParams = { client_id?: string; status?: string; page?: number; limit?: number };

let mockCampaigns = [...MOCK_CAMPAIGNS];

export async function getCampaigns(params?: CampaignParams): Promise<PaginatedResponse<Campaign>> {
  if (USE_MOCKS) {
    let items = [...mockCampaigns];
    if (params?.client_id) items = items.filter((c) => c.client_id === params.client_id);
    if (params?.status && params.status !== 'all') items = items.filter((c) => c.status === params.status);
    const page = params?.page ?? 1;
    const limit = params?.limit ?? 20;
    const total = items.length;
    const total_pages = Math.max(1, Math.ceil(total / limit));
    const start = (page - 1) * limit;
    return { items: items.slice(start, start + limit), total, page, limit, total_pages };
  }
  try {
    const r = await apiClient.get<PaginatedResponse<Campaign>>('/api/campaigns', { params });
    const items = r.data.items.map(c => ({
      ...c,
      attacks: c.attacks?.map(a => ({ ...a, attack_type: normalizeAttackType(a.attack_type) }))
    }));
    return { ...r.data, items };
  } catch {
    console.warn('[mock fallback] getCampaigns');
    return { items: mockCampaigns, total: mockCampaigns.length, page: 1, limit: 20, total_pages: 1 };
  }
}

export async function createCampaign(data: CampaignCreate): Promise<Campaign> {
  if (USE_MOCKS) {
    const newCampaign: Campaign = {
      id: `camp-${Date.now()}`,
      client_id: data.client_id,
      name: data.name,
      description: data.description ?? '',
      status: 'draft',
      scheduled_at: null,
      started_at: null,
      completed_at: null,
      created_at: new Date().toISOString(),
      total_attacks: data.attacks?.length ?? 0,
      successful_attacks: 0,
      risk_score: null,
      attacks: [],
    };
    mockCampaigns = [newCampaign, ...mockCampaigns];
    return newCampaign;
  }
  const r = await apiClient.post<Campaign>('/api/campaigns', data);
  return r.data;
}

export async function getCampaign(id: string): Promise<Campaign> {
  if (USE_MOCKS) {
    const c = mockCampaigns.find((x) => x.id === id);
    if (c) return c;
    throw new Error(`Campaign ${id} not found`);
  }
  try {
    const r = await apiClient.get<Campaign>(`/api/campaigns/${id}`);
    const campaign = r.data;
    return {
      ...campaign,
      attacks: campaign.attacks?.map(a => ({ ...a, attack_type: normalizeAttackType(a.attack_type) }))
    };
  } catch {
    const c = mockCampaigns.find((x) => x.id === id);
    if (c) return c;
    throw new Error(`Campaign ${id} not found`);
  }
}

export async function updateCampaign(id: string, data: Partial<Campaign>): Promise<Campaign> {
  if (USE_MOCKS) {
    const idx = mockCampaigns.findIndex((x) => x.id === id);
    if (idx !== -1) {
      mockCampaigns[idx] = { ...mockCampaigns[idx], ...data };
      return mockCampaigns[idx];
    }
    throw new Error(`Campaign ${id} not found`);
  }
  const r = await apiClient.put<Campaign>(`/api/campaigns/${id}`, data);
  return r.data;
}

export async function startCampaign(id: string): Promise<{ message: string; status: string }> {
  if (USE_MOCKS) {
    await updateCampaign(id, { status: 'running', started_at: new Date().toISOString() });
    return { message: 'Campaign started', status: 'running' };
  }
  const r = await apiClient.post<{ message: string; status: string }>(`/api/campaigns/${id}/start`);
  return r.data;
}

export async function pauseCampaign(id: string): Promise<{ message: string }> {
  if (USE_MOCKS) {
    await updateCampaign(id, { status: 'paused' });
    return { message: 'Campaign paused' };
  }
  const r = await apiClient.post<{ message: string }>(`/api/campaigns/${id}/pause`);
  return r.data;
}

export async function resumeCampaign(id: string): Promise<{ message: string }> {
  if (USE_MOCKS) {
    await updateCampaign(id, { status: 'running' });
    return { message: 'Campaign resumed' };
  }
  const r = await apiClient.post<{ message: string }>(`/api/campaigns/${id}/resume`);
  return r.data;
}

export async function deleteCampaign(id: string): Promise<{ message: string }> {
  if (USE_MOCKS) {
    mockCampaigns = mockCampaigns.filter((x) => x.id !== id);
    return { message: 'Campaign deleted' };
  }
  const r = await apiClient.delete<{ message: string }>(`/api/campaigns/${id}`);
  return r.data;
}

export async function getCampaignResults(id: string): Promise<AttackResult[]> {
  if (USE_MOCKS) {
    const campaign = mockCampaigns.find((c) => c.id === id);
    if (!campaign) return [];
    const attackIds = (campaign.attacks ?? []).map((a) => a.id);
    return MOCK_ATTACK_RESULTS.filter((r) => attackIds.includes(r.attack_id));
  }
  try {
    const r = await apiClient.get<AttackResult[]>(`/api/campaigns/${id}/results`);
    return r.data;
  } catch {
    return [];
  }
}
