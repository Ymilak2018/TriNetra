import React, { useEffect, useRef, useState } from 'react';
import {
  Play,
  Activity,
  CheckCircle,
  AlertTriangle,
  Flag,
  XCircle,
  ArrowUp,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import type { WSEvent } from '@/types';
import { ATTACK_TYPE_LABELS } from '@/utils/constants';
import SeverityBadge from '@/components/common/SeverityBadge';

interface LiveAttackFeedProps {
  events: WSEvent[];
  maxHeight?: string;
}

const EventRow = React.memo(({ event }: { event: WSEvent }) => {
  const timestamp = new Date(event.timestamp).toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  });

  const getEventStyle = () => {
    if (event.type === 'finding_discovered') {
      const severity = event.data.finding?.severity;
      if (severity === 'critical') return 'border-[hsl(var(--destructive))]';
      if (severity === 'high') return 'border-[#e67e22]';
      if (severity === 'medium') return 'border-[#f39c12]';
      if (severity === 'low' || severity === 'info') return 'border-[#3498db]';
    }
    if (event.type === 'attack_started') return 'border-[hsl(var(--primary))]';
    if (event.type === 'attack_completed') return 'border-[#00b894]';
    if (event.type === 'campaign_completed') return 'border-[#00b894]';
    if (event.type === 'error') return 'border-[hsl(var(--destructive))]';
    return 'border-[hsl(var(--border))]';
  };

  const Icon = {
    attack_started: Play,
    attack_progress: Activity,
    attack_completed: CheckCircle,
    finding_discovered: AlertTriangle,
    campaign_completed: Flag,
    error: XCircle,
  }[event.type] || Activity;

  const getMessage = () => {
    const label = ATTACK_TYPE_LABELS[event.attack_type] || 'Unknown';
    switch (event.type) {
      case 'attack_started':
        return `[${label}] Attack module started`;
      case 'attack_progress':
        return `[${label}] Progress: ${event.data.progress_percent}%`;
      case 'attack_completed':
        return `[${label}] Module completed`;
      case 'finding_discovered':
        const f = event.data.finding;
        return `[${f?.severity.toUpperCase()}] ${f?.finding_type} — ${f?.endpoint}`;
      case 'campaign_completed':
        return 'Campaign completed';
      case 'error':
        return `Error: ${event.data.message || 'Unknown error'}`;
      default:
        return 'Unknown event';
    }
  };

  return (
    <div
      className={cn(
        'group flex items-start gap-3 p-3 border-l-[3px] bg-white/[0.02] hover:bg-white/[0.04] transition-all animate-in slide-in-from-top-1 duration-150',
        getEventStyle()
      )}
    >
      <span className="text-[10px] font-mono text-slate-500 pt-0.5 shrink-0">
        {timestamp}
      </span>
      <div className="shrink-0 pt-0.5">
        <Icon size={14} className={cn(
          event.type === 'error' ? 'text-red-500' :
          event.type === 'finding_discovered' ? 'text-amber-500' :
          event.type === 'attack_completed' ? 'text-emerald-500' : 'text-indigo-400'
        )} />
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-xs font-mono text-slate-200 leading-relaxed break-words">
          {getMessage()}
        </p>
      </div>
      {event.type === 'finding_discovered' && event.data.finding && (
        <div className="shrink-0 scale-75 origin-right">
          <SeverityBadge severity={event.data.finding.severity} />
        </div>
      )}
    </div>
  );
});

EventRow.displayName = 'EventRow';

export default function LiveAttackFeed({
  events,
  maxHeight = '480px',
}: LiveAttackFeedProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [isScrolledAway, setIsScrolledAway] = useState(false);
  const [newEventsCount, setNewEventsCount] = useState(0);

  useEffect(() => {
    if (!isScrolledAway) {
      setNewEventsCount(0);
      if (containerRef.current) {
        containerRef.current.scrollTop = 0;
      }
    } else {
      setNewEventsCount((prev) => prev + 1);
    }
  }, [events]);

  const handleScroll = (e: React.UIEvent<HTMLDivElement>) => {
    const target = e.currentTarget;
    const scrolledFromTop = target.scrollTop;
    if (scrolledFromTop > 100) {
      setIsScrolledAway(true);
    } else {
      setIsScrolledAway(false);
      setNewEventsCount(0);
    }
  };

  const scrollToTop = () => {
    if (containerRef.current) {
      containerRef.current.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  return (
    <div className="relative group">
      <div
        ref={containerRef}
        onScroll={handleScroll}
        className="bg-[var(--background)] border border-[hsl(var(--border))] rounded-lg overflow-y-auto divide-y divide-white/5 custom-scrollbar"
        style={{ height: maxHeight }}
      >
        {events.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-slate-500 space-y-3 opacity-60">
            <Activity className="w-8 h-8 animate-pulse text-indigo-500" />
            <p className="font-mono text-xs">Waiting for attack events…</p>
          </div>
        ) : (
          events.map((event, idx) => (
            <EventRow key={`${event.timestamp}-${idx}`} event={event} />
          ))
        )}
      </div>

      {isScrolledAway && newEventsCount > 0 && (
        <button
          onClick={scrollToTop}
          className="absolute top-4 left-1/2 -translate-x-1/2 bg-indigo-500 text-white text-[10px] font-bold py-1 px-3 rounded-full flex items-center gap-1.5 shadow-lg shadow-indigo-500/20 hover:bg-indigo-600 transition-all animate-in fade-in zoom-in"
        >
          <ArrowUp size={10} />
          {newEventsCount} new events
        </button>
      )}
    </div>
  );
}
