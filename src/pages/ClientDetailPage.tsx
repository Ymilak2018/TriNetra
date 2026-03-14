import { useEffect, useState, useCallback } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { ExternalLink, Target, ArrowLeft } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { getClient, getClientHistory, updateClient } from '@/api/clients';
import { getIndustryBenchmarks } from '@/api/dashboard';
import type { Client, Campaign } from '@/types';
import { formatDate, getRiskScoreColorHex, truncate } from '@/utils/formatters';
import { showSuccess, showError } from '@/utils/toast';
import { ATTACK_TYPE_LABELS } from '@/utils/constants';
import RiskScoreGauge from '@/components/charts/RiskScoreGauge';
import StatusBadge from '@/components/common/StatusBadge';
import RiskScoreBadge from '@/components/common/RiskScoreBadge';
import LoadingSpinner from '@/components/common/LoadingSpinner';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';

const editSchema = z.object({
  name: z.string().min(2, 'Min 2 characters'),
  website_url: z.string().url('Include https://'),
  contact_email: z.string().email('Invalid email'),
  industry: z.string().optional(),
  description: z.string().max(500).optional(),
});
type EditFormValues = z.infer<typeof editSchema>;

const tooltipStyle = { background: 'hsl(var(--popover))', border: '1px solid hsl(var(--border))', color: 'hsl(var(--foreground))', borderRadius: 8, fontSize: 12 };

export default function ClientDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [client, setClient] = useState<Client | null>(null);
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [riskHistory, setRiskHistory] = useState<Array<{ date: string; score: number }>>([]);
  const [benchmarkScore, setBenchmarkScore] = useState<number | undefined>(undefined);
  const [loading, setLoading] = useState(true);
  const [editOpen, setEditOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const { register, handleSubmit, formState: { errors }, reset } = useForm<EditFormValues>({ resolver: zodResolver(editSchema) });

  const load = useCallback(async () => {
    if (!id) return;
    setLoading(true);
    try {
      const [clientData, history, benchmarks] = await Promise.all([
        getClient(id),
        getClientHistory(id),
        getIndustryBenchmarks(),
      ]);
      setClient(clientData);
      setCampaigns(history.campaigns);
      setRiskHistory(history.risk_score_history);
      const bench = benchmarks.benchmarks.find((b) => b.industry === clientData.industry);
      setBenchmarkScore(bench?.average_score);
    } catch {
      showError('Failed to load client details');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => { void load(); }, [load]);

  const openEdit = () => {
    if (!client) return;
    reset({ name: client.name, website_url: client.website_url, contact_email: client.contact_email, industry: client.industry, description: client.description });
    setEditOpen(true);
  };

  const onEditSubmit = async (data: EditFormValues) => {
    if (!id) return;
    setSubmitting(true);
    try {
      const updated = await updateClient(id, data);
      setClient(updated);
      showSuccess('Client updated successfully');
      setEditOpen(false);
    } catch {
      showError('Failed to update client');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <LoadingSpinner className="max-w-3xl" />;
  if (!client) return <p style={{ color: 'hsl(var(--destructive))' }}>Client not found.</p>;

  const totalVulnerabilities = campaigns.reduce((sum, c) => sum + c.successful_attacks, 0);
  const riskLineColor = getRiskScoreColorHex(client.risk_score);

  return (
    <div className="space-y-5">
      {/* Back */}
      <button onClick={() => navigate('/clients')} className="flex items-center gap-1.5 text-sm cursor-pointer" style={{ color: 'hsl(var(--muted-foreground))' }}>
        <ArrowLeft className="w-4 h-4" /> Back to Clients
      </button>

      {/* Header Card */}
      <div className="rounded-xl p-6" style={{ background: 'hsl(var(--card))', border: '1px solid hsl(var(--border))' }}>
        <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold mb-1" style={{ color: 'hsl(var(--foreground))' }}>{client.name}</h1>
            <div className="flex flex-wrap items-center gap-3 text-sm">
              <a href={client.website_url} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1 hover:underline" style={{ color: 'hsl(var(--primary))' }}>
                <ExternalLink className="w-3.5 h-3.5" />
                {client.website_url}
              </a>
              <span className="px-2 py-0.5 rounded-full text-xs capitalize" style={{ background: 'rgba(99,102,241,0.12)', color: '#818cf8' }}>{client.industry}</span>
              <StatusBadge status={client.status} />
              <span style={{ color: 'hsl(var(--muted-foreground))' }}>{client.contact_email}</span>
            </div>
            {client.description && <p className="mt-2 text-sm" style={{ color: 'hsl(var(--muted-foreground))' }}>{client.description}</p>}
          </div>
          <div className="flex gap-3 flex-shrink-0">
            <button onClick={openEdit} className="px-4 py-2 rounded-lg text-sm font-medium cursor-pointer" style={{ background: 'hsl(var(--border))', color: 'hsl(var(--foreground))' }}>Edit</button>
            <Link to={`/campaigns/new?client_id=${id}`} className="flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-semibold" style={{ background: 'hsl(var(--primary))', color: '#fff' }}>
              <Target className="w-4 h-4" /> Run Campaign
            </Link>
          </div>
        </div>
      </div>

      {/* Gauge + trend */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Gauge */}
        <div className="rounded-xl p-6 flex flex-col items-center justify-center gap-4" style={{ background: 'hsl(var(--card))', border: '1px solid hsl(var(--border))' }}>
          <RiskScoreGauge score={client.risk_score} size="lg" benchmarkScore={benchmarkScore} />
          <p className="text-xs" style={{ color: 'hsl(var(--muted-foreground))' }}>vs. industry avg</p>
          <div className="grid grid-cols-2 gap-3 w-full mt-2">
            <div className="rounded-lg p-3 text-center" style={{ background: 'var(--background)', border: '1px solid hsl(var(--border))' }}>
              <div className="text-xl font-bold" style={{ color: 'hsl(var(--foreground))' }}>{campaigns.length}</div>
              <div className="text-xs mt-0.5" style={{ color: 'hsl(var(--muted-foreground))' }}>Campaigns</div>
            </div>
            <div className="rounded-lg p-3 text-center" style={{ background: 'var(--background)', border: '1px solid hsl(var(--border))' }}>
              <div className="text-xl font-bold" style={{ color: 'hsl(var(--destructive))' }}>{totalVulnerabilities}</div>
              <div className="text-xs mt-0.5" style={{ color: 'hsl(var(--muted-foreground))' }}>Findings</div>
            </div>
          </div>
        </div>

        {/* Risk score trend */}
        <div className="lg:col-span-2 rounded-xl p-6" style={{ background: 'hsl(var(--card))', border: '1px solid hsl(var(--border))' }}>
          <h3 className="text-sm font-semibold mb-4" style={{ color: 'hsl(var(--foreground))' }}>Risk Score Over Time</h3>
          {riskHistory.length <= 1 ? (
            <div className="flex items-center justify-center h-40 text-sm" style={{ color: 'hsl(var(--muted-foreground))' }}>
              Run more campaigns to see trends
            </div>
          ) : (
            <ResponsiveContainer width="100%" height={220}>
              <LineChart data={riskHistory} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis dataKey="date" tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 11 }} tickLine={false} axisLine={{ stroke: 'hsl(var(--border))' }} />
                <YAxis domain={[0, 100]} tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 11 }} tickLine={false} axisLine={false} />
                <Tooltip contentStyle={tooltipStyle} />
                <Line type="monotone" dataKey="score" name="Risk Score" stroke={riskLineColor} dot={{ fill: riskLineColor, r: 3 }} strokeWidth={2} />
              </LineChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>

      {/* Campaign history table */}
      <div className="rounded-xl" style={{ background: 'hsl(var(--card))', border: '1px solid hsl(var(--border))' }}>
        <div className="flex items-center justify-between px-5 py-4" style={{ borderBottom: '1px solid hsl(var(--border))' }}>
          <h2 className="text-sm font-semibold" style={{ color: 'hsl(var(--foreground))' }}>Campaign History</h2>
          <Link to={`/campaigns/new?client_id=${id}`} className="text-xs" style={{ color: 'hsl(var(--primary))' }}>+ New Campaign</Link>
        </div>
        <div className="p-5">
          {campaigns.length === 0 ? (
            <div className="flex flex-col items-center py-12">
              <Target className="w-10 h-10 mb-2" style={{ color: 'hsl(var(--border))' }} />
              <p className="text-sm" style={{ color: 'hsl(var(--muted-foreground))' }}>No campaigns yet — run your first simulation.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr style={{ borderBottom: '1px solid hsl(var(--border))' }}>
                    {['Name', 'Status', 'Attacks', 'Findings', 'Risk Score', 'Date'].map((h) => (
                      <th key={h} className="text-left pb-3 pr-4 text-xs font-medium" style={{ color: 'hsl(var(--muted-foreground))' }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {campaigns.map((c, i) => (
                    <tr
                      key={c.id}
                      onClick={() => navigate(`/campaigns/${c.id}`)}
                      className="cursor-pointer transition-colors"
                      style={{ borderBottom: '1px solid hsl(var(--border))', background: i % 2 === 1 ? 'rgba(255,255,255,0.02)' : 'transparent' }}
                      onMouseEnter={(e) => { (e.currentTarget as HTMLTableRowElement).style.background = 'rgba(255,255,255,0.05)'; }}
                      onMouseLeave={(e) => { (e.currentTarget as HTMLTableRowElement).style.background = i % 2 === 1 ? 'rgba(255,255,255,0.02)' : 'transparent'; }}
                    >
                      <td className="py-3 pr-4 font-medium" style={{ color: 'hsl(var(--foreground))' }}>{truncate(c.name, 30)}</td>
                      <td className="py-3 pr-4"><StatusBadge status={c.status} /></td>
                      <td className="py-3 pr-4 text-xs" style={{ color: 'hsl(var(--muted-foreground))' }}>{c.successful_attacks}/{c.total_attacks}</td>
                      <td className="py-3 pr-4 text-xs" style={{ color: 'hsl(var(--muted-foreground))' }}>{c.successful_attacks}</td>
                      <td className="py-3 pr-4"><RiskScoreBadge score={c.risk_score} /></td>
                      <td className="py-3 text-xs" style={{ color: 'hsl(var(--muted-foreground))' }}>{formatDate(c.created_at)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* Findings by attack type */}
      <div className="rounded-xl p-5" style={{ background: 'hsl(var(--card))', border: '1px solid hsl(var(--border))' }}>
        <h2 className="text-sm font-semibold mb-4" style={{ color: 'hsl(var(--foreground))' }}>Findings by Attack Type</h2>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
          {Object.entries(ATTACK_TYPE_LABELS).map(([type, label]) => {
            // TODO: replace with real per-attack-type findings count when API available
            const count = campaigns.reduce((sum, c) => {
              const attacks = (c.attacks ?? []).filter((a) => a.attack_type === type);
              return sum + attacks.length;
            }, 0);
            return (
              <div key={type} className="rounded-lg p-3 text-center" style={{ background: 'var(--background)', border: '1px solid hsl(var(--border))' }}>
                <div className="text-lg font-bold mb-1" style={{ color: count > 0 ? '#f39c12' : 'hsl(var(--muted-foreground))' }}>{count}</div>
                <div className="text-xs leading-tight" style={{ color: 'hsl(var(--muted-foreground))' }}>{label}</div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Edit modal */}
      {editOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ background: 'rgba(0,0,0,0.7)' }}>
          <div className="w-full max-w-md rounded-xl p-6" style={{ background: 'hsl(var(--card))', border: '1px solid hsl(var(--border))' }}>
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-base font-bold" style={{ color: 'hsl(var(--foreground))' }}>Edit Client</h2>
              <button onClick={() => setEditOpen(false)} className="text-xl cursor-pointer" style={{ color: 'hsl(var(--muted-foreground))' }}>×</button>
            </div>
            <form onSubmit={handleSubmit(onEditSubmit)} className="space-y-4">
              {(['name', 'website_url', 'contact_email'] as const).map((field) => (
                <div key={field}>
                  <label className="block text-xs font-medium mb-1 capitalize" style={{ color: 'hsl(var(--muted-foreground))' }}>{field.replace('_', ' ')} *</label>
                  <input {...register(field)} className="w-full px-3 py-2 rounded-lg text-sm outline-none" style={{ background: 'var(--background)', border: `1px solid ${errors[field] ? 'hsl(var(--destructive))' : 'hsl(var(--border))'}`, color: 'hsl(var(--foreground))' }} />
                  {errors[field] && <p className="text-xs mt-1" style={{ color: 'hsl(var(--destructive))' }}>{errors[field]?.message}</p>}
                </div>
              ))}
              <div className="flex gap-3 pt-1">
                <button type="button" onClick={() => setEditOpen(false)} className="flex-1 py-2 rounded-lg text-sm font-medium cursor-pointer" style={{ background: 'hsl(var(--border))', color: 'hsl(var(--muted-foreground))' }}>Cancel</button>
                <button type="submit" disabled={submitting} className="flex-1 py-2 rounded-lg text-sm font-semibold cursor-pointer disabled:opacity-60" style={{ background: 'hsl(var(--primary))', color: '#fff' }}>
                  {submitting ? 'Saving…' : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
