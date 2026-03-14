import { STATUS_COLORS } from '@/utils/constants';

interface StatusBadgeProps {
  status: string;
}

export default function StatusBadge({ status }: StatusBadgeProps) {
  const color = STATUS_COLORS[status] ?? 'hsl(var(--muted-foreground))';
  const isRunning = status === 'running';

  return (
    <span
      className={`status-badge-${status} inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium`}
      style={{
        background: `${color}22`,
        color,
        border: `1px solid ${color}44`,
      }}
    >
      {isRunning && (
        <span
          className="w-1.5 h-1.5 rounded-full animate-pulse flex-shrink-0"
          style={{ background: color }}
        />
      )}
      {status.charAt(0).toUpperCase() + status.slice(1)}
    </span>
  );
}
