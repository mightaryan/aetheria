import { type RefObject } from 'react';
import {
  Activity,
  Bookmark,
  Box,
  Compass,
  Cpu,
  Gift,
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
  const mins = Math.floor(nextSyncInSec / 60);
  const secs = String(nextSyncInSec % 60).padStart(2, '0');
  return (
    <header className="sticky top-2.5 z-40 mx-auto max-w-7xl px-4 sm:px-6">
      <div className="glass-surface-strong rounded-[26px] px-4 py-2.5 sm:px-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          {/* Brand */}
          <button
            type="button"
            onClick={() => {
              onClearSearch();
              onTabChange('all');
            }}
            className="flex items-center gap-3 text-left transition-opacity hover:opacity-90"
          >
            <div className="h-10 w-10 overflow-hidden rounded-2xl border border-purple-400/55 bg-[#090616] shadow-lg shadow-purple-600/40">
              <img
                src="/images/mascot-fox.jpg"
                alt="Aetheria Mascot"
                className="h-full w-full object-cover"
              />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-display text-base font-extrabold tracking-tight text-white sm:text-lg">
                  Aetheria
                </span>
                <span className="rounded-full border border-purple-400/35 bg-purple-500/20 px-2 py-0.5 font-mono-num text-[10px] font-bold uppercase tracking-wider text-purple-200">
                  AI Pulse
                </span>
              </div>
              <p className="hidden text-[11px] font-medium text-slate-400 sm:block">
                {toolsCount}+ Tools · Hugging Face · Market · News · Offers · YouTube
              </p>
            </div>
          </button>

          {/* Search Input */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              onSubmitSearch();
            }}
            className="order-3 flex w-full items-center gap-2 lg:order-2 lg:w-auto lg:min-w-[330px] lg:flex-1 lg:max-w-md"
          >
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-purple-300" />
              <input
                ref={searchInputRef}
                type="text"
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder="Search AI tools, news, videos... ( / )"
                className="glass-inset w-full rounded-2xl py-2.5 pr-9 pl-10 text-sm text-white placeholder-slate-400 outline-none transition focus:border-purple-400 focus:ring-4 focus:ring-purple-500/20"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={onClearSearch}
                  aria-label="Clear search"
                  className="absolute top-1/2 right-2.5 -translate-y-1/2 rounded-full p-1 text-slate-400 hover:bg-purple-500/20 hover:text-purple-200"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
            <button
              type="submit"
              className="purple-accent-btn shrink-0 rounded-2xl px-4 py-2.5 text-xs font-semibold"
            >
              Live Search
            </button>
          </form>

          {/* Live Health & Sync Actions */}
          <div className="order-2 flex items-center gap-2 lg:order-3">
            <button
              type="button"
              onClick={onOpenHealth}
              className="glass-pill flex items-center gap-2 rounded-2xl px-3 py-2 text-xs font-semibold text-slate-200 transition hover:border-purple-400/50 hover:text-white"
              title="Inspect live feed status and latency"
            >
              <span className="relative flex h-2.5 w-2.5">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-emerald-400" />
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
              className={`glass-pill flex items-center gap-1.5 rounded-2xl px-3 py-2 text-xs font-semibold transition ${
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
              className="glass-pill flex items-center gap-1.5 rounded-2xl px-3 py-2 text-xs font-semibold text-purple-200 transition hover:border-purple-400/50 hover:text-white disabled:opacity-60"
              title="Manual sync now"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${isRefreshing ? 'animate-spin' : ''}`} />
              <span className="hidden xl:inline">{isRefreshing ? 'Syncing…' : 'Sync'}</span>
            </button>
          </div>
        </div>

        {/* Navigation Pills */}
        <nav
          aria-label="Primary sections"
          className="mt-3 flex flex-wrap items-center gap-1.5 pb-0.5"
        >
          {TABS.map(({ id, label, icon: Icon }) => {
            const active = activeTab === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => onTabChange(id)}
                className={`flex shrink-0 items-center gap-1.5 rounded-2xl px-3.5 py-1.5 text-xs font-semibold transition active:scale-95 ${
                  active
                    ? 'purple-accent-btn'
                    : 'border border-purple-400/20 bg-white/5 text-slate-300 hover:border-purple-300/60 hover:bg-purple-500/20 hover:text-white hover:shadow-[0_0_18px_rgba(168,85,247,0.35)]'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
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
