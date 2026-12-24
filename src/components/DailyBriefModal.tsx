import { createPortal } from 'react-dom';
import {
  BookOpen,
  Cpu,
  Gift,
  GraduationCap,
  Radio,
  Sparkles,
  TrendingUp,
  Wand2,
  X,
} from 'lucide-react';
import type { NavTab, PulseOverview } from '../types/pulse';
import { formatCompactNumber, formatRelativeTime } from '../utils/format';
import type { InspectPayload } from './Modals';

interface DailyBriefModalProps {
  open: boolean;
  pulse: PulseOverview | null;
  onClose: () => void;
  onNavigateTab: (tab: NavTab) => void;
  onSelectInspect: (item: InspectPayload) => void;
}

export function DailyBriefModal({
  open,
  pulse,
  onClose,
  onNavigateTab,
  onSelectInspect,
}: DailyBriefModalProps) {
  if (!open || !pulse) return null;

  const topNews = pulse.news[0];
  const topTool = pulse.tools[0];
  const topModel = pulse.market.topModels[0];
  const topOffer = pulse.offers.all[0];
  const topTrick = pulse.tricksAndSocial?.curatedTricks?.[0];

  return createPortal(
    <div
      className="fixed inset-0 z-[90] flex items-center justify-center bg-black/75 p-2.5 backdrop-blur-md sm:p-5"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Autopilot Daily AI Brief"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="glass-surface-strong flex max-h-[92dvh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl sm:rounded-3xl"
      >
        <div className="flex items-start justify-between gap-3 border-b border-purple-400/20 px-4 py-3.5 sm:px-6">
          <div>
            <div className="flex items-center gap-2">
              <span className="inline-flex items-center gap-1 rounded-full border border-emerald-400/40 bg-emerald-500/20 px-2.5 py-0.5 font-mono-num text-[10px] font-bold text-emerald-200">
                <Radio className="h-3 w-3 animate-pulse" />
                AUTOPILOT BRIEF · {pulse.stats.liveSources}/{pulse.stats.totalSources} LIVE
              </span>
              <span className="font-mono-num text-[10px] text-slate-400">
                Synced {formatRelativeTime(pulse.fetchedAt)}
              </span>
            </div>
            <h2 className="mt-1.5 font-display text-lg font-extrabold text-white sm:text-xl">
              Today&rsquo;s 60-Second <span className="purple-text-gradient">AI Executive Digest</span>
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close Daily Brief"
            className="glass-pill rounded-xl p-1.5 text-slate-300 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 space-y-3 overflow-y-auto p-4 sm:p-6">
          {topNews && (
            <button
              type="button"
              onClick={() => {
                onClose();
                onSelectInspect({
                  id: topNews.id,
                  title: topNews.title,
                  summary: topNews.summary,
                  url: topNews.url,
                  discussionUrl: topNews.discussionUrl,
                  source: topNews.source,
                  author: topNews.author,
                  publishedAt: topNews.publishedAt,
                  tags: topNews.tags,
                  imageUrl: topNews.imageUrl,
                  kind: 'news',
                });
              }}
              className="glass-inset block w-full rounded-2xl p-3.5 text-left transition hover:border-purple-400/60"
            >
              <div className="flex items-center justify-between text-[10px] font-bold uppercase text-purple-300">
                <span className="inline-flex items-center gap-1">
                  <BookOpen className="h-3 w-3" /> Top Breaking News · {topNews.source}
                </span>
                <span>Read In-App →</span>
              </div>
              <div className="mt-1 font-display text-sm font-bold text-white">{topNews.title}</div>
            </button>
          )}

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {topTool && (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onSelectInspect({
                    id: topTool.id,
                    title: topTool.title,
                    summary: topTool.summary,
                    url: topTool.url,
                    source: topTool.source,
                    author: topTool.author,
                    publishedAt: topTool.publishedAt,
                    tags: topTool.tags,
                    imageUrl: topTool.imageUrl,
                    kind: 'tool',
                  });
                }}
                className="glass-inset rounded-2xl p-3.5 text-left transition hover:border-purple-400/60"
              >
                <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase text-sky-300">
                  <Cpu className="h-3 w-3" /> Trending Tool · {topTool.source}
                </div>
                <div className="mt-1 truncate font-display text-sm font-bold text-white">
                  {topTool.title}
                </div>
                <div className="mt-1 line-clamp-2 text-[11px] text-slate-300">
                  {topTool.summary}
                </div>
              </button>
            )}

            {topModel && (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onNavigateTab('market');
                }}
                className="glass-inset rounded-2xl p-3.5 text-left transition hover:border-purple-400/60"
              >
                <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase text-fuchsia-300">
                  <TrendingUp className="h-3 w-3" /> #1 Hugging Face Model
                </div>
                <div className="mt-1 truncate font-display text-sm font-bold text-white">
                  {topModel.fullName || topModel.name}
                </div>
                <div className="mt-1 font-mono-num text-[11px] text-slate-300">
                  {topModel.pipelineTag} · {formatCompactNumber(topModel.likes)} likes
                </div>
              </button>
            )}

            {topOffer && (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onSelectInspect({
                    id: topOffer.id,
                    title: topOffer.title,
                    summary: topOffer.perk,
                    url: topOffer.url,
                    source: topOffer.provider,
                    tags: topOffer.tags,
                    kind: 'offer',
                  });
                }}
                className="glass-inset rounded-2xl p-3.5 text-left transition hover:border-purple-400/60"
              >
                <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase text-emerald-300">
                  <Gift className="h-3 w-3" /> Top Free Offer · {topOffer.badge}
                </div>
                <div className="mt-1 line-clamp-1 font-display text-sm font-bold text-white">
                  {topOffer.title}
                </div>
                <div className="mt-1 line-clamp-2 text-[11px] text-slate-300">{topOffer.perk}</div>
              </button>
            )}

            {topTrick && (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onSelectInspect({
                    id: topTrick.id,
                    title: topTrick.title,
                    summary: topTrick.summary,
                    snippet: topTrick.snippet,
                    badge: topTrick.badge,
                    url: topTrick.url,
                    source: `${topTrick.tool} · ${topTrick.source}`,
                    tags: topTrick.tags,
                    kind: 'tool',
                  });
                }}
                className="glass-inset rounded-2xl p-3.5 text-left transition hover:border-purple-400/60"
              >
                <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase text-amber-300">
                  <Wand2 className="h-3 w-3" /> Power Playbook · {topTrick.tool}
                </div>
                <div className="mt-1 line-clamp-1 font-display text-sm font-bold text-white">
                  {topTrick.title}
                </div>
                <div className="mt-1 line-clamp-2 text-[11px] text-slate-300">
                  {topTrick.summary}
                </div>
              </button>
            )}
          </div>

          <button
            type="button"
            onClick={() => {
              onClose();
              onNavigateTab('academy');
            }}
            className="flex w-full items-center justify-between rounded-2xl border border-purple-400/40 bg-gradient-to-r from-violet-900/50 to-fuchsia-900/40 p-4 text-left transition hover:border-purple-300/70"
          >
            <div>
              <div className="inline-flex items-center gap-1 text-[10px] font-bold uppercase text-purple-200">
                <GraduationCap className="h-3.5 w-3.5 text-fuchsia-300" />
                Recommended 3D Academy Path
              </div>
              <div className="mt-1 font-display text-sm font-extrabold text-white">
                Master AI in 11 Interactive 3D Visual Stories (Beginner → Advanced)
              </div>
            </div>
            <Sparkles className="h-5 w-5 shrink-0 text-fuchsia-300" />
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
}
