export function formatRelativeTime(isoString?: string): string {
  if (!isoString) return 'Just now';
  const ts = Date.parse(isoString);
  if (Number.isNaN(ts)) return 'Recent';
  const diffSec = Math.max(0, Math.floor((Date.now() - ts) / 1000));
  if (diffSec < 60) return 'Just now';
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${diffHr}h ago`;
  const diffDay = Math.floor(diffHr / 24);
  if (diffDay < 30) return `${diffDay}d ago`;
  return new Date(ts).toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
}

export function formatCompactNumber(num?: number): string {
  if (!num || num <= 0) return '0';
  if (num >= 1_000_000) return `${(num / 1_000_000).toFixed(1)}M`;
  if (num >= 1_000) return `${(num / 1_000).toFixed(1)}K`;
  return String(num);
}

/**
 * Decodes HTML-encoded query entities (e.g. WordPress/Verge `&#038;`) and upgrades any stale
 * cached mascot URLs to the cache-busted Obsidian/Silver/Red clay artwork filenames.
 */
export function sanitizeImageUrl(rawUrl?: string | null): string | null {
  if (!rawUrl || typeof rawUrl !== 'string') return null;
  const cleaned = rawUrl
    .replace(/&#0*38;|&#x0*26;|&amp;/gi, '&')
    .replace(/^\/images\/mascot-(fox|shiba|gift|owl)\.jpg(?:\?.*)?$/i, '/images/mascot-$1-clay.jpg')
    .trim();
  return cleaned || null;
}
