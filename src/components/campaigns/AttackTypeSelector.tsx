import React from 'react';
import {
  Mail,
  KeyRound,
  Code2,
  Hammer,
  BellRing,
  Bug,
  CheckCircle2,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import {
  ATTACK_TYPE_LABELS,
  ATTACK_TYPE_MITRE,
  ATTACK_TYPE_DESCRIPTIONS,
} from '@/utils/constants';
import type { AttackType } from '@/types';

interface AttackTypeSelectorProps {
  selectedTypes: AttackType[];
  onChange: (types: AttackType[]) => void;
  disabled?: boolean;
}

const ATTACK_TYPES: AttackType[] = [
  'phishing',
  'credential_harvest',
  'sqli_xss',
  'brute_force',
  'incident_response',
  'malware_deception',
];

const ICON_MAP: Record<AttackType, React.ElementType> = {
  phishing: Mail,
  credential_harvest: KeyRound,
  sqli_xss: Code2,
  brute_force: Hammer,
  incident_response: BellRing,
  malware_deception: Bug,
};

const AttackTypeSelector: React.FC<AttackTypeSelectorProps> = ({
  selectedTypes,
  onChange,
  disabled = false,
}) => {
  const toggleType = (type: AttackType) => {
    if (disabled) return;

    if (selectedTypes.includes(type)) {
      onChange(selectedTypes.filter((t) => t !== type));
    } else {
      onChange([...selectedTypes, type]);
    }
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
      {ATTACK_TYPES.map((type) => {
        const Icon = ICON_MAP[type];
        const isSelected = selectedTypes.includes(type);

        return (
          <div
            key={type}
            onClick={() => toggleType(type)}
            className={cn(
              'relative flex flex-col p-4 rounded-xl border cursor-pointer transition-all duration-150 group',
              isSelected
                ? 'bg-indigo-500/10 border-indigo-500 ring-1 ring-indigo-500/50'
                : 'bg-[hsl(var(--card))] border-[hsl(var(--border))] hover:border-indigo-500/50',
              disabled && 'opacity-50 cursor-not-allowed grayscale-[0.5]'
            )}
          >
            {isSelected && (
              <div className="absolute -top-2 -right-2 bg-indigo-500 rounded-full p-0.5 border-2 border-[#0a0a1a] shadow-lg shadow-indigo-500/20 z-10 transition-transform duration-200 scale-110">
                <CheckCircle2 className="w-4 h-4 text-white" />
              </div>
            )}

            <div className="flex items-start justify-between mb-4">
              <div
                className={cn(
                  'p-2 rounded-lg transition-colors',
                  isSelected
                    ? 'bg-indigo-500/20 text-indigo-400'
                    : 'bg-white/5 text-[hsl(var(--muted-foreground))] group-hover:text-indigo-400'
                )}
              >
                <Icon size={24} />
              </div>
              <span className="rounded-full border border-white/10 bg-white/5 px-2 py-0.5 text-[10px] font-mono text-slate-400 whitespace-nowrap">
                {ATTACK_TYPE_MITRE[type]}
              </span>
            </div>

            <div className="space-y-1">
              <h4
                className={cn(
                  'font-bold text-base transition-colors',
                  isSelected ? 'text-white' : 'text-slate-200'
                )}
              >
                {ATTACK_TYPE_LABELS[type]}
              </h4>
              <p className="text-sm text-slate-400 line-clamp-2 leading-relaxed">
                {ATTACK_TYPE_DESCRIPTIONS[type]}
              </p>
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default AttackTypeSelector;
