import { getRiskScoreColorHex } from '@/utils/formatters';
import { RadialBarChart, RadialBar, ResponsiveContainer } from 'recharts';

interface RiskScoreGaugeProps {
  score: number | null;
  size?: 'sm' | 'md' | 'lg';
  showLabel?: boolean;
  benchmarkScore?: number;
}

const SIZE_MAP = { sm: 120, md: 180, lg: 240 };
const FONT_MAP = { sm: 22, md: 32, lg: 44 };

export default function RiskScoreGauge({
  score,
  size = 'md',
  showLabel = true,
  benchmarkScore,
}: RiskScoreGaugeProps) {
  const px = SIZE_MAP[size];
  const fontSize = FONT_MAP[size];
  const color = getRiskScoreColorHex(score);
  const value = score ?? 0;

  const data = [{ value: 100, fill: 'hsl(var(--border))' }, { value, fill: color }];

  return (
    <div className="flex flex-col items-center" style={{ width: px }}>
      <div style={{ width: px, height: px / 2 + 20, position: 'relative' }}>
        <ResponsiveContainer width="100%" height={px}>
          <RadialBarChart
            cx="50%"
            cy="85%"
            innerRadius="70%"
            outerRadius="100%"
            startAngle={180}
            endAngle={0}
            data={data}
            barSize={px / 10}
          >
            <RadialBar dataKey="value" isAnimationActive animationDuration={800} background={false} />
          </RadialBarChart>
        </ResponsiveContainer>
        {/* Center label */}
        <div
          className="absolute inset-0 flex flex-col items-center justify-end pb-2"
          style={{ pointerEvents: 'none' }}
        >
          <span
            className="font-bold leading-none"
            style={{ fontSize, color: color }}
          >
            {score !== null ? score : '—'}
          </span>
        </div>
      </div>
      {showLabel && (
        <div className="text-center mt-1">
          <p className="text-xs" style={{ color: 'hsl(var(--muted-foreground))' }}>Security Score</p>
          {benchmarkScore !== undefined && (
            <p className="text-xs mt-0.5" style={{ color: 'hsl(var(--muted-foreground))', fontSize: 10 }}>
              Industry avg: {benchmarkScore}
            </p>
          )}
        </div>
      )}
    </div>
  );
}
