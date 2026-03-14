import type { MitreCoverage } from '@/types';

interface MitreHeatmapProps {
  data: MitreCoverage[];
}

const MITRE_META = [
  { tactic: 'Initial Access',    technique: 'T1566',  label: 'Phishing',                       module: 'phishing' },
  { tactic: 'Credential Access', technique: 'T1056',  label: 'Input Capture',                  module: 'credential_harvest' },
  { tactic: 'Initial Access',    technique: 'T1190',  label: 'Exploit Public-Facing App',      module: 'sqli_xss' },
  { tactic: 'Credential Access', technique: 'T1110',  label: 'Brute Force',                    module: 'brute_force' },
  { tactic: 'Impact',            technique: 'T1486',  label: 'Data Encrypted for Impact',      module: 'incident_response' },
  { tactic: 'Execution',         technique: 'T1204',  label: 'User Execution',                 module: 'malware_deception' },
] as const;

function getCellStyle(tested: boolean, findings_count: number): { bg: string; textColor: string; borderColor: string } {
  if (!tested) return { bg: 'hsl(var(--card))', textColor: 'hsl(var(--muted-foreground))', borderColor: 'hsl(var(--border))' };
  if (findings_count === 0) return { bg: 'rgba(0,184,148,0.12)', textColor: '#00b894', borderColor: 'rgba(0,184,148,0.3)' };
  if (findings_count <= 2) return { bg: 'rgba(243,156,18,0.12)', textColor: '#f39c12', borderColor: 'rgba(243,156,18,0.3)' };
  if (findings_count <= 5) return { bg: 'rgba(230,126,34,0.12)', textColor: '#e67e22', borderColor: 'rgba(230,126,34,0.3)' };
  return { bg: 'rgba(231,76,60,0.14)', textColor: 'hsl(var(--destructive))', borderColor: 'rgba(231,76,60,0.3)' };
}

export default function MitreHeatmap({ data }: MitreHeatmapProps) {
  return (
    <div className="grid grid-cols-2 gap-2 h-full">
      {MITRE_META.map((meta, i) => {
        const entry = data[i] ?? { tested: false, findings_count: 0 };
        const { bg, textColor, borderColor } = getCellStyle(entry.tested, entry.findings_count);

        return (
          <div
            key={meta.module}
            title={`${meta.tactic} · ${meta.technique} — ${meta.label}\nFindings: ${entry.findings_count}`}
            className="relative p-3 rounded-lg flex flex-col justify-between min-h-[90px] cursor-default transition-opacity hover:opacity-80"
            style={{ background: bg, border: `1px solid ${borderColor}` }}
          >
            {/* Technique ID */}
            <span
              className="text-xs font-mono mb-1 block"
              style={{ color: textColor, opacity: 0.7, letterSpacing: '0.05em' }}
            >
              {meta.technique}
            </span>
            {/* Tactic name */}
            <p className="text-xs font-semibold leading-tight" style={{ color: textColor }}>
              {meta.tactic}
            </p>
            <p className="text-xs leading-tight mt-0.5 opacity-70" style={{ color: textColor }}>
              {meta.label}
            </p>

            {/* Status + findings */}
            <div className="flex items-center justify-between mt-2">
              <span className="text-xs" style={{ color: textColor, opacity: 0.6 }}>
                {entry.tested ? 'Tested' : 'Not run'}
              </span>
              {entry.tested && (
                <span
                  className="text-xs font-bold px-1.5 py-0.5 rounded-full"
                  style={{ background: `${textColor}20`, color: textColor }}
                >
                  {entry.findings_count}
                </span>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
