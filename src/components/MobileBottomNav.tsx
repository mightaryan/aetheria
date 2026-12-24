import { useState } from 'react';
import {
  Activity,
  Bookmark,
  Box,
  Compass,
  Cpu,
  Gift,
  GraduationCap,
  Home,
  LayoutGrid,
  Newspaper,
  RefreshCw,
  ShieldAlert,
  TrendingUp,
  Video,
  Wand2,
  X,
} from 'lucide-react';
import type { NavTab } from '../types/pulse';

interface MobileBottomNavProps {
  activeTab: NavTab;
  onTabChange: (tab: NavTab) => void;
  liveSources: number;
  totalSources: number;
  savedCount: number;
  autopilotEnabled: boolean;
  nextSyncInSec: number;
  isRefreshing: boolean;
  onToggleAutopilot: () => void;
  onRefresh: () => void;
  onOpenHealth: () => void;
}

const PRIMARY_DOCK_TABS: { id: NavTab; label: string; icon: typeof Home }[] = [
  { id: 'all', label: 'Pulse', icon: Home },
  { id: 'academy', label: 'Learn 3D', icon: GraduationCap },
  { id: 'tools', label: 'Tools', icon: Cpu },
  { id: 'toolkit', label: 'Prompts', icon: Compass },
];

const DRAWER_DESTINATIONS: { id: NavTab; label: string; accent: string; icon: typeof Newspaper }[] = [
  { id: 'news', label: 'AI News', accent: 'text-sky-300', icon: Newspaper },
  { id: 'videos', label: 'Shorts & Video', accent: 'text-fuchsia-300', icon: Video },
  { id: 'huggingface', label: 'Hugging Face', accent: 'text-amber-300', icon: Box },
  { id: 'market', label: 'AI Market', accent: 'text-emerald-300', icon: TrendingUp },
  { id: 'tricks', label: 'X & Tricks', accent: 'text-purple-300', icon: Wand2 },
  { id: 'offers', label: 'AI Offers', accent: 'text-pink-300', icon: Gift },
  { id: 'skeptic', label: 'Reality Check', accent: 'text-orange-300', icon: ShieldAlert },
  { id: 'saved', label: 'Saved Items', accent: 'text-indigo-300', icon: Bookmark },
];

export function MobileBottomNav({
  activeTab,
  onTabChange,
  liveSources,
  totalSources,
  savedCount,
  autopilotEnabled,
  nextSyncInSec,
  isRefreshing,
  onToggleAutopilot,
  onRefresh,
  onOpenHealth,
}: MobileBottomNavProps) {
  const [drawerOpen, setDrawerOpen] = useState(false);

  const isDrawerTabActive = DRAWER_DESTINATIONS.some((d) => d.id === activeTab);
  const mins = Math.floor(nextSyncInSec / 60);
  const secs = String(nextSyncInSec % 60).padStart(2, '0');

  const selectTab = (tab: NavTab) => {
    onTabChange(tab);
    setDrawerOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="md:hidden">
      {/* Bottom Sheet App Drawer */}
      {drawerOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end bg-black/65 backdrop-blur-sm"
          onClick={() => setDrawerOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-label="Explore App Sections"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full rounded-t-3xl border-t border-purple-400/35 bg-[#0c071b]/95 px-4 pt-3 pb-[calc(1rem+env(safe-area-inset-bottom))] shadow-[0_-20px_50px_rgba(0,0,0,0.85)] backdrop-blur-2xl"
          >
            {/* Sheet drag handle & title */}
            <div className="mx-auto mb-3 h-1 w-10 rounded-full bg-purple-400/40" />
            <div className="mb-3 flex items-center justify-between">
              <span className="font-display text-sm font-extrabold text-white">
                Explore Aetheria App
              </span>
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                className="glass-pill rounded-full p-1.5 text-slate-300"
                aria-label="Close explore drawer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Destination App Tiles */}
            <div className="grid grid-cols-2 gap-2">
              {DRAWER_DESTINATIONS.map(({ id, label, accent, icon: Icon }) => {
                const active = activeTab === id;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => selectTab(id)}
                    className={`flex items-center justify-between rounded-2xl border px-3 py-2.5 text-left transition active:scale-[0.98] ${
                      active
                        ? 'border-purple-400 bg-purple-500/25 text-white'
                        : 'border-purple-400/15 bg-white/[0.04] text-slate-200'
                    }`}
                  >
                    <span className="flex items-center gap-2 text-xs font-semibold">
                      <Icon className={`h-4 w-4 shrink-0 ${accent}`} />
                      <span>{label}</span>
                    </span>
                    {id === 'saved' && savedCount > 0 && (
                      <span className="rounded-full bg-purple-500/30 px-1.5 py-0.5 font-mono-num text-[10px] font-bold text-purple-100">
                        {savedCount}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            {/* Compact System Status Row */}
            <div className="mt-3 flex items-center justify-between gap-2 rounded-2xl border border-purple-400/20 bg-white/[0.03] px-3 py-2.5">
              <button
                type="button"
                onClick={() => {
                  setDrawerOpen(false);
                  onOpenHealth();
                }}
                className="flex items-center gap-1.5 text-[11px] font-semibold text-emerald-300"
              >
                <Activity className="h-3.5 w-3.5" />
                <span>
                  {liveSources}/{totalSources} Feeds Live
                </span>
              </button>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={onToggleAutopilot}
                  className={`rounded-xl px-2.5 py-1 font-mono-num text-[10px] font-bold ${
                    autopilotEnabled
                      ? 'bg-emerald-500/20 text-emerald-200'
                      : 'bg-white/10 text-slate-400'
                  }`}
                >
                  {autopilotEnabled ? `Auto ${mins}:${secs}` : 'Auto Off'}
                </button>
                <button
                  type="button"
                  onClick={onRefresh}
                  disabled={isRefreshing}
                  className="purple-accent-btn inline-flex items-center gap-1 rounded-xl px-2.5 py-1 text-[10px] font-bold disabled:opacity-60"
                >
                  <RefreshCw className={`h-3 w-3 ${isRefreshing ? 'animate-spin' : ''}`} />
                  Sync
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Fixed Native Bottom Tab Bar */}
      <nav
        aria-label="Mobile bottom navigation"
        className="fixed inset-x-0 bottom-0 z-40 border-t border-purple-400/25 bg-[#080515]/92 px-2 pt-1.5 pb-[calc(0.4rem+env(safe-area-inset-bottom))] shadow-[0_-12px_36px_rgba(0,0,0,0.75)] backdrop-blur-2xl"
      >
        <div className="mx-auto grid max-w-md grid-cols-5 items-center gap-1">
          {PRIMARY_DOCK_TABS.map(({ id, label, icon: Icon }) => {
            const active = activeTab === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => selectTab(id)}
                className={`relative flex flex-col items-center justify-center gap-0.5 rounded-2xl py-1.5 transition active:scale-95 ${
                  active ? 'text-white' : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {active && (
                  <span className="absolute -top-1.5 h-0.5 w-6 rounded-full bg-gradient-to-r from-violet-400 to-fuchsia-400 shadow-[0_0_10px_rgba(192,132,252,0.9)]" />
                )}
                <Icon
                  className={`h-4 w-4 ${active ? 'text-purple-300 drop-shadow-[0_0_8px_rgba(168,85,247,0.7)]' : ''}`}
                />
                <span className="text-[10px] font-semibold tracking-tight">{label}</span>
              </button>
            );
          })}

          <button
            type="button"
            onClick={() => setDrawerOpen((v) => !v)}
            className={`relative flex flex-col items-center justify-center gap-0.5 rounded-2xl py-1.5 transition active:scale-95 ${
              drawerOpen || isDrawerTabActive
                ? 'text-white'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            {isDrawerTabActive && (
              <span className="absolute -top-1.5 h-0.5 w-6 rounded-full bg-gradient-to-r from-violet-400 to-fuchsia-400" />
            )}
            <LayoutGrid
              className={`h-4 w-4 ${drawerOpen || isDrawerTabActive ? 'text-fuchsia-300' : ''}`}
            />
            <span className="text-[10px] font-semibold tracking-tight">Explore</span>
          </button>
        </div>
      </nav>
    </div>
  );
}
