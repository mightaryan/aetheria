import { useMemo, useState } from 'react';
import { ArrowUpRight, BookOpen, Bookmark, Cpu, Search, Sparkles } from 'lucide-react';
import type { AiToolItem, SavedBookmark } from '../types/pulse';
import { formatCompactNumber, formatRelativeTime, sanitizeImageUrl } from '../utils/format';
import { BrandBadge } from './BrandLogos';
import { ClayCoverFallback } from './ClayCoverFallback';
import { GlassCard3D } from './GlassCard3D';
import type { InspectPayload } from './Modals';

interface ToolsSectionProps {
  tools: AiToolItem[];
  compact?: boolean;
  onSelectInspect?: (item: InspectPayload) => void;
  isSaved: (id: string) => boolean;
  onToggleSave: (bookmark: Omit<SavedBookmark, 'savedAt'>) => void;
  onSeeAll?: () => void;
}

const TOOL_FILTERS = [
  { id: 'all', label: 'All AI Tools' },
  { id: 'hf-spaces', label: 'Hugging Face Spaces' },
  { id: 'github-ai', label: 'Open Source (GitHub)' },
  { id: 'verified-stack', label: 'Verified Stack' },
  { id: 'show-hn', label: 'Show HN Launches' },
  { id: 'devto-ai', label: 'Builder Guides' },
  { id: 'tag:Agents', label: 'Agents' },
  { id: 'tag:Coding', label: 'Coding' },
  { id: 'tag:Multimodal', label: 'Multimodal' },
  { id: 'tag:Voice & Audio', label: 'Voice & Audio' },
];

const PAGE_SIZE = 24;

export function ToolsSection({
  tools,
  compact = false,
  onSelectInspect,
  isSaved,
  onToggleSave,
  onSeeAll,
}: ToolsSectionProps) {
  const [filter, setFilter] = useState('all');
  const [localQuery, setLocalQuery] = useState('');
  const [visibleLimit, setVisibleLimit] = useState(PAGE_SIZE);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  const filtered = useMemo(() => {
    let list = tools;
    if (filter !== 'all') {
      if (filter.startsWith('tag:')) {
        const targetTag = filter.slice(4);
        list = list.filter((t) => (t.tags || []).includes(targetTag));
      } else {
        list = list.filter((t) => t.sourceId === filter);
      }
    }
    const q = localQuery.trim().toLowerCase();
    if (q) {
      list = list.filter((t) =>
        `${t.title} ${t.summary} ${t.author} ${t.source} ${(t.tags || []).join(' ')}`
          .toLowerCase()
          .includes(q)
      );
    }
    return list;
  }, [tools, filter, localQuery]);

  const visible = compact ? filtered.slice(0, 8) : filtered.slice(0, visibleLimit);

  return (
    <section className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <div className="mb-1 inline-flex items-center gap-1.5 rounded-full border border-purple-400/30 bg-purple-500/15 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-purple-200">
            <Cpu className="h-3.5 w-3.5 text-purple-300" />
            <span>{tools.length}+ AI Tools &amp; Live Spaces</span>
          </div>
          <h2 className="font-display text-2xl font-extrabold text-white sm:text-3xl">
            Fresh AI Tools, Agents &amp; <span className="purple-text-gradient">Open Releases</span>
          </h2>
        </div>

        {compact && onSeeAll && (
          <button
            type="button"
            onClick={onSeeAll}
            className="glass-pill rounded-2xl px-4 py-2 text-xs font-semibold text-purple-200 transition hover:border-purple-400/50 hover:text-white"
          >
            Explore All {tools.length} Tools →
          </button>
        )}
      </div>

      {/* Inline filter bar + search inside 320+ catalog */}
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="no-scrollbar flex flex-nowrap items-center gap-2 overflow-x-auto pb-1 sm:flex-wrap sm:overflow-visible sm:pb-0">
          {TOOL_FILTERS.map((f) => {
            const active = filter === f.id;
            return (
              <button
                key={f.id}
                type="button"
                onClick={() => {
                  setFilter(f.id);
                  setVisibleLimit(PAGE_SIZE);
                }}
                className={`shrink-0 whitespace-nowrap rounded-2xl px-3.5 py-1.5 text-xs font-semibold transition ${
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

        {!compact && (
          <div className="relative w-full lg:w-72">
            <Search className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-purple-300" />
            <input
              type="text"
              value={localQuery}
              onChange={(e) => {
                setLocalQuery(e.target.value);
                setVisibleLimit(PAGE_SIZE);
              }}
              placeholder={`Filter ${tools.length} tools...`}
              className="glass-inset w-full rounded-2xl py-2 pr-3 pl-9 text-base text-white placeholder-slate-400 outline-none focus:border-purple-400 sm:text-xs"
            />
          </div>
        )}
      </div>

      {visible.length === 0 ? (
        <GlassCard3D className="p-8 text-center">
          <p className="text-sm font-medium text-slate-300">
            No tools matched this filter yet. Try clearing the search or switching filters.
          </p>
        </GlassCard3D>
      ) : (
        <>
          <div
            className={
              compact
                ? 'no-scrollbar flex flex-nowrap snap-x snap-mandatory gap-3 overflow-x-auto pb-1.5 sm:grid sm:grid-cols-2 sm:gap-4 sm:overflow-visible sm:pb-0 lg:grid-cols-3 xl:grid-cols-4'
                : 'grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4'
            }
          >
            {visible.map((tool) => {
              const saved = isSaved(tool.id);
              const imgUrl = sanitizeImageUrl(tool.imageUrl);
              const showCover = Boolean(imgUrl) && !failedImages[tool.id];
              return (
                <GlassCard3D
                  key={tool.id}
                  className={`overflow-hidden p-4 sm:p-5 ${
                    compact ? 'w-[82vw] max-w-[305px] shrink-0 snap-start sm:w-auto sm:max-w-none' : ''
                  }`}
                >
                  <div className="flex h-full flex-col justify-between">
                    <div>
                      {showCover ? (
                        <a
                          href={tool.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="clay-art-frame mb-3.5 block aspect-[16/7] w-full overflow-hidden"
                        >
                          <img
                            src={imgUrl!}
                            alt={tool.title}
                            loading="lazy"
                            referrerPolicy="no-referrer"
                            onLoad={(e) => {
                              const img = e.currentTarget;
                              if (img.naturalWidth < 60 || img.naturalHeight < 60) {
                                setFailedImages((prev) => ({ ...prev, [tool.id]: true }));
                              }
                            }}
                            onError={() => setFailedImages((prev) => ({ ...prev, [tool.id]: true }))}
                            className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                          />
                        </a>
                      ) : (
                        <ClayCoverFallback
                          title={tool.title}
                          source={tool.source}
                          badgeText={tool.category}
                          variant={tool.sourceId === 'hf-spaces' ? 'shiba' : 'fox'}
                          compact
                        />
                      )}

                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2.5">
                          <BrandBadge
                            hint={`${tool.source} ${tool.title} ${tool.author}`}
                            avatarUrl={tool.avatarUrl}
                            size="sm"
                          />
                          <span className="inline-flex items-center gap-1 rounded-xl border border-purple-400/30 bg-purple-500/20 px-2.5 py-1 text-[11px] font-bold text-purple-200">
                            <Sparkles className="h-3 w-3 text-purple-300" />
                            {tool.source}
                          </span>
                        </div>
                        <span className="font-mono-num text-[11px] text-slate-400">
                          {formatRelativeTime(tool.publishedAt)}
                        </span>
                      </div>

                      <button
                        type="button"
                        onClick={() =>
                          onSelectInspect?.({
                            id: tool.id,
                            title: tool.title,
                            summary: tool.summary,
                            url: tool.url,
                            discussionUrl: tool.discussionUrl,
                            source: tool.source,
                            author: tool.author,
                            publishedAt: tool.publishedAt,
                            tags: tool.tags,
                            imageUrl: tool.imageUrl,
                            kind: 'tool',
                          })
                        }
                        className="mt-3 block text-left break-words font-display text-base font-bold leading-snug text-white transition hover:text-purple-300"
                      >
                        {tool.title}
                      </button>

                      <p className="mt-2 line-clamp-3 text-xs leading-relaxed text-slate-300">
                        {tool.summary}
                      </p>

                      <div className="mt-3 flex flex-wrap gap-1.5">
                        {tool.language && (
                          <span className="rounded-lg border border-indigo-400/25 bg-indigo-500/15 px-2 py-0.5 font-mono-num text-[10px] font-semibold text-indigo-200">
                            {tool.language}
                          </span>
                        )}
                        {tool.sdk && (
                          <span className="rounded-lg border border-fuchsia-400/25 bg-fuchsia-500/15 px-2 py-0.5 font-mono-num text-[10px] font-semibold text-fuchsia-200">
                            {tool.sdk}
                          </span>
                        )}
                        {(tool.tags || []).slice(0, 2).map((tag) => (
                          <span
                            key={tag}
                            className="glass-inset rounded-lg px-2 py-0.5 text-[10px] font-semibold text-slate-300"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div className="mt-4 flex items-center justify-between border-t border-purple-400/15 pt-3">
                      <div className="flex items-center gap-2">
                        {tool.metricValue > 0 ? (
                          <span className="glass-inset font-mono-num rounded-lg px-2.5 py-1 text-[11px] font-bold text-purple-200">
                            {formatCompactNumber(tool.metricValue)} {tool.metricLabel}
                          </span>
                        ) : (
                          <span className="text-[11px] font-medium text-slate-400">{tool.category}</span>
                        )}
                      </div>

                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() =>
                            onSelectInspect?.({
                              id: tool.id,
                              title: tool.title,
                              summary: tool.summary,
                              url: tool.url,
                              discussionUrl: tool.discussionUrl,
                              source: tool.source,
                              author: tool.author,
                              publishedAt: tool.publishedAt,
                              tags: tool.tags,
                              imageUrl: tool.imageUrl,
                              kind: 'tool',
                            })
                          }
                          className="glass-inset inline-flex items-center gap-1 rounded-xl px-2.5 py-1.5 text-[11px] font-semibold text-slate-200 transition hover:text-purple-200"
                        >
                          <BookOpen className="h-3 w-3" /> Inspect
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            onToggleSave({
                              id: tool.id,
                              kind: 'tool',
                              title: tool.title,
                              subtitle: tool.summary,
                              url: tool.url,
                              source: tool.source,
                              tags: tool.tags,
                            })
                          }
                          className={`rounded-xl p-1.5 transition ${
                            saved
                              ? 'bg-purple-600 text-white'
                              : 'glass-inset text-slate-400 hover:text-purple-200'
                          }`}
                          aria-label="Bookmark tool"
                        >
                          <Bookmark className="h-3.5 w-3.5" />
                        </button>
                        <a
                          href={tool.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="purple-accent-btn inline-flex items-center gap-1 rounded-xl px-2.5 py-1.5 text-[11px] font-semibold"
                        >
                          Open <ArrowUpRight className="h-3 w-3" />
                        </a>
                      </div>
                    </div>
                  </div>
                </GlassCard3D>
              );
            })}
          </div>

          {!compact && visible.length < filtered.length && (
            <div className="flex flex-col items-center gap-2 pt-3">
              <p className="font-mono-num text-xs text-slate-400">
                Showing {visible.length} of {filtered.length} matching AI tools
              </p>
              <button
                type="button"
                onClick={() => setVisibleLimit((n) => n + PAGE_SIZE)}
                className="purple-accent-btn rounded-2xl px-6 py-2.5 text-xs font-semibold"
              >
                Load {Math.min(PAGE_SIZE, filtered.length - visible.length)} More Tools
              </button>
            </div>
          )}
        </>
      )}
    </section>
  );
}
