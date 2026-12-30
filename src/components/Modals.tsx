import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  Activity,
  Bookmark,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  ExternalLink,
  Loader2,
  MessageSquare,
  Search,
  Sparkles,
  Terminal,
  Type,
  X,
  XCircle,
} from 'lucide-react';
import type { AiVideoItem, SavedBookmark, SourceHealthItem } from '../types/pulse';
import { formatRelativeTime } from '../utils/format';
import { BrandBadge } from './BrandLogos';

interface VideoModalProps {
  video: AiVideoItem | null;
  onClose: () => void;
}

export function VideoTheatreModal({ video, onClose }: VideoModalProps) {
  if (!video) return null;

  return createPortal(
    <div
      className="fixed inset-0 z-[90] flex items-center justify-center bg-black/75 p-2.5 backdrop-blur-md sm:p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={video.title}
    >
      <div
        className="glass-surface-strong relative max-h-[92dvh] w-full max-w-4xl overflow-y-auto rounded-2xl p-3.5 sm:rounded-3xl sm:p-6"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-3 flex items-start justify-between gap-3">
          <div>
            <span className="rounded-xl border border-purple-400/35 bg-purple-500/20 px-2.5 py-1 text-[11px] font-bold text-purple-200">
              {video.channelName} · {video.channelFocus}
            </span>
            <h3 className="mt-2 font-display text-lg font-extrabold text-white sm:text-xl">
              {video.title}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close video player"
            className="glass-pill rounded-2xl p-2 text-slate-300 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="aspect-video w-full overflow-hidden rounded-2xl bg-black shadow-2xl ring-1 ring-purple-400/25">
          <iframe
            className="h-full w-full"
            src={`https://www.youtube-nocookie.com/embed/${encodeURIComponent(video.videoId)}?autoplay=1`}
            title={video.title}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
          />
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-300">
          <p className="line-clamp-2 max-w-2xl">{video.summary}</p>
          <a
            href={video.url}
            target="_blank"
            rel="noopener noreferrer"
            className="purple-accent-btn inline-flex items-center gap-1.5 rounded-2xl px-4 py-2 font-semibold"
          >
            Open on YouTube <ExternalLink className="h-3.5 w-3.5" />
          </a>
        </div>
      </div>
    </div>,
    document.body
  );
}

export interface InspectPayload {
  id?: string;
  title: string;
  summary: string;
  summaryWordCount?: number;
  contentText?: string;
  articleWordCount?: number;
  keyPoints?: string[];
  readMinutes?: number;
  snippet?: string;
  badge?: string;
  url: string;
  discussionUrl?: string | null;
  source: string;
  author?: string;
  publishedAt?: string;
  tags?: string[];
  imageUrl?: string | null;
  kind?: SavedBookmark['kind'];
}

interface ReadableBlock {
  type: 'heading' | 'paragraph' | 'quote' | 'list' | 'code';
  text?: string;
  items?: string[];
}

interface HnComment {
  id: string;
  author: string;
  createdAt: string;
  text: string;
}

interface LoadedArticle {
  url: string;
  title: string;
  siteName: string;
  author: string | null;
  publishedAt: string | null;
  leadImage: string | null;
  readMinutes: number;
  wordCount?: number;
  summary?: string;
  summaryWordCount?: number;
  keyPoints?: string[];
  blocks: ReadableBlock[];
  hnComments: HnComment[];
  partialFallback: boolean;
}

export function QuickInspectModal({
  item,
  onClose,
  isSaved,
  onToggleSave,
}: {
  item: InspectPayload | null;
  onClose: () => void;
  isSaved?: (id: string) => boolean;
  onToggleSave?: (bookmark: Omit<SavedBookmark, 'savedAt'>) => void;
}) {
  const [loading, setLoading] = useState(false);
  const [article, setArticle] = useState<LoadedArticle | null>(null);
  const [activePane, setActivePane] = useState<'article' | 'comments'>('article');
  const [fontScale, setFontScale] = useState<'sm' | 'md' | 'lg'>('md');
  const [scrollPct, setScrollPct] = useState(0);
  const [copiedLink, setCopiedLink] = useState(false);
  const [copiedSnippet, setCopiedSnippet] = useState(false);
  const [imgHidden, setImgHidden] = useState(false);

  useEffect(() => {
    if (!item) {
      setArticle(null);
      return;
    }
    setActivePane('article');
    setScrollPct(0);
    setImgHidden(false);

    let cancelled = false;
    setLoading(true);
    setArticle(null);

    const params = new URLSearchParams({
      url: item.url,
      title: item.title.slice(0, 220),
      summary: (item.summary || '').slice(0, 1600),
    });
    if (item.discussionUrl) params.set('discussionUrl', item.discussionUrl);

    fetch(`/api/article?${params.toString()}`)
      .then((res) => {
        if (!res.ok) throw new Error('Reader fetch failed');
        return res.json() as Promise<LoadedArticle>;
      })
      .then((data) => {
        if (!cancelled) setArticle(data);
      })
      .catch(() => {
        if (!cancelled) {
          setArticle({
            url: item.url,
            title: item.title,
            siteName: item.source,
            author: item.author || null,
            publishedAt: item.publishedAt || null,
            leadImage: item.imageUrl || null,
            readMinutes: 1,
            blocks: [
              {
                type: 'paragraph',
                text: item.summary || 'Synced overview shown inside the in-app reader.',
              },
            ],
            hnComments: [],
            partialFallback: true,
          });
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [item]);

  if (!item) return null;

  const displayTitle = article?.title || item.title;
  const displayImg = !imgHidden ? article?.leadImage || item.imageUrl || null : null;
  const hnComments = article?.hnComments || [];
  const itemId = item.id || `reader-${item.url}`;
  const saved = isSaved ? isSaved(itemId) : false;

  const itemSummaryWords =
    item.summaryWordCount ?? (item.summary ? item.summary.trim().split(/\s+/).filter(Boolean).length : 0);
  const articleSummaryWords =
    article?.summaryWordCount ??
    (article?.summary ? article.summary.trim().split(/\s+/).filter(Boolean).length : 0);
  const executiveSummary =
    article?.summary && articleSummaryWords >= itemSummaryWords
      ? article.summary
      : item.summary || article?.summary || '';
  const executiveWordCount = Math.max(
    executiveSummary ? executiveSummary.trim().split(/\s+/).filter(Boolean).length : 0,
    article?.summary && articleSummaryWords >= itemSummaryWords ? articleSummaryWords : itemSummaryWords
  );
  const keyTakeaways =
    article?.keyPoints && article.keyPoints.length > 0
      ? article.keyPoints
      : item.keyPoints || [];
  const fullWordCount = article?.wordCount || item.articleWordCount || 0;
  const articleBlocks = article?.blocks || [];
  const hideDuplicateFallbackBlock =
    Boolean(article?.partialFallback) &&
    articleBlocks.length === 1 &&
    executiveSummary.length > 40 &&
    (articleBlocks[0].text || '').slice(0, 120) === executiveSummary.slice(0, 120);

  const textSizeCls =
    fontScale === 'sm' ? 'text-xs leading-relaxed' : fontScale === 'lg' ? 'text-base leading-relaxed' : 'text-sm leading-relaxed';

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(item.url);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 1800);
    } catch {
      // ignore clipboard restrictions
    }
  };

  return createPortal(
    <div
      className="fixed inset-0 z-[90] flex items-center justify-center bg-black/75 p-2 backdrop-blur-md sm:p-5"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={displayTitle}
    >
      <div
        className="glass-surface-strong relative flex max-h-[92dvh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl sm:rounded-3xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Reading Progress Bar */}
        <div className="h-1 w-full bg-purple-950/60">
          <div
            className="h-full bg-gradient-to-r from-violet-500 via-fuchsia-400 to-purple-400 transition-all duration-150"
            style={{ width: `${scrollPct}%` }}
          />
        </div>

        {/* Top Reader Toolbar */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-purple-400/20 px-4 py-3 sm:gap-3 sm:px-6 sm:py-3.5">
          <div className="flex items-center gap-2.5">
            <BrandBadge hint={`${item.source} ${displayTitle}`} size="sm" />
            <span className="rounded-xl border border-purple-400/35 bg-purple-500/20 px-2.5 py-1 text-xs font-bold text-purple-200">
              {item.source}
            </span>
            {article && (
              <span className="inline-flex items-center gap-1 font-mono-num text-[11px] text-slate-300">
                <Clock className="h-3 w-3 text-purple-300" />
                {article.readMinutes} min read
              </span>
            )}
            {item.publishedAt && (
              <span className="hidden font-mono-num text-[11px] text-slate-400 sm:inline">
                · {formatRelativeTime(item.publishedAt)}
              </span>
            )}
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() =>
                setFontScale((f) => (f === 'sm' ? 'md' : f === 'md' ? 'lg' : 'sm'))
              }
              className="glass-pill inline-flex items-center gap-1 rounded-xl px-2.5 py-1.5 text-[11px] font-semibold text-slate-200 hover:text-white"
              title="Cycle reader text size"
            >
              <Type className="h-3.5 w-3.5 text-purple-300" />
              <span className="uppercase">{fontScale}</span>
            </button>

            <button
              type="button"
              onClick={() => void handleCopy()}
              className="glass-pill rounded-xl p-1.5 text-slate-300 hover:text-white"
              title="Copy link"
            >
              {copiedLink ? <Check className="h-4 w-4 text-emerald-300" /> : <Copy className="h-4 w-4" />}
            </button>

            {onToggleSave && (
              <button
                type="button"
                onClick={() =>
                  onToggleSave({
                    id: itemId,
                    kind: item.kind || 'news',
                    title: displayTitle,
                    subtitle: item.summary,
                    url: item.url,
                    source: item.source,
                    tags: item.tags || [],
                  })
                }
                className={`rounded-xl p-1.5 transition ${
                  saved ? 'bg-purple-600 text-white' : 'glass-pill text-slate-300 hover:text-white'
                }`}
                title="Save to Watchlist"
              >
                <Bookmark className="h-4 w-4" />
              </button>
            )}

            <button
              type="button"
              onClick={onClose}
              aria-label="Close reader"
              className="glass-pill rounded-xl p-1.5 text-slate-300 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Scrollable Reader Body */}
        <div
          className="flex-1 space-y-5 overflow-y-auto px-5 py-5 sm:px-7"
          onScroll={(e) => {
            const el = e.currentTarget;
            const max = el.scrollHeight - el.clientHeight;
            setScrollPct(max > 0 ? Math.min(100, Math.round((el.scrollTop / max) * 100)) : 100);
          }}
        >
          <div>
            <h2 className="font-display text-xl font-extrabold leading-snug text-white sm:text-2xl">
              {displayTitle}
            </h2>
            {(article?.author || item.author) && (
              <p className="mt-1.5 text-xs font-medium text-purple-300">
                By {article?.author || item.author} · Reading inside Aetheria AI Reader
              </p>
            )}
          </div>

          {displayImg && (
            <div className="glass-inset overflow-hidden rounded-2xl">
              <img
                src={displayImg}
                alt={displayTitle}
                referrerPolicy="no-referrer"
                onLoad={(e) => {
                  if (e.currentTarget.naturalWidth < 80 || e.currentTarget.naturalHeight < 60) {
                    setImgHidden(true);
                  }
                }}
                onError={() => setImgHidden(true)}
                className="max-h-72 w-full object-cover"
              />
            </div>
          )}

          {item.snippet && (
            <div className="glass-inset rounded-2xl p-4">
              <div className="mb-2 flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 font-mono-num text-[11px] font-bold uppercase tracking-wider text-purple-200">
                  <Terminal className="h-3.5 w-3.5 text-fuchsia-300" />
                  Full Playbook / Command Snippet
                </span>
                <button
                  type="button"
                  onClick={async () => {
                    try {
                      await navigator.clipboard.writeText(item.snippet!);
                      setCopiedSnippet(true);
                      setTimeout(() => setCopiedSnippet(false), 1800);
                    } catch {
                      // ignore
                    }
                  }}
                  className="purple-accent-btn inline-flex items-center gap-1 rounded-xl px-2.5 py-1 text-[11px] font-semibold"
                >
                  {copiedSnippet ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
                  {copiedSnippet ? 'Copied!' : 'Copy Snippet'}
                </button>
              </div>
              <pre className="overflow-x-auto whitespace-pre-wrap font-mono-num text-xs leading-relaxed text-purple-100">
                {item.snippet}
              </pre>
            </div>
          )}

          {executiveSummary && !item.snippet && (
            <div className="glass-inset rounded-2xl border border-white/10 p-4 sm:p-5">
              <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 font-mono-num text-[11px] font-bold uppercase tracking-wider text-zinc-100">
                  <Sparkles className="h-3.5 w-3.5 text-[#ef233c]" />
                  Story Brief · {executiveWordCount} words
                </span>
                {fullWordCount > executiveWordCount && (
                  <span className="rounded-lg border border-white/10 bg-white/[0.04] px-2 py-0.5 font-mono-num text-[10px] text-zinc-300">
                    Full article: {fullWordCount.toLocaleString()} words · {article?.readMinutes || item.readMinutes || 1} min read
                  </span>
                )}
              </div>
              <p className={`${textSizeCls} leading-[1.68] text-zinc-100`}>{executiveSummary}</p>
              {keyTakeaways.length > 0 && (
                <div className="mt-3.5 border-t border-white/10 pt-3">
                  <div className="mb-1.5 font-mono-num text-[10px] font-bold uppercase tracking-wider text-zinc-400">
                    Key Takeaways
                  </div>
                  <ul className="space-y-1.5 text-xs leading-relaxed text-zinc-200">
                    {keyTakeaways.map((point, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#ef233c]" />
                        <span>{point}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}

          {/* Reader Tabs if HN Discussion is available */}
          {hnComments.length > 0 && (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setActivePane('article')}
                className={`rounded-2xl px-4 py-1.5 text-xs font-semibold transition ${
                  activePane === 'article'
                    ? 'purple-accent-btn'
                    : 'glass-pill text-slate-300 hover:text-white'
                }`}
              >
                Full Article
              </button>
              <button
                type="button"
                onClick={() => setActivePane('comments')}
                className={`inline-flex items-center gap-1.5 rounded-2xl px-4 py-1.5 text-xs font-semibold transition ${
                  activePane === 'comments'
                    ? 'purple-accent-btn'
                    : 'glass-pill text-slate-300 hover:text-white'
                }`}
              >
                <MessageSquare className="h-3.5 w-3.5" />
                Discussion ({hnComments.length})
              </button>
            </div>
          )}

          {loading ? (
            <div className="glass-inset flex items-center justify-center gap-3 rounded-2xl p-8">
              <Loader2 className="h-5 w-5 animate-spin text-purple-300" />
              <span className="text-xs font-semibold text-slate-200">
                Extracting clean readable article inside Aetheria…
              </span>
            </div>
          ) : activePane === 'comments' ? (
            <div className="space-y-3">
              {hnComments.map((c) => (
                <div key={c.id} className="glass-inset rounded-2xl p-4">
                  <div className="mb-1.5 flex items-center justify-between text-[11px]">
                    <span className="font-bold text-purple-300">@{c.author}</span>
                    <span className="font-mono-num text-slate-400">
                      {formatRelativeTime(c.createdAt)}
                    </span>
                  </div>
                  <p className={`${textSizeCls} text-slate-200`}>{c.text}</p>
                </div>
              ))}
            </div>
          ) : (
            <div className="space-y-4">
              {article?.partialFallback && !item.snippet && (
                <div className="flex items-center gap-2 rounded-2xl border border-purple-400/25 bg-purple-500/10 px-4 py-2.5 text-xs text-purple-200">
                  <Sparkles className="h-4 w-4 shrink-0 text-purple-300" />
                  <span>
                    Showing the complete synced digest inside Aetheria (the remote host limits full-page extraction).
                  </span>
                </div>
              )}

              {!hideDuplicateFallbackBlock &&
                (articleBlocks.length > 0
                  ? articleBlocks
                  : executiveSummary
                    ? []
                    : [{ type: 'paragraph' as const, text: item.summary }]
                ).map((block, idx) => {
                if (block.type === 'heading') {
                  return (
                    <h3
                      key={idx}
                      className="font-display pt-2 text-base font-bold text-purple-200 sm:text-lg"
                    >
                      {block.text}
                    </h3>
                  );
                }
                if (block.type === 'quote') {
                  return (
                    <blockquote
                      key={idx}
                      className={`glass-inset rounded-2xl border-l-4 border-l-purple-400 p-4 italic text-purple-100 ${textSizeCls}`}
                    >
                      {block.text}
                    </blockquote>
                  );
                }
                if (block.type === 'code') {
                  return (
                    <pre
                      key={idx}
                      className="glass-inset overflow-x-auto rounded-2xl p-4 font-mono-num text-xs text-purple-200"
                    >
                      <code>{block.text}</code>
                    </pre>
                  );
                }
                if (block.type === 'list' && block.items) {
                  return (
                    <ul key={idx} className={`list-disc space-y-1.5 pl-5 text-slate-200 ${textSizeCls}`}>
                      {block.items.map((li, liIdx) => (
                        <li key={liIdx}>{li}</li>
                      ))}
                    </ul>
                  );
                }
                return (
                  <p key={idx} className={`${textSizeCls} text-slate-200`}>
                    {block.text}
                  </p>
                );
              })}
            </div>
          )}

          {item.tags && item.tags.length > 0 && (
            <div className="flex flex-wrap gap-1.5 pt-2">
              {item.tags.map((t) => (
                <span
                  key={t}
                  className="rounded-lg border border-purple-400/25 bg-purple-500/15 px-2.5 py-1 text-[11px] font-semibold text-purple-200"
                >
                  #{t}
                </span>
              ))}
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-purple-400/20 px-4 py-3 sm:px-6 sm:py-3.5">
          <span className="hidden text-[11px] text-slate-400 sm:inline">
            In-App Reader · Stay focused inside Aetheria
          </span>
          <div className="flex items-center gap-2">
            <a
              href={item.url}
              target="_blank"
              rel="noopener noreferrer"
              className="glass-pill inline-flex items-center gap-1 rounded-2xl px-3.5 py-2 text-xs font-semibold text-slate-300 hover:text-white"
            >
              Original Source <ExternalLink className="h-3.5 w-3.5" />
            </a>
            <button
              type="button"
              onClick={onClose}
              className="purple-accent-btn rounded-2xl px-5 py-2 text-xs font-semibold"
            >
              Done Reading
            </button>
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
}

export function SourceHealthModal({
  open,
  sources,
  fetchedAt,
  onClose,
}: {
  open: boolean;
  sources: SourceHealthItem[];
  fetchedAt?: string;
  onClose: () => void;
}) {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'live' | 'fallback' | 'error'>('all');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [regionFilter, setRegionFilter] = useState('all');

  if (!open) return null;

  const liveCount = sources.filter((s) => s.status === 'live').length;
  const fallbackCount = sources.filter((s) => s.status === 'fallback').length;
  const errorCount = sources.filter((s) => s.status === 'error').length;
  const totalItemsIndexed = sources.reduce((sum, s) => sum + (s.itemCount || 0), 0);
  const liveLatencies = sources
    .filter((s) => s.status === 'live' && s.latencyMs > 0)
    .map((s) => s.latencyMs)
    .sort((a, b) => a - b);
  const medianLatency = liveLatencies[Math.floor(liveLatencies.length / 2)] || 0;

  const categories = [...new Set(sources.map((s) => s.category))].sort();
  const regions = [...new Set(sources.map((s) => s.regionLabel || 'Global'))].sort();

  const filtered = sources.filter((src) => {
    if (statusFilter !== 'all' && src.status !== statusFilter) return false;
    if (categoryFilter !== 'all' && src.category !== categoryFilter) return false;
    if (regionFilter !== 'all' && (src.regionLabel || 'Global') !== regionFilter) return false;
    if (search.trim()) {
      const q = search.trim().toLowerCase();
      if (!`${src.name} ${src.category} ${src.regionLabel || ''} ${src.id}`.toLowerCase().includes(q)) {
        return false;
      }
    }
    return true;
  });

  return createPortal(
    <div
      className="fixed inset-0 z-[90] flex items-center justify-center bg-black/75 p-2.5 backdrop-blur-md sm:p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
    >
      <div
        className="glass-surface-strong flex max-h-[92dvh] w-full max-w-5xl flex-col rounded-2xl p-4 sm:max-h-[86vh] sm:rounded-3xl sm:p-6"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <Activity className="h-5 w-5 text-[#ef233c]" />
              <h3 className="font-display text-lg font-extrabold text-white">
                Upstream Live Feed Diagnostics ({sources.length} Sources)
              </h3>
            </div>
            <p className="mt-1 text-xs text-zinc-400">
              <span className="font-semibold text-emerald-400">{liveCount} live</span> ·{' '}
              <span className="font-semibold text-amber-300">{fallbackCount} backup</span> ·{' '}
              <span className="font-semibold text-rose-400">{errorCount} error</span> ·{' '}
              Median latency <span className="font-mono-num text-zinc-200">{medianLatency}ms</span> ·{' '}
              <span className="font-mono-num text-zinc-200">{totalItemsIndexed.toLocaleString()}</span> records ·{' '}
              Synced {formatRelativeTime(fetchedAt)}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close health drawer"
            className="glass-pill rounded-xl p-1.5 text-zinc-300 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Filter Bar */}
        <div className="mt-3.5 flex flex-wrap items-center gap-2 border-b border-white/10 pb-3">
          <div className="relative min-w-[180px] flex-1">
            <Search className="pointer-events-none absolute top-1/2 left-2.5 h-3.5 w-3.5 -translate-y-1/2 text-zinc-500" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search feed, country, lab..."
              className="glass-inset w-full rounded-xl py-1.5 pr-3 pl-8 text-xs text-white placeholder-zinc-500 outline-none focus:border-white/30"
            />
          </div>

          <div className="flex items-center gap-1">
            {(['all', 'live', 'fallback', 'error'] as const).map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setStatusFilter(st)}
                className={`rounded-lg px-2.5 py-1 text-[10px] font-bold uppercase transition ${
                  statusFilter === st
                    ? 'crimson-accent-btn'
                    : 'glass-inset text-zinc-400 hover:text-white'
                }`}
              >
                {st === 'fallback' ? 'backup' : st}
              </button>
            ))}
          </div>

          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="glass-inset rounded-xl px-2.5 py-1.5 text-[11px] text-zinc-200 outline-none"
          >
            <option value="all">All Categories</option>
            {categories.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>

          <select
            value={regionFilter}
            onChange={(e) => setRegionFilter(e.target.value)}
            className="glass-inset rounded-xl px-2.5 py-1.5 text-[11px] text-zinc-200 outline-none"
          >
            <option value="all">All Regions</option>
            {regions.map((reg) => (
              <option key={reg} value={reg}>
                {reg}
              </option>
            ))}
          </select>
        </div>

        <div className="mt-3 grid flex-1 grid-cols-1 gap-2 overflow-y-auto pr-1 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((src) => {
            const isLive = src.status === 'live';
            const isBackup = src.status === 'fallback';
            return (
              <div
                key={src.id}
                className="glass-inset flex items-center justify-between rounded-xl px-3 py-2 text-xs"
              >
                <div className="min-w-0 pr-2">
                  <div className="flex items-center gap-1.5">
                    {isLive ? (
                      <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-400" />
                    ) : isBackup ? (
                      <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-amber-300" />
                    ) : (
                      <XCircle className="h-3.5 w-3.5 shrink-0 text-rose-400" />
                    )}
                    <span className="truncate font-semibold text-white">{src.name}</span>
                  </div>
                  <div className="mt-0.5 truncate text-[10px] text-zinc-400">
                    {src.regionLabel || 'Global'} · {src.category} ·{' '}
                    {isLive
                      ? `${src.itemCount} items · ${src.latencyMs}ms`
                      : isBackup
                        ? src.note || `${src.itemCount} items · Backup`
                        : src.error || 'Unavailable'}
                  </div>
                </div>
                <span
                  className={`shrink-0 rounded-md px-1.5 py-0.5 font-mono-num text-[9px] font-bold uppercase ${
                    isLive
                      ? 'bg-emerald-500/20 text-emerald-300'
                      : isBackup
                        ? 'bg-amber-500/20 text-amber-200'
                        : 'bg-rose-500/20 text-rose-300'
                  }`}
                >
                  {isBackup ? 'backup' : src.status}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </div>,
    document.body
  );
}
