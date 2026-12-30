import { useRef } from 'react';
import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Box,
  Compass,
  Cpu,
  Gift,
  GraduationCap,
  Shuffle,
  Sparkles,
  TrendingUp,
  Video,
} from 'lucide-react';
import { useBandScrollVar, usePrefersReducedMotion } from '../../hooks/useMotion';
import type { AiModelItem, AiNewsItem, AiToolItem, NavTab, PulseOverview } from '../../types/pulse';
import { formatCompactNumber, formatRelativeTime } from '../../utils/format';
import { WebGLHeroCanvas } from './WebGLHeroCanvas';

interface LandingHeroProps {
  pulse: PulseOverview;
  leadHeadline?: AiNewsItem;
  topModel?: AiModelItem;
  topSpace?: AiToolItem;
  hfSpacesCount: number;
  onNavigate: (tab: NavTab) => void;
  onOpenLeadHeadline: () => void;
  onOpenBrief: () => void;
  onSurprise: () => void;
  onOpenHealth: () => void;
}

export function LandingHero({
  pulse,
  leadHeadline,
  topModel,
  topSpace,
  hfSpacesCount,
  onNavigate,
  onOpenLeadHeadline,
  onOpenBrief,
  onSurprise,
  onOpenHealth,
}: LandingHeroProps) {
  const heroRef = useRef<HTMLElement | null>(null);
  const reduced = usePrefersReducedMotion();
  useBandScrollVar(heroRef, '--hero-p', reduced, 'hero');

  const kpis: {
    id: NavTab;
    label: string;
    value: number;
    icon: typeof Cpu;
  }[] = [
    { id: 'tools', label: 'Tools', value: pulse.stats.toolsCount, icon: Cpu },
    { id: 'huggingface', label: 'Spaces', value: hfSpacesCount, icon: Box },
    { id: 'market', label: 'Models', value: pulse.stats.modelsCount ?? pulse.market.topModels.length, icon: TrendingUp },
    { id: 'offers', label: 'Offers', value: pulse.stats.offersCount, icon: Gift },
    { id: 'videos', label: 'Videos', value: pulse.stats.videosCount, icon: Video },
  ];

  return (
    <section
      ref={heroRef}
      aria-label="Live AI command center"
      className="relative overflow-hidden rounded-3xl border border-white/12 bg-[#060609] shadow-[0_32px_90px_-24px_rgba(0,0,0,0.96)]"
    >
      {/* Scroll-Linked Lightweight WebGL Shader Stage (with automatic static fallback) */}
      <div className="scroll-hero-stage absolute inset-0" aria-hidden="true">
        <WebGLHeroCanvas />
      </div>

      {/* Top machined silver hairline + subtle crimson origin segment */}
      <div
        className="pointer-events-none absolute inset-x-0 top-0 z-20 h-px bg-gradient-to-r from-[#ef233c] via-zinc-300/35 to-transparent"
        aria-hidden="true"
      />

      {/* 12-Column Editorial Grid */}
      <div className="relative z-10 grid grid-cols-12 items-center gap-6 p-5 sm:p-7 lg:gap-8 lg:p-9 xl:p-11">
        {/* LEFT 7 COLUMNS — Visual Hierarchy: Index -> Display Type -> Lead -> Primary CTA -> Dispatch */}
        <div className="col-span-12 space-y-5 lg:col-span-7">
          {/* Index Metadata Bar */}
          <div className="flex flex-wrap items-center justify-between gap-2 sm:justify-start">
            <div className="flex items-center gap-2.5">
              <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-black/60 px-3 py-1 backdrop-blur-md">
                <span className="relative flex h-2 w-2">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#ef233c] opacity-75" />
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-[#ef233c]" />
                </span>
                <span className="type-label text-zinc-200">00 / Live Intelligence</span>
              </span>
              <span className="font-mono-num text-[11px] text-zinc-400">
                Synced {formatRelativeTime(pulse.fetchedAt)}
              </span>
            </div>

            <button
              type="button"
              onClick={onSurprise}
              className="glass-pill inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-medium text-zinc-300 hover:text-white"
            >
              <Shuffle className="h-3 w-3 text-[#ef233c]" />
              <span>Surprise</span>
            </button>
          </div>

          {/* Fluid Display Headline */}
          <h1 className="type-display max-w-3xl text-white">
            Everything Moving in{' '}
            <span className="accent-red-text">AI</span> Right Now.
          </h1>

          {/* Concise Brushed-Silver Lead */}
          <p className="type-lead max-w-2xl text-zinc-300">
            One high-signal obsidian desk indexing{' '}
            <strong className="font-semibold text-white">{pulse.stats.toolsCount}+ live AI tools</strong>,
            frontier research, Hugging Face leaderboards, free API credits, and{' '}
            <strong className="font-semibold text-white">95 interactive 3D engineering modules</strong>.
          </p>

          {/* Disciplined CTA Hierarchy: 1 Primary Crimson + 1 Secondary Silver + Quiet Utilities */}
          <div className="flex flex-wrap items-center gap-2.5 pt-0.5">
            {leadHeadline && (
              <button
                type="button"
                onClick={onOpenLeadHeadline}
                className="crimson-accent-btn group inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-xs font-semibold tracking-wide sm:text-sm"
              >
                <BookOpen className="h-4 w-4 shrink-0" />
                <span>Read Top Story</span>
                <ArrowRight className="arrow-nudge h-3.5 w-3.5" />
              </button>
            )}
            <button
              type="button"
              onClick={() => onNavigate('academy')}
              className="glass-pill group inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-semibold text-zinc-100 sm:text-sm"
            >
              <GraduationCap className="h-4 w-4 shrink-0 text-zinc-300 transition group-hover:text-[#ef233c]" />
              <span>Explore 3D Academy</span>
            </button>
            <div className="hidden items-center gap-1.5 pl-1 sm:flex">
              <button
                type="button"
                onClick={onOpenBrief}
                className="inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-medium text-zinc-400 transition hover:bg-white/[0.06] hover:text-white"
              >
                <Sparkles className="h-3.5 w-3.5 text-[#ef233c]" />
                60s Brief
              </button>
              <button
                type="button"
                onClick={() => onNavigate('toolkit')}
                className="inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-medium text-zinc-400 transition hover:bg-white/[0.06] hover:text-white"
              >
                <Compass className="h-3.5 w-3.5 text-zinc-300" />
                AI Finder
              </button>
              <button
                type="button"
                onClick={() => onNavigate('videos')}
                className="inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-medium text-zinc-400 transition hover:bg-white/[0.06] hover:text-white"
              >
                <Video className="h-3.5 w-3.5 text-zinc-300" />
                Shorts
              </button>
            </div>
          </div>

          {/* Top Signal Dispatch Bar (Hairline Crimson Edge) */}
          {leadHeadline && (
            <button
              type="button"
              onClick={onOpenLeadHeadline}
              className="group relative flex w-full items-center justify-between gap-4 overflow-hidden rounded-2xl border border-white/12 bg-black/65 px-4 py-3 text-left backdrop-blur-md transition hover:border-white/30 hover:bg-black/80 active:scale-[0.995]"
            >
              <span
                className="absolute inset-y-2 left-0 w-[2.5px] rounded-full bg-[#ef233c]"
                aria-hidden="true"
              />
              <div className="min-w-0 pl-2">
                <div className="flex items-center gap-2">
                  <span className="type-label text-[#ff5c72]">Top Signal</span>
                  <span className="text-[11px] text-zinc-500">·</span>
                  <span className="truncate font-mono-num text-[10px] uppercase tracking-wider text-zinc-400">
                    {leadHeadline.source}
                  </span>
                  <span className="hidden font-mono-num text-[10px] text-zinc-500 sm:inline">
                    {formatRelativeTime(leadHeadline.publishedAt)}
                  </span>
                </div>
                <div className="mt-0.5 line-clamp-1 font-display text-sm font-semibold text-zinc-100 transition group-hover:text-white sm:text-[15px]">
                  {leadHeadline.title}
                </div>
              </div>
              <ArrowUpRight className="arrow-nudge h-4 w-4 shrink-0 text-zinc-400 transition group-hover:text-[#ef233c]" />
            </button>
          )}
        </div>

        {/* RIGHT 5 COLUMNS — Floating Obsidian & Brushed-Silver Telemetry Matrix */}
        <div className="col-span-12 lg:col-span-5">
          <div className="rounded-2xl border border-white/14 bg-black/62 p-4 backdrop-blur-xl sm:p-5">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <span className="type-label text-zinc-400">Telemetry / Real-Time</span>
              <button
                type="button"
                onClick={onOpenHealth}
                className="inline-flex items-center gap-1.5 font-mono-num text-[11px] font-semibold text-zinc-200 transition hover:text-white"
              >
                <span className="h-1.5 w-1.5 rounded-full bg-[#ef233c]" />
                {pulse.stats.liveSources}/{pulse.stats.totalSources} Online
                <ArrowUpRight className="h-3 w-3 text-zinc-400" />
              </button>
            </div>

            {/* Live Highlight Readouts */}
            <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              <button
                type="button"
                onClick={() => onNavigate('market')}
                className="glass-inset group rounded-xl p-3 text-left"
              >
                <div className="flex items-center justify-between">
                  <span className="type-label text-zinc-500">#1 HF Model</span>
                  <ArrowUpRight className="arrow-nudge h-3.5 w-3.5 text-zinc-500 group-hover:text-[#ef233c]" />
                </div>
                <div className="mt-1.5 truncate font-display text-xs font-semibold text-white">
                  {topModel?.name || `${pulse.stats.toolsCount}+ Tracked`}
                </div>
                <div className="mt-0.5 font-mono-num text-[10px] text-zinc-400">
                  {topModel
                    ? `${formatCompactNumber(topModel.likes)} likes · ${formatCompactNumber(topModel.downloads)} dl`
                    : 'Live leaderboard'}
                </div>
              </button>

              <button
                type="button"
                onClick={() => onNavigate('huggingface')}
                className="glass-inset group rounded-xl p-3 text-left"
              >
                <div className="flex items-center justify-between">
                  <span className="type-label text-zinc-500">Hot HF Space</span>
                  <ArrowUpRight className="arrow-nudge h-3.5 w-3.5 text-zinc-500 group-hover:text-[#ef233c]" />
                </div>
                <div className="mt-1.5 truncate font-display text-xs font-semibold text-white">
                  {topSpace?.title || 'Trending Spaces'}
                </div>
                <div className="mt-0.5 font-mono-num text-[10px] text-zinc-400">
                  {topSpace
                    ? `${formatCompactNumber(topSpace.metricValue)} likes · ${hfSpacesCount} active`
                    : `${hfSpacesCount} indexed`}
                </div>
              </button>
            </div>

            {/* 5-Column Hairline KPI Ledger */}
            <div className="mt-4 grid grid-cols-5 divide-x divide-white/10 rounded-xl border border-white/10 bg-white/[0.02]">
              {kpis.map(({ id, label, value, icon: Icon }) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => onNavigate(id)}
                  className="group flex flex-col items-center justify-center px-1.5 py-3 text-center transition hover:bg-white/[0.05] active:scale-95"
                >
                  <Icon className="h-3.5 w-3.5 text-zinc-400 transition group-hover:text-[#ef233c]" />
                  <span className="mt-1.5 font-mono-num text-sm font-bold text-white sm:text-base">
                    {value}
                  </span>
                  <span className="mt-0.5 text-[9px] font-medium uppercase tracking-wider text-zinc-500 group-hover:text-zinc-300">
                    {label}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
