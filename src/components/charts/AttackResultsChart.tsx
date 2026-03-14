import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
} from 'recharts';
import type { AttackType } from '@/types';
import { ATTACK_TYPE_LABELS } from '@/utils/constants';

interface AttackResultsChartProps {
  data: Array<{ attack_type: AttackType; count: number; findings: number }>;
}

const customTooltipStyle = {
  background: 'hsl(var(--popover))',
  border: '1px solid hsl(var(--border))',
  color: 'hsl(var(--foreground))',
  borderRadius: 8,
  fontSize: 12,
};

export default function AttackResultsChart({ data }: AttackResultsChartProps) {
  const chartData = data.map((d) => ({
    ...d,
    name: ATTACK_TYPE_LABELS[d.attack_type],
  }));

  return (
    <ResponsiveContainer width="100%" height={280}>
      <BarChart data={chartData} margin={{ top: 5, right: 20, left: 0, bottom: 40 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" vertical={false} />
        <XAxis
          dataKey="name"
          tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 11 }}
          angle={-30}
          textAnchor="end"
          interval={0}
          height={60}
          tickLine={false}
          axisLine={{ stroke: 'hsl(var(--border))' }}
        />
        <YAxis
          tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 11 }}
          tickLine={false}
          axisLine={false}
          allowDecimals={false}
        />
        <Tooltip
          contentStyle={customTooltipStyle}
          cursor={{ fill: 'rgba(255,255,255,0.04)' }}
        />
        <Legend
          wrapperStyle={{ color: 'hsl(var(--muted-foreground))', fontSize: 12, paddingTop: 8 }}
        />
        <Bar dataKey="count" name="Attacks" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} maxBarSize={32} />
        <Bar dataKey="findings" name="Findings" fill="#f39c12" radius={[4, 4, 0, 0]} maxBarSize={32} />
      </BarChart>
    </ResponsiveContainer>
  );
}
