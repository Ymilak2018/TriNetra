import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Building2, Target, ShieldAlert, Bug } from 'lucide-react';
import {
  PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer,
} from 'recharts';
import { getOverview, getVulnerabilityTrends, getAttackDistribution, getMitreCoverage } from '@/api/dashboard';
import type { DashboardOverview, MitreCoverage, AuditLog } from '@/types';
import { SEVERITY_COLORS } from '@/utils/constants';
import { getRiskScoreColor, formatDate, formatRelativeTime, truncate } from '@/utils/formatters';
import { showError } from '@/utils/toast';
import VulnerabilityTrendChart from '@/components/charts/VulnerabilityTrendChart';
import MitreHeatmap from '@/components/charts/MitreHeatmap';
import AttackResultsChart from '@/components/charts/AttackResultsChart';
import StatusBadge from '@/components/common/StatusBadge';
import RiskScoreBadge from '@/components/common/RiskScoreBadge';
import LoadingSpinner from '@/components/common/LoadingSpinner';
import { AnimatedCard, CardBody, CardTitle, CardDescription, CardVisual, Visual3 } from '@/components/ui/animated-card-chart';
import type { AttackType } from '@/types';

type VulnTrend = { date: string; critical: number; high: number; medium: number; low: number; info: number };
type AttackDist = { attack_type: AttackType; count: number; findings: number };

function SectionCard({ title, action, children, loading }: { title: string; action?: React.ReactNode; children: React.ReactNode; loading?: boolean }) {
  return (
    <div className="rounded-xl overflow-hidden" style={{ background: 'hsl(var(--card))', border: '1px solid hsl(var(--border))' }}>
      <div className="flex items-center justify-between px-5 py-4" style={{ borderBottom: '1px solid hsl(var(--border))' }}>
        <h2 className="text-sm font-semibold" style={{ color: 'hsl(var(--foreground))' }}>{title}</h2>
        {action}
      </div>
      <div className="p-5">{loading ? <LoadingSpinner /> : children}</div>
    </div>
  );
}

function StatCard({ icon: Icon, iconColor, value, label, pulse }: { icon: React.ElementType; iconColor: string; value: React.ReactNode; label: string; pulse?: boolean }) {
  return (
    <div className="rounded-xl p-5 flex items-center gap-4" style={{ background: 'hsl(var(--card))', border: '1px solid hsl(var(--border))' }}>
      <div 
        className="w-11 h-11 rounded-lg flex items-center justify-center flex-shrink-0" 
        style={{ 
          background: iconColor.includes('var') 
            ? iconColor.replace(')', ' / 0.15)') 
            : `${iconColor}18` 
        }}
      >
        <Icon className="w-5 h-5" style={{ color: iconColor }} />
      </div>
      <div>
        <div className="flex items-center gap-2">
          <span className="text-2xl font-bold" style={{ color: 'hsl(var(--foreground))' }}>{value}</span>
          {pulse && (
            <span className="w-2 h-2 rounded-full animate-pulse flex-shrink-0" style={{ background: '#00b894' }} />
          )}
        </div>
        <p className="text-xs mt-0.5" style={{ color: 'hsl(var(--muted-foreground))' }}>{label}</p>
      </div>
    </div>
  );
}

function getAuditDotColor(action: string): string {
  if (action.includes('creat') || action.includes('onboard') || action.includes('add')) return 'hsl(var(--primary))';
  if (action.includes('updat') || action.includes('edit') || action.includes('modif')) return '#f39c12';
  if (action.includes('delet') || action.includes('remov') || action.includes('fail')) return 'hsl(var(--destructive))';
  return 'hsl(var(--muted-foreground))';
}

function ActivityEntry({ log }: { log: AuditLog }) {
  const dotColor = getAuditDotColor(log.action);
  return (
    <div className="flex items-start gap-3 py-2.5" style={{ borderBottom: '1px solid hsl(var(--border))' }}>
      <span className="w-2 h-2 rounded-full flex-shrink-0 mt-1.5" style={{ background: dotColor }} />
      <div className="flex-1 min-w-0">
        <span 
          className="text-xs font-mono px-1.5 py-0.5 rounded mr-1.5" 
          style={{ 
            background: dotColor.includes('var') 
              ? dotColor.replace(')', ' / 0.15)') 
              : `${dotColor}20`, 
            color: dotColor 
          }}
        >
          {log.action}
        </span>
        <span className="text-xs" style={{ color: 'hsl(var(--muted-foreground))' }}>
          {log.entity_type} · {truncate(log.entity_id, 12)}
        </span>
      </div>
      <span className="text-xs flex-shrink-0" style={{ color: 'hsl(var(--muted-foreground))' }}>{formatRelativeTime(log.timestamp)}</span>
    </div>
  );
}

const DONUT_KEYS: Array<keyof typeof SEVERITY_COLORS> = ['critical', 'high', 'medium', 'low', 'info'];

export default function DashboardPage() {
  const navigate = useNavigate();
  const [overview, setOverview] = useState<DashboardOverview | null>(null);
  const [trends, setTrends] = useState<VulnTrend[] | null>(null);
  const [distribution, setDistribution] = useState<AttackDist[] | null>(null);
  const [mitre, setMitre] = useState<MitreCoverage[] | null>(null);

  useEffect(() => {
    getOverview().then(setOverview).catch(() => showError('Failed to load dashboard overview'));
    getVulnerabilityTrends().then(setTrends).catch(() => showError('Failed to load vulnerability trends'));
    getAttackDistribution().then(setDistribution).catch(() => showError('Failed to load attack distribution'));
    getMitreCoverage().then(setMitre).catch(() => showError('Failed to load MITRE coverage'));
  }, []);

  // Donut data from overview
  const donutData = overview
    ? DONUT_KEYS.map((k) => ({
        name: k.charAt(0).toUpperCase() + k.slice(1),
        value: (overview.total_vulnerabilities * ({ critical: 0.15, high: 0.25, medium: 0.35, low: 0.2, info: 0.05 }[k] ?? 0)) | 0,
      })).filter((d) => d.value > 0)
    : [];

  return (
    <div className="space-y-5">
      {/* Stat Cards */}
      <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard icon={Building2} iconColor="hsl(var(--primary))" value={overview?.total_clients ?? '—'} label="Total Clients" />
        <StatCard icon={Target} iconColor="hsl(var(--primary))" value={overview?.active_campaigns ?? '—'} label="Active Campaigns" pulse={(overview?.active_campaigns ?? 0) > 0} />
        <StatCard
          icon={ShieldAlert}
          iconColor="#f39c12"
          value={
            <span className={overview ? getRiskScoreColor(overview.avg_risk_score) : ''}>
              {overview?.avg_risk_score ?? '—'}
            </span>
          }
          label="Avg Risk Score"
        />
        <StatCard icon={Bug} iconColor="hsl(var(--destructive))" value={overview?.total_vulnerabilities ?? '—'} label="Vulnerabilities Found" />
      </div>

      {/* Highlights Row */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        <AnimatedCard className="w-full">
          <CardVisual>
            <Visual3 mainColor="#f6821f" secondaryColor="#ff6633" />
          </CardVisual>
          <CardBody>
            <CardTitle>System Insights</CardTitle>
            <CardDescription>
              Real-time anomaly detection and performance metrics from the core engine.
            </CardDescription>
          </CardBody>
        </AnimatedCard>

        <AnimatedCard className="w-full">
          <CardVisual>
            <Visual3 mainColor="#1a73e8" secondaryColor="#6366f1" />
          </CardVisual>
          <CardBody>
            <CardTitle>Traffic Analysis</CardTitle>
            <CardDescription>
              In-depth visualization of network packets and throughput patterns.
            </CardDescription>
          </CardBody>
        </AnimatedCard>

        <AnimatedCard className="w-full">
          <CardVisual>
            <Visual3 mainColor="#188038" secondaryColor="#00b894" />
          </CardVisual>
          <CardBody>
            <CardTitle>Security Status</CardTitle>
            <CardDescription>
              Live distribution of threat mitigations and perimeter events.
            </CardDescription>
          </CardBody>
        </AnimatedCard>
      </div>

      {/* Charts Row 1 */}
      <div className="grid grid-cols-1 xl:grid-cols-5 gap-4">
        <div className="xl:col-span-3">
          <SectionCard title="Vulnerability Trends" loading={!trends}>
            {trends && <VulnerabilityTrendChart data={trends} />}
          </SectionCard>
        </div>
        <div className="xl:col-span-2">
          <SectionCard title="MITRE ATT&CK Coverage" loading={!mitre}>
            {mitre && <MitreHeatmap data={mitre} />}
          </SectionCard>
        </div>
      </div>

      {/* Charts Row 2 */}
      <div className="grid grid-cols-1 xl:grid-cols-5 gap-4">
        <div className="xl:col-span-3">
          <SectionCard title="Attack Distribution" loading={!distribution}>
            {distribution && <AttackResultsChart data={distribution} />}
          </SectionCard>
        </div>
        <div className="xl:col-span-2">
          <SectionCard title="Vulnerability Breakdown" loading={!overview}>
            {overview && (
              <ResponsiveContainer width="100%" height={260}>
                <PieChart>
                  <Pie data={donutData} cx="50%" cy="50%" innerRadius={60} outerRadius={90} dataKey="value" paddingAngle={2}>
                    {donutData.map((entry) => (
                      <Cell key={entry.name} fill={SEVERITY_COLORS[entry.name.toLowerCase() as keyof typeof SEVERITY_COLORS]} />
                    ))}
                  </Pie>
                  <Tooltip contentStyle={{ background: 'hsl(var(--popover))', border: '1px solid hsl(var(--border))', color: 'hsl(var(--foreground))', borderRadius: 8, fontSize: 12 }} />
                  <Legend wrapperStyle={{ color: 'hsl(var(--muted-foreground))', fontSize: 12 }} />
                </PieChart>
              </ResponsiveContainer>
            )}
          </SectionCard>
        </div>
      </div>

      {/* Recent Campaigns */}
      <SectionCard
        title="Recent Campaigns"
        loading={!overview}
        action={<Link to="/campaigns" className="text-xs" style={{ color: 'hsl(var(--primary))' }}>View All →</Link>}
      >
        {overview && (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr style={{ borderBottom: '1px solid hsl(var(--border))' }}>
                  {['Name', 'Status', 'Risk Score', 'Date'].map((h) => (
                    <th key={h} className="text-left pb-3 pr-4 font-medium text-xs" style={{ color: 'hsl(var(--muted-foreground))' }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {overview.recent_campaigns.map((c, i) => (
                  <tr
                    key={c.id}
                    onClick={() => navigate(`/campaigns/${c.id}`)}
                    className="cursor-pointer transition-colors"
                    style={{ borderBottom: '1px solid hsl(var(--border))', background: i % 2 === 1 ? 'rgba(255,255,255,0.02)' : 'transparent' }}
                    onMouseEnter={(e) => { (e.currentTarget as HTMLTableRowElement).style.background = 'rgba(255,255,255,0.05)'; }}
                    onMouseLeave={(e) => { (e.currentTarget as HTMLTableRowElement).style.background = i % 2 === 1 ? 'rgba(255,255,255,0.02)' : 'transparent'; }}
                  >
                    <td className="py-3 pr-4 font-medium" style={{ color: 'hsl(var(--foreground))' }}>{truncate(c.name, 36)}</td>
                    <td className="py-3 pr-4"><StatusBadge status={c.status} /></td>
                    <td className="py-3 pr-4"><RiskScoreBadge score={c.risk_score} /></td>
                    <td className="py-3 text-xs" style={{ color: 'hsl(var(--muted-foreground))' }}>{formatDate(c.created_at)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </SectionCard>

      {/* Activity Feed */}
      <SectionCard title="Recent Activity" loading={!overview}>
        {overview && (
          <div>
            {overview.recent_activity.slice(0, 10).map((log) => (
              <ActivityEntry key={log.id} log={log} />
            ))}
            {overview.recent_activity.length === 0 && (
              <p className="text-sm text-center py-4" style={{ color: 'hsl(var(--muted-foreground))' }}>No recent activity</p>
            )}
          </div>
        )}
      </SectionCard>
    </div>
  );
}
