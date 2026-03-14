import apiClient from './client';
import { USE_MOCKS, normalizeAttackType } from '@/utils/constants';
import type { AttackType, DashboardOverview, MitreCoverage, DepartmentLeaderboard, IndustryBenchmark } from '@/types';
import {
  MOCK_DASHBOARD_OVERVIEW,
  MOCK_VULNERABILITY_TRENDS,
  MOCK_ATTACK_DISTRIBUTION,
  MOCK_MITRE_COVERAGE,
  MOCK_RISK_SCORES,
  MOCK_INDUSTRY_BENCHMARKS,
} from '@/mocks';

type RiskScoreEntry = { client_id: string; client_name: string; risk_score: number; industry: string };
type VulnTrend = { date: string; critical: number; high: number; medium: number; low: number; info: number };
type AttackDist = { attack_type: AttackType; count: number; findings: number };

const MOCK_DEPT_LEADERBOARD: DepartmentLeaderboard = {
  best_performing_department: 'Engineering',
  fastest_response_department: 'Security',
  most_improved_department: 'Marketing',
  phish_prone_percentage: 34,
};

export async function getOverview(): Promise<DashboardOverview> {
  if (USE_MOCKS) return MOCK_DASHBOARD_OVERVIEW;
  try {
    const r = await apiClient.get<DashboardOverview>('/api/dashboard/overview');
    const data = r.data;
    if (data.recent_campaigns) {
      data.recent_campaigns = data.recent_campaigns.map(c => ({
        ...c,
        attacks: c.attacks?.map(a => ({ ...a, attack_type: normalizeAttackType(a.attack_type) }))
      }));
    }
    return data;
  } catch {
    console.warn('[mock fallback] getOverview');
    return MOCK_DASHBOARD_OVERVIEW;
  }
}

export async function getRiskScores(): Promise<RiskScoreEntry[]> {
  if (USE_MOCKS) return MOCK_RISK_SCORES;
  try {
    const r = await apiClient.get<RiskScoreEntry[]>('/api/dashboard/risk-scores');
    return r.data;
  } catch {
    console.warn('[mock fallback] getRiskScores');
    return MOCK_RISK_SCORES;
  }
}

export async function getVulnerabilityTrends(): Promise<VulnTrend[]> {
  if (USE_MOCKS) return MOCK_VULNERABILITY_TRENDS;
  try {
    const r = await apiClient.get<VulnTrend[]>('/api/dashboard/vulnerability-trends');
    return r.data;
  } catch {
    console.warn('[mock fallback] getVulnerabilityTrends');
    return MOCK_VULNERABILITY_TRENDS;
  }
}

export async function getAttackDistribution(): Promise<AttackDist[]> {
  if (USE_MOCKS) return MOCK_ATTACK_DISTRIBUTION;
  try {
    const r = await apiClient.get<AttackDist[]>('/api/dashboard/attack-distribution');
    return r.data.map(d => ({ ...d, attack_type: normalizeAttackType(d.attack_type) }));
  } catch {
    console.warn('[mock fallback] getAttackDistribution');
    return MOCK_ATTACK_DISTRIBUTION;
  }
}

export async function getMitreCoverage(): Promise<MitreCoverage[]> {
  if (USE_MOCKS) return MOCK_MITRE_COVERAGE;
  try {
    const r = await apiClient.get<MitreCoverage[]>('/api/dashboard/mitre-coverage');
    return r.data;
  } catch {
    console.warn('[mock fallback] getMitreCoverage');
    return MOCK_MITRE_COVERAGE;
  }
}

export async function getDepartmentLeaderboard(clientId: string): Promise<DepartmentLeaderboard> {
  if (USE_MOCKS) return MOCK_DEPT_LEADERBOARD;
  try {
    const r = await apiClient.get<DepartmentLeaderboard>(`/api/dashboard/department-leaderboard?client_id=${clientId}`);
    return r.data;
  } catch {
    console.warn('[mock fallback] getDepartmentLeaderboard');
    return MOCK_DEPT_LEADERBOARD;
  }
}

export async function getIndustryBenchmarks(): Promise<{ benchmarks: IndustryBenchmark[] }> {
  if (USE_MOCKS) return MOCK_INDUSTRY_BENCHMARKS;
  try {
    const r = await apiClient.get<{ benchmarks: IndustryBenchmark[] }>('/api/dashboard/industry-benchmarks');
    return r.data;
  } catch {
    console.warn('[mock fallback] getIndustryBenchmarks');
    return MOCK_INDUSTRY_BENCHMARKS;
  }
}
