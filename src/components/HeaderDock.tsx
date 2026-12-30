import { type RefObject, useState } from 'react';
import {
  Activity,
  Bookmark,
  Box,
  Compass,
  Cpu,
  DollarSign,
  Gift,
  GraduationCap,
  Layers,
  Newspaper,
  RefreshCw,
  Search,
  ShieldAlert,
  TrendingUp,
  Trophy,
  Video,
  Wand2,
  X,
} from 'lucide-react';
import type { NavTab } from '../types/pulse';

interface HeaderDockProps {
  activeTab: NavTab;
  onTabChange: (tab: NavTab) => void;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  searchInputRef?: RefObject<HTMLInputElement | null>;
  onSubmitSearch: () => void;
  onClearSearch: () => void;
  onRefresh: () => void;
  isRefreshing: boolean;
  liveSources: number;
  totalSources: number;
  toolsCount: number;
  savedCount: number;
  autopilotEnabled: boolean;
  nextSyncInSec: number;
  onToggleAutopilot: () => void;
  onOpenHealth: () => void;
}

const TABS: { id: NavTab; label: string; icon: typeof Layers }[] = [
  { id: 'all', label: 'Pulse', icon: Layers },
  { id: 'academy', label: 'Learn 3D', icon: GraduationCap },
  { id: 'toolkit', label: 'Finder', icon: Compass },
  { id: 'tools', label: 'Tools', icon: Cpu },
  { id: 'huggingface', label: 'HF Hub', icon: Box },
  { id: 'benchmarks', label: 'Benchmarks', icon: Trophy },
  { id: 'pricing', label: 'Prices', icon: DollarSign },
  { id: 'tricks', label: 'X & Tricks', icon: Wand2 },
  { id: 'market', label: 'Market', icon: TrendingUp },
  { id: 'skeptic', label: 'Reality', icon: ShieldAlert },
  { id: 'news', label: 'News', icon: Newspaper },
  { id: 'offers', label: 'Offers', icon: Gift },
  { id: 'videos', label: 'Videos', icon: Video },
  { id: 'saved', label: 'Saved', icon: Bookmark },
];

export function HeaderDock({
  activeTab,
  onTabChange,
  searchQuery,
  onSearchChange,
  searchInputRef,
  onSubmitSearch,
  onClearSearch,
  onRefresh,
  isRefreshing,
  liveSources,
  totalSources,
  toolsCount,
  savedCount,
  autopilotEnabled,
  nextSyncInSec,
  onToggleAutopilot,
  onOpenHealth,
}: HeaderDockProps) {
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);
  const mins = Math.floor(nextSyncInSec / 60);
  const secs = String(nextSyncInSec % 60).padStart(2, '0');
  const showSearchForm = mobileSearchOpen || Boolean(searchQuery);

  return (
    <header className="sticky top-0 z-40 mx-auto max-w-[1720px] px-0 sm:px-5 lg:px-6 md:top-2">
      <div className="glass-surface-strong relative overflow-hidden rounded-b-2xl border-t-0 px-3 py-2 md:rounded-2xl md:border-t md:px-4 md:py-2">
        <div className="flex flex-wrap items-center justify-between gap-2 md:flex-nowrap md:gap-3">
          {/* Brand Wordmark */}
          <button
            type="button"
            onClick={() => {
              onClearSearch();
              onTabChange('all');
            }}
            className="group flex min-w-0 items-center gap-2.5 text-left transition active:scale-[0.98]"
          >
            <div className="clay-pill relative flex h-8 w-8 shrink-0 items-center justify-center rounded-xl sm:h-9 sm:w-9">
              <span className="font-display text-sm font-bold text-white">A</span>
              <span
                className="absolute right-1 bottom-1 h-1.5 w-1.5 rounded-full bg-[#ef233c] transition group-hover:scale-125"
                aria-hidden="true"
              />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span className="font-display text-sm font-bold tracking-[0.04em] text-white uppercase sm:text-[15px]">
                  Aetheria
                </span>
                <span className="hidden rounded border border-white/15 bg-white/[0.05] px-1.5 py-0.5 font-mono-num text-[9px] font-semibold uppercase tracking-[0.14em] text-zinc-300 sm:inline-block">
                  Pulse
                </span>
                <span className="inline-flex items-center gap-1 rounded border border-white/12 bg-white/[0.05] px-1.5 py-0.5 font-mono-num text-[10px] font-semibold text-zinc-200 md:hidden">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#ef233c]" />
                  {liveSources}
                </span>
              </div>
              <p className="hidden truncate font-mono-num text-[10px] text-zinc-500 2xl:block">
                {toolsCount}+ Tools · Models · News · Academy
              </p>
            </div>
          </button>

          {/* Search Input */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              onSubmitSearch();
            }}
            className={`order-3 w-full items-center gap-1.5 md:order-2 md:flex md:w-auto md:min-w-[240px] md:flex-1 md:max-w-sm xl:max-w-md ${
              showSearchForm ? 'flex pt-1 md:pt-0' : 'hidden md:flex'
            }`}
          >
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-zinc-400" />
              <input
                ref={searchInputRef}
                type="text"
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder="Search tools, 3D academy, news..."
                className="glass-inset w-full rounded-xl py-2 pr-8 pl-9 text-base text-white placeholder-zinc-500 outline-none transition focus:border-white/35 sm:py-1.5 sm:text-xs"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={onClearSearch}
                  aria-label="Clear search"
                  className="absolute top-1/2 right-2 -translate-y-1/2 rounded-full p-1 text-zinc-400 hover:bg-white/10 hover:text-white"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
            <button
              type="submit"
              className="crimson-accent-btn shrink-0 rounded-xl px-3.5 py-2 text-xs font-semibold sm:py-1.5"
            >
              <span className="hidden sm:inline">Live </span>Search
            </button>
          </form>

          {/* Status & Sync Actions */}
          <div className="order-2 flex shrink-0 items-center gap-1.5 md:order-3">
            <button
              type="button"
              onClick={() => {
                setMobileSearchOpen((prev) => {
                  const next = !prev;
                  if (next) {
                    window.setTimeout(() => searchInputRef?.current?.focus(), 60);
                  }
                  return next;
                });
              }}
              aria-label="Toggle search bar"
              className={`glass-pill flex h-8 w-8 items-center justify-center rounded-xl md:hidden ${
                showSearchForm ? 'border-white/40 text-white' : 'text-zinc-300'
              }`}
            >
              {showSearchForm && !searchQuery ? (
                <X className="h-4 w-4" />
              ) : (
                <Search className="h-4 w-4" />
              )}
            </button>

            <button
              type="button"
              onClick={onOpenHealth}
              className="glass-pill hidden items-center gap-1.5 rounded-xl px-2.5 py-1.5 text-[11px] font-medium text-zinc-200 hover:text-white md:flex"
              title="Inspect live feed status and latency"
            >
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#ef233c] opacity-75" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-[#ef233c]" />
              </span>
              <Activity className="h-3.5 w-3.5 text-zinc-400" />
              <span className="font-mono-num">
                {liveSources}/{totalSources} Live
              </span>
            </button>

            <button
              type="button"
              onClick={onToggleAutopilot}
              title={
                autopilotEnabled
                  ? 'Autopilot ON: auto-syncs every 2 min, on focus & reconnect'
                  : 'Autopilot paused — click to resume'
              }
              className={`glass-pill hidden items-center gap-1.5 rounded-xl px-2.5 py-1.5 text-[11px] font-medium md:flex ${
                autopilotEnabled ? 'text-zinc-200' : 'text-zinc-500 hover:text-zinc-200'
              }`}
            >
              <span
                className={`h-1.5 w-1.5 rounded-full ${
                  autopilotEnabled ? 'bg-zinc-200' : 'bg-zinc-600'
                }`}
              />
              <span className="font-mono-num">
                {autopilotEnabled ? `Auto ${mins}:${secs}` : 'Auto Off'}
              </span>
            </button>

            <button
              type="button"
              onClick={onRefresh}
              disabled={isRefreshing}
              className="glass-pill flex h-8 w-8 items-center justify-center rounded-xl text-zinc-200 hover:text-white disabled:opacity-60 md:h-auto md:w-auto md:gap-1.5 md:px-2.5 md:py-1.5 md:text-[11px] md:font-medium"
              title="Manual sync now"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${isRefreshing ? 'animate-spin' : ''}`} />
              <span className="hidden xl:inline">{isRefreshing ? 'Syncing…' : 'Sync'}</span>
            </button>
          </div>
        </div>

        {/* Single-Row Desktop Navigation Tabs with Crimson Active Indicator */}
        <nav
          aria-label="Primary sections"
          className="no-scrollbar mt-2 hidden flex-nowrap items-center gap-1 overflow-x-auto pb-0.5 md:flex"
        >
          {TABS.map(({ id, label, icon: Icon }) => {
            const active = activeTab === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => onTabChange(id)}
                className={`group relative flex shrink-0 items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-medium transition active:scale-[0.97] xl:px-2.5 2xl:gap-1.5 2xl:px-3 2xl:text-xs ${
                  active
                    ? 'border border-white/22 bg-white/[0.09] text-white'
                    : 'border border-transparent text-zinc-400 hover:border-white/12 hover:bg-white/[0.04] hover:text-zinc-100'
                }`}
              >
                <Icon
                  className={`h-3 w-3 transition xl:h-3.5 xl:w-3.5 ${
                    active ? 'text-[#ef233c]' : 'text-zinc-500 group-hover:text-zinc-200'
                  }`}
                />
                <span>{label}</span>
                {id === 'tools' && toolsCount > 0 && (
                  <span className="ml-0.5 rounded bg-white/[0.08] px-1 font-mono-num text-[10px] text-zinc-300">
                    {toolsCount}
                  </span>
                )}
                {id === 'saved' && savedCount > 0 && (
                  <span className="ml-0.5 rounded bg-[#ef233c]/20 px-1 font-mono-num text-[10px] text-[#ff7083]">
                    {savedCount}
                  </span>
                )}
                {active && (
                  <span
                    className="absolute inset-x-2 -bottom-0.5 h-[2px] rounded-full bg-[#ef233c]"
                    aria-hidden="true"
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Scroll-Linked Crimson Page Progress Hairline */}
        <div
          className="scroll-page-rail pointer-events-none absolute inset-x-0 bottom-0 h-[2px] bg-gradient-to-r from-[#c8192e] via-[#ef233c] to-zinc-200"
          aria-hidden="true"
        />
      </div>
    </header>
  );
}
