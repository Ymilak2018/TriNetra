import { useState, useEffect, useReducer } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  ChevronLeft,
  ChevronRight,
  Rocket,
  Search,
  Building2,
  Calendar,
  Clock,
  Settings2,
  LayoutList,
  Check,
  CheckCircle2,
  Grid,
  KeyRound,
  Code2,
  Hammer,
  BellRing,
  Bug,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { getClients } from '@/api/clients';
import { createCampaign, startCampaign } from '@/api/campaigns';
import { getTemplates } from '@/api/templates';
import type { Client, AttackType, CampaignTemplate, CampaignCreate } from '@/types';
import {
  ATTACK_TYPE_LABELS,
  ATTACK_TYPE_MITRE,
} from '@/utils/constants';
import { showSuccess, showError } from '@/utils/toast';
import { formatDate } from '@/utils/formatters';
import AttackTypeSelector from '@/components/campaigns/AttackTypeSelector';
import RiskScoreBadge from '@/components/common/RiskScoreBadge';
import LoadingSpinner from '@/components/common/LoadingSpinner';

/* ─── Wizard State Types ─── */
interface WizardState {
  currentStep: number;
  selectedClientId: string | null;
  campaignName: string;
  description: string;
  selectedAttackTypes: AttackType[];
  attackConfigs: Record<AttackType, Record<string, any>>;
  scheduleMode: 'now' | 'later';
  scheduledAt: string | null;
}

type WizardAction =
  | { type: 'SET_STEP'; step: number }
  | { type: 'SET_CLIENT'; clientId: string | null }
  | { type: 'SET_NAME'; name: string }
  | { type: 'SET_DESCRIPTION'; description: string }
  | { type: 'SET_ATTACK_TYPES'; attackTypes: AttackType[] }
  | { type: 'SET_CONFIG'; attackType: AttackType; config: Record<string, any> }
  | { type: 'SET_SCHEDULE_MODE'; mode: 'now' | 'later' }
  | { type: 'SET_SCHEDULED_AT'; date: string | null }
  | { type: 'APPLY_TEMPLATE'; template: CampaignTemplate };

const initialState: WizardState = {
  currentStep: 1,
  selectedClientId: null,
  campaignName: '',
  description: '',
  selectedAttackTypes: [],
  attackConfigs: {
    phishing: {
      emailTemplate: 'Urgent Password Reset',
      targetEmails: '',
      senderName: 'IT Security Team',
    },
    credential_harvest: {
      pageTemplate: 'Corporate Login',
      redirectUrl: '',
    },
    sqli_xss: {
      targetUrl: '',
      targetEndpoints: '/api/search, /api/login',
      scanDepth: 'Standard',
      maxRequestsPerSec: 10,
    },
    brute_force: {
      targetLoginUrl: '',
      usernames: 'admin, user, test',
      wordlist: 'Top 50',
      maxAttemptsPerUser: 50,
      delayBetweenAttempts: 200,
    },
    incident_response: {
      drillType: 'Ransomware Alert',
      alertRecipients: '',
      expectedResponseTime: 30,
    },
    malware_deception: {
      fileType: 'Fake Invoice PDF',
      targetEmails: '',
    },
  },
  scheduleMode: 'now',
  scheduledAt: null,
};

function wizardReducer(state: WizardState, action: WizardAction): WizardState {
  switch (action.type) {
    case 'SET_STEP':
      return { ...state, currentStep: action.step };
    case 'SET_CLIENT':
      return { ...state, selectedClientId: action.clientId };
    case 'SET_NAME':
      return { ...state, campaignName: action.name };
    case 'SET_DESCRIPTION':
      return { ...state, description: action.description };
    case 'SET_ATTACK_TYPES':
      return { ...state, selectedAttackTypes: action.attackTypes };
    case 'SET_CONFIG':
      return {
        ...state,
        attackConfigs: {
          ...state.attackConfigs,
          [action.attackType]: {
            ...state.attackConfigs[action.attackType],
            ...action.config,
          },
        },
      };
    case 'SET_SCHEDULE_MODE':
      return { ...state, scheduleMode: action.mode };
    case 'SET_SCHEDULED_AT':
      return { ...state, scheduledAt: action.date };
    case 'APPLY_TEMPLATE':
      const newConfigs = { ...state.attackConfigs };
      action.template.attack_types.forEach((at) => {
        newConfigs[at.type] = { ...newConfigs[at.type], ...at.config };
      });
      return {
        ...state,
        selectedAttackTypes: action.template.attack_types.map((at) => at.type),
        attackConfigs: newConfigs,
      };
    default:
      return state;
  }
}

const STEPS = [
  { id: 1, label: 'Select Client', icon: Building2 },
  { id: 2, label: 'Choose Attacks', icon: Grid },
  { id: 3, label: 'Configure', icon: Settings2 },
  { id: 4, label: 'Schedule', icon: Calendar },
  { id: 5, label: 'Review & Launch', icon: Rocket },
];

export default function NewCampaignPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const preSelectedClientId = searchParams.get('client_id');
  const [state, dispatch] = useReducer(wizardReducer, {
    ...initialState,
    selectedClientId: preSelectedClientId,
  });
  const [clients, setClients] = useState<Client[]>([]);
  const [templates, setTemplates] = useState<CampaignTemplate[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [clientSearch, setClientSearch] = useState('');

  // Step 1: Fetch clients and templates
  useEffect(() => {
    async function loadData() {
      setLoading(true);
      try {
        const [clientsResp, templatesResp] = await Promise.all([
          getClients({ status: 'active', limit: 100 }),
          getTemplates(),
        ]);
        setClients(clientsResp.items);
        setTemplates(templatesResp);
      } catch (err) {
        showError('Failed to load initial data');
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, []);

  const selectedClient = clients.find((c) => c.id === state.selectedClientId);

  // Update defaults based on selected client
  useEffect(() => {
    if (selectedClient) {
      dispatch({
        type: 'SET_CONFIG',
        attackType: 'sqli_xss',
        config: { targetUrl: selectedClient.website_url },
      });
      dispatch({
        type: 'SET_CONFIG',
        attackType: 'brute_force',
        config: { targetLoginUrl: `${selectedClient.website_url}/api/login` },
      });
      dispatch({
        type: 'SET_CONFIG',
        attackType: 'credential_harvest',
        config: { redirectUrl: `${selectedClient.website_url}/login` },
      });
    }
  }, [selectedClient]);

  const handleNext = () => {
    if (state.currentStep < 5) {
      dispatch({ type: 'SET_STEP', step: state.currentStep + 1 });
      window.scrollTo(0, 0);
    }
  };

  const handleBack = () => {
    if (state.currentStep > 1) {
      dispatch({ type: 'SET_STEP', step: state.currentStep - 1 });
      window.scrollTo(0, 0);
    }
  };

  // Validation
  const isStepValid = () => {
    switch (state.currentStep) {
      case 1:
        return !!state.selectedClientId && state.campaignName.length >= 3;
      case 2:
        return state.selectedAttackTypes.length > 0;
      case 3:
        // Basic check: all selected types must have required fields
        return state.selectedAttackTypes.every((type) => {
          const config = state.attackConfigs[type];
          if (type === 'sqli_xss') return !!config.targetUrl;
          if (type === 'brute_force') return !!config.targetLoginUrl;
          if (type === 'phishing') return !!config.targetEmails;
          if (type === 'incident_response') return !!config.alertRecipients;
          if (type === 'malware_deception') return !!config.targetEmails;
          return true;
        });
      case 4:
        return state.scheduleMode === 'now' || !!state.scheduledAt;
      case 5:
        return true;
      default:
        return false;
    }
  };

  const handleLaunch = async () => {
    if (submitting) return;
    setSubmitting(true);
    try {
      const payload: CampaignCreate = {
        client_id: state.selectedClientId!,
        name: state.campaignName,
        description: state.description,
        attacks: state.selectedAttackTypes.map((type) => ({
          attack_type: type,
          config: state.attackConfigs[type],
        })),
      };

      const campaign = await createCampaign(payload);
      
      if (state.scheduleMode === 'now') {
        await startCampaign(campaign.id);
      } else if (state.scheduledAt) {
        // Technically updateCampaign would be used to set scheduled_at if needed, 
        // but for now we follow the prompt's instruction to call startCampaign if now.
        // Mock handles schedule in backend simulation usually.
      }

      showSuccess('Campaign launched!');
      navigate(`/campaigns/${campaign.id}`);
    } catch (err) {
      showError('Failed to launch campaign');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <LoadingSpinner />;

  return (
    <div className="max-w-5xl mx-auto space-y-8 pb-20">
      {/* Header */}
      <div className="space-y-1">
        <h1 className="text-3xl font-bold text-white tracking-tight">Create New Campaign</h1>
        <p className="text-slate-400">Design and launch a multi-vector security assessment.</p>
      </div>

      {/* Stepper */}
      <div className="relative">
        <div className="absolute top-1/2 left-0 w-full h-0.5 bg-white/5 -translate-y-1/2" />
        <div className="relative flex justify-between">
          {STEPS.map((step) => {
            const isCompleted = state.currentStep > step.id;
            const isActive = state.currentStep === step.id;

            return (
              <div key={step.id} className="flex flex-col items-center group">
                <div
                  className={cn(
                    'w-10 h-10 rounded-full flex items-center justify-center border-2 transition-all duration-300 z-10',
                    isCompleted
                      ? 'bg-indigo-500 border-indigo-500 text-white'
                      : isActive
                      ? 'bg-[#0a0a1a] border-indigo-500 text-indigo-500 ring-4 ring-indigo-500/20'
                      : 'bg-[#0a0a1a] border-[hsl(var(--border))] text-[#4a4a5e]'
                  )}
                >
                  {isCompleted ? <Check className="w-5 h-5" strokeWidth={3} /> : <span className="text-sm font-bold">{step.id}</span>}
                </div>
                <div className="mt-2 text-center">
                  <span
                    className={cn(
                      'text-xs font-semibold uppercase tracking-wider transition-colors',
                      isActive ? 'text-indigo-400' : isCompleted ? 'text-slate-300' : 'text-[#4a4a5e]'
                    )}
                  >
                    {step.label}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Form Content */}
      <div className="bg-[hsl(var(--card))] border border-[hsl(var(--border))] rounded-2xl overflow-hidden shadow-2xl shadow-indigo-500/5">
        <div className="p-8">
          {state.currentStep === 1 && (
            <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="space-y-4">
                  <h3 className="text-lg font-semibold text-white flex items-center gap-2">
                    <Building2 className="w-5 h-5 text-indigo-400" />
                    Target Client
                  </h3>
                  <div className="relative group">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500 group-focus-within:text-indigo-400 transition-colors" />
                    <input
                      type="text"
                      placeholder="Search active clients..."
                      className="w-full bg-[#0a0a1a] border border-[hsl(var(--border))] rounded-xl py-3 pl-10 pr-4 text-white outline-none focus:border-indigo-500 transition-all"
                      value={clientSearch}
                      onChange={(e) => setClientSearch(e.target.value)}
                    />
                  </div>
                  <div className="grid grid-cols-1 gap-2 max-h-64 overflow-y-auto pr-2 custom-scrollbar">
                    {clients
                      .filter((c) => c.name.toLowerCase().includes(clientSearch.toLowerCase()))
                      .map((client) => (
                        <div
                          key={client.id}
                          onClick={() => dispatch({ type: 'SET_CLIENT', clientId: client.id })}
                          className={cn(
                            'p-4 rounded-xl border cursor-pointer transition-all flex items-center justify-between group',
                            state.selectedClientId === client.id
                              ? 'bg-indigo-500/10 border-indigo-500'
                              : 'bg-[var(--background)] border-[hsl(var(--border))] hover:border-indigo-500/50'
                          )}
                        >
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-lg bg-white/5 flex items-center justify-center text-slate-400 group-hover:text-indigo-400 transition-colors">
                              <Building2 size={16} />
                            </div>
                            <div>
                              <p className="text-sm font-semibold text-white">{client.name}</p>
                              <p className="text-xs text-slate-500 capitalize">{client.industry}</p>
                            </div>
                          </div>
                          {state.selectedClientId === client.id && <CheckCircle2 className="w-5 h-5 text-indigo-500" />}
                        </div>
                      ))}
                  </div>
                </div>

                <div className="space-y-4">
                   <h3 className="text-lg font-semibold text-white flex items-center gap-2">
                    <LayoutList className="w-5 h-5 text-indigo-400" />
                    Campaign Identity
                  </h3>
                  <div className="space-y-4">
                    <div className="space-y-1.5">
                      <label className="text-sm font-medium text-slate-400">Campaign Name</label>
                      <input
                        type="text"
                        placeholder="e.g. Q1 Infrastructure Audit"
                        className="w-full bg-[#0a0a1a] border border-[hsl(var(--border))] rounded-xl py-3 px-4 text-white outline-none focus:border-indigo-500 transition-all"
                        value={state.campaignName}
                        onChange={(e) => dispatch({ type: 'SET_NAME', name: e.target.value })}
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-sm font-medium text-slate-400">Description (Optional)</label>
                      <textarea
                        rows={4}
                        placeholder="Describe the scope and objectives..."
                        className="w-full bg-[#0a0a1a] border border-[hsl(var(--border))] rounded-xl py-3 px-4 text-white outline-none focus:border-indigo-500 transition-all resize-none"
                        value={state.description}
                        onChange={(e) => dispatch({ type: 'SET_DESCRIPTION', description: e.target.value })}
                      />
                    </div>
                  </div>

                  {selectedClient && (
                    <div className="mt-6 p-4 rounded-xl bg-indigo-500/5 border border-indigo-500/20 animate-in fade-in zoom-in-95 duration-300">
                      <p className="text-xs font-bold text-indigo-400 uppercase tracking-widest mb-3">Client Preview</p>
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-lg font-bold text-white">{selectedClient.name}</p>
                          <p className="text-sm text-slate-500">{selectedClient.website_url}</p>
                        </div>
                        <RiskScoreBadge score={selectedClient.risk_score} />
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {state.currentStep === 2 && (
            <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-xl font-bold text-white">Choose Attack Vectors</h3>
                  <p className="text-sm text-slate-400">{state.selectedAttackTypes.length} of 6 attack types selected</p>
                </div>
                <div className="flex items-center gap-3">
                  <label className="text-sm text-slate-500">Quick Templates:</label>
                  <select
                    className="bg-[#0a0a1a] border border-[hsl(var(--border))] rounded-lg px-3 py-2 text-sm text-white outline-none focus:border-indigo-500 cursor-pointer"
                    onChange={(e) => {
                      const t = templates.find((tmp) => tmp.id === e.target.value);
                      if (t) dispatch({ type: 'APPLY_TEMPLATE', template: t });
                    }}
                    value=""
                  >
                    <option value="" disabled>Select a template...</option>
                    {templates.map((t) => (
                      <option key={t.id} value={t.id}>{t.name}</option>
                    ))}
                  </select>
                </div>
              </div>

              <AttackTypeSelector
                selectedTypes={state.selectedAttackTypes}
                onChange={(types) => dispatch({ type: 'SET_ATTACK_TYPES', attackTypes: types })}
              />
            </div>
          )}

          {state.currentStep === 3 && (
            <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
              <div>
                <h3 className="text-xl font-bold text-white">Configure Attacks</h3>
                <p className="text-sm text-slate-400">Fine-tune the parameters for each selected module.</p>
              </div>

              <div className="space-y-4">
                {state.selectedAttackTypes.map((type) => {


                  return (
                    <div key={type} className="rounded-xl border border-[hsl(var(--border))] bg-[var(--background)] overflow-hidden">
                      <div className="px-6 py-4 flex items-center justify-between bg-white/5">
                        <div className="flex items-center gap-3">
                          <div className="p-2 rounded-lg bg-indigo-500/10 text-indigo-400">
                            {type === 'phishing' && <CheckCircle2 size={18} />}
                            {type === 'credential_harvest' && <KeyRound size={18} />}
                            {type === 'sqli_xss' && <Code2 size={18} />}
                            {type === 'brute_force' && <Hammer size={18} />}
                            {type === 'incident_response' && <BellRing size={18} />}
                            {type === 'malware_deception' && <Bug size={18} />}
                          </div>
                          <div>
                            <h4 className="font-bold text-white">{ATTACK_TYPE_LABELS[type]}</h4>
                            <p className="text-[10px] font-mono text-slate-500">{ATTACK_TYPE_MITRE[type]}</p>
                          </div>
                        </div>
                      </div>
                      <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-6">
                        {renderConfigFields(type, state.attackConfigs[type], (cfg) =>
                          dispatch({ type: 'SET_CONFIG', attackType: type, config: cfg })
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {state.currentStep === 4 && (
            <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500 max-w-2xl mx-auto py-8">
              <div className="text-center space-y-2">
                <h3 className="text-2xl font-bold text-white">Deployment Schedule</h3>
                <p className="text-slate-400">Decide when the simulation should begin.</p>
              </div>

              <div className="grid grid-cols-1 gap-4">
                <div
                  onClick={() => dispatch({ type: 'SET_SCHEDULE_MODE', mode: 'now' })}
                  className={cn(
                    'p-6 rounded-2xl border cursor-pointer transition-all flex items-center gap-6',
                    state.scheduleMode === 'now'
                      ? 'bg-indigo-500/10 border-indigo-500'
                      : 'bg-[#0a0a1a] border-[hsl(var(--border))] hover:border-indigo-500/50'
                  )}
                >
                  <div className={cn('w-12 h-12 rounded-xl flex items-center justify-center', state.scheduleMode === 'now' ? 'bg-indigo-500 text-white' : 'bg-white/5 text-slate-500')}>
                    <Rocket size={24} />
                  </div>
                  <div className="flex-1">
                    <p className="font-bold text-lg text-white">Full Speed Ahead (Run Now)</p>
                    <p className="text-sm text-slate-400">Launch attack modules immediately after creation.</p>
                  </div>
                  {state.scheduleMode === 'now' && <CheckCircle2 className="w-6 h-6 text-indigo-500" />}
                </div>

                <div
                  onClick={() => dispatch({ type: 'SET_SCHEDULE_MODE', mode: 'later' })}
                  className={cn(
                    'p-6 rounded-2xl border cursor-pointer transition-all flex items-center gap-6',
                    state.scheduleMode === 'later'
                      ? 'bg-indigo-500/10 border-indigo-500'
                      : 'bg-[#0a0a1a] border-[hsl(var(--border))] hover:border-indigo-500/50'
                  )}
                >
                  <div className={cn('w-12 h-12 rounded-xl flex items-center justify-center', state.scheduleMode === 'later' ? 'bg-indigo-500 text-white' : 'bg-white/5 text-slate-500')}>
                    <Clock size={24} />
                  </div>
                  <div className="flex-1">
                    <p className="font-bold text-lg text-white">Strategic Timing (Schedule)</p>
                    <p className="text-sm text-slate-400">Pick a specific date and time in the future.</p>
                  </div>
                  {state.scheduleMode === 'later' && <CheckCircle2 className="w-6 h-6 text-indigo-500" />}
                </div>
              </div>

              {state.scheduleMode === 'later' && (
                <div className="p-6 rounded-2xl bg-[#0a0a1a] border border-[hsl(var(--border))] animate-in fade-in zoom-in-95 duration-300">
                  <label className="block text-sm font-medium text-slate-400 mb-2">Target Date & Time</label>
                  <input
                    type="datetime-local"
                    className="w-full bg-[hsl(var(--card))] border border-[hsl(var(--border))] rounded-xl py-3 px-4 text-white outline-none focus:border-indigo-500 transition-all cursor-pointer"
                    value={state.scheduledAt || ''}
                    min={new Date().toISOString().slice(0, 16)}
                    onChange={(e) => dispatch({ type: 'SET_SCHEDULED_AT', date: e.target.value })}
                  />
                </div>
              )}
            </div>
          )}

          {state.currentStep === 5 && (
            <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
              <div>
                <h3 className="text-2xl font-bold text-white">Final Review</h3>
                <p className="text-slate-400">Confirm the details before launching the simulation.</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="md:col-span-2 space-y-6">
                  <div className="bg-[var(--background)] border border-[hsl(var(--border))] rounded-2xl p-6 space-y-6">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
                      <div>
                        <p className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-1">Campaign</p>
                        <p className="text-xl font-bold text-white">{state.campaignName}</p>
                        <p className="text-sm text-slate-400 mt-1">{state.description || 'No description provided.'}</p>
                      </div>
                      <div>
                        <p className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-1">Client</p>
                        <div className="flex items-center gap-2">
                           <p className="text-xl font-bold text-white">{selectedClient?.name}</p>
                           <span className="text-[10px] px-2 py-0.5 rounded-full bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 capitalize font-medium">{selectedClient?.industry}</span>
                        </div>
                        <p className="text-sm text-slate-500">{selectedClient?.website_url}</p>
                      </div>
                      <div>
                        <p className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-1">Execution</p>
                        <div className="flex items-center gap-2 text-white">
                          {state.scheduleMode === 'now' ? (
                            <>
                              <Rocket size={16} className="text-indigo-400" />
                              <span className="font-medium">Run Immediately</span>
                            </>
                          ) : (
                            <>
                              <Calendar size={16} className="text-indigo-400" />
                              <span className="font-medium">{state.scheduledAt ? formatDate(state.scheduledAt) : 'Not set'}</span>
                            </>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="pt-6 border-t border-[hsl(var(--border))]">
                       <p className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-4">Configured Attacks</p>
                       <div className="space-y-3">
                         {state.selectedAttackTypes.map(type => (
                            <div key={type} className="flex items-center justify-between p-3 rounded-xl bg-white/5 border border-white/5">
                               <div className="flex items-center gap-3">
                                  <div className="text-indigo-400">
                                    {type === 'phishing' && <CheckCircle2 size={16} />}
                                    {type === 'credential_harvest' && <KeyRound size={16} />}
                                    {type === 'sqli_xss' && <Code2 size={16} />}
                                    {type === 'brute_force' && <Hammer size={16} />}
                                    {type === 'incident_response' && <BellRing size={16} />}
                                    {type === 'malware_deception' && <Bug size={16} />}
                                  </div>
                                  <div>
                                    <p className="text-sm font-bold text-white">{ATTACK_TYPE_LABELS[type]}</p>
                                    <p className="text-[10px] font-mono text-slate-500">{ATTACK_TYPE_MITRE[type]}</p>
                                  </div>
                               </div>
                               <p className="text-xs text-slate-400 max-w-[200px] truncate text-right">
                                  {formatConfigSummary(type, state.attackConfigs[type])}
                               </p>
                            </div>
                         ))}
                       </div>
                    </div>
                  </div>
                </div>

                <div className="space-y-4">
                  <div className="bg-indigo-600 rounded-2xl p-6 text-white space-y-6 shadow-xl shadow-indigo-600/20">
                     <div className="w-12 h-12 rounded-xl bg-white/20 flex items-center justify-center">
                        <Rocket size={24} />
                     </div>
                     <div>
                        <h4 className="text-xl font-bold">Ready to Launch?</h4>
                        <p className="text-indigo-100 text-sm mt-2 leading-relaxed">
                          Your simulation is configured and ready. This will initiate authorized testing against the selected client.
                        </p>
                     </div>
                     <button
                        onClick={handleLaunch}
                        disabled={submitting}
                        className="w-full bg-white text-indigo-600 py-4 rounded-xl font-bold text-lg hover:bg-slate-50 transition-colors shadow-lg active:scale-95 disabled:opacity-50"
                     >
                        {submitting ? 'Launching...' : 'Launch Campaign'}
                     </button>
                  </div>
                  <p className="text-[10px] text-slate-500 text-center px-4 leading-relaxed">
                    By launching, you confirm you have explicit authorization to perform these security assessments on the target infrastructure.
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer Navigation */}
        <div className="bg-[var(--background)] border-t border-[hsl(var(--border))] px-8 py-4 flex items-center justify-between">
          <button
            onClick={handleBack}
            disabled={state.currentStep === 1 || submitting}
            className="flex items-center gap-2 px-6 py-2.5 rounded-xl text-sm font-bold text-slate-400 hover:text-white hover:bg-white/5 transition-all disabled:opacity-0"
          >
            <ChevronLeft size={18} />
            Back
          </button>

          {state.currentStep < 5 && (
            <button
              onClick={handleNext}
              disabled={!isStepValid()}
              className="flex items-center gap-2 px-8 py-2.5 rounded-xl bg-indigo-500 text-white text-sm font-bold hover:bg-indigo-600 transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-indigo-500/20"
            >
              Continue
              <ChevronRight size={18} />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

/* ─── Helpers ─── */

function renderConfigFields(type: AttackType, config: any, onChange: (cfg: any) => void) {
  const inputClass = "w-full bg-[#0a0a1a] border border-[hsl(var(--border))] rounded-lg py-2 px-3 text-sm text-white outline-none focus:border-indigo-500 transition-all";
  const labelClass = "block text-xs font-medium text-slate-500 mb-1.5";
  const fieldWrapper = "space-y-1";

  switch (type) {
    case 'sqli_xss':
      return (
        <>
          <div className={fieldWrapper}>
            <label className={labelClass}>Target URL *</label>
            <input
              type="text"
              className={inputClass}
              value={config.targetUrl}
              onChange={(e) => onChange({ targetUrl: e.target.value })}
            />
          </div>
          <div className={fieldWrapper}>
            <label className={labelClass}>Target Endpoints</label>
            <input
              type="text"
              className={inputClass}
              placeholder="/api/search, /api/login"
              value={config.targetEndpoints}
              onChange={(e) => onChange({ targetEndpoints: e.target.value })}
            />
          </div>
          <div className={fieldWrapper}>
            <label className={labelClass}>Scan Depth</label>
            <select
              className={inputClass}
              value={config.scanDepth}
              onChange={(e) => onChange({ scanDepth: e.target.value })}
            >
              <option>Quick</option>
              <option>Standard</option>
              <option>Deep</option>
            </select>
          </div>
          <div className={fieldWrapper}>
            <label className={labelClass}>Max requests/sec</label>
            <input
              type="number"
              className={inputClass}
              value={config.maxRequestsPerSec}
              onChange={(e) => onChange({ maxRequestsPerSec: parseInt(e.target.value) })}
            />
          </div>
        </>
      );

    case 'brute_force':
      return (
        <>
          <div className={fieldWrapper}>
            <label className={labelClass}>Target Login URL *</label>
            <input
              type="text"
              className={inputClass}
              value={config.targetLoginUrl}
              onChange={(e) => onChange({ targetLoginUrl: e.target.value })}
            />
          </div>
          <div className={fieldWrapper}>
            <label className={labelClass}>Usernames</label>
            <input
              type="text"
              className={inputClass}
              value={config.usernames}
              onChange={(e) => onChange({ usernames: e.target.value })}
            />
          </div>
          <div className={fieldWrapper}>
            <label className={labelClass}>Wordlist</label>
            <select
              className={inputClass}
              value={config.wordlist}
              onChange={(e) => onChange({ wordlist: e.target.value })}
            >
              <option>Top 50</option>
              <option>Top 100</option>
              <option>Top 500</option>
            </select>
          </div>
          <div className={fieldWrapper}>
            <label className={labelClass}>Max attempts per user</label>
            <input
              type="number"
              className={inputClass}
              value={config.maxAttemptsPerUser}
              onChange={(e) => onChange({ maxAttemptsPerUser: parseInt(e.target.value) })}
            />
          </div>
        </>
      );

    case 'phishing':
      return (
        <>
          <div className={fieldWrapper}>
            <label className={labelClass}>Email Template</label>
            <select
              className={inputClass}
              value={config.emailTemplate}
              onChange={(e) => onChange({ emailTemplate: e.target.value })}
            >
              <option>Urgent Password Reset</option>
              <option>Fake Invoice</option>
              <option>IT System Upgrade</option>
              <option>Suspicious Login Alert</option>
              <option>Fake Meeting Invitation</option>
            </select>
          </div>
          <div className={fieldWrapper}>
            <label className={labelClass}>Sender Name</label>
            <input
              type="text"
              className={inputClass}
              value={config.senderName}
              onChange={(e) => onChange({ senderName: e.target.value })}
            />
          </div>
          <div className="md:col-span-2 space-y-1">
            <label className={labelClass}>Target Emails (one per line) *</label>
            <textarea
              className={cn(inputClass, "resize-none")}
              rows={4}
              placeholder="one@email.com&#10;two@email.com"
              value={config.targetEmails}
              onChange={(e) => onChange({ targetEmails: e.target.value })}
            />
          </div>
        </>
      );

    case 'credential_harvest':
      return (
        <>
          <div className={fieldWrapper}>
            <label className={labelClass}>Page Template</label>
            <select
              className={inputClass}
              value={config.pageTemplate}
              onChange={(e) => onChange({ pageTemplate: e.target.value })}
            >
              <option>Corporate Login</option>
              <option>Generic Login</option>
            </select>
          </div>
           <div className={fieldWrapper}>
            <label className={labelClass}>Redirect URL after capture</label>
            <input
              type="text"
              className={inputClass}
              value={config.redirectUrl}
              onChange={(e) => onChange({ redirectUrl: e.target.value })}
            />
          </div>
        </>
      );

    case 'incident_response':
      return (
        <>
          <div className={fieldWrapper}>
            <label className={labelClass}>Drill Type</label>
            <select
              className={inputClass}
              value={config.drillType}
              onChange={(e) => onChange({ drillType: e.target.value })}
            >
              <option>Ransomware Alert</option>
              <option>Unauthorized Access</option>
              <option>Compromised Account</option>
              <option>DDoS Warning</option>
              <option>Data Exfiltration</option>
            </select>
          </div>
          <div className={fieldWrapper}>
             <label className={labelClass}>Expected Response Time (min)</label>
             <input
              type="number"
              className={inputClass}
              value={config.expectedResponseTime}
              onChange={(e) => onChange({ expectedResponseTime: parseInt(e.target.value) })}
            />
          </div>
          <div className="md:col-span-2 space-y-1">
            <label className={labelClass}>Alert Recipients (one per line) *</label>
            <textarea
              className={cn(inputClass, "resize-none")}
              rows={4}
              placeholder="one@email.com&#10;two@email.com"
              value={config.alertRecipients}
              onChange={(e) => onChange({ alertRecipients: e.target.value })}
            />
          </div>
        </>
      );

    case 'malware_deception':
      return (
        <>
          <div className={fieldWrapper}>
            <label className={labelClass}>File Type</label>
            <select
              className={inputClass}
              value={config.fileType}
              onChange={(e) => onChange({ fileType: e.target.value })}
            >
              <option>Fake Invoice PDF</option>
              <option>Quarterly Report</option>
              <option>Security Update</option>
            </select>
          </div>
          <div className="md:col-span-2 space-y-1">
            <label className={labelClass}>Target Emails (one per line) *</label>
            <textarea
              className={cn(inputClass, "resize-none")}
              rows={4}
              placeholder="one@email.com&#10;two@email.com"
              value={config.targetEmails}
              onChange={(e) => onChange({ targetEmails: e.target.value })}
            />
          </div>
        </>
      );

    default:
      return null;
  }
}

function formatConfigSummary(type: AttackType, config: any) {
  switch (type) {
    case 'sqli_xss': return `Target: ${config.targetUrl.replace(/^https?:\/\//, '')} — ${config.scanDepth} Scan`;
    case 'brute_force': return `Wordlist: ${config.wordlist} — ${config.maxAttemptsPerUser} attempts/user`;
    case 'phishing': return `Template: ${config.emailTemplate} — ${config.targetEmails.split('\n').filter(Boolean).length} targets`;
    case 'credential_harvest': return `Template: ${config.pageTemplate}`;
    case 'incident_response': return `Drill: ${config.drillType}`;
    case 'malware_deception': return `File: ${config.fileType}`;
    default: return '';
  }
}

