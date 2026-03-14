import { useState, useEffect, useMemo } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  PauseCircle,
  PlayCircle,
  FileText,
  Clock,
  Activity,
  ArrowLeft,
  Shield,
  ChevronRight,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import type { Severity } from '@/types';
import { useCampaign } from '@/hooks/useCampaign';
import { formatDate, formatDuration } from '@/utils/formatters';
import StatusBadge from '@/components/common/StatusBadge';
import LoadingSpinner from '@/components/common/LoadingSpinner';
import AttackProgressBar from '@/components/attacks/AttackProgressBar';
import LiveAttackFeed from '@/components/attacks/LiveAttackFeed';
import AttackResultCard from '@/components/attacks/AttackResultCard';
import RiskScoreGauge from '@/components/charts/RiskScoreGauge';

export default function CampaignDetailPage() {
  const { id } = useParams<{ id: string }>();
  const [sortOrder, setSortOrder] = useState<'severity' | 'newest'>('severity');

  const {
    campaign,
    client,
    allFindings,
    newFindingIds,
    loading,
    actionLoading,
    currentStatus,
    events,
    isConnected,
    connectionStatus,
    attackProgress,
    attackStatuses,
    liveRiskScore,
    handleStart,
    handlePause,
    handleResume,
  } = useCampaign(id);

  // Derived sorted findings
  const sortedFindings = useMemo(() => {
    if (sortOrder === 'severity') {
      const severityMap: Record<Severity, number> = { critical: 4, high: 3, medium: 2, low: 1, info: 0 };
      return [...allFindings].sort((a, b) => severityMap[b.severity] - severityMap[a.severity]);
    }
    return [...allFindings].sort((a, b) => new Date(b.discovered_at).getTime() - new Date(a.discovered_at).getTime());
  }, [allFindings, sortOrder]);

  const isRunning = currentStatus === 'running';
  const isPaused = currentStatus === 'paused';
  const isCompleted = currentStatus === 'completed' || currentStatus === 'failed';
  const isDraftOrScheduled = currentStatus === 'draft' || currentStatus === 'scheduled';

  // No-op useEffect for re-rendering duration
  useEffect(() => {
    if (isRunning || isPaused) {
      const interval = window.setInterval(() => {}, 1000); // Empty interval just to trigger re-renders
      return () => window.clearInterval(interval);
    }
  }, [isRunning, isPaused]);

  if (loading) return <LoadingSpinner />;
  if (!id || !campaign) return (
    <div className="flex flex-col items-center justify-center py-20">
      <p className="text-slate-400">Campaign not found.</p>
      <Link to="/campaigns" className="mt-4 text-indigo-400 font-bold flex items-center gap-2">
        <ArrowLeft size={16} /> Back to Campaigns
      </Link>
    </div>
  );



  const completedAttacks = (campaign.attacks ?? []).filter(a => 
    (attackStatuses[a.id] || a.status) === 'completed' || (attackStatuses[a.id] || a.status) === 'failed'
  ).length || 0;
  const totalAttacks = (campaign.attacks ?? []).length || 0;
  const overallProgress = totalAttacks > 0 ? (completedAttacks / totalAttacks) * 100 : 0;

  return (
    <div className="space-y-8 pb-20 max-w-7xl mx-auto">
      {/* breadcrumbs */}
      <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-slate-500">
        <Link to="/campaigns" className="hover:text-indigo-400 transition-colors">Campaigns</Link>
        <ChevronRight size={12} />
        <span className="text-slate-300">{campaign.name}</span>
      </div>

      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div className="space-y-4">
          <div className="space-y-1">
            <h1 className="text-4xl font-bold text-white tracking-tight">{campaign.name}</h1>
            <div className="flex items-center gap-3">
               <Link to={`/clients/${campaign.client_id}`} className="text-sm font-semibold text-indigo-400 hover:underline flex items-center gap-1.5">
                  <Shield size={14} />
                  {client?.name}
               </Link>
               <div className="w-1 h-1 rounded-full bg-slate-700" />
               <div className="flex items-center gap-2">
                  <StatusBadge status={currentStatus || 'draft'} />
                  {isRunning && <span className="flex h-2 w-2 rounded-full bg-indigo-500 animate-ping" />}
               </div>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-4">
           {(isRunning || isPaused) && (
              <div className="bg-[hsl(var(--card))] border border-[hsl(var(--border))] rounded-xl px-4 py-2 flex items-center gap-3">
                 <Clock size={16} className="text-slate-500" />
                 <span className="text-lg font-mono font-bold text-white tabular-nums">
                    {formatDuration(campaign.started_at || '')}
                 </span>
              </div>
           )}

           <div className="flex items-center gap-2">
              {isRunning && (
                <button
                  onClick={handlePause}
                  disabled={actionLoading}
                  className="flex items-center gap-2 px-4 py-2 bg-[hsl(var(--border))] rounded-lg text-sm font-bold text-white hover:bg-[#3a3a4e] transition-all disabled:opacity-50"
                >
                  <PauseCircle size={18} />
                  Pause
                </button>
              )}
              {isPaused && (
                <button
                  onClick={handleResume}
                  disabled={actionLoading}
                  className="flex items-center gap-2 px-4 py-2 bg-indigo-500 rounded-lg text-sm font-bold text-white hover:bg-indigo-600 transition-all disabled:opacity-50"
                >
                  <PlayCircle size={18} />
                  Resume
                </button>
              )}
              {isCompleted && (
                <Link
                  to={`/reports?campaign_id=${id}`}
                  className="flex items-center gap-2 px-6 py-2 bg-indigo-500 rounded-lg text-sm font-bold text-white hover:bg-indigo-600 transition-all shadow-lg shadow-indigo-500/20"
                >
                  <FileText size={18} />
                  Generate Report
                </Link>
              )}
           </div>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="space-y-2">
        <div className="h-2 bg-[hsl(var(--card))] rounded-full overflow-hidden border border-[hsl(var(--border))]">
          <div 
            className="h-full bg-indigo-500 transition-all duration-1000" 
            style={{ width: `${overallProgress}%` }}
          />
        </div>
        <p className="text-xs font-bold text-slate-500 uppercase tracking-widest text-right">
          {completedAttacks} of {totalAttacks} attack modules completed
        </p>
      </div>

      {!isDraftOrScheduled ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Left Column: Modules */}
          <div className="lg:col-span-7 space-y-4">
             <h2 className="text-lg font-bold text-white flex items-center gap-2 mb-4">
                <Activity size={20} className="text-indigo-400" />
                Attack Modules
             </h2>
             <div className="grid gap-4">
               {(campaign.attacks ?? []).map((attack) => {
                 const status = attackStatuses[attack.id] || (isCompleted ? 'completed' : attack.status);
                 const progress = attackProgress[attack.id] ?? (isCompleted ? 100 : 0);
                 const findingsForAttack = allFindings.filter(f => f.attack_id === attack.id);
                 const highestSev = findingsForAttack.reduce((acc, curr) => {
                    const order: Record<Severity, number> = { critical: 4, high: 3, medium: 2, low: 1, info: 0 };
                    if (!acc || order[curr.severity] > order[acc]) return curr.severity;
                    return acc;
                 }, null as Severity | null);

                 return (
                   <AttackProgressBar
                     key={attack.id}
                     attack={attack}
                     progress={progress}
                     status={status}
                     findingCount={findingsForAttack.length}
                     highestSeverity={highestSev}
                   />
                 );
               })}
             </div>
          </div>

          {/* Right Column: Live Feed & Gauge */}
          <div className="lg:col-span-5 space-y-8">
             <div className="bg-[hsl(var(--card))] border border-[hsl(var(--border))] rounded-2xl p-8 flex flex-col items-center justify-center relative shadow-xl overflow-hidden">
                {/* Background flare */}
                <div className="absolute top-0 left-1/2 -translate-x-1/2 w-64 h-64 bg-indigo-500/10 blur-[100px] pointer-events-none" />
                
                <p className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-4">
                   {isCompleted ? 'Final Risk Score' : 'Live Risk Score'}
                </p>
                
                <div className="w-full flex justify-center">
                  <RiskScoreGauge 
                    score={isCompleted ? (campaign.risk_score || 0) : liveRiskScore} 
                    size="lg" 
                  />
                </div>

                {!isCompleted && (isRunning || isPaused) && (
                   <div className="mt-4 flex items-center gap-2 px-3 py-1 rounded-full bg-white/5 border border-white/10">
                      <div className={cn(
                        "w-2 h-2 rounded-full",
                        connectionStatus === 'connected' ? 'bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)]' :
                        connectionStatus === 'connecting' ? 'bg-amber-500 animate-pulse' : 'bg-red-500'
                      )} />
                      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest tabular-nums">
                         {connectionStatus === 'connected' ? 'Live Connection' : 
                          connectionStatus === 'error' ? 'Polling Mode' : 
                          connectionStatus === 'connecting' ? 'Connecting...' : 'Disconnected'}
                      </span>
                   </div>
                )}
             </div>

             <div className="space-y-4">
                <div className="flex items-center justify-between">
                   <h3 className="text-sm font-bold text-white uppercase tracking-widest">Attack Events</h3>
                   {!isCompleted && (
                      <div className="flex items-center gap-1.5">
                         <span className={cn("w-1.5 h-1.5 rounded-full", isConnected ? 'bg-emerald-500' : 'bg-slate-700')} />
                         <span className="text-[10px] text-slate-500 uppercase font-bold tracking-tighter">
                            {isConnected ? 'Syncing' : 'Offline'}
                         </span>
                      </div>
                   )}
                </div>
                {isCompleted ? (
                   <div className="bg-[var(--background)] border border-[hsl(var(--border))] rounded-xl p-8 text-center space-y-3">
                      <p className="text-xs font-mono text-slate-500">Session ended — connect to a running campaign to see live events.</p>
                   </div>
                ) : (
                   <LiveAttackFeed events={events} />
                )}
             </div>
          </div>
        </div>
      ) : (
        /* Draft / Scheduled State */
        <div className="flex flex-col items-center justify-center py-32 bg-[hsl(var(--card))] border border-[hsl(var(--border))] rounded-3xl space-y-8">
           <div className="w-20 h-20 rounded-full bg-white/5 flex items-center justify-center text-slate-500 relative">
              <Clock size={40} />
              <div className="absolute -bottom-1 -right-1 w-8 h-8 rounded-full bg-indigo-500 border-4 border-[hsl(var(--card))] flex items-center justify-center text-white">
                 <Shield size={16} />
              </div>
           </div>
           
           <div className="text-center space-y-2">
              <h2 className="text-2xl font-bold text-white">Campaign {campaign.status === 'scheduled' ? 'Scheduled' : 'Ready'}</h2>
              <p className="text-slate-400 max-w-md">
                 {campaign.status === 'scheduled' 
                   ? `This campaign is set to begin on ${formatDate(campaign.scheduled_at!)}.` 
                   : 'The campaign has been created but not yet launched.'}
              </p>
           </div>

           <div className="flex items-center gap-4">
              <button
                onClick={handleStart}
                disabled={actionLoading}
                className="px-8 py-3 bg-indigo-500 text-white font-bold rounded-xl hover:bg-indigo-600 transition-all shadow-xl shadow-indigo-500/20 active:scale-95 disabled:opacity-50"
              >
                Launch Now
              </button>
              <Link
                to="/campaigns"
                className="px-8 py-3 bg-white/5 text-slate-300 font-bold rounded-xl hover:bg-white/10 transition-all"
              >
                Back to List
              </Link>
           </div>
        </div>
      )}

      {/* Findings Panel */}
      {(sortedFindings.length > 0 || isCompleted) && (
        <div className="space-y-6 pt-8 border-t border-[hsl(var(--border))]">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
               <h2 className="text-2xl font-bold text-white">Findings</h2>
               <span className="px-2.5 py-0.5 rounded-full bg-white/5 border border-white/10 text-xs font-bold text-slate-400">
                  {sortedFindings.length}
               </span>
            </div>
            <select
               value={sortOrder}
               onChange={(e) => setSortOrder(e.target.value as any)}
               className="bg-[hsl(var(--card))] border border-[hsl(var(--border))] rounded-lg px-3 py-1.5 text-xs font-bold text-slate-400 outline-none focus:border-indigo-500 cursor-pointer"
            >
               <option value="severity">Sort by Severity</option>
               <option value="newest">Sort by Newest</option>
            </select>
          </div>

          <div className="grid gap-4">
             {sortedFindings.length > 0 ? (
                sortedFindings.map((finding) => (
                  <AttackResultCard
                    key={finding.id}
                    result={finding}
                    isNew={newFindingIds.has(finding.id)}
                  />
                ))
             ) : (
                <div className="bg-[hsl(var(--card))] border border-[hsl(var(--border))] border-dashed rounded-2xl py-12 text-center">
                   <p className="text-slate-500 font-mono text-xs">No findings yet — attack modules are running.</p>
                </div>
             )}
          </div>
        </div>
      )}
    </div>
  );
}
