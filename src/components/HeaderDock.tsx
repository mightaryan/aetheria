import { type RefObject, useState } from 'react';
import {
  Activity,
  Bookmark,
  Box,
  Compass,
  Cpu,
  Gift,
  GraduationCap,
  Layers,
  Newspaper,
  RefreshCw,
  Search,
  ShieldAlert,
  TrendingUp,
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
  { id: 'all', label: 'All Pulse', icon: Layers },
  { id: 'academy', label: 'Learn AI 3D', icon: GraduationCap },
  { id: 'toolkit', label: 'AI Finder', icon: Compass },
  { id: 'tools', label: 'AI Tools', icon: Cpu },
  { id: 'huggingface', label: 'Hugging Face', icon: Box },
  { id: 'tricks', label: 'X & Tricks', icon: Wand2 },
  { id: 'market', label: 'AI Market', icon: TrendingUp },
  { id: 'skeptic', label: 'Reality Check', icon: ShieldAlert },
  { id: 'news', label: 'AI News', icon: Newspaper },
  { id: 'offers', label: 'AI Offers', icon: Gift },
  { id: 'videos', label: 'Shorts & Video', icon: Video },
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
      <div className="glass-surface-strong rounded-b-2xl border-t-0 px-3 py-2 md:rounded-2xl md:border-t md:px-4 md:py-2">
        <div className="flex flex-wrap items-center justify-between gap-2 md:flex-nowrap md:gap-2.5">
          {/* Brand */}
          <button
            type="button"
            onClick={() => {
              onClearSearch();
              onTabChange('all');
            }}
            className="flex min-w-0 items-center gap-2 text-left transition-opacity hover:opacity-90 sm:gap-2.5"
          >
            <div className="h-8 w-8 shrink-0 overflow-hidden rounded-xl border border-purple-400/55 bg-[#090616] shadow-lg shadow-purple-600/40 sm:h-9 sm:w-9">
              <img
                src="/images/mascot-fox.jpg"
                alt="Aetheria Mascot"
                className="h-full w-full object-cover"
              />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5 sm:gap-2">
                <span className="font-display text-sm font-extrabold tracking-tight text-white sm:text-base xl:text-lg">
                  Aetheria
                </span>
                <span className="hidden rounded-full border border-purple-400/35 bg-purple-500/20 px-2 py-0.5 font-mono-num text-[10px] font-bold uppercase tracking-wider text-purple-200 sm:inline-block">
                  AI Pulse
                </span>
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-1.5 py-0.5 font-mono-num text-[10px] font-bold text-emerald-300 md:hidden">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                  {liveSources}
                </span>
              </div>
              <p className="hidden truncate text-[10px] font-medium text-slate-400 2xl:block">
                {toolsCount}+ Tools · Hugging Face · Market · News · Offers · YouTube
              </p>
            </div>
          </button>

          {/* Search Input — always inline on md+, toggleable compact drawer on mobile */}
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
              <Search className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-purple-300 sm:left-3.5" />
              <input
                ref={searchInputRef}
                type="text"
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder="Search tools, 3D academy, news..."
                className="glass-inset w-full rounded-xl py-2 pr-8 pl-9 text-base text-white placeholder-slate-400 outline-none transition focus:border-purple-400 focus:ring-4 focus:ring-purple-500/20 sm:py-1.5 sm:pr-8 sm:pl-9 sm:text-xs"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={onClearSearch}
                  aria-label="Clear search"
                  className="absolute top-1/2 right-2 -translate-y-1/2 rounded-full p-1 text-slate-400 hover:bg-purple-500/20 hover:text-purple-200"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
            <button
              type="submit"
              className="purple-accent-btn shrink-0 rounded-xl px-3.5 py-2 text-xs font-semibold sm:py-1.5"
            >
              <span className="hidden sm:inline">Live </span>Search
            </button>
          </form>

          {/* Actions: minimalist icons on mobile, compact single-line status pills on md+ */}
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
              className={`glass-pill flex h-8 w-8 items-center justify-center rounded-xl transition md:hidden ${
                showSearchForm ? 'border-purple-400/60 bg-purple-500/20 text-white' : 'text-slate-200'
              }`}
            >
              {showSearchForm && !searchQuery ? (
                <X className="h-4 w-4" />
              ) : (
                <Search className="h-4 w-4 text-purple-200" />
              )}
            </button>

            <button
              type="button"
              onClick={onOpenHealth}
              className="glass-pill hidden items-center gap-1.5 rounded-xl px-2.5 py-1.5 text-[11px] font-semibold text-slate-200 transition hover:border-purple-400/50 hover:text-white md:flex"
              title="Inspect live feed status and latency"
            >
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-400" />
              </span>
              <Activity className="h-3.5 w-3.5 text-purple-300" />
              <span className="font-mono-num">
                {liveSources}/{totalSources} Live
              </span>
            </button>

            <button
              type="button"
              onClick={onToggleAutopilot}
              title={autopilotEnabled ? 'Autopilot ON: auto-syncs every 2 min, on focus & reconnect' : 'Autopilot paused — click to resume'}
              className={`glass-pill hidden items-center gap-1.5 rounded-xl px-2.5 py-1.5 text-[11px] font-semibold transition md:flex ${
                autopilotEnabled
                  ? 'border-emerald-400/35 text-emerald-200 hover:border-emerald-400/60'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <span
                className={`h-2 w-2 rounded-full ${
                  autopilotEnabled ? 'animate-pulse bg-emerald-400' : 'bg-slate-500'
                }`}
              />
              <span className="font-mono-num">
                {autopilotEnabled ? `Autopilot ${mins}:${secs}` : 'Autopilot Off'}
              </span>
            </button>

            <button
              type="button"
              onClick={onRefresh}
              disabled={isRefreshing}
              className="glass-pill flex h-8 w-8 items-center justify-center rounded-xl text-purple-200 transition hover:border-purple-400/50 hover:text-white disabled:opacity-60 md:h-auto md:w-auto md:gap-1.5 md:px-2.5 md:py-1.5 md:text-[11px] md:font-semibold"
              title="Manual sync now"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${isRefreshing ? 'animate-spin' : ''}`} />
              <span className="hidden xl:inline">{isRefreshing ? 'Syncing…' : 'Sync'}</span>
            </button>
          </div>
        </div>

        {/* Navigation Pills — single compact desktop rail, hidden on mobile */}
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
                className={`flex shrink-0 items-center gap-1 rounded-xl px-2 py-1 text-[11px] font-semibold transition active:scale-95 xl:px-2.5 2xl:gap-1.5 2xl:px-3 2xl:text-xs ${
                  active
                    ? 'purple-accent-btn'
                    : 'border border-purple-400/20 bg-white/5 text-slate-300 hover:border-purple-300/60 hover:bg-purple-500/20 hover:text-white hover:shadow-[0_0_18px_rgba(168,85,247,0.35)]'
                }`}
              >
                <Icon className="h-3 w-3 xl:h-3.5 xl:w-3.5" />
                <span>{label}</span>
                {id === 'tools' && toolsCount > 0 && (
                  <span
                    className={`ml-0.5 rounded-full px-1.5 font-mono-num text-[10px] ${
                      active ? 'bg-white/20 text-white' : 'bg-purple-500/25 text-purple-200'
                    }`}
                  >
                    {toolsCount}
                  </span>
                )}
                {id === 'saved' && savedCount > 0 && (
                  <span
                    className={`ml-0.5 rounded-full px-1.5 font-mono-num text-[10px] ${
                      active ? 'bg-white/20 text-white' : 'bg-purple-500/25 text-purple-200'
                    }`}
                  >
                    {savedCount}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </div>
    </header>
  );
}
