import { useEffect, useState, useCallback } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Target, ChevronLeft, ChevronRight, MoreHorizontal, Trash2, Eye } from 'lucide-react';
import { getCampaigns, deleteCampaign } from '@/api/campaigns';
import { getClients } from '@/api/clients';
import type { Campaign, Client } from '@/types';
import { formatDate, truncate } from '@/utils/formatters';
import { showSuccess, showError } from '@/utils/toast';
import StatusBadge from '@/components/common/StatusBadge';
import RiskScoreBadge from '@/components/common/RiskScoreBadge';
import LoadingSpinner from '@/components/common/LoadingSpinner';

const STATUSES = ['draft', 'scheduled', 'running', 'completed', 'paused', 'failed'];

export default function CampaignsPage() {
  const navigate = useNavigate();
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [clients, setClients] = useState<Client[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [clientFilter, setClientFilter] = useState('all');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);

  // Delete confirmation state
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);

  // Dropdown open state
  const [openMenu, setOpenMenu] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [campResp, clientResp] = await Promise.all([
        getCampaigns({ status: statusFilter !== 'all' ? statusFilter : undefined, client_id: clientFilter !== 'all' ? clientFilter : undefined, page, limit: 10 }),
        getClients({ limit: 100 }),
      ]);
      setCampaigns(campResp.items);
      setTotalPages(campResp.total_pages);
      setTotal(campResp.total);
      setClients(clientResp.items);
    } catch {
      showError('Failed to load campaigns');
    } finally {
      setLoading(false);
    }
  }, [statusFilter, clientFilter, page]);

  useEffect(() => { void load(); }, [load]);

  const filtered = campaigns.filter((c) => !search || c.name.toLowerCase().includes(search.toLowerCase()));

  const confirmDelete = async () => {
    if (!deleteId) return;
    setDeleting(true);
    try {
      await deleteCampaign(deleteId);
      showSuccess('Campaign deleted');
      setDeleteId(null);
      void load();
    } catch {
      showError('Failed to delete campaign');
    } finally {
      setDeleting(false);
    }
  };

  const getClientName = (clientId: string) => clients.find((c) => c.id === clientId)?.name ?? clientId;

  return (
    <div className="space-y-5" onClick={() => setOpenMenu(null)}>
      {/* Header */}
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-bold" style={{ color: 'hsl(var(--foreground))' }}>Campaigns</h1>
        <button
          onClick={() => navigate('/campaigns/new')}
          className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold cursor-pointer"
          style={{ background: 'hsl(var(--primary))', color: '#fff' }}
        >
          <Target className="w-4 h-4" /> New Campaign
        </button>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-3">
        <input
          type="text"
          placeholder="Search campaigns…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="px-3 py-2 rounded-lg text-sm outline-none"
          style={{ background: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', color: 'hsl(var(--foreground))', minWidth: 200 }}
        />
        <select
          value={statusFilter}
          onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }}
          className="px-3 py-2 rounded-lg text-sm outline-none cursor-pointer"
          style={{ background: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', color: 'hsl(var(--foreground))' }}
        >
          <option value="all">All Statuses</option>
          {STATUSES.map((s) => <option key={s} value={s} className="capitalize">{s.charAt(0).toUpperCase() + s.slice(1)}</option>)}
        </select>
        <select
          value={clientFilter}
          onChange={(e) => { setClientFilter(e.target.value); setPage(1); }}
          className="px-3 py-2 rounded-lg text-sm outline-none cursor-pointer"
          style={{ background: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', color: 'hsl(var(--foreground))' }}
        >
          <option value="all">All Clients</option>
          {clients.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
      </div>

      {/* Table */}
      <div className="rounded-xl overflow-hidden" style={{ background: 'hsl(var(--card))', border: '1px solid hsl(var(--border))' }}>
        {loading ? (
          <LoadingSpinner />
        ) : filtered.length === 0 ? (
          <div className="flex flex-col items-center py-16">
            <Target className="w-10 h-10 mb-3" style={{ color: 'hsl(var(--border))' }} />
            <p className="font-semibold mb-1" style={{ color: 'hsl(var(--muted-foreground))' }}>No campaigns yet</p>
            <p className="text-sm mb-4" style={{ color: 'hsl(var(--muted-foreground))' }}>Create your first simulation.</p>
            <button onClick={() => navigate('/campaigns/new')} className="px-4 py-2 rounded-lg text-sm font-semibold cursor-pointer" style={{ background: 'hsl(var(--primary))', color: '#fff' }}>
              New Campaign
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr style={{ borderBottom: '1px solid hsl(var(--border))' }}>
                  {['Name', 'Client', 'Status', 'Attacks', 'Findings', 'Risk Score', 'Created', 'Actions'].map((h) => (
                    <th key={h} className="text-left px-4 py-3 text-xs font-medium" style={{ color: 'hsl(var(--muted-foreground))' }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filtered.map((c, i) => (
                  <tr
                    key={c.id}
                    onClick={() => navigate(`/campaigns/${c.id}`)}
                    className="cursor-pointer transition-colors"
                    style={{ borderBottom: '1px solid hsl(var(--border))', background: i % 2 === 1 ? 'rgba(255,255,255,0.02)' : 'transparent' }}
                    onMouseEnter={(e) => { (e.currentTarget as HTMLTableRowElement).style.background = 'rgba(255,255,255,0.05)'; }}
                    onMouseLeave={(e) => { (e.currentTarget as HTMLTableRowElement).style.background = i % 2 === 1 ? 'rgba(255,255,255,0.02)' : 'transparent'; }}
                  >
                    <td className="px-4 py-3">
                      <div className="font-medium" style={{ color: 'hsl(var(--foreground))' }}>{truncate(c.name, 30)}</div>
                      {c.description && <div className="text-xs mt-0.5" style={{ color: 'hsl(var(--muted-foreground))' }}>{truncate(c.description, 40)}</div>}
                    </td>
                    <td className="px-4 py-3">
                      <Link
                        to={`/clients/${c.client_id}`}
                        onClick={(e) => e.stopPropagation()}
                        className="text-xs hover:underline"
                        style={{ color: 'hsl(var(--primary))' }}
                      >
                        {getClientName(c.client_id)}
                      </Link>
                    </td>
                    <td className="px-4 py-3"><StatusBadge status={c.status} /></td>
                    <td className="px-4 py-3 text-xs" style={{ color: 'hsl(var(--muted-foreground))' }}>{c.successful_attacks}/{c.total_attacks}</td>
                    <td className="px-4 py-3 text-xs" style={{ color: 'hsl(var(--muted-foreground))' }}>{c.successful_attacks > 0 ? c.successful_attacks : '—'}</td>
                    <td className="px-4 py-3"><RiskScoreBadge score={c.risk_score} /></td>
                    <td className="px-4 py-3 text-xs" style={{ color: 'hsl(var(--muted-foreground))' }}>{formatDate(c.created_at)}</td>
                    <td className="px-4 py-3">
                      <div className="relative" onClick={(e) => e.stopPropagation()}>
                        <button
                          onClick={(e) => { e.stopPropagation(); setOpenMenu(openMenu === c.id ? null : c.id); }}
                          className="p-1.5 rounded-md cursor-pointer transition-colors"
                          style={{ color: 'hsl(var(--muted-foreground))' }}
                          onMouseEnter={(el) => { (el.currentTarget as HTMLButtonElement).style.background = 'rgba(255,255,255,0.08)'; }}
                          onMouseLeave={(el) => { (el.currentTarget as HTMLButtonElement).style.background = 'transparent'; }}
                        >
                          <MoreHorizontal className="w-4 h-4" />
                        </button>
                        {openMenu === c.id && (
                          <div className="absolute right-0 top-8 z-20 rounded-lg py-1 w-36" style={{ background: 'hsl(var(--popover))', border: '1px solid hsl(var(--border))', boxShadow: '0 8px 32px rgba(0,0,0,0.4)' }}>
                            <button
                              onClick={() => { setOpenMenu(null); navigate(`/campaigns/${c.id}`); }}
                              className="flex items-center gap-2 w-full px-3 py-2 text-sm cursor-pointer transition-colors"
                              style={{ color: 'hsl(var(--foreground))' }}
                              onMouseEnter={(el) => { (el.currentTarget as HTMLButtonElement).style.background = 'rgba(255,255,255,0.06)'; }}
                              onMouseLeave={(el) => { (el.currentTarget as HTMLButtonElement).style.background = 'transparent'; }}
                            >
                              <Eye className="w-3.5 h-3.5" /> View
                            </button>
                            <button
                              onClick={() => { setOpenMenu(null); setDeleteId(c.id); }}
                              className="flex items-center gap-2 w-full px-3 py-2 text-sm cursor-pointer transition-colors"
                              style={{ color: 'hsl(var(--destructive))' }}
                              onMouseEnter={(el) => { (el.currentTarget as HTMLButtonElement).style.background = 'rgba(231,76,60,0.08)'; }}
                              onMouseLeave={(el) => { (el.currentTarget as HTMLButtonElement).style.background = 'transparent'; }}
                            >
                              <Trash2 className="w-3.5 h-3.5" /> Delete
                            </button>
                          </div>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex items-center justify-between px-4 py-3" style={{ borderTop: '1px solid hsl(var(--border))' }}>
            <span className="text-xs" style={{ color: 'hsl(var(--muted-foreground))' }}>
              Showing {(page - 1) * 10 + 1}–{Math.min(page * 10, total)} of {total} campaigns
            </span>
            <div className="flex gap-2">
              <button onClick={() => setPage((p) => Math.max(1, p - 1))} disabled={page === 1} className="p-1.5 rounded-md disabled:opacity-40 cursor-pointer" style={{ color: 'hsl(var(--muted-foreground))', background: 'hsl(var(--border))' }}>
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button onClick={() => setPage((p) => Math.min(totalPages, p + 1))} disabled={page === totalPages} className="p-1.5 rounded-md disabled:opacity-40 cursor-pointer" style={{ color: 'hsl(var(--muted-foreground))', background: 'hsl(var(--border))' }}>
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Delete confirmation dialog */}
      {deleteId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ background: 'rgba(0,0,0,0.7)' }}>
          <div className="w-full max-w-sm rounded-xl p-6" style={{ background: 'hsl(var(--card))', border: '1px solid hsl(var(--border))' }}>
            <h2 className="text-base font-bold mb-2" style={{ color: 'hsl(var(--foreground))' }}>Delete Campaign?</h2>
            <p className="text-sm mb-6" style={{ color: 'hsl(var(--muted-foreground))' }}>This action cannot be undone. All associated data will be permanently removed.</p>
            <div className="flex gap-3">
              <button onClick={() => setDeleteId(null)} className="flex-1 py-2 rounded-lg text-sm font-medium cursor-pointer" style={{ background: 'hsl(var(--border))', color: 'hsl(var(--muted-foreground))' }}>Cancel</button>
              <button onClick={confirmDelete} disabled={deleting} className="flex-1 py-2 rounded-lg text-sm font-semibold cursor-pointer disabled:opacity-60" style={{ background: 'hsl(var(--destructive))', color: '#fff' }}>
                {deleting ? 'Deleting…' : 'Delete'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
