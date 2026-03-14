import apiClient from './client';
import { USE_MOCKS } from '@/utils/constants';
import type { CampaignTemplate } from '@/types';

const MOCK_TEMPLATES: CampaignTemplate[] = [
  {
    id: 'temp-1',
    name: 'Full Spectrum Assessment',
    description: 'A comprehensive security assessment covering all 6 attack vectors.',
    attack_types: [
      { type: 'phishing', config: {} },
      { type: 'credential_harvest', config: {} },
      { type: 'sqli_xss', config: {} },
      { type: 'brute_force', config: {} },
      { type: 'incident_response', config: {} },
      { type: 'malware_deception', config: {} },
    ],
    category: 'Comprehensive',
    created_at: new Date().toISOString(),
  },
  {
    id: 'temp-2',
    name: 'Social Engineering Suite',
    description: 'Focuses on human-centric vulnerabilities and social engineering tactics.',
    attack_types: [
      { type: 'phishing', config: {} },
      { type: 'credential_harvest', config: {} },
      { type: 'malware_deception', config: {} },
    ],
    category: 'Social Engineering',
    created_at: new Date().toISOString(),
  },
  {
    id: 'temp-3',
    name: 'Infrastructure Hardening',
    description: 'Tests technical defenses against common web and infrastructure attacks.',
    attack_types: [
      { type: 'sqli_xss', config: {} },
      { type: 'brute_force', config: {} },
    ],
    category: 'Technical',
    created_at: new Date().toISOString(),
  },
];

export async function getTemplates(): Promise<CampaignTemplate[]> {
  if (USE_MOCKS) {
    return MOCK_TEMPLATES;
  }
  try {
    const r = await apiClient.get<CampaignTemplate[]>('/api/templates');
    return r.data;
  } catch {
    return MOCK_TEMPLATES;
  }
}

export async function getTemplate(id: string): Promise<CampaignTemplate> {
  if (USE_MOCKS) {
    const t = MOCK_TEMPLATES.find((x) => x.id === id);
    if (t) return t;
    throw new Error(`Template ${id} not found`);
  }
  const r = await apiClient.get<CampaignTemplate>(`/api/templates/${id}`);
  return r.data;
}
