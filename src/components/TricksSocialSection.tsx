import { useMemo, useState } from 'react';
import {
  ArrowUpRight,
  BookOpen,
  Bookmark,
  Check,
  Copy,
  MessageCircle,
  Sparkles,
  Terminal,
  Wand2,
} from 'lucide-react';
import type {
  AiTrickItem,
  LiveSocialPostItem,
  SavedBookmark,
  XSearchTopic,
} from '../types/pulse';
import { formatRelativeTime, sanitizeImageUrl } from '../utils/format';
import { BrandBadge } from './BrandLogos';
import { ClayCoverFallback } from './ClayCoverFallback';
import { GlassCard3D } from './GlassCard3D';
import type { InspectPayload } from './Modals';

interface TricksSocialSectionProps {
  curatedTricks: AiTrickItem[];
  liveSocialPosts: LiveSocialPostItem[];
  xSearchTopics: XSearchTopic[];
  compact?: boolean;
  onSelectInspect?: (item: InspectPayload) => void;
  isSaved: (id: string) => boolean;
  onToggleSave: (bookmark: Omit<SavedBookmark, 'savedAt'>) => void;
  onSeeAll?: () => void;
}

const TRICK_FILTERS = [
  'All Tricks',
  'Google Antigravity',
  'Claude Code',
  'Cursor & IDEs',
  'Gemini & Other AI',
];

export function TricksSocialSection({
  curatedTricks,
  liveSocialPosts,
  xSearchTopics,
  compact = false,
  onSelectInspect,
  isSaved,
  onToggleSave,
  onSeeAll,
}: TricksSocialSectionProps) {
  const [filter, setFilter] = useState('All Tricks');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const filteredTricks = useMemo(() => {
    if (filter === 'All Tricks') return curatedTricks;
    return curatedTricks.filter((t) => t.tool === filter);
  }, [curatedTricks, filter]);

  const filteredSocial = useMemo(() => {
    if (filter === 'All Tricks') return liveSocialPosts;
    return liveSocialPosts.filter((p) => {
      const hay = `${p.toolTag || ''} ${p.title} ${p.summary}`.toLowerCase();
      if (filter === 'Google Antigravity') return hay.includes('antigravity');
      if (filter === 'Claude Code') return hay.includes('claude');
      if (filter === 'Cursor & IDEs') return hay.includes('cursor') || hay.includes('mcp');
      return true;
    });
  }, [liveSocialPosts, filter]);

  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});
  const visibleTricks = compact ? filteredTricks.slice(0, 6) : filteredTricks;
  const visibleSocial = compact ? filteredSocial.slice(0, 6) : filteredSocial;

  const handleCopy = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      setTimeout(() => setCopiedId((prev) => (prev === id ? null : prev)), 1800);
    } catch {
      // ignore clipboard errors in restricted contexts
    }
  };

  return (
    <section className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3.5">
          <div className="clay-art-frame hidden h-14 w-14 shrink-0 overflow-hidden sm:block">
            <img
              src="/images/mascot-fox-clay.jpg"
              alt="AI Tricks & X Pulse Mascot"
              className="h-full w-full object-cover"
            />
          </div>
          <div>
            <div className="mb-1 inline-flex items-center gap-1.5 rounded-full border border-purple-400/30 bg-purple-500/15 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-purple-200">
              <Wand2 className="h-3.5 w-3.5 text-fuchsia-300" />
              <span>X / Twitter Pulse &amp; AI Tricks Hub</span>
            </div>
            <h2 className="font-display text-2xl font-extrabold text-white sm:text-3xl">
              Antigravity, Claude &amp; <span className="purple-text-gradient">X AI Tricks</span>
            </h2>
          </div>
        </div>

        {compact && onSeeAll && (
          <button
            type="button"
            onClick={onSeeAll}
            className="glass-pill rounded-2xl px-4 py-2 text-xs font-semibold text-purple-200 transition hover:border-purple-400/50 hover:text-white"
          >
            All Tricks &amp; X Stream →
          </button>
        )}
      </div>

      {/* Direct X/Twitter Live Search Launchers */}
      <GlassCard3D className="p-4" tiltMax={1.5}>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-200">
            <span className="flex h-6 w-6 items-center justify-center rounded-lg border border-slate-500/40 bg-black text-[11px] font-extrabold text-white">
              𝕏
            </span>
            <span>Jump straight to live X (Twitter) AI threads &amp; tricks:</span>
          </div>
          <div className="no-scrollbar flex w-full flex-nowrap gap-2 overflow-x-auto pb-1 sm:w-auto sm:flex-wrap sm:overflow-visible sm:pb-0">
            {xSearchTopics.map((topic) => (
              <a
                key={topic.id}
                href={topic.url}
                target="_blank"
                rel="noopener noreferrer"
                className="glass-inset inline-flex shrink-0 whitespace-nowrap items-center gap-1.5 rounded-xl px-3 py-1.5 text-[11px] font-semibold text-purple-200 transition hover:border-purple-400/60 hover:text-white"
              >
                <span>{topic.label}</span>
                <ArrowUpRight className="h-3 w-3 text-purple-300" />
              </a>
            ))}
          </div>
        </div>
      </GlassCard3D>

      {/* Tool Filter Pills */}
      <div className="no-scrollbar flex flex-nowrap items-center gap-2 overflow-x-auto pb-1 sm:flex-wrap sm:overflow-visible sm:pb-0">
        {TRICK_FILTERS.map((f) => {
          const active = filter === f;
          return (
            <button
              key={f}
              type="button"
              onClick={() => setFilter(f)}
              className={`shrink-0 whitespace-nowrap rounded-2xl px-3.5 py-1.5 text-xs font-semibold transition ${
                active
                  ? 'purple-accent-btn'
                  : 'glass-pill text-slate-300 hover:border-purple-400/45 hover:text-white'
              }`}
            >
              {f}
            </button>
          );
        })}
      </div>

      {/* Power-User Tricks & Workflows */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {visibleTricks.map((trick) => {
          const saved = isSaved(trick.id);
          const copied = copiedId === trick.id;
          const openTrick = () =>
            onSelectInspect?.({
              id: trick.id,
              title: trick.title,
              summary: trick.summary,
              snippet: trick.snippet,
              badge: trick.badge,
              url: trick.url,
              source: `${trick.tool} · ${trick.source}`,
              tags: trick.tags,
              kind: 'tool',
            });
          return (
            <GlassCard3D key={trick.id} onClick={openTrick} className="p-5">
              <div className="flex h-full flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <BrandBadge hint={trick.tool} size="sm" />
                      <span className="rounded-xl border border-purple-400/30 bg-purple-500/20 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-purple-200">
                        {trick.tool}
                      </span>
                    </div>
                    <span className="text-[10px] font-semibold text-fuchsia-300">{trick.badge}</span>
                  </div>

                  <h3 className="mt-3 font-display text-base font-bold leading-snug text-white transition group-hover:text-purple-300">
                    {trick.title}
                  </h3>
                  <p className="mt-2 text-xs leading-relaxed text-slate-300">{trick.summary}</p>

                  {/* Copyable Command / Prompt Snippet */}
                  <div
                    className="glass-inset mt-3 flex items-center justify-between gap-2 rounded-xl px-3 py-2"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <div className="flex min-w-0 items-center gap-2">
                      <Terminal className="h-3.5 w-3.5 shrink-0 text-purple-300" />
                      <code className="truncate font-mono-num text-[11px] text-purple-200">
                        {trick.snippet}
                      </code>
                    </div>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        void handleCopy(trick.id, trick.snippet);
                      }}
                      className="shrink-0 rounded-lg bg-purple-500/20 p-1 text-purple-200 hover:bg-purple-500/40"
                      title="Copy trick command"
                    >
                      {copied ? <Check className="h-3 w-3 text-emerald-300" /> : <Copy className="h-3 w-3" />}
                    </button>
                  </div>
                </div>

                <div
                  className="mt-4 flex items-center justify-between border-t border-purple-400/15 pt-3"
                  onClick={(e) => e.stopPropagation()}
                >
                  <span className="text-[11px] text-slate-400">{trick.source}</span>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() =>
                        onToggleSave({
                          id: trick.id,
                          kind: 'tool',
                          title: `${trick.tool}: ${trick.title}`,
                          subtitle: trick.summary,
                          url: trick.url,
                          source: trick.source,
                          tags: trick.tags,
                        })
                      }
                      className={`rounded-xl p-1.5 transition ${
                        saved
                          ? 'bg-purple-600 text-white'
                          : 'glass-inset text-slate-400 hover:text-purple-200'
                      }`}
                      aria-label="Bookmark trick"
                    >
                      <Bookmark className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={openTrick}
                      className="purple-accent-btn inline-flex items-center gap-1 rounded-xl px-2.5 py-1.5 text-[11px] font-semibold"
                    >
                      <BookOpen className="h-3 w-3" /> Read Post
                    </button>
                  </div>
                </div>
              </div>
            </GlassCard3D>
          );
        })}
      </div>

      {/* Live Social & X-Indexed AI Stream */}
      {visibleSocial.length > 0 && (
        <div className="space-y-3 pt-2">
          <div className="flex items-center justify-between">
            <h3 className="font-display flex items-center gap-2 text-lg font-bold text-white">
              <MessageCircle className="h-4 w-4 text-purple-300" />
              <span>Live X / Social &amp; Builder Feed ({visibleSocial.length})</span>
            </h3>
            <span className="inline-flex items-center gap-1 text-xs text-slate-400">
              <Sparkles className="h-3.5 w-3.5 text-purple-300" /> Live X Index + Dev.to + HN
            </span>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {visibleSocial.map((post) => (
              <GlassCard3D
                key={post.id}
                className="p-4"
                onClick={() =>
                  onSelectInspect?.({
                    id: post.id,
                    title: post.title,
                    summary: post.summary,
                    summaryWordCount: post.summaryWordCount,
                    contentText: post.contentText,
                    articleWordCount: post.articleWordCount,
                    keyPoints: post.keyPoints,
                    readMinutes: post.readMinutes,
                    url: post.url,
                    discussionUrl: post.discussionUrl,
                    source: post.source,
                    author: post.author,
                    publishedAt: post.publishedAt,
                    tags: post.tags,
                    imageUrl: post.imageUrl,
                    kind: 'news',
                  })
                }
              >
                <div className="flex h-full flex-col justify-between">
                  <div>
                    {sanitizeImageUrl(post.imageUrl) && !failedImages[post.id] ? (
                      <div className="clay-art-frame mb-3 block aspect-[16/6.5] w-full overflow-hidden">
                        <img
                          src={sanitizeImageUrl(post.imageUrl)!}
                          alt={post.title}
                          loading="lazy"
                          referrerPolicy="no-referrer"
                          onLoad={(e) => {
                            if (e.currentTarget.naturalWidth < 60 || e.currentTarget.naturalHeight < 60) {
                              setFailedImages((prev) => ({ ...prev, [post.id]: true }));
                            }
                          }}
                          onError={() => setFailedImages((prev) => ({ ...prev, [post.id]: true }))}
                          className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                        />
                      </div>
                    ) : (
                      <ClayCoverFallback
                        title={post.title}
                        source={post.source}
                        badgeText={post.toolTag || 'Social Wire'}
                        variant={/claude|agent|rag|mcp/i.test(post.title) ? 'fox' : 'shiba'}
                        compact
                      />
                    )}

                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <BrandBadge hint={`${post.source} ${post.toolTag || ''} ${post.title}`} size="sm" />
                        <span className="rounded-lg border border-purple-400/30 bg-purple-500/20 px-2 py-0.5 text-[10px] font-bold text-purple-200">
                          {post.toolTag || post.source}
                        </span>
                      </div>
                      <span className="font-mono-num text-[10px] text-slate-400">
                        {formatRelativeTime(post.publishedAt)}
                      </span>
                    </div>

                    <h4 className="mt-2.5 block line-clamp-2 font-display text-sm font-bold leading-snug text-white transition group-hover:text-purple-300">
                      {post.title}
                    </h4>
                    {(post.summaryWordCount || 0) >= 35 && (
                      <div className="mt-1.5 flex items-center gap-1.5 text-[10px]">
                        <span className="glass-inset rounded-md px-1.5 py-0.5 font-mono-num text-zinc-200">
                          {post.summaryWordCount}w brief
                        </span>
                      </div>
                    )}
                    <p className="mt-1.5 line-clamp-6 text-xs leading-relaxed text-slate-200/95">
                      {post.summary}
                    </p>
                  </div>

                  <div className="mt-3 flex items-center justify-between border-t border-purple-400/15 pt-2.5 text-[11px]">
                    <span className="text-slate-400">{post.source}</span>
                    <span className="inline-flex items-center gap-1 font-semibold text-purple-300 group-hover:text-white">
                      <BookOpen className="h-3 w-3" /> Read In-App
                    </span>
                  </div>
                </div>
              </GlassCard3D>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
