import type { Severity, AttackType } from '@/types';

/* ─────────────────── API URLs ─────────────────── */
export const API_BASE_URL: string =
  import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:8000';

export const WS_BASE_URL: string =
  import.meta.env.VITE_WS_BASE_URL ?? 'ws://localhost:8000';

/* ─────────────────── Feature flags ─────────────────── */
export const USE_MOCKS: boolean = true; // Use mocks for now as requested

/* ─────────────────── Severity colors ─────────────────── */
export const SEVERITY_COLORS: Record<Severity, string> = {
  critical: 'var(--severity-critical)',
  high: 'var(--severity-high)',
  medium: 'var(--severity-medium)',
  low: 'var(--severity-low)',
  info: 'var(--severity-info)',
};

/* ─────────────────── Campaign status colors ─────────────────── */
export const STATUS_COLORS: Record<string, string> = {
  running: 'var(--status-running)',
  completed: 'var(--status-completed)',
  paused: 'var(--status-paused)',
  failed: 'var(--status-failed)',
  scheduled: 'var(--status-scheduled)',
  draft: 'var(--status-draft)',
};

/* ─────────────────── Attack type labels ─────────────────── */
export const ATTACK_TYPE_LABELS: Record<AttackType, string> = {
  phishing: 'Spear Phishing',
  credential_harvest: 'Credential Harvesting',
  sqli_xss: 'SQL Injection / XSS Scan',
  brute_force: 'Brute Force Attack',
  incident_response: 'Incident Response Drill',
  malware_deception: 'Malware & Deception',
};

/* ─────────────────── Attack type MITRE tags ─────────────────── */
export const ATTACK_TYPE_MITRE: Record<AttackType, string> = {
  phishing: 'T1566 — Phishing',
  credential_harvest: 'T1078 — Valid Accounts',
  sqli_xss: 'T1190 — Exploit Public-Facing Application',
  brute_force: 'T1110 — Brute Force',
  incident_response: 'T1204 — User Execution',
  malware_deception: 'T1027 — Obfuscated Files or Information',
};

/* ─────────────────── Attack type descriptions ─────────────────── */
export const ATTACK_TYPE_DESCRIPTIONS: Record<AttackType, string> = {
  phishing:
    'Sends targeted spear-phishing emails to employees. Tracks open rates, link clicks, credential submission, and response times to build a realistic phishing risk profile.',
  credential_harvest:
    'Deploys realistic credential-harvesting pages mimicking client SSO portals. Tests password reuse policies and employee vigilance against social engineering.',
  sqli_xss:
    'Runs an authenticated SQL injection and cross-site scripting scan against the client\'s web applications using a curated payload library, reporting exploitable endpoints.',
  brute_force:
    'Performs rate-limited brute-force and credential stuffing attacks against exposed login surfaces including SSH, VPN portals, and web applications.',
  incident_response:
    'Simulates an active breach scenario and measures IR team response time, detection accuracy, and escalation procedures end-to-end.',
  malware_deception:
    'Delivers a canary-token payload to endpoints and observes detection/response. Tests EDR coverage, security awareness, and deception technology.',
};

/* ─────────────────── Attack type normalization ─────────────────── */
const BACKEND_TO_FRONTEND_ATTACK_TYPE: Record<string, AttackType> = {
  sql_xss: 'sqli_xss',
  sqli_xss: 'sqli_xss',
  phishing: 'phishing',
  credential_harvest: 'credential_harvest',
  brute_force: 'brute_force',
  incident_response: 'incident_response',
  malware_deception: 'malware_deception',
};

export function normalizeAttackType(type: string): AttackType {
  return BACKEND_TO_FRONTEND_ATTACK_TYPE[type] ?? 'phishing'; // Default to phishing if unknown
}
