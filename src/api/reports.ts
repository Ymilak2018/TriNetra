import apiClient from './client';
import { USE_MOCKS } from '@/utils/constants';
import type { Report, PaginatedResponse } from '@/types';
import { MOCK_REPORTS } from '@/mocks';

export async function getReports(params?: { client_id?: string; page?: number; limit?: number }): Promise<PaginatedResponse<Report>> {
  if (USE_MOCKS) {
    let items = [...MOCK_REPORTS];
    if (params?.client_id) {
      items = items.filter((r) => r.client_id === params.client_id);
    }
    // Simulate pagination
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
    const r = await apiClient.get<PaginatedResponse<Report>>('/api/reports', { params });
    return r.data;
  } catch (error) {
    console.warn('[mock fallback] getReports', error);
    return {
      items: MOCK_REPORTS,
      total: MOCK_REPORTS.length,
      page: 1,
      limit: 20,
      total_pages: 1,
    };
  }
}

export async function generateReport(campaignId: string, reportType: 'technical' | 'executive'): Promise<Report> {
  if (USE_MOCKS) {
    await new Promise((r) => setTimeout(r, 1500));
    const newReport: Report = {
      id: `report-${Date.now()}`,
      campaign_id: campaignId,
      client_id: 'client-1', // Defaulting to client-1 for mock
      report_type: reportType,
      content: {
        executive_summary: 'AI-generated summary based on simulation results.',
        attack_findings: { phishing: 2, credential_harvest: 1, sqli_xss: 4 },
        risk_breakdown: { critical: 2, high: 3, medium: 5, low: 10, info: 5 },
        top_vulnerabilities: ['Vulnerability 1', 'Vulnerability 2', 'Vulnerability 3'],
      },
      ai_recommendations: 'Recommendation 1\nRecommendation 2\nRecommendation 3',
      pdf_path: null,
      emailed_at: null,
      created_at: new Date().toISOString(),
    };
    MOCK_REPORTS.unshift(newReport);
    return newReport;
  }

  const r = await apiClient.post<Report>('/api/reports/generate', {
    campaign_id: campaignId,
    report_type: reportType,
  });
  return r.data;
}

export async function getReport(id: string): Promise<Report> {
  if (USE_MOCKS) {
    const report = MOCK_REPORTS.find((r) => r.id === id);
    if (!report) throw new Error('Report not found');
    return report;
  }

  try {
    const r = await apiClient.get<Report>(`/api/reports/${id}`);
    return r.data;
  } catch (error) {
    console.warn('[mock fallback] getReport', error);
    const report = MOCK_REPORTS.find((r) => r.id === id);
    if (!report) throw new Error('Report not found');
    return report;
  }
}

export async function downloadPdf(id: string): Promise<Blob> {
  if (USE_MOCKS) {
    return new Blob([`Mock PDF for report ${id}`], { type: 'application/pdf' });
  }

  const r = await apiClient.get(`/api/reports/${id}/pdf`, {
    responseType: 'blob',
  });
  return r.data;
}

export async function emailReport(id: string, payload: { to: string; subject: string; message: string }): Promise<{ message: string }> {
  if (USE_MOCKS) {
    await new Promise((r) => setTimeout(r, 800));
    const report = MOCK_REPORTS.find((r) => r.id === id);
    if (report) {
      report.emailed_at = new Date().toISOString();
    }
    return { message: 'Email sent successfully' };
  }

  const r = await apiClient.post<{ message: string }>(`/api/reports/${id}/email`, payload);
  return r.data;
}
