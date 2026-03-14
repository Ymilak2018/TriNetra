import { useState, useEffect } from 'react';
import { ChevronDown, AlertCircle, Clock } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { AttackResult } from '@/types';
import { SEVERITY_COLORS, ATTACK_TYPE_MITRE } from '@/utils/constants';
import { formatDate } from '@/utils/formatters';
import SeverityBadge from '@/components/common/SeverityBadge';

interface AttackResultCardProps {
  result: AttackResult;
  isNew?: boolean;
}

export default function AttackResultCard({ result, isNew = false }: AttackResultCardProps) {
  const [isExpanded, setIsExpanded] = useState(false);
  const [highlight, setHighlight] = useState(isNew);

  useEffect(() => {
    if (isNew) {
      const timer = setTimeout(() => setHighlight(false), 3000);
      return () => clearTimeout(timer);
    }
  }, [isNew]);

  const severityColor = SEVERITY_COLORS[result.severity];

  return (
    <div
      className={cn(
        'group bg-[hsl(var(--card))] border border-[hsl(var(--border))] rounded-xl overflow-hidden transition-all duration-300',
        highlight && 'border-indigo-500 shadow-lg shadow-indigo-500/20 ring-1 ring-indigo-500/30 scale-[1.01]',
        isNew && 'animate-in slide-in-from-bottom-4 fade-in duration-300'
      )}
    >
      {/* Collapsed View */}
      <div
        onClick={() => setIsExpanded(!isExpanded)}
        className="flex items-center gap-4 p-4 cursor-pointer hover:bg-white/[0.02] transition-colors"
        style={{ borderLeft: `4px solid ${severityColor}` }}
      >
        <SeverityBadge severity={result.severity} />
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <h4 className="font-bold text-sm text-white truncate">{result.finding_type}</h4>
            {isNew && (
              <span className="px-1.5 py-0.5 rounded bg-indigo-500 text-[8px] font-bold uppercase tracking-wider text-white animate-pulse">
                New
              </span>
            )}
          </div>
          <p className="text-xs font-mono text-slate-500 truncate mt-0.5">{result.endpoint}</p>
        </div>
        <ChevronDown
          size={18}
          className={cn(
            'text-slate-500 transition-transform duration-300',
            isExpanded && 'rotate-180'
          )}
        />
      </div>

      {/* Expanded View */}
      <div
        className={cn(
          'overflow-hidden transition-all duration-300 ease-in-out',
          isExpanded ? 'max-h-[1000px] opacity-100' : 'max-h-0 opacity-0'
        )}
      >
        <div className="p-6 pt-0 space-y-6 border-t border-[hsl(var(--border))]/50">
          {/* Details Table */}
          <div className="space-y-3">
            <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Evidence & Context</p>
            <div className="bg-[#0a0a1a] rounded-lg p-4 space-y-2 border border-[hsl(var(--border))]">
              {Object.entries(result.details).map(([key, value]) => (
                <div key={key} className="flex gap-4 text-xs font-mono">
                  <span className="text-slate-500 min-w-[120px] uppercase">{key.replace(/_/g, ' ')}:</span>
                  <span className="text-white break-all">{String(value)}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Remediation */}
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <AlertCircle size={14} className="text-indigo-400" />
              <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Remediation Guidance</p>
            </div>
            <div className="bg-indigo-500/[0.08] border-l-2 border-indigo-500 p-4 rounded-r-lg">
              <p className="text-sm text-slate-200 leading-relaxed">
                {result.remediation_hint}
              </p>
            </div>
          </div>

          {/* Metadata */}
          <div className="flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-[hsl(var(--border))]/30">
            <div className="flex items-center gap-4">
               {result.attack_type && (
                  <div className="space-y-1">
                    <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">MITRE Technique</p>
                    <span className="inline-block px-2 py-0.5 rounded bg-white/5 border border-white/10 text-[10px] font-mono text-slate-400">
                      {ATTACK_TYPE_MITRE[result.attack_type]}
                    </span>
                  </div>
               )}
            </div>
            <div className="text-right">
               <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1">Discovered At</p>
               <div className="flex items-center gap-1.5 text-slate-400 justify-end">
                  <Clock size={12} />
                  <span className="text-[10px]">{formatDate(result.discovered_at)}</span>
               </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
