import type {
  Client,
  Campaign,
  Attack,
  AttackResult,
  AuditLog,
  DashboardOverview,
  MitreCoverage,
  TargetGroup,
  Report,
} from '@/types';

/* ─────────────────── Clients ─────────────────── */
export const MOCK_CLIENTS: Client[] = [
  {
    id: 'client-1',
    name: 'CorpNet Inc.',
    website_url: 'https://corpnet.internal',
    industry: 'technology',
    contact_email: 'admin@corpnet.internal',
    description: 'Enterprise SaaS provider with a large internal employee network and custom VPN infrastructure.',
    risk_score: 45,
    status: 'active',
    onboarded_at: '2025-10-15T09:00:00Z',
    updated_at: null,
  },
  {
    id: 'client-2',
    name: 'ShopEasy Ltd.',
    website_url: 'https://shopeasy.com',
    industry: 'ecommerce',
    contact_email: 'security@shopeasy.com',
    description: 'Mid-market e-commerce platform handling PCI-DSS compliant payment processing.',
    risk_score: 62,
    status: 'active',
    onboarded_at: '2025-11-20T14:00:00Z',
    updated_at: null,
  },
  {
    id: 'client-3',
    name: 'HealthFirst',
    website_url: 'https://healthfirst.org',
    industry: 'healthcare',
    contact_email: 'it@healthfirst.org',
    description: 'HIPAA-regulated healthcare network with patient portal and telemedicine applications.',
    risk_score: 38,
    status: 'active',
    onboarded_at: '2025-12-01T08:00:00Z',
    updated_at: null,
  },
];

/* ─────────────────── Attacks ─────────────────── */
export const MOCK_ATTACKS: Attack[] = [
  {
    id: 'atk-1',
    campaign_id: 'camp-1',
    attack_type: 'phishing',
    status: 'completed',
    config: {},
    started_at: '2025-12-10T09:05:00Z',
    completed_at: '2025-12-10T09:45:00Z',
    severity: 'high',
    mitre_tactic: 'Initial Access',
    mitre_technique: 'T1566',
  },
  {
    id: 'atk-2',
    campaign_id: 'camp-1',
    attack_type: 'credential_harvest',
    status: 'completed',
    config: {},
    started_at: '2025-12-10T10:00:00Z',
    completed_at: '2025-12-10T10:30:00Z',
    severity: 'critical',
    mitre_tactic: 'Credential Access',
    mitre_technique: 'T1056',
  },
  {
    id: 'atk-3',
    campaign_id: 'camp-1',
    attack_type: 'sqli_xss',
    status: 'completed',
    config: {},
    started_at: '2025-12-10T11:00:00Z',
    completed_at: '2025-12-10T12:15:00Z',
    severity: 'critical',
    mitre_tactic: 'Initial Access',
    mitre_technique: 'T1190',
  },
  {
    id: 'atk-4',
    campaign_id: 'camp-2',
    attack_type: 'brute_force',
    status: 'running',
    config: {},
    started_at: '2026-03-14T08:00:00Z',
    completed_at: null,
    severity: null,
    mitre_tactic: 'Credential Access',
    mitre_technique: 'T1110',
  },
  {
    id: 'atk-5',
    campaign_id: 'camp-2',
    attack_type: 'phishing',
    status: 'running',
    config: {},
    started_at: '2026-03-14T08:30:00Z',
    completed_at: null,
    severity: null,
    mitre_tactic: 'Initial Access',
    mitre_technique: 'T1566',
  },
  {
    id: 'atk-6',
    campaign_id: 'camp-3',
    attack_type: 'sqli_xss',
    status: 'completed',
    config: {},
    started_at: '2026-01-05T10:00:00Z',
    completed_at: '2026-01-05T12:30:00Z',
    severity: 'medium',
    mitre_tactic: 'Initial Access',
    mitre_technique: 'T1190',
  },
  {
    id: 'atk-7',
    campaign_id: 'camp-3',
    attack_type: 'malware_deception',
    status: 'completed',
    config: {},
    started_at: '2026-01-05T13:00:00Z',
    completed_at: '2026-01-05T14:30:00Z',
    severity: 'high',
    mitre_tactic: 'Execution',
    mitre_technique: 'T1204',
  },
  {
    id: 'atk-8',
    campaign_id: 'camp-4',
    attack_type: 'incident_response',
    status: 'completed',
    config: {},
    started_at: '2026-02-10T09:00:00Z',
    completed_at: '2026-02-10T11:00:00Z',
    severity: 'low',
    mitre_tactic: 'Impact',
    mitre_technique: 'T1486',
  },
];

/* ─────────────────── Campaigns ─────────────────── */
export const MOCK_CAMPAIGNS: Campaign[] = [
  {
    id: 'camp-1',
    client_id: 'client-1',
    name: 'CorpNet Full Security Audit',
    description: 'Comprehensive simulation covering phishing, credential harvesting, and web app vulnerabilities.',
    status: 'completed',
    scheduled_at: '2025-12-10T09:00:00Z',
    started_at: '2025-12-10T09:05:00Z',
    completed_at: '2025-12-10T15:00:00Z',
    created_at: '2025-12-05T12:00:00Z',
    total_attacks: 6,
    successful_attacks: 4,
    risk_score: 45,
    attacks: MOCK_ATTACKS.filter((a) => a.campaign_id === 'camp-1'),
  },
  {
    id: 'camp-2',
    client_id: 'client-1',
    name: 'CorpNet Brute Force Test',
    description: 'Targeted brute force and spear phishing simulation against executive team.',
    status: 'running',
    scheduled_at: '2026-03-14T08:00:00Z',
    started_at: '2026-03-14T08:00:00Z',
    completed_at: null,
    created_at: '2026-03-10T09:00:00Z',
    total_attacks: 6,
    successful_attacks: 0,
    risk_score: null,
    attacks: MOCK_ATTACKS.filter((a) => a.campaign_id === 'camp-2'),
  },
  {
    id: 'camp-3',
    client_id: 'client-2',
    name: 'ShopEasy Web App Assessment',
    description: 'SQL injection and malware delivery simulation targeting checkout and admin portal.',
    status: 'paused',
    scheduled_at: '2026-01-05T10:00:00Z',
    started_at: '2026-01-05T10:00:00Z',
    completed_at: null,
    created_at: '2026-01-02T14:00:00Z',
    total_attacks: 6,
    successful_attacks: 2,
    risk_score: null,
    attacks: MOCK_ATTACKS.filter((a) => a.campaign_id === 'camp-3'),
  },
  {
    id: 'camp-4',
    client_id: 'client-2',
    name: 'ShopEasy Incident Response Drill',
    description: 'Full IR simulation with a simulated data breach scenario.',
    status: 'draft',
    scheduled_at: null,
    started_at: null,
    completed_at: null,
    created_at: '2026-02-20T11:00:00Z',
    total_attacks: 6,
    successful_attacks: 0,
    risk_score: null,
    attacks: [],
  },
  {
    id: 'camp-5',
    client_id: 'client-3',
    name: 'HealthFirst HIPAA Compliance Test',
    description: 'Credential harvesting and brute force against patient portal and VPN endpoints.',
    status: 'failed',
    scheduled_at: '2026-03-01T09:00:00Z',
    started_at: '2026-03-01T09:00:00Z',
    completed_at: '2026-03-01T09:45:00Z',
    created_at: '2026-02-25T10:00:00Z',
    total_attacks: 6,
    successful_attacks: 1,
    risk_score: 38,
    attacks: [],
  },
];

/* ─────────────────── Attack Results ─────────────────── */
export const MOCK_ATTACK_RESULTS: AttackResult[] = [
  // Critical (3)
  { id: 'res-1',  attack_id: 'atk-2', finding_type: 'Credential Submitted',     endpoint: '/login',              severity: 'critical', details: {}, remediation_hint: 'Enforce MFA on all login endpoints immediately.', discovered_at: '2025-12-10T10:15:00Z', attack_type: 'credential_harvest' },
  { id: 'res-2',  attack_id: 'atk-3', finding_type: 'SQL Injection',             endpoint: '/api/search',         severity: 'critical', details: {}, remediation_hint: 'Use parameterized queries; sanitize all user inputs.', discovered_at: '2025-12-10T11:30:00Z', attack_type: 'sqli_xss' },
  { id: 'res-3',  attack_id: 'atk-3', finding_type: 'Authentication Bypass',     endpoint: '/admin/panel',        severity: 'critical', details: {}, remediation_hint: 'Patch authentication middleware and rotate admin credentials.', discovered_at: '2025-12-10T12:00:00Z', attack_type: 'sqli_xss' },
  // High (5)
  { id: 'res-4',  attack_id: 'atk-1', finding_type: 'Phishing Click',            endpoint: 'email-link',          severity: 'high', details: {}, remediation_hint: 'Conduct phishing awareness training quarterly.', discovered_at: '2025-12-10T09:20:00Z', attack_type: 'phishing' },
  { id: 'res-5',  attack_id: 'atk-1', finding_type: 'Credential Submitted',      endpoint: 'phishing-page',       severity: 'high', details: {}, remediation_hint: 'Implement FIDO2 hardware keys for executives.', discovered_at: '2025-12-10T09:35:00Z', attack_type: 'phishing' },
  { id: 'res-6',  attack_id: 'atk-3', finding_type: 'Reflected XSS',             endpoint: '/search?q=',          severity: 'high', details: {}, remediation_hint: 'Apply Content-Security-Policy headers; sanitize reflected output.', discovered_at: '2025-12-10T11:45:00Z', attack_type: 'sqli_xss' },
  { id: 'res-7',  attack_id: 'atk-7', finding_type: 'Malware Executed',          endpoint: 'endpoint-host',       severity: 'high', details: {}, remediation_hint: 'Update EDR policies; enforce application whitelisting.', discovered_at: '2026-01-05T13:40:00Z', attack_type: 'malware_deception' },
  { id: 'res-8',  attack_id: 'atk-6', finding_type: 'Blind SQL Injection',       endpoint: '/api/products',       severity: 'high', details: {}, remediation_hint: 'Audit all ORM queries; add WAF rule for SQLi patterns.', discovered_at: '2026-01-05T10:50:00Z', attack_type: 'sqli_xss' },
  // Medium (7)
  { id: 'res-9',  attack_id: 'atk-1', finding_type: 'Email Opened',              endpoint: 'email-client',        severity: 'medium', details: {}, remediation_hint: 'Configure email filtering to block lookalike domains.', discovered_at: '2025-12-10T09:10:00Z', attack_type: 'phishing' },
  { id: 'res-10', attack_id: 'atk-2', finding_type: 'Weak Password Accepted',    endpoint: '/api/auth',           severity: 'medium', details: {}, remediation_hint: 'Enforce minimum password complexity via IAM policy.', discovered_at: '2025-12-10T10:05:00Z', attack_type: 'credential_harvest' },
  { id: 'res-11', attack_id: 'atk-6', finding_type: 'Error Message Disclosure',  endpoint: '/api/orders',         severity: 'medium', details: {}, remediation_hint: 'Disable verbose error messages in production.', discovered_at: '2026-01-05T10:30:00Z', attack_type: 'sqli_xss' },
  { id: 'res-12', attack_id: 'atk-7', finding_type: 'Canary Token Triggered',    endpoint: 'shared-drive',        severity: 'medium', details: {}, remediation_hint: 'Restrict access to sensitive shares; alert on canary reads.', discovered_at: '2026-01-05T13:20:00Z', attack_type: 'malware_deception' },
  { id: 'res-13', attack_id: 'atk-8', finding_type: 'Slow IR Response',          endpoint: 'n/a',                 severity: 'medium', details: {}, remediation_hint: 'Define and rehearse IR playbooks; set alert SLAs.', discovered_at: '2026-02-10T10:30:00Z', attack_type: 'incident_response' },
  { id: 'res-14', attack_id: 'atk-3', finding_type: 'IDOR Vulnerability',        endpoint: '/api/users/:id',      severity: 'medium', details: {}, remediation_hint: 'Implement server-side authorization checks on all resource endpoints.', discovered_at: '2025-12-10T12:10:00Z', attack_type: 'sqli_xss' },
  { id: 'res-15', attack_id: 'atk-2', finding_type: 'Session Fixation',          endpoint: '/api/session',        severity: 'medium', details: {}, remediation_hint: 'Regenerate session tokens on login; use Secure+HttpOnly cookies.', discovered_at: '2025-12-10T10:25:00Z', attack_type: 'credential_harvest' },
  // Low (4)
  { id: 'res-16', attack_id: 'atk-6', finding_type: 'Directory Listing Exposed', endpoint: '/static/',            severity: 'low', details: {}, remediation_hint: 'Disable directory listing in web server config.', discovered_at: '2026-01-05T11:00:00Z', attack_type: 'sqli_xss' },
  { id: 'res-17', attack_id: 'atk-8', finding_type: 'Missing HSTS Header',       endpoint: 'https://healthfirst.org', severity: 'low', details: {}, remediation_hint: 'Add Strict-Transport-Security header with includeSubDomains.', discovered_at: '2026-02-10T09:20:00Z', attack_type: 'incident_response' },
  { id: 'res-18', attack_id: 'atk-1', finding_type: 'Link Preview Leak',         endpoint: 'email-client',        severity: 'low', details: {}, remediation_hint: 'Disable link preview in corporate email clients.', discovered_at: '2025-12-10T09:08:00Z', attack_type: 'phishing' },
  { id: 'res-19', attack_id: 'atk-7', finding_type: 'Unpatched Library',         endpoint: 'package.json',        severity: 'low', details: {}, remediation_hint: 'Update npm dependencies; integrate Dependabot alerts.', discovered_at: '2026-01-05T14:00:00Z', attack_type: 'malware_deception' },
  // Info (1)
  { id: 'res-20', attack_id: 'atk-8', finding_type: 'Port Scan Completed',       endpoint: 'network-perimeter',   severity: 'info', details: {}, remediation_hint: 'Review open ports; close any that are not required.', discovered_at: '2026-02-10T09:05:00Z', attack_type: 'incident_response' },
];

/* ─────────────────── Audit Logs ─────────────────── */
export const MOCK_AUDIT_LOGS: AuditLog[] = [
  { id: 'log-15', admin_id: 'mock-admin-001', action: 'report.emailed',   entity_type: 'report',   entity_id: 'report-1',   details: { recipient: 'admin@corpnet.internal' }, ip_address: '10.0.1.42', timestamp: new Date(Date.now() - 1000 * 60 * 60 * 2).toISOString() },
  { id: 'log-14', admin_id: 'mock-admin-001', action: 'report.generated', entity_type: 'report',   entity_id: 'report-1',   details: { campaign_name: 'CorpNet Full Security Audit' }, ip_address: '10.0.1.42', timestamp: new Date(Date.now() - 1000 * 60 * 60 * 3).toISOString() },
  { id: 'log-13', admin_id: 'mock-admin-001', action: 'campaign.completed', entity_type: 'campaign', entity_id: 'camp-1', details: { campaign_name: 'CorpNet Full Security Audit' }, ip_address: '10.0.1.42', timestamp: new Date(Date.now() - 1000 * 60 * 60 * 24).toISOString() },
  { id: 'log-12', admin_id: 'mock-admin-001', action: 'campaign.started',   entity_type: 'campaign', entity_id: 'camp-1', details: { campaign_name: 'CorpNet Full Security Audit' }, ip_address: '10.0.1.42', timestamp: new Date(Date.now() - 1000 * 60 * 60 * 30).toISOString() },
  { id: 'log-11', admin_id: 'mock-admin-001', action: 'campaign.created',   entity_type: 'campaign', entity_id: 'camp-1', details: { campaign_name: 'CorpNet Full Security Audit' }, ip_address: '10.0.1.42', timestamp: new Date(Date.now() - 1000 * 60 * 60 * 48).toISOString() },
  { id: 'log-10', admin_id: 'mock-admin-001', action: 'admin.login',      entity_type: 'admin',    entity_id: 'mock-admin-001', details: {}, ip_address: '10.0.1.42', timestamp: new Date(Date.now() - 1000 * 60 * 60 * 72).toISOString() },
  { id: 'log-9',  admin_id: 'mock-admin-001', action: 'client.updated',    entity_type: 'client',   entity_id: 'client-1', details: { client_name: 'CorpNet Inc.' }, ip_address: '10.0.1.42', timestamp: new Date(Date.now() - 1000 * 60 * 60 * 100).toISOString() },
  { id: 'log-8',  admin_id: 'mock-admin-001', action: 'client.created',    entity_type: 'client',   entity_id: 'client-1', details: { client_name: 'CorpNet Inc.' }, ip_address: '10.0.1.42', timestamp: new Date(Date.now() - 1000 * 60 * 60 * 150).toISOString() },
  { id: 'log-7',  admin_id: 'mock-admin-001', action: 'campaign.started',  entity_type: 'campaign', entity_id: 'camp-3', details: { campaign_name: 'ShopEasy Web App Assessment' }, ip_address: '10.0.1.42', timestamp: new Date(Date.now() - 1000 * 60 * 60 * 200).toISOString() },
  { id: 'log-6',  admin_id: 'mock-admin-001', action: 'campaign.created',  entity_type: 'campaign', entity_id: 'camp-3', details: { campaign_name: 'ShopEasy Web App Assessment' }, ip_address: '10.0.1.42', timestamp: new Date(Date.now() - 1000 * 60 * 60 * 250).toISOString() },
  { id: 'log-5',  admin_id: 'mock-admin-001', action: 'report.emailed',   entity_type: 'report',   entity_id: 'report-4',   details: { recipient: 'security@shopeasy.com' }, ip_address: '10.0.1.42', timestamp: new Date(Date.now() - 1000 * 60 * 60 * 300).toISOString() },
  { id: 'log-4',  admin_id: 'mock-admin-001', action: 'report.generated',  entity_type: 'report',   entity_id: 'report-4',   details: { campaign_name: 'ShopEasy Web App Assessment' }, ip_address: '10.0.1.42', timestamp: new Date(Date.now() - 1000 * 60 * 60 * 350).toISOString() },
  { id: 'log-3',  admin_id: 'mock-admin-001', action: 'client.created',    entity_type: 'client',   entity_id: 'client-2', details: { client_name: 'ShopEasy Ltd.' }, ip_address: '10.0.1.42', timestamp: new Date(Date.now() - 1000 * 60 * 60 * 400).toISOString() },
  { id: 'log-2',  admin_id: 'mock-admin-001', action: 'admin.login',      entity_type: 'admin',    entity_id: 'mock-admin-001', details: {}, ip_address: '10.0.1.42', timestamp: new Date(Date.now() - 1000 * 60 * 60 * 500).toISOString() },
  { id: 'log-1',  admin_id: 'mock-admin-001', action: 'client.created',    entity_type: 'client',   entity_id: 'client-3', details: { client_name: 'HealthFirst' }, ip_address: '10.0.1.42', timestamp: new Date(Date.now() - 1000 * 60 * 60 * 600).toISOString() },
];

/* ─────────────────── Reports ─────────────────── */
export const MOCK_REPORTS: Report[] = [
  {
    id: 'report-1',
    campaign_id: 'camp-1',
    client_id: 'client-1',
    report_type: 'technical',
    content: {
      executive_summary: 'The security audit of CorpNet Inc. revealed several critical vulnerabilities in the employee VPN and internal services. Phishing remains the primary vector for initial access.',
      attack_findings: { phishing: 3, credential_harvest: 2, sqli_xss: 3 },
      risk_breakdown: { critical: 3, high: 2, medium: 4, low: 5, info: 2 },
      top_vulnerabilities: [
        'Unauthenticated SQL Injection in search endpoint',
        'Weak password policies across internal applications',
        'Lack of multi-factor authentication for remote access',
      ],
    },
    ai_recommendations: 'Implement input sanitization on all API endpoints accepting user input.\nEnable account lockout after 5 failed login attempts.\nEnforce mandatory MFA for all VPN and SSO connections.',
    pdf_path: '/reports/report-1.pdf',
    emailed_at: '2025-12-11T10:00:00Z',
    created_at: '2025-12-11T09:00:00Z',
  },
  {
    id: 'report-2',
    campaign_id: 'camp-3',
    client_id: 'client-2',
    report_type: 'executive',
    content: {
      executive_summary: 'ShopEasy Ltd. demonstrates a moderate security posture, but significant risks were identified in the e-commerce checkout flow. Management should prioritize payment processing security.',
      attack_findings: { sqli_xss: 4, malware_deception: 2 },
      risk_breakdown: { critical: 1, high: 3, medium: 2, low: 4, info: 1 },
      top_vulnerabilities: [
        'Stored XSS in customer review section',
        'Information disclosure in order status API',
        'Outdated dependencies in front-end framework',
      ],
    },
    ai_recommendations: 'Update all web application dependencies to their latest stable versions.\nImplement Content Security Policy (CSP) to mitigate XSS risks.\nConduct regular vulnerability scanning on all public-facing assets.',
    pdf_path: null,
    emailed_at: null,
    created_at: '2026-01-06T14:00:00Z',
  },
  {
    id: 'report-3',
    campaign_id: 'camp-1',
    client_id: 'client-1',
    report_type: 'executive',
    content: {
      executive_summary: 'Overall risk score for CorpNet Inc. has increased due to successful spear-phishing attempts. Immediate focus on human risk management is required.',
      attack_findings: { phishing: 5, credential_harvest: 3 },
      risk_breakdown: { critical: 2, high: 4, medium: 5, low: 2, info: 1 },
      top_vulnerabilities: [
        'Successful spear-phishing of executive accounts',
        'Credential reuse across multiple platforms',
        'Lack of endpoint detection and response (EDR) coverage',
      ],
    },
    ai_recommendations: 'Roll out advanced email protection and phishing simulation training.\nInitiate a company-wide password reset and enforce unique credentials.\nExpand EDR deployment to all corporate-managed devices.',
    pdf_path: '/reports/report-3.pdf',
    emailed_at: null,
    created_at: '2025-12-12T11:00:00Z',
  },
  {
    id: 'report-4',
    campaign_id: 'camp-3',
    client_id: 'client-2',
    report_type: 'technical',
    content: {
      executive_summary: 'Technical deep-dive into ShopEasy Ltd. infrastructure. Several misconfigurations in the web server and database layer were identified and exploited.',
      attack_findings: { sqli_xss: 6, brute_force: 3 },
      risk_breakdown: { critical: 4, high: 5, medium: 3, low: 1, info: 0 },
      top_vulnerabilities: [
        'Blind SQL Injection in payment gateway integration',
        'Weak SSH configuration on database servers',
        'Insecure direct object reference (IDOR) in admin portal',
      ],
    },
    ai_recommendations: 'Switch to parameterized queries for all database interactions.\nHarden SSH configurations and disable password-based authentication.\nPerform a comprehensive authorization audit of the admin portal.',
    pdf_path: null,
    emailed_at: '2026-01-07T09:30:00Z',
    created_at: '2026-01-07T08:00:00Z',
  },
];

/* ─────────────────── Mock Settings ─────────────────── */
export const MOCK_SETTINGS = {
  gmail_sender_email: 'security@attacksimulator.io',
  gmail_status: 'connected',
  openrouter_model: 'anthropic/claude-3-haiku',
  openrouter_status: 'connected',
};


/* ─────────────────── Dashboard Overview ─────────────────── */
export const MOCK_DASHBOARD_OVERVIEW: DashboardOverview = {
  total_clients: 3,
  active_campaigns: 1,
  avg_risk_score: 48,
  total_vulnerabilities: 20,
  recent_campaigns: MOCK_CAMPAIGNS,
  recent_activity: MOCK_AUDIT_LOGS,
};

/* ─────────────────── Risk Score History (per client) ─────────────────── */
export const MOCK_RISK_SCORE_HISTORY: Record<string, Array<{ date: string; score: number }>> = {
  'client-1': [
    { date: '2025-09-01', score: 28 },
    { date: '2025-10-15', score: 35 },
    { date: '2025-11-01', score: 42 },
    { date: '2025-12-01', score: 38 },
    { date: '2025-12-10', score: 45 },
    { date: '2026-01-15', score: 50 },
  ],
  'client-2': [
    { date: '2025-10-01', score: 40 },
    { date: '2025-11-01', score: 55 },
    { date: '2025-12-01', score: 60 },
    { date: '2026-01-05', score: 58 },
    { date: '2026-02-01', score: 62 },
    { date: '2026-03-01', score: 65 },
  ],
  'client-3': [
    { date: '2025-11-15', score: 20 },
    { date: '2025-12-01', score: 25 },
    { date: '2026-01-01', score: 30 },
    { date: '2026-02-01', score: 35 },
    { date: '2026-03-01', score: 38 },
    { date: '2026-03-14', score: 36 },
  ],
};

/* ─────────────────── MITRE Coverage ─────────────────── */
export const MOCK_MITRE_COVERAGE: MitreCoverage[] = [
  { tactic: 'Initial Access',     technique: 'T1566 — Phishing',                     tested: true,  findings_count: 3 },
  { tactic: 'Credential Access',  technique: 'T1056 — Input Capture',                tested: true,  findings_count: 5 },
  { tactic: 'Initial Access',     technique: 'T1190 — Exploit Public-Facing App',    tested: true,  findings_count: 2 },
  { tactic: 'Credential Access',  technique: 'T1110 — Brute Force',                  tested: false, findings_count: 0 },
  { tactic: 'Impact',             technique: 'T1486 — Data Encrypted for Impact',    tested: false, findings_count: 0 },
  { tactic: 'Execution',          technique: 'T1204 — User Execution',               tested: false, findings_count: 0 },
];

/* ─────────────────── Vulnerability Trends (weekly, 8 weeks) ─────────────────── */
export const MOCK_VULNERABILITY_TRENDS = [
  { date: '2026-01-18', critical: 5, high: 8, medium: 12, low: 6, info: 2 },
  { date: '2026-01-25', critical: 5, high: 7, medium: 11, low: 5, info: 2 },
  { date: '2026-02-01', critical: 4, high: 6, medium: 10, low: 5, info: 1 },
  { date: '2026-02-08', critical: 4, high: 6, medium:  9, low: 4, info: 1 },
  { date: '2026-02-15', critical: 3, high: 5, medium:  9, low: 4, info: 1 },
  { date: '2026-02-22', critical: 3, high: 5, medium:  8, low: 3, info: 1 },
  { date: '2026-03-01', critical: 3, high: 5, medium:  7, low: 4, info: 1 },
  { date: '2026-03-08', critical: 3, high: 5, medium:  7, low: 4, info: 1 },
];

/* ─────────────────── Attack Distribution ─────────────────── */
export const MOCK_ATTACK_DISTRIBUTION = [
  { attack_type: 'phishing'          as const, count: 2, findings: 5 },
  { attack_type: 'credential_harvest' as const, count: 2, findings: 4 },
  { attack_type: 'sqli_xss'          as const, count: 3, findings: 7 },
  { attack_type: 'brute_force'        as const, count: 1, findings: 0 },
  { attack_type: 'incident_response'  as const, count: 1, findings: 3 },
  { attack_type: 'malware_deception'  as const, count: 2, findings: 3 },
];

/* ─────────────────── Risk Scores (for dashboard chart) ─────────────────── */
export const MOCK_RISK_SCORES = MOCK_CLIENTS.map((c) => ({
  client_id: c.id,
  client_name: c.name,
  risk_score: c.risk_score,
  industry: c.industry,
}));

/* ─────────────────── Industry Benchmarks ─────────────────── */
export const MOCK_INDUSTRY_BENCHMARKS = {
  benchmarks: [
    { industry: 'technology',  average_score: 55 },
    { industry: 'ecommerce',   average_score: 60 },
    { industry: 'healthcare',  average_score: 45 },
    { industry: 'financial',   average_score: 65 },
    { industry: 'education',   average_score: 50 },
  ],
};

/* ─────────────────── Mock Target Groups ─────────────────── */
export const MOCK_TARGET_GROUPS: TargetGroup[] = [
  {
    id: 'tg-1',
    client_id: 'client-1',
    name: 'Engineering',
    department: 'Engineering',
    members: [
      { email: 'alice@corpnet.internal', name: 'Alice Chen', role: 'Senior Engineer' },
      { email: 'bob@corpnet.internal',   name: 'Bob Malik',  role: 'DevOps' },
    ],
    created_at: '2025-10-16T09:00:00Z',
  },
  {
    id: 'tg-2',
    client_id: 'client-1',
    name: 'Executive',
    department: 'Executive',
    members: [
      { email: 'ceo@corpnet.internal', name: 'Carl Wei', role: 'CEO' },
    ],
    created_at: '2025-10-16T09:10:00Z',
  },
];
