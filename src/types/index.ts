/* ─────────────────── Auth ─────────────────── */
export interface LoginRequest {
  email: string;
  password: string;
}

export interface TokenResponse {
  access_token: string;
  refresh_token: string;
  token_type: string;
}

export interface Admin {
  id: string;
  email: string;
  full_name: string;
}

/* ─────────────────── Client ─────────────────── */
export interface Client {
  id: string;
  name: string;
  website_url: string;
  industry: string;
  contact_email: string;
  description: string;
  risk_score: number;
  status: 'active' | 'inactive' | 'archived';
  onboarded_at: string;
  updated_at: string | null;
}

export interface ClientCreate {
  name: string;
  website_url: string;
  industry?: string;
  contact_email: string;
  description?: string;
}

/* ─────────────────── Target Group ─────────────────── */
export interface TargetGroup {
  id: string;
  client_id: string;
  name: string;
  department: string;
  members: Array<{ email: string; name: string; role: string }>;
  created_at: string;
}

/* ─────────────────── Attack ─────────────────── */
export type AttackType =
  | 'phishing'
  | 'credential_harvest'
  | 'sqli_xss'
  | 'brute_force'
  | 'incident_response'
  | 'malware_deception';

export type Severity = 'critical' | 'high' | 'medium' | 'low' | 'info';

export interface Attack {
  id: string;
  campaign_id: string;
  attack_type: AttackType;
  status: 'pending' | 'running' | 'completed' | 'failed';
  config: Record<string, unknown>;
  started_at: string | null;
  completed_at: string | null;
  severity: Severity | null;
  mitre_tactic: string;
  mitre_technique: string;
}

/* ─────────────────── Campaign ─────────────────── */
export interface Campaign {
  id: string;
  client_id: string;
  name: string;
  description: string;
  status: 'draft' | 'scheduled' | 'running' | 'completed' | 'paused' | 'failed';
  scheduled_at: string | null;
  started_at: string | null;
  completed_at: string | null;
  created_at: string;
  total_attacks: number;
  successful_attacks: number;
  risk_score: number | null;
  attacks?: Attack[];
}

export interface CampaignCreate {
  client_id: string;
  name: string;
  description?: string;
  attacks?: Array<{ attack_type: AttackType; config: Record<string, unknown> }>;
  template_id?: string;
}

/* ─────────────────── Attack Result ─────────────────── */
export interface AttackResult {
  id: string;
  attack_id: string;
  finding_type: string;
  endpoint: string;
  severity: Severity;
  details: Record<string, unknown>;
  remediation_hint: string;
  discovered_at: string;
  attack_type?: AttackType;
}

/* ─────────────────── Report ─────────────────── */
export interface Report {
  id: string;
  campaign_id: string;
  client_id: string;
  report_type: 'technical' | 'executive';
  content: Record<string, unknown>;
  ai_recommendations: string;
  pdf_path: string | null;
  emailed_at: string | null;
  created_at: string;
}

/* ─────────────────── Template ─────────────────── */
export interface CampaignTemplate {
  id: string;
  name: string;
  description: string;
  attack_types: Array<{ type: AttackType; config: Record<string, unknown> }>;
  category: string;
  created_at: string;
}

/* ─────────────────── Audit Log ─────────────────── */
export interface AuditLog {
  id: string;
  admin_id: string | null;
  action: string;
  entity_type: string;
  entity_id: string;
  details: Record<string, unknown>;
  ip_address: string;
  timestamp: string;
}

/* ─────────────────── WebSocket Event ─────────────────── */
export interface WSEvent {
  type:
    | 'attack_started'
    | 'attack_progress'
    | 'attack_completed'
    | 'finding_discovered'
    | 'campaign_completed'
    | 'error';
  attack_id: string;
  attack_type: AttackType;
  data: {
    progress_percent?: number;
    finding?: AttackResult;
    status?: string;
    message?: string;
    severity?: Severity;
  };
  timestamp: string;
}

/* ─────────────────── Dashboard ─────────────────── */
export interface DashboardOverview {
  total_clients: number;
  active_campaigns: number;
  avg_risk_score: number;
  total_vulnerabilities: number;
  recent_campaigns: Campaign[];
  recent_activity: AuditLog[];
}

export interface MitreCoverage {
  tactic: string;
  technique: string;
  tested: boolean;
  findings_count: number;
}

export interface DepartmentLeaderboard {
  best_performing_department: string;
  fastest_response_department: string;
  most_improved_department: string;
  phish_prone_percentage: number;
}

export interface IndustryBenchmark {
  industry: string;
  average_score: number;
}

/* ─────────────────── Pagination ─────────────────── */
export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  page: number;
  limit: number;
  total_pages: number;
}
