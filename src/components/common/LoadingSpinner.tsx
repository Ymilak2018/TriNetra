import { cn } from '@/lib/utils';

interface LoadingSpinnerProps {
  className?: string;
}

/* shadcn/ui Skeleton implemented as raw divs (no generated component needed) */
function Skeleton({ className }: { className?: string }) {
  return (
    <div
      className={cn('animate-pulse rounded-md', className)}
      style={{ background: 'hsl(var(--border))' }}
    />
  );
}

export default function LoadingSpinner({ className }: LoadingSpinnerProps) {
  return (
    <div className={cn('space-y-3 p-4', className)}>
      {/* Title skeleton */}
      <Skeleton className="h-6 w-1/3" />
      {/* Content rows */}
      <Skeleton className="h-4 w-full" />
      <Skeleton className="h-4 w-5/6" />
      <Skeleton className="h-4 w-4/5" />
    </div>
  );
}
