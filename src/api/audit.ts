import apiClient from './client';
import { USE_MOCKS } from '@/utils/constants';
import type { AuditLog, PaginatedResponse } from '@/types';
import { MOCK_AUDIT_LOGS } from '@/mocks';

export async function getAuditLogs(params?: {
  action?: string;
  entity_type?: string;
  from_date?: string;
  to_date?: string;
  page?: number;
  limit?: number;
}): Promise<PaginatedResponse<AuditLog>> {
  if (USE_MOCKS) {
    let items = [...MOCK_AUDIT_LOGS];

    if (params?.action && params.action !== 'all') {
      items = items.filter((log) => log.action === params.action);
    }
    if (params?.entity_type && params.entity_type !== 'all') {
      items = items.filter((log) => log.entity_type === params.entity_type);
    }
    if (params?.from_date) {
      items = items.filter((log) => new Date(log.timestamp) >= new Date(params.from_date!));
    }
    if (params?.to_date) {
      items = items.filter((log) => new Date(log.timestamp) <= new Date(params.to_date!));
    }

    const page = params?.page ?? 1;
    const limit = params?.limit ?? 20;
    const start = (page - 1) * limit;
    const pagedItems = items.slice(start, start + limit);

    return {
      items: pagedItems,
      total: items.length,
      page,
      limit,
      total_pages: Math.ceil(items.length / limit) || 1,
    };
  }

  try {
    const r = await apiClient.get<PaginatedResponse<AuditLog>>('/api/audit-logs', { params });
    return r.data;
  } catch (error) {
    console.warn('[mock fallback] getAuditLogs', error);
    return {
      items: MOCK_AUDIT_LOGS.slice(0, 20),
      total: MOCK_AUDIT_LOGS.length,
      page: 1,
      limit: 20,
      total_pages: Math.ceil(MOCK_AUDIT_LOGS.length / 20) || 1,
    };
  }
}
