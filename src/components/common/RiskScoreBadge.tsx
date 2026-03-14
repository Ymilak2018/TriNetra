import { getRiskScoreColorHex } from '@/utils/formatters';

interface RiskScoreBadgeProps {
  score: number | null;
}

export default function RiskScoreBadge({ score }: RiskScoreBadgeProps) {
  const color = getRiskScoreColorHex(score);
  const display = score !== null && score !== undefined ? String(score) : 'N/A';

  return (
    <span
      className="inline-flex items-center px-2.5 py-1 rounded-full text-xs"
      style={{
        background: `${color}22`,
        color,
        border: `1px solid ${color}44`,
        fontWeight: score !== null ? 700 : 400,
      }}
    >
      {display}
    </span>
  );
}
