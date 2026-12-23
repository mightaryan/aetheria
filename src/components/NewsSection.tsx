import { useMemo, useState } from 'react';
import { ArrowUpRight, Bookmark, MessageSquare, Newspaper, Sparkles } from 'lucide-react';
import type { AiNewsItem, SavedBookmark } from '../types/pulse';
import { formatRelativeTime } from '../utils/format';
import { BrandBadge } from './BrandLogos';
import { GlassCard3D } from './GlassCard3D';

interface NewsSectionProps {
  news: AiNewsItem[];
  compact?: boolean;
  onSelectInspect?: (item: {
    title: string;
    summary: string;
    url: string;
    source: string;
    author?: string;
    publishedAt?: string;
    tags?: string[];
  }) => void;
  isSaved: (id: string) => boolean;
  onToggleSave: (bookmark: Omit<SavedBookmark, 'savedAt'>) => void;
  onSeeAll?: () => void;
}

const NEWS_FILTERS = [
  { id: 'all', label: 'All AI Wire' },
  { id: 'labs', label: 'Labs & Media' },
  { id: 'papers', label: 'arXiv & Papers' },
  { id: 'community', label: 'HN & Lobste.rs' },
];

function FallbackNewsArtwork({ item }: { item: AiNewsItem }) {
  const lower = `${item.source} ${item.category} ${(item.tags || []).join(' ')}`.toLowerCase();
  const isPaper = /(arxiv|research|paper)/i.test(lower);
  const isMarket = /(market|vc|techcrunch|wired)/i.test(lower);
  const mascotSrc = isPaper
    ? '/images/mascot-owl.jpg'
    : isMarket
      ? '/images/mascot-fox.jpg'
      : '/images/mascot-shiba.jpg';

  return (
    <div className="glass-inset relative mb-4 flex aspect-[16/7] w-full items-center justify-between overflow-hidden rounded-2xl px-5">
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background: isPaper
            ? 'radial-gradient(circle at 80% 30%, rgba(99,102,241,0.34), rgba(15,10,36,0.92) 72%)'
            : isMarket
              ? 'radial-gradient(circle at 80% 30%, rgba(168,85,247,0.34), rgba(15,10,36,0.92) 72%)'
              : 'radial-gradient(circle at 80% 30%, rgba(139,92,246,0.34), rgba(15,10,36,0.92) 72%)',
        }}
      />
      <div
        className="pointer-events-none absolute inset-0 opacity-25"
        style={{
          backgroundImage:
            'linear-gradient(to right, rgba(167,139,250,0.22) 1px, transparent 1px), linear-gradient(to bottom, rgba(167,139,250,0.22) 1px, transparent 1px)',
          backgroundSize: '26px 26px',
        }}
      />
      <div className="relative z-10 flex items-center gap-3">
        <BrandBadge hint={`${item.source} ${item.title}`} size="lg" />
        <div>
          <div className="inline-flex items-center gap-1 rounded-lg border border-purple-400/30 bg-purple-500/20 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-purple-200">
            <Sparkles className="h-2.5 w-2.5" /> {item.category}
          </div>
          <div className="mt-1 font-display text-sm font-bold text-white">{item.source}</div>
        </div>
      </div>

      <div className="relative z-10 h-16 w-16 shrink-0 overflow-hidden rounded-2xl border border-purple-300/35 shadow-lg shadow-purple-900/50">
        <img src={mascotSrc} alt={item.source} className="h-full w-full object-cover" />
      </div>
    </div>
  );
}

export function NewsSection({
  news,
  compact = false,
  onSelectInspect,
  isSaved,
  onToggleSave,
  onSeeAll,
}: NewsSectionProps) {
  const [filter, setFilter] = useState('all');
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  const filtered = useMemo(() => {
    if (filter === 'all') return news;
    if (filter === 'papers') {
      return news.filter((n) => n.sourceId === 'arxiv-ai' || n.sourceId === 'hf-papers');
    }
    if (filter === 'community') {
      return news.filter((n) => n.sourceId === 'hn-news' || n.sourceId === 'lobsters-ai');
    }
    return news.filter(
      (n) =>
        n.sourceId !== 'arxiv-ai' &&
        n.sourceId !== 'hf-papers' &&
        n.sourceId !== 'hn-news' &&
        n.sourceId !== 'lobsters-ai'
    );
  }, [news, filter]);

  const visible = compact ? filtered.slice(0, 6) : filtered;

  return (
    <section className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <div className="mb-1 inline-flex items-center gap-1.5 rounded-full border border-purple-400/30 bg-purple-500/15 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-purple-200">
            <Newspaper className="h-3.5 w-3.5 text-purple-300" />
            <span>AI News &amp; Research Wire</span>
          </div>
          <h2 className="font-display text-2xl font-extrabold text-white sm:text-3xl">
            Breaking <span className="purple-text-gradient">AI News</span> &amp; Frontier Papers
          </h2>
        </div>

        {compact && onSeeAll && (
          <button
            type="button"
            onClick={onSeeAll}
            className="glass-pill rounded-2xl px-4 py-2 text-xs font-semibold text-purple-200 transition hover:border-purple-400/50 hover:text-white"
          >
            Read All {news.length} Stories →
          </button>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-2">
        {NEWS_FILTERS.map((f) => {
          const active = filter === f.id;
          return (
            <button
              key={f.id}
              type="button"
              onClick={() => setFilter(f.id)}
              className={`rounded-2xl px-3.5 py-1.5 text-xs font-semibold transition ${
                active
                  ? 'purple-accent-btn'
                  : 'glass-pill text-slate-300 hover:border-purple-400/45 hover:text-white'
              }`}
            >
              {f.label}
            </button>
          );
        })}
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {visible.map((item) => {
          const saved = isSaved(item.id);
          const showCover = item.imageUrl && !failedImages[item.id];
          return (
            <GlassCard3D key={item.id} className="overflow-hidden p-5">
              <div className="flex h-full flex-col justify-between">
                <div>
                  {showCover ? (
                    <a
                      href={item.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="glass-inset relative mb-4 block aspect-[16/7] w-full overflow-hidden rounded-2xl"
                    >
                      <img
                        src={item.imageUrl!}
                        alt={item.title}
                        loading="lazy"
                        onLoad={(e) => {
                          const img = e.currentTarget;
                          if (img.naturalWidth < 60 || img.naturalHeight < 60) {
                            setFailedImages((prev) => ({ ...prev, [item.id]: true }));
                          }
                        }}
                        onError={() => setFailedImages((prev) => ({ ...prev, [item.id]: true }))}
                        className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                      />
                      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/45 via-transparent to-transparent" />
                    </a>
                  ) : (
                    <FallbackNewsArtwork item={item} />
                  )}

                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <BrandBadge hint={`${item.source} ${item.title}`} size="sm" />
                      <div>
                        <span className="rounded-xl border border-purple-400/30 bg-purple-500/20 px-2.5 py-0.5 text-[11px] font-bold text-purple-200">
                          {item.source}
                        </span>
                        <span className="ml-2 text-[11px] font-medium text-slate-400">
                          {item.category}
                        </span>
                      </div>
                    </div>
                    <span className="font-mono-num text-[11px] text-slate-400">
                      {formatRelativeTime(item.publishedAt)}
                    </span>
                  </div>

                  <a
                    href={item.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-3 block font-display text-base font-bold leading-snug text-white transition hover:text-purple-300"
                  >
                    {item.title}
                  </a>

                  <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-slate-300">
                    {item.summary}
                  </p>
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-purple-400/15 pt-3">
                  <div className="flex flex-wrap gap-1.5">
                    {(item.tags || []).slice(0, 2).map((tag) => (
                      <span
                        key={tag}
                        className="glass-inset rounded-lg px-2 py-0.5 text-[10px] font-semibold text-slate-300"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>

                  <div className="flex items-center gap-1.5">
                    {item.discussionUrl && (
                      <a
                        href={item.discussionUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        title="Open community thread"
                        className="glass-inset rounded-xl p-1.5 text-slate-400 hover:text-purple-200"
                      >
                        <MessageSquare className="h-3.5 w-3.5" />
                      </a>
                    )}
                    <button
                      type="button"
                      onClick={() =>
                        onSelectInspect?.({
                          title: item.title,
                          summary: item.summary,
                          url: item.url,
                          source: item.source,
                          author: item.author,
                          publishedAt: item.publishedAt,
                          tags: item.tags,
                        })
                      }
                      className="glass-inset rounded-xl px-2.5 py-1.5 text-[11px] font-semibold text-slate-200 transition hover:text-purple-200"
                    >
                      Reader
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        onToggleSave({
                          id: item.id,
                          kind: 'news',
                          title: item.title,
                          subtitle: item.summary,
                          url: item.url,
                          source: item.source,
                          tags: item.tags,
                        })
                      }
                      className={`rounded-xl p-1.5 transition ${
                        saved
                          ? 'bg-purple-600 text-white'
                          : 'glass-inset text-slate-400 hover:text-purple-200'
                      }`}
                      aria-label="Bookmark article"
                    >
                      <Bookmark className="h-3.5 w-3.5" />
                    </button>
                    <a
                      href={item.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="glass-inset rounded-xl p-1.5 text-purple-300 hover:text-white"
                      aria-label="Read full article"
                    >
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </a>
                  </div>
                </div>
              </div>
            </GlassCard3D>
          );
        })}
      </div>
    </section>
  );
}
