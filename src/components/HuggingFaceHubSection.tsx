import { useMemo, useState } from 'react';
import { ArrowUpRight, Bookmark, Box, Cpu, Database, Heart, Sparkles } from 'lucide-react';
import type { AiDatasetItem, AiModelItem, AiToolItem, SavedBookmark } from '../types/pulse';
import { formatCompactNumber, formatRelativeTime } from '../utils/format';
import { BrandBadge } from './BrandLogos';
import { GlassCard3D } from './GlassCard3D';

interface HuggingFaceHubSectionProps {
  spaces: AiToolItem[];
  models: AiModelItem[];
  datasets: AiDatasetItem[];
  compact?: boolean;
  isSaved: (id: string) => boolean;
  onToggleSave: (bookmark: Omit<SavedBookmark, 'savedAt'>) => void;
  onSeeAll?: () => void;
}

type HfTab = 'spaces' | 'models' | 'datasets';

export function HuggingFaceHubSection({
  spaces,
  models,
  datasets,
  compact = false,
  isSaved,
  onToggleSave,
  onSeeAll,
}: HuggingFaceHubSectionProps) {
  const [subTab, setSubTab] = useState<HfTab>('spaces');
  const [page, setPage] = useState(1);

  const activeCount =
    subTab === 'spaces' ? spaces.length : subTab === 'models' ? models.length : datasets.length;
  const pageSize = compact ? 6 : 24;

  const visibleItems = useMemo(() => {
    const limit = compact ? 6 : page * pageSize;
    if (subTab === 'spaces') return spaces.slice(0, limit);
    if (subTab === 'models') return models.slice(0, limit);
    return datasets.slice(0, limit);
  }, [subTab, spaces, models, datasets, compact, page, pageSize]);

  return (
    <section className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3.5">
          <div className="hidden h-14 w-14 shrink-0 overflow-hidden rounded-2xl border border-purple-400/45 bg-[#090616] shadow-lg shadow-purple-900/40 sm:block">
            <img
              src="/images/mascot-shiba.jpg"
              alt="Hugging Face Cute Mascot"
              className="h-full w-full object-cover"
            />
          </div>
          <div>
            <div className="mb-1 inline-flex items-center gap-1.5 rounded-full border border-purple-400/30 bg-purple-500/15 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-purple-200">
              <Box className="h-3.5 w-3.5 text-purple-300" />
              <span>Hugging Face Live Ecosystem</span>
            </div>
            <h2 className="font-display text-2xl font-extrabold text-white sm:text-3xl">
              Hugging Face <span className="purple-text-gradient">Spaces, Models &amp; Datasets</span>
            </h2>
          </div>
        </div>

        {compact && onSeeAll && (
          <button
            type="button"
            onClick={onSeeAll}
            className="glass-pill rounded-2xl px-4 py-2 text-xs font-semibold text-purple-200 transition hover:border-purple-400/50 hover:text-white"
          >
            Explore {spaces.length + models.length + datasets.length}+ HF Assets →
          </button>
        )}
      </div>

      {/* Sub-tabs */}
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => {
            setSubTab('spaces');
            setPage(1);
          }}
          className={`inline-flex items-center gap-1.5 rounded-2xl px-4 py-2 text-xs font-semibold transition ${
            subTab === 'spaces'
              ? 'purple-accent-btn'
              : 'glass-pill text-slate-300 hover:border-purple-400/45 hover:text-white'
          }`}
        >
          <Sparkles className="h-3.5 w-3.5" />
          <span>Interactive Spaces ({spaces.length})</span>
        </button>

        <button
          type="button"
          onClick={() => {
            setSubTab('models');
            setPage(1);
          }}
          className={`inline-flex items-center gap-1.5 rounded-2xl px-4 py-2 text-xs font-semibold transition ${
            subTab === 'models'
              ? 'purple-accent-btn'
              : 'glass-pill text-slate-300 hover:border-purple-400/45 hover:text-white'
          }`}
        >
          <Cpu className="h-3.5 w-3.5" />
          <span>Open-Weight Models ({models.length})</span>
        </button>

        <button
          type="button"
          onClick={() => {
            setSubTab('datasets');
            setPage(1);
          }}
          className={`inline-flex items-center gap-1.5 rounded-2xl px-4 py-2 text-xs font-semibold transition ${
            subTab === 'datasets'
              ? 'purple-accent-btn'
              : 'glass-pill text-slate-300 hover:border-purple-400/45 hover:text-white'
          }`}
        >
          <Database className="h-3.5 w-3.5" />
          <span>Trending Datasets ({datasets.length})</span>
        </button>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {subTab === 'spaces' &&
          (visibleItems as AiToolItem[]).map((space) => {
            const saved = isSaved(space.id);
            return (
              <GlassCard3D key={space.id} className="p-5">
                <div className="flex h-full flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2.5">
                        <BrandBadge hint={`huggingface ${space.author} ${space.title}`} size="sm" />
                        <span className="rounded-xl border border-purple-400/30 bg-purple-500/20 px-2.5 py-1 font-mono-num text-[10px] font-bold uppercase text-purple-200">
                          {space.sdk || 'app'}
                        </span>
                      </div>
                      <span className="font-mono-num text-[11px] text-slate-400">
                        {formatRelativeTime(space.publishedAt)}
                      </span>
                    </div>
                    <a
                      href={space.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-3 block break-words font-display text-base font-bold text-white transition hover:text-purple-300"
                    >
                      {space.title}
                    </a>
                    <p className="mt-1 text-xs font-medium text-purple-300">by {space.author}</p>
                    <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-slate-300">
                      {space.summary}
                    </p>
                  </div>

                  <div className="mt-4 flex items-center justify-between border-t border-purple-400/15 pt-3">
                    <span className="inline-flex items-center gap-1 font-mono-num text-xs font-bold text-fuchsia-300">
                      <Heart className="h-3.5 w-3.5" /> {formatCompactNumber(space.metricValue)} likes
                    </span>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() =>
                          onToggleSave({
                            id: space.id,
                            kind: 'tool',
                            title: space.fullName || space.title,
                            subtitle: space.summary,
                            url: space.url,
                            source: 'HF Spaces',
                            tags: space.tags,
                          })
                        }
                        className={`rounded-xl p-1.5 transition ${
                          saved
                            ? 'bg-purple-600 text-white'
                            : 'glass-inset text-slate-400 hover:text-purple-200'
                        }`}
                        aria-label="Bookmark HF Space"
                      >
                        <Bookmark className="h-3.5 w-3.5" />
                      </button>
                      <a
                        href={space.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="purple-accent-btn inline-flex items-center gap-1 rounded-xl px-3 py-1.5 text-[11px] font-semibold"
                      >
                        Run App <ArrowUpRight className="h-3 w-3" />
                      </a>
                    </div>
                  </div>
                </div>
              </GlassCard3D>
            );
          })}

        {subTab === 'models' &&
          (visibleItems as AiModelItem[]).map((model) => {
            const saved = isSaved(model.id);
            return (
              <GlassCard3D key={model.id} className="p-5">
                <div className="flex h-full flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2.5">
                        <BrandBadge hint={`${model.org} ${model.name}`} size="sm" />
                        <span className="rounded-xl border border-indigo-400/30 bg-indigo-500/20 px-2.5 py-1 font-mono-num text-[10px] font-bold text-indigo-200">
                          {model.pipelineTag || 'model'}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          onToggleSave({
                            id: model.id,
                            kind: 'model',
                            title: model.fullName || model.name,
                            subtitle: `${model.pipelineTag} · ${formatCompactNumber(model.downloads)} dl`,
                            url: model.url,
                            source: 'HF Models',
                            tags: model.tags,
                          })
                        }
                        className={`rounded-xl p-1.5 transition ${
                          saved
                            ? 'bg-purple-600 text-white'
                            : 'glass-inset text-slate-400 hover:text-purple-200'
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
                    <p className="mt-1 text-xs font-medium text-purple-300">by {model.org}</p>
                  </div>

                  <div className="mt-4 flex items-center justify-between border-t border-purple-400/15 pt-3">
                    <div className="flex items-center gap-3 font-mono-num text-xs text-slate-300">
                      <span className="flex items-center gap-1 text-fuchsia-300">
                        <Heart className="h-3.5 w-3.5" /> {formatCompactNumber(model.likes)}
                      </span>
                      <span>{formatCompactNumber(model.downloads)} dl</span>
                    </div>
                    <a
                      href={model.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-xs font-semibold text-purple-300 hover:text-white"
                    >
                      Weights <ArrowUpRight className="h-3.5 w-3.5" />
                    </a>
                  </div>
                </div>
              </GlassCard3D>
            );
          })}

        {subTab === 'datasets' &&
          (visibleItems as AiDatasetItem[]).map((ds) => {
            const saved = isSaved(ds.id);
            return (
              <GlassCard3D key={ds.id} className="p-5">
                <div className="flex h-full flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2.5">
                        <BrandBadge hint={`huggingface ${ds.org}`} size="sm" />
                        <span className="rounded-xl border border-cyan-400/30 bg-cyan-500/15 px-2.5 py-1 font-mono-num text-[10px] font-bold text-cyan-200">
                          HF Dataset
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          onToggleSave({
                            id: ds.id,
                            kind: 'dataset',
                            title: ds.fullName || ds.name,
                            subtitle: `Dataset by ${ds.org}`,
                            url: ds.url,
                            source: 'HF Datasets',
                            tags: ds.tags,
                          })
                        }
                        className={`rounded-xl p-1.5 transition ${
                          saved
                            ? 'bg-purple-600 text-white'
                            : 'glass-inset text-slate-400 hover:text-purple-200'
                        }`}
                        aria-label="Bookmark dataset"
                      >
                        <Bookmark className="h-3.5 w-3.5" />
                      </button>
                    </div>
                    <a
                      href={ds.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-3 block break-all font-display text-base font-bold text-white transition hover:text-purple-300"
                    >
                      {ds.name}
                    </a>
                    <p className="mt-1 text-xs font-medium text-purple-300">by {ds.org}</p>
                  </div>

                  <div className="mt-4 flex items-center justify-between border-t border-purple-400/15 pt-3">
                    <div className="flex items-center gap-3 font-mono-num text-xs text-slate-300">
                      <span className="flex items-center gap-1 text-fuchsia-300">
                        <Heart className="h-3.5 w-3.5" /> {formatCompactNumber(ds.likes)}
                      </span>
                      <span>{formatCompactNumber(ds.downloads)} dl</span>
                    </div>
                    <a
                      href={ds.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-xs font-semibold text-purple-300 hover:text-white"
                    >
                      Inspect <ArrowUpRight className="h-3.5 w-3.5" />
                    </a>
                  </div>
                </div>
              </GlassCard3D>
            );
          })}
      </div>

      {!compact && visibleItems.length < activeCount && (
        <div className="flex justify-center pt-2">
          <button
            type="button"
            onClick={() => setPage((p) => p + 1)}
            className="purple-accent-btn rounded-2xl px-6 py-2.5 text-xs font-semibold"
          >
            Load More ({activeCount - visibleItems.length} remaining)
          </button>
        </div>
      )}
    </section>
  );
}
