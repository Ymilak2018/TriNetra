import { useEffect, useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, Building2, ExternalLink } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { getClients, createClient } from '@/api/clients';
import type { Client, ClientCreate } from '@/types';
import { formatRelativeTime } from '@/utils/formatters';
import { showSuccess, showError } from '@/utils/toast';
import StatusBadge from '@/components/common/StatusBadge';
import RiskScoreBadge from '@/components/common/RiskScoreBadge';
import LoadingSpinner from '@/components/common/LoadingSpinner';

/* ─── Schema ─── */
const clientSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  website_url: z.string().url('Must be a valid URL (include https://)'),
  contact_email: z.string().email('Invalid email address'),
  industry: z.string().optional(),
  description: z.string().max(500, 'Max 500 characters').optional(),
});
type ClientFormValues = z.infer<typeof clientSchema>;

const INDUSTRIES = ['ecommerce', 'financial', 'healthcare', 'education', 'technology'];

/* ─── Client Card ─── */
function ClientCard({ client, onClick }: { client: Client; onClick: () => void }) {
  const [hovered, setHovered] = useState(false);

  return (
    <div
      onClick={onClick}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      className="rounded-xl p-5 cursor-pointer transition-all"
      style={{
        background: 'hsl(var(--card))',
        border: `1px solid ${hovered ? 'hsl(var(--primary))' : 'hsl(var(--border))'}`,
      }}
    >
      {/* Row 1: name + status */}
      <div className="flex items-start justify-between gap-2 mb-2">
        <h3 className="font-semibold text-sm leading-tight" style={{ color: 'hsl(var(--foreground))' }}>{client.name}</h3>
        <StatusBadge status={client.status} />
      </div>

      {/* Row 2: website */}
      <a
        href={client.website_url}
        target="_blank"
        rel="noopener noreferrer"
        onClick={(e) => e.stopPropagation()}
        className="flex items-center gap-1 text-xs mb-2 hover:underline"
        style={{ color: 'hsl(var(--primary))' }}
      >
        <ExternalLink className="w-3 h-3 flex-shrink-0" />
        {client.website_url.replace(/^https?:\/\//, '').slice(0, 28)}
      </a>

      {/* Row 3: industry + email */}
      <div className="flex items-center gap-2 mb-3">
        <span
          className="text-xs px-2 py-0.5 rounded-full capitalize"
          style={{ background: 'hsl(var(--primary) / 0.12)', color: 'hsl(var(--primary))' }}
        >
          {client.industry}
        </span>
        <span className="text-xs truncate" style={{ color: 'hsl(var(--muted-foreground))' }}>{client.contact_email}</span>
      </div>

      {/* Row 4: risk score + last active */}
      <div className="flex items-center justify-between pt-2" style={{ borderTop: '1px solid hsl(var(--border))' }}>
        <RiskScoreBadge score={client.risk_score} />
        <span className="text-xs" style={{ color: 'hsl(var(--muted-foreground))' }}>
          {formatRelativeTime(client.onboarded_at)}
        </span>
      </div>
    </div>
  );
}

/* ─── Main Page ─── */
export default function ClientsPage() {
  const navigate = useNavigate();
  const [clients, setClients] = useState<Client[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [industryFilter, setIndustryFilter] = useState('all');
  const [modalOpen, setModalOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const { register, handleSubmit, formState: { errors }, reset } = useForm<ClientFormValues>({
    resolver: zodResolver(clientSchema),
  });

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const resp = await getClients({ status: statusFilter !== 'all' ? statusFilter : undefined, industry: industryFilter !== 'all' ? industryFilter : undefined });
      setClients(resp.items);
    } catch {
      showError('Failed to load clients');
    } finally {
      setLoading(false);
    }
  }, [statusFilter, industryFilter]);

  useEffect(() => { void load(); }, [load]);

  const filtered = clients.filter((c) => {
    if (!search) return true;
    return c.name.toLowerCase().includes(search.toLowerCase()) || c.contact_email.toLowerCase().includes(search.toLowerCase());
  });

  const onSubmit = async (data: ClientFormValues) => {
    setSubmitting(true);
    try {
      await createClient(data as ClientCreate);
      showSuccess('Client added successfully');
      setModalOpen(false);
      reset();
      void load();
    } catch {
      showError('Failed to add client');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-5">
      {/* Page header */}
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-bold" style={{ color: 'hsl(var(--foreground))' }}>Clients</h1>
        <button
          onClick={() => setModalOpen(true)}
          className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold transition-colors cursor-pointer"
          style={{ background: 'hsl(var(--primary))', color: '#fff' }}
          onMouseEnter={(e) => { (e.currentTarget as HTMLButtonElement).style.background = '#4f46e5'; }}
          onMouseLeave={(e) => { (e.currentTarget as HTMLButtonElement).style.background = 'hsl(var(--primary))'; }}
        >
          <Plus className="w-4 h-4" />
          Add Client
        </button>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-3">
        <input
          type="text"
          placeholder="Search clients…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="px-3 py-2 rounded-lg text-sm outline-none"
          style={{ background: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', color: 'hsl(var(--foreground))', minWidth: 200 }}
        />
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="px-3 py-2 rounded-lg text-sm outline-none cursor-pointer"
          style={{ background: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', color: 'hsl(var(--foreground))' }}
        >
          <option value="all">All Statuses</option>
          <option value="active">Active</option>
          <option value="inactive">Inactive</option>
          <option value="archived">Archived</option>
        </select>
        <select
          value={industryFilter}
          onChange={(e) => setIndustryFilter(e.target.value)}
          className="px-3 py-2 rounded-lg text-sm outline-none cursor-pointer"
          style={{ background: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', color: 'hsl(var(--foreground))' }}
        >
          <option value="all">All Industries</option>
          {INDUSTRIES.map((i) => <option key={i} value={i} className="capitalize">{i.charAt(0).toUpperCase() + i.slice(1)}</option>)}
        </select>
      </div>

      {/* Grid */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[1, 2, 3].map((i) => <LoadingSpinner key={i} />)}
        </div>
      ) : filtered.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <Building2 className="w-12 h-12 mb-3" style={{ color: 'hsl(var(--border))' }} />
          <p className="font-semibold mb-1" style={{ color: 'hsl(var(--muted-foreground))' }}>No clients found</p>
          <p className="text-sm" style={{ color: 'hsl(var(--muted-foreground))' }}>Try adjusting your filters or add a new client.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((c) => (
            <ClientCard key={c.id} client={c} onClick={() => navigate(`/clients/${c.id}`)} />
          ))}
        </div>
      )}

      {/* Add Client Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ background: 'rgba(0,0,0,0.7)' }}>
          <div className="w-full max-w-md rounded-xl p-6" style={{ background: 'hsl(var(--card))', border: '1px solid hsl(var(--border))' }}>
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-base font-bold" style={{ color: 'hsl(var(--foreground))' }}>Add Client</h2>
              <button onClick={() => { setModalOpen(false); reset(); }} className="text-xl cursor-pointer" style={{ color: 'hsl(var(--muted-foreground))' }}>×</button>
            </div>
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              {/* Name */}
              <div>
                <label className="block text-xs font-medium mb-1" style={{ color: 'hsl(var(--muted-foreground))' }}>Name *</label>
                <input {...register('name')} placeholder="CorpNet Inc." className="w-full px-3 py-2 rounded-lg text-sm outline-none" style={{ background: 'var(--background)', border: `1px solid ${errors.name ? 'hsl(var(--destructive))' : 'hsl(var(--border))'}`, color: 'hsl(var(--foreground))' }} />
                {errors.name && <p className="text-xs mt-1" style={{ color: 'hsl(var(--destructive))' }}>{errors.name.message}</p>}
              </div>
              {/* Website */}
              <div>
                <label className="block text-xs font-medium mb-1" style={{ color: 'hsl(var(--muted-foreground))' }}>Website URL *</label>
                <input {...register('website_url')} placeholder="https://example.com" className="w-full px-3 py-2 rounded-lg text-sm outline-none" style={{ background: 'var(--background)', border: `1px solid ${errors.website_url ? 'hsl(var(--destructive))' : 'hsl(var(--border))'}`, color: 'hsl(var(--foreground))' }} />
                {errors.website_url && <p className="text-xs mt-1" style={{ color: 'hsl(var(--destructive))' }}>{errors.website_url.message}</p>}
              </div>
              {/* Email */}
              <div>
                <label className="block text-xs font-medium mb-1" style={{ color: 'hsl(var(--muted-foreground))' }}>Contact Email *</label>
                <input {...register('contact_email')} placeholder="security@example.com" className="w-full px-3 py-2 rounded-lg text-sm outline-none" style={{ background: 'var(--background)', border: `1px solid ${errors.contact_email ? 'hsl(var(--destructive))' : 'hsl(var(--border))'}`, color: 'hsl(var(--foreground))' }} />
                {errors.contact_email && <p className="text-xs mt-1" style={{ color: 'hsl(var(--destructive))' }}>{errors.contact_email.message}</p>}
              </div>
              {/* Industry */}
              <div>
                <label className="block text-xs font-medium mb-1" style={{ color: 'hsl(var(--muted-foreground))' }}>Industry</label>
                <select {...register('industry')} className="w-full px-3 py-2 rounded-lg text-sm outline-none cursor-pointer" style={{ background: 'var(--background)', border: '1px solid hsl(var(--border))', color: 'hsl(var(--foreground))' }}>
                  <option value="">Select industry</option>
                  {INDUSTRIES.map((i) => <option key={i} value={i}>{i.charAt(0).toUpperCase() + i.slice(1)}</option>)}
                </select>
              </div>
              {/* Description */}
              <div>
                <label className="block text-xs font-medium mb-1" style={{ color: 'hsl(var(--muted-foreground))' }}>Description</label>
                <textarea {...register('description')} rows={3} placeholder="Brief description…" className="w-full px-3 py-2 rounded-lg text-sm outline-none resize-none" style={{ background: 'var(--background)', border: `1px solid ${errors.description ? 'hsl(var(--destructive))' : 'hsl(var(--border))'}`, color: 'hsl(var(--foreground))' }} />
                {errors.description && <p className="text-xs mt-1" style={{ color: 'hsl(var(--destructive))' }}>{errors.description.message}</p>}
              </div>
              {/* Buttons */}
              <div className="flex gap-3 pt-1">
                <button type="button" onClick={() => { setModalOpen(false); reset(); }} className="flex-1 py-2 rounded-lg text-sm font-medium cursor-pointer" style={{ background: 'hsl(var(--border))', color: 'hsl(var(--muted-foreground))' }}>Cancel</button>
                <button type="submit" disabled={submitting} className="flex-1 py-2 rounded-lg text-sm font-semibold cursor-pointer disabled:opacity-60" style={{ background: 'hsl(var(--primary))', color: '#fff' }}>
                  {submitting ? 'Adding…' : 'Add Client'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
