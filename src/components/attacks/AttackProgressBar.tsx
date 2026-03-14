import React from 'react';
import {
  Mail,
  KeyRound,
  Code2,
  Hammer,
  BellRing,
  Bug,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import type { Attack, Severity } from '@/types';
import { ATTACK_TYPE_LABELS, ATTACK_TYPE_MITRE } from '@/utils/constants';
import StatusBadge from '@/components/common/StatusBadge';
import SeverityBadge from '@/components/common/SeverityBadge';

interface AttackProgressBarProps {
  attack: Attack;
  progress: number;
  status: string;
  findingCount: number;
  highestSeverity: Severity | null;
}

const ICON_MAP: Record<string, React.ElementType> = {
  phishing: Mail,
  credential_harvest: KeyRound,
  sqli_xss: Code2,
  brute_force: Hammer,
  incident_response: BellRing,
  malware_deception: Bug,
};

export default function AttackProgressBar({
  attack,
  progress,
  status,
  findingCount,
  highestSeverity,
}: AttackProgressBarProps) {
  const Icon = ICON_MAP[attack.attack_type] || Mail;

  const getProgressColor = () => {
    switch (status) {
      case 'running': return 'bg-indigo-500';
      case 'completed': return 'bg-emerald-500';
      case 'failed': return 'bg-red-500';
      default: return 'bg-slate-700';
    }
  };

  return (
    <div
      className={cn(
        'bg-[hsl(var(--card))] border border-[hsl(var(--border))] rounded-xl p-4 transition-all duration-300',
        status === 'pending' && 'opacity-60',
        status === 'running' && 'border-indigo-500/50 shadow-lg shadow-indigo-500/10 ring-1 ring-indigo-500/20 animate-in fade-in'
      )}
    >
      {/* Top Row */}
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className={cn(
            'p-2 rounded-lg',
            status === 'running' ? 'bg-indigo-500/20 text-indigo-400' : 'bg-white/5 text-slate-400'
          )}>
            <Icon size={20} />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h4 className="font-bold text-sm text-white">{ATTACK_TYPE_LABELS[attack.attack_type]}</h4>
              <span className="text-[10px] bg-white/5 border border-white/10 px-1.5 py-0.5 rounded text-slate-500 font-mono">
                {ATTACK_TYPE_MITRE[attack.attack_type]}
              </span>
            </div>
          </div>
        </div>
        <StatusBadge status={status} />
      </div>

      {/* Progress Bar Row */}
      <div className="flex items-center gap-4 mb-4">
        <div className="flex-1 h-2 bg-[#0a0a1a] rounded-full overflow-hidden relative">
          <div
            className={cn(
              'h-full transition-all duration-500 rounded-full relative',
              getProgressColor()
            )}
            style={{ width: `${progress}%` }}
          >
            {status === 'running' && (
              <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent animate-shimmer scale-x-[2]" />
            )}
          </div>
        </div>
        <span className="text-xs font-bold text-slate-400 min-w-[3ch]">{progress}%</span>
      </div>

      {/* Bottom Row */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className={cn(
            'px-2 py-0.5 rounded-full text-[10px] font-bold uppercase transition-colors',
            findingCount > 0 
              ? 'bg-amber-500/10 text-amber-500' 
              : 'bg-white/5 text-slate-500'
          )}>
            {findingCount} findings
          </div>
          {highestSeverity && (
            <div className="scale-75 origin-left">
              <SeverityBadge severity={highestSeverity} />
            </div>
          )}
        </div>
      </div>

      <style>{`
        @keyframes shimmer {
          0% { transform: translateX(-100%) skewX(-20deg); }
          100% { transform: translateX(200%) skewX(-20deg); }
        }
        .animate-shimmer {
          animation: shimmer 2s infinite linear;
        }
      `}</style>
    </div>
  );
}
