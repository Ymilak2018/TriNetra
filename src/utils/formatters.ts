/**
 * Format an ISO-8601 date string to a human-readable date like "Jan 15, 2025".
 */
export function formatDate(isoString: string): string {
  if (!isoString) return 'N/A';
  return new Date(isoString).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

/**
 * Format an ISO-8601 date string to a relative time like "5 min ago", "2 hours ago", "yesterday".
 */
export function formatRelativeTime(isoString: string): string {
  if (!isoString) return 'N/A';
  const now = Date.now();
  const then = new Date(isoString).getTime();
  const diffMs = now - then;
  const diffSec = Math.floor(diffMs / 1000);
  const diffMin = Math.floor(diffSec / 60);
  const diffHour = Math.floor(diffMin / 60);
  const diffDay = Math.floor(diffHour / 24);

  if (diffSec < 60) return 'just now';
  if (diffMin < 60) return `${diffMin} min ago`;
  if (diffHour < 24) return `${diffHour} hour${diffHour !== 1 ? 's' : ''} ago`;
  if (diffDay === 1) return 'yesterday';
  if (diffDay < 30) return `${diffDay} days ago`;
  return formatDate(isoString);
}

/**
 * Format a risk score number as a string, or "N/A" if null.
 */
export function formatRiskScore(score: number | null): string {
  if (score === null || score === undefined) return 'N/A';
  return score.toString();
}

/**
 * Get a Tailwind text color class for a risk score.
 */
export function getRiskScoreColor(score: number | null): string {
  if (score === null || score === undefined) return 'text-slate-400';
  if (score > 70) return 'text-green-400';
  if (score >= 40) return 'text-amber-400';
  return 'text-red-400';
}

/**
 * Get a hex color for a risk score (for inline styles).
 */
export function getRiskScoreColorHex(score: number | null): string {
  if (score === null || score === undefined) return 'hsl(var(--muted-foreground))';
  if (score > 70) return '#00b894';
  if (score >= 40) return '#f39c12';
  return 'hsl(var(--destructive))';
}

/**
 * Format elapsed duration between two ISO strings like "2h 14m 30s".
 */
export function formatDuration(startIso: string, endIso?: string): string {
  if (!startIso) return 'N/A';
  const start = new Date(startIso).getTime();
  const end = endIso ? new Date(endIso).getTime() : Date.now();
  const totalSec = Math.floor((end - start) / 1000);

  if (totalSec < 0) return 'N/A';

  const h = Math.floor(totalSec / 3600);
  const m = Math.floor((totalSec % 3600) / 60);
  const s = totalSec % 60;

  const parts: string[] = [];
  if (h > 0) parts.push(`${h}h`);
  if (m > 0) parts.push(`${m}m`);
  if (s > 0 || parts.length === 0) parts.push(`${s}s`);

  return parts.join(' ');
}

/**
 * Truncate a string to maxLength characters, appending "…" if truncated.
 */
export function truncate(text: string, maxLength: number): string {
  if (!text) return '';
  if (text.length <= maxLength) return text;
  return text.slice(0, maxLength - 1) + '…';
}
