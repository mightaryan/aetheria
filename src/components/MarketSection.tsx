import { ArrowUpRight, BookOpen, Bookmark, Cpu, Flame, GitFork, Heart, Layers, Star, TrendingUp } from 'lucide-react';
import type { AiModelItem, AiNewsItem, AiToolItem, SavedBookmark, SectorPulseItem } from '../types/pulse';
import { formatCompactNumber, formatRelativeTime } from '../utils/format';
import { BrandBadge } from './BrandLogos';
import { GlassCard3D } from './GlassCard3D';
import type { InspectPayload } from './Modals';

interface MarketSectionProps {
  topModels: AiModelItem[];
  topRepos: AiToolItem[];
  marketNews: AiNewsItem[];
  sectorPulse: SectorPulseItem[];
  compact?: boolean;
  onSelectInspect?: (item: InspectPayload) => void;
  isSaved: (id: string) => boolean;
  onToggleSave: (bookmark: Omit<SavedBookmark, 'savedAt'>) => void;
  onSeeAll?: () => void;
}

export function MarketSection({
  topModels,
  topRepos,
  marketNews,
  sectorPulse,
  compact = false,
  onSelectInspect,
  isSaved,
  onToggleSave,
  onSeeAll,
}: MarketSectionProps) {
  const modelsToShow = compact ? topModels.slice(0, 6) : topModels;
  const newsToShow = compact ? marketNews.slice(0, 4) : marketNews;
  const reposToShow = compact ? topRepos.slice(0, 4) : topRepos;

  return (
    <section className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <div className="mb-1 inline-flex items-center gap-1.5 rounded-full border border-purple-400/30 bg-purple-500/15 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-purple-200">
            <TrendingUp className="h-3.5 w-3.5 text-purple-300" />
            <span>AI Market Pulse</span>
          </div>
          <h2 className="font-display text-2xl font-extrabold text-white sm:text-3xl">
            What&apos;s Happening in the <span className="purple-text-gradient">AI Market</span>
          </h2>
        </div>
        {compact && onSeeAll && (
          <button
            type="button"
            onClick={onSeeAll}
            className="glass-pill rounded-2xl px-4 py-2 text-xs font-semibold text-purple-200 transition hover:border-purple-400/50 hover:text-white"
          >
            Full Market Radar →
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Sector Momentum Radar */}
        <GlassCard3D className="p-5 lg:col-span-5" strong>
          <div className="mb-4 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="flex h-9 w-9 items-center justify-center rounded-2xl border border-purple-400/30 bg-purple-500/20 text-purple-200">
                <Layers className="h-4 w-4" />
              </div>
              <div>
                <h3 className="font-display text-base font-bold text-white">Sector Velocity</h3>
                <p className="text-xs text-slate-400">Live topic share across fetched feeds</p>
              </div>
            </div>
            <span className="glass-inset rounded-xl px-2.5 py-1 font-mono-num text-[11px] font-semibold text-purple-300">
              Real-Time
            </span>
          </div>

          <div className="space-y-3">
            {sectorPulse.slice(0, 7).map((item, idx) => (
              <div key={item.sector} className="space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-slate-200">{item.sector}</span>
                  <span className="font-mono-num text-slate-400">
                    {item.count} signals · <strong className="text-purple-300">{item.sharePct}%</strong>
                  </span>
                </div>
                <div className="glass-inset h-2.5 w-full overflow-hidden rounded-full p-0.5">
                  <div
                    className="h-full rounded-full transition-all duration-700"
                    style={{
                      width: `${Math.min(100, Math.max(10, item.sharePct * 2.2))}%`,
                      background:
                        idx === 0
                          ? 'linear-gradient(90deg, #7c3aed, #c084fc)'
                          : idx === 1
                            ? 'linear-gradient(90deg, #6366f1, #a855f7)'
                            : 'linear-gradient(90deg, #8b5cf6, #d8b4fe)',
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </GlassCard3D>

        {/* Market & VC Headlines */}
        <GlassCard3D className="p-5 lg:col-span-7">
          <div className="mb-4 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="flex h-9 w-9 items-center justify-center rounded-2xl border border-indigo-400/30 bg-indigo-500/20 text-indigo-200">
                <Flame className="h-4 w-4" />
              </div>
              <div>
                <h3 className="font-display text-base font-bold text-white">
                  Market Moves, Labs &amp; Enterprise Shifts
                </h3>
                <p className="text-xs text-slate-400">Valuations, chips, releases &amp; policy updates</p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {newsToShow.map((story) => {
              const saved = isSaved(story.id);
              return (
                <div
                  key={story.id}
                  className="glass-inset flex flex-col justify-between rounded-2xl p-3.5 transition hover:border-purple-400/45"
                >
                  <div>
                    <div className="mb-1.5 flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <BrandBadge hint={story.source} size="sm" />
                        <span className="rounded-lg bg-purple-500/20 px-2 py-0.5 text-[10px] font-bold text-purple-200">
                          {story.source}
                        </span>
                      </div>
                      <span className="font-mono-num text-[10px] text-slate-400">
                        {formatRelativeTime(story.publishedAt)}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        onSelectInspect?.({
                          id: story.id,
                          title: story.title,
                          summary: story.summary,
                          url: story.url,
                          discussionUrl: story.discussionUrl,
                          source: story.source,
                          author: story.author,
                          publishedAt: story.publishedAt,
                          tags: story.tags,
                          imageUrl: story.imageUrl,
                          kind: 'news',
                        })
                      }
                      className="line-clamp-2 text-left text-sm font-bold leading-snug text-white transition hover:text-purple-300"
                    >
                      {story.title}
                    </button>
                    <p className="mt-1.5 line-clamp-2 text-xs text-slate-400">{story.summary}</p>
                  </div>

                  <div className="mt-3 flex items-center justify-between pt-1">
                    <button
                      type="button"
                      onClick={() =>
                        onSelectInspect?.({
                          id: story.id,
                          title: story.title,
                          summary: story.summary,
                          url: story.url,
                          discussionUrl: story.discussionUrl,
                          source: story.source,
                          author: story.author,
                          publishedAt: story.publishedAt,
                          tags: story.tags,
                          imageUrl: story.imageUrl,
                          kind: 'news',
                        })
                      }
                      className="inline-flex items-center gap-1 text-[11px] font-semibold text-purple-300 hover:text-white"
                    >
                      <BookOpen className="h-3 w-3" /> Read In-App
                    </button>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() =>
                          onToggleSave({
                            id: story.id,
                            kind: 'news',
                            title: story.title,
                            subtitle: story.summary,
                            url: story.url,
                            source: story.source,
                            tags: story.tags,
                          })
                        }
                        aria-label="Save story"
                        className={`rounded-lg p-1.5 transition ${
                          saved ? 'bg-purple-600 text-white' : 'bg-white/5 text-slate-400 hover:text-purple-200'
                        }`}
                      >
                        <Bookmark className="h-3.5 w-3.5" />
                      </button>
                      <a
                        href={story.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="rounded-lg bg-white/5 p-1.5 text-slate-300 hover:text-purple-200"
                        aria-label="Open external article"
                      >
                        <ArrowUpRight className="h-3.5 w-3.5" />
                      </a>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </GlassCard3D>
      </div>

      {/* Trending Open Models (Hugging Face) */}
      <div>
        <div className="mb-3 flex items-center justify-between">
          <h3 className="font-display flex items-center gap-2 text-lg font-bold text-white">
            <Cpu className="h-4 w-4 text-purple-300" />
            <span>Trending AI Models on Hugging Face</span>
          </h3>
          <span className="text-xs font-medium text-slate-400">Sorted by live trending score</span>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {modelsToShow.map((model) => {
            const saved = isSaved(model.id);
            return (
              <GlassCard3D key={model.id} className="p-4">
                <div className="flex h-full flex-col justify-between">
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <BrandBadge hint={`${model.org} ${model.name}`} size="sm" />
                        <span className="rounded-xl border border-purple-400/30 bg-purple-500/20 px-2.5 py-1 font-mono-num text-[10px] font-bold text-purple-200">
                          {model.pipelineTag || 'ai-model'}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          onToggleSave({
                            id: model.id,
                            kind: 'model',
                            title: model.fullName || model.name,
                            subtitle: `${model.pipelineTag} · ${formatCompactNumber(model.downloads)} downloads`,
                            url: model.url,
                            source: 'Hugging Face',
                            tags: model.tags,
                          })
                        }
                        className={`rounded-xl p-1.5 transition ${
                          saved ? 'bg-purple-600 text-white' : 'glass-inset text-slate-400 hover:text-purple-200'
                        }`}
                        aria-label="Bookmark model"
                      >
                        <Bookmark className="h-3.5 w-3.5" />
                      </button>
                    </div>

                    <a
                      href={model.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-3 block break-all font-display text-base font-bold text-white transition hover:text-purple-300"
                    >
                      {model.name}
                    </a>
                    <p className="mt-0.5 text-xs font-medium text-slate-400">by {model.org}</p>
                  </div>

                  <div className="mt-4 flex items-center justify-between border-t border-purple-400/15 pt-3">
                    <div className="flex items-center gap-3 font-mono-num text-xs text-slate-300">
                      <span className="flex items-center gap-1">
                        <Heart className="h-3.5 w-3.5 text-fuchsia-400" />
                        {formatCompactNumber(model.likes)}
                      </span>
                      <span>{formatCompactNumber(model.downloads)} dl</span>
                    </div>
                    <a
                      href={model.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-xs font-semibold text-purple-300 hover:text-white"
                    >
                      Model Card <ArrowUpRight className="h-3.5 w-3.5" />
                    </a>
                  </div>
                </div>
              </GlassCard3D>
            );
          })}
        </div>
      </div>

      {/* High-Velocity Open Source Repos */}
      {!compact && reposToShow.length > 0 && (
        <div>
          <h3 className="font-display mb-3 flex items-center gap-2 text-lg font-bold text-white">
            <Star className="h-4 w-4 text-purple-300" />
            <span>High-Momentum GitHub AI Repositories</span>
          </h3>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {reposToShow.map((repo) => (
              <GlassCard3D key={repo.id} className="p-4">
                <div className="flex items-start justify-between gap-3">
                  <BrandBadge hint={repo.title} avatarUrl={repo.avatarUrl} size="md" />
                  <div className="min-w-0 flex-1">
                    <a
                      href={repo.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="block truncate font-display text-sm font-bold text-white hover:text-purple-300"
                    >
                      {repo.title}
                    </a>
                    <p className="mt-1 line-clamp-2 text-xs text-slate-300">{repo.summary}</p>
                    <div className="mt-2.5 flex flex-wrap items-center gap-2 font-mono-num text-[11px] text-slate-400">
                      <span className="inline-flex items-center gap-1 rounded-lg bg-amber-500/15 px-2 py-0.5 font-semibold text-amber-200">
                        <Star className="h-3 w-3" /> {formatCompactNumber(repo.metricValue)}
                      </span>
                      {typeof repo.forks === 'number' && (
                        <span className="glass-inset inline-flex items-center gap-1 rounded-lg px-2 py-0.5 text-slate-300">
                          <GitFork className="h-3 w-3" /> {formatCompactNumber(repo.forks)}
                        </span>
                      )}
                      {repo.language && (
                        <span className="rounded-lg bg-purple-500/20 px-2 py-0.5 font-semibold text-purple-200">
                          {repo.language}
                        </span>
                      )}
                    </div>
                  </div>
                  <a
                    href={repo.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="glass-pill rounded-xl p-2 text-purple-200 hover:text-white"
                    aria-label="Open GitHub repository"
                  >
                    <ArrowUpRight className="h-4 w-4" />
                  </a>
                </div>
              </GlassCard3D>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
