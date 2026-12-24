import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react';
import {
  BookOpen,
  Box,
  Compass,
  Cpu,
  Gift,
  GraduationCap,
  Newspaper,
  ShieldAlert,
  Shuffle,
  Sparkles,
  TrendingUp,
  Video,
  Zap,
} from 'lucide-react';
import { AcademyCompactBanner } from './components/AcademyCompactBanner';
import { AmbientPrismCanvas } from './components/AmbientPrismCanvas';
import { CuteBuddyDock } from './components/CuteBuddyDock';
import { DailyBriefModal } from './components/DailyBriefModal';
import { GlassCard3D } from './components/GlassCard3D';
import { HeaderDock } from './components/HeaderDock';
import { HeroCrystal3D } from './components/HeroCrystal3D';
import { HomeHighlightHub } from './components/HomeHighlightHub';
import { HuggingFaceHubSection } from './components/HuggingFaceHubSection';
import { LogoEcosystemStrip } from './components/LogoEcosystemStrip';
import { MarketSection } from './components/MarketSection';
import { MarketTicker } from './components/MarketTicker';
import { MascotShowcaseStrip } from './components/MascotShowcaseStrip';
import { MobileBottomNav } from './components/MobileBottomNav';
import {
  type InspectPayload,
  QuickInspectModal,
  SourceHealthModal,
  VideoTheatreModal,
} from './components/Modals';
import { NewsSection } from './components/NewsSection';
import { OffersSection } from './components/OffersSection';
import { OneStopAiToolkit } from './components/OneStopAiToolkit';
import { SavedSection } from './components/SavedSection';
import { SkepticSection } from './components/SkepticSection';
import { ToolsSection } from './components/ToolsSection';
import { TricksSocialSection } from './components/TricksSocialSection';
import { VideosSection } from './components/VideosSection';

const AcademySection = lazy(() =>
  import('./components/AcademySection').then((m) => ({ default: m.AcademySection }))
);
const SearchResultsView = lazy(() =>
  import('./components/SearchResultsView').then((m) => ({ default: m.SearchResultsView }))
);
import type {
  AiVideoItem,
  NavTab,
  PulseOverview,
  SavedBookmark,
  SearchResponse,
} from './types/pulse';
import { formatRelativeTime } from './utils/format';

const BOOKMARKS_KEY = 'aetheria-ai-pulse-bookmarks-v1';
const PULSE_CACHE_KEY = 'aetheria-ai-pulse-snapshot-v2';
const AUTOPILOT_INTERVAL_SEC = 120;

export default function App() {
  const [pulse, setPulse] = useState<PulseOverview | null>(() => {
    try {
      const raw = localStorage.getItem(PULSE_CACHE_KEY);
      return raw ? (JSON.parse(raw) as PulseOverview) : null;
    } catch {
      return null;
    }
  });
  const [loading, setLoading] = useState(() => pulse === null);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [autopilotEnabled, setAutopilotEnabled] = useState(true);
  const [nextSyncInSec, setNextSyncInSec] = useState(AUTOPILOT_INTERVAL_SEC);
  const retryCountRef = useRef(0);
  const lastSyncMsRef = useRef(0);

  const [activeTab, setActiveTab] = useState<NavTab>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [activeSearchQuery, setActiveSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<SearchResponse | null>(null);
  const [isSearching, setIsSearching] = useState(false);

  const [playingVideo, setPlayingVideo] = useState<AiVideoItem | null>(null);
  const [inspectItem, setInspectItem] = useState<InspectPayload | null>(null);
  const [pendingStoryId, setPendingStoryId] = useState<string | null>(null);
  const [briefOpen, setBriefOpen] = useState(false);
  const [healthOpen, setHealthOpen] = useState(false);
  const [kawaiiBoost, setKawaiiBoost] = useState(false);
  const searchInputRef = useRef<HTMLInputElement | null>(null);

  // Always start cleanly at the top when switching primary tabs
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [activeTab]);

  // Reflexive keyboard shortcuts: "/" focuses search, "Escape" closes modals
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setInspectItem(null);
        setPlayingVideo(null);
        setHealthOpen(false);
        setBriefOpen(false);
      } else if (
        e.key === '/' &&
        document.activeElement?.tagName !== 'INPUT' &&
        document.activeElement?.tagName !== 'TEXTAREA'
      ) {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const [bookmarks, setBookmarks] = useState<SavedBookmark[]>(() => {
    try {
      const raw = localStorage.getItem(BOOKMARKS_KEY);
      return raw ? (JSON.parse(raw) as SavedBookmark[]) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(BOOKMARKS_KEY, JSON.stringify(bookmarks));
    } catch {
      // ignore storage quota errors
    }
  }, [bookmarks]);

  const loadPulse = useCallback(async (force = false, silent = false) => {
    if (force || !silent) setIsRefreshing(true);

    try {
      setError(null);
      const res = await fetch(`/api/overview${force ? '?refresh=1' : ''}`, {
        cache: 'no-cache',
      });
      if (!res.ok) throw new Error(`API returned ${res.status}`);
      const json = (await res.json()) as PulseOverview;
      setPulse(json);
      retryCountRef.current = 0;
      lastSyncMsRef.current = Date.now();
      setNextSyncInSec(AUTOPILOT_INTERVAL_SEC);
      try {
        localStorage.setItem(PULSE_CACHE_KEY, JSON.stringify(json));
      } catch {
        // ignore storage quota errors
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to reach AI pulse aggregator');
      // Autopilot self-healing retry backoff (3s, 6s, 12s)
      const attempt = retryCountRef.current;
      if (attempt < 4) {
        retryCountRef.current += 1;
        const delaySec = Math.min(15, 3 * Math.pow(2, attempt));
        setNextSyncInSec(delaySec);
        setTimeout(() => {
          void loadPulse(false, true);
        }, delaySec * 1000);
      }
    } finally {
      setLoading(false);
      setIsRefreshing(false);
    }
  }, []);

  // Initial zero-click sync on boot
  useEffect(() => {
    void loadPulse(false, Boolean(pulse));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Autopilot 1-second ticker + auto-sync every 2 minutes + visibility/online triggers
  useEffect(() => {
    if (!autopilotEnabled) return undefined;

    const timer = setInterval(() => {
      setNextSyncInSec((prev) => {
        if (prev <= 1) {
          void loadPulse(false, true);
          return AUTOPILOT_INTERVAL_SEC;
        }
        return prev - 1;
      });
    }, 1000);

    const onVisibilityOrOnline = () => {
      if (document.visibilityState === 'visible' && Date.now() - lastSyncMsRef.current > 60_000) {
        void loadPulse(false, true);
      }
    };

    window.addEventListener('online', onVisibilityOrOnline);
    document.addEventListener('visibilitychange', onVisibilityOrOnline);

    return () => {
      clearInterval(timer);
      window.removeEventListener('online', onVisibilityOrOnline);
      document.removeEventListener('visibilitychange', onVisibilityOrOnline);
    };
  }, [autopilotEnabled, loadPulse]);

  const handleSubmitSearch = async (overrideQuery?: string) => {
    const q = (overrideQuery ?? searchQuery).trim();
    if (overrideQuery !== undefined) setSearchQuery(overrideQuery);
    if (!q) {
      setActiveSearchQuery('');
      setSearchResults(null);
      return;
    }
    setActiveSearchQuery(q);
    setIsSearching(true);
    try {
      const res = await fetch(`/api/search?q=${encodeURIComponent(q)}`);
      if (!res.ok) throw new Error('Search request failed');
      const data = (await res.json()) as SearchResponse;
      setSearchResults(data);
    } catch {
      setSearchResults({
        query: q,
        localMatches: { tools: [], news: [], videos: [], offers: [], models: [] },
        liveApiMatches: [],
      });
    } finally {
      setIsSearching(false);
    }
  };

  const handleSurpriseDiscovery = () => {
    if (!pulse) return;
    const pool = [...pulse.tools, ...pulse.news];
    if (pool.length === 0) return;
    const pick = pool[Math.floor(Math.random() * pool.length)];
    setInspectItem({
      title: pick.title,
      summary: pick.summary,
      url: pick.url,
      source: pick.source,
      author: pick.author,
      publishedAt: pick.publishedAt,
      tags: pick.tags,
    });
  };

  const clearSearch = () => {
    setSearchQuery('');
    setActiveSearchQuery('');
    setSearchResults(null);
  };

  const isSaved = useCallback(
    (id: string) => bookmarks.some((b) => b.id === id),
    [bookmarks]
  );

  const toggleSave = useCallback((item: Omit<SavedBookmark, 'savedAt'>) => {
    setBookmarks((prev) => {
      if (prev.some((b) => b.id === item.id)) {
        return prev.filter((b) => b.id !== item.id);
      }
      return [{ ...item, savedAt: new Date().toISOString() }, ...prev];
    });
  }, []);

  const leadHeadline = pulse?.news?.[0];
  const hfSpaces = pulse?.huggingface?.spaces ?? [];
  const hfModels = pulse?.huggingface?.models ?? pulse?.market.topModels ?? [];
  const hfDatasets = pulse?.huggingface?.datasets ?? [];
  const skepticSignals = pulse?.skepticSignals ?? [];
  const curatedTricks = pulse?.tricksAndSocial?.curatedTricks ?? [];
  const liveSocialPosts = pulse?.tricksAndSocial?.liveSocialPosts ?? [];
  const xSearchTopics = pulse?.tricksAndSocial?.xSearchTopics ?? [];

  return (
    <div className={`relative min-h-screen pb-16 ${kawaiiBoost ? 'kawaii-mode' : ''}`}>
      <AmbientPrismCanvas kawaiiBoost={kawaiiBoost} />

      <HeaderDock
        activeTab={activeTab}
        onTabChange={(tab) => {
          clearSearch();
          setActiveTab(tab);
        }}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        searchInputRef={searchInputRef}
        onSubmitSearch={handleSubmitSearch}
        onClearSearch={clearSearch}
        onRefresh={() => loadPulse(true)}
        isRefreshing={isRefreshing}
        liveSources={pulse?.stats.liveSources ?? 0}
        totalSources={pulse?.stats.totalSources ?? 43}
        toolsCount={pulse?.stats.toolsCount ?? 0}
        savedCount={bookmarks.length}
        autopilotEnabled={autopilotEnabled}
        nextSyncInSec={nextSyncInSec}
        onToggleAutopilot={() => setAutopilotEnabled((v) => !v)}
        onOpenHealth={() => setHealthOpen(true)}
      />

      {pulse?.ticker && <MarketTicker items={pulse.ticker} onSelectInspect={setInspectItem} />}

      <main className="mx-auto mt-3 max-w-7xl space-y-6 px-3 sm:mt-6 sm:space-y-12 sm:px-6">
        {/* Loading Skeleton */}
        {loading && !pulse && (
          <GlassCard3D className="p-8" strong>
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <div className="mb-4 h-12 w-12 animate-spin rounded-full border-4 border-purple-500/30 border-t-purple-400" />
              <h2 className="font-display text-xl font-extrabold text-white">
                Syncing Dark-Matrix AI Ecosystem…
              </h2>
              <p className="mt-1 text-xs text-slate-400">
                Aggregating 200+ AI tools, Hugging Face Spaces &amp; Models, GitHub, Hacker News, arXiv &amp; YouTube AI
              </p>
            </div>
          </GlassCard3D>
        )}

        {/* Error Banner */}
        {error && !pulse && (
          <GlassCard3D className="border-rose-500/40 p-8 text-center" strong>
            <h2 className="font-display text-lg font-bold text-rose-300">Autopilot Reconnecting…</h2>
            <p className="mt-1 text-xs text-slate-300">
              {error} · Automatic retry in {nextSyncInSec}s
            </p>
            <button
              type="button"
              onClick={() => void loadPulse(true)}
              className="purple-accent-btn mt-4 rounded-2xl px-5 py-2 text-xs font-semibold"
            >
              Reconnect Now
            </button>
          </GlassCard3D>
        )}

        {pulse && (
          <>
            {activeSearchQuery ? (
              <Suspense
                fallback={
                  <GlassCard3D className="p-8 text-center text-xs text-purple-200" strong>
                    Loading Search &amp; 95-module Curriculum Index…
                  </GlassCard3D>
                }
              >
                <SearchResultsView
                  query={activeSearchQuery}
                  results={searchResults}
                  isSearching={isSearching}
                  onSelectInspect={setInspectItem}
                  onOpenStory={(storyId) => {
                    clearSearch();
                    setPendingStoryId(storyId);
                    setActiveTab('academy');
                  }}
                  onClear={clearSearch}
                />
              </Suspense>
            ) : (
              <>
                {/* Redesigned Hero Command Center */}
                {activeTab === 'all' && (
                  <GlassCard3D className="p-4 sm:p-7 lg:p-9" strong tiltMax={2.2}>
                    <div className="grid grid-cols-1 items-center gap-5 sm:gap-6 md:grid-cols-12">
                      <div className="space-y-3.5 sm:space-y-5 md:col-span-7">
                        <div className="flex flex-wrap items-center justify-between gap-2 sm:justify-start">
                          <div className="flex items-center gap-1.5">
                            <span className="inline-flex items-center gap-1.5 rounded-full border border-purple-400/35 bg-purple-500/20 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-purple-200 sm:px-3 sm:py-1 sm:text-[11px]">
                              <Sparkles className="h-3 w-3 text-purple-300 sm:h-3.5 sm:w-3.5" />
                              <span className="sm:hidden">Live Pulse</span>
                              <span className="hidden sm:inline">Live AI Command Center</span>
                            </span>
                            <span className="glass-inset font-mono-num rounded-full px-2.5 py-0.5 text-[10px] font-semibold text-slate-300 sm:px-3 sm:py-1 sm:text-[11px]">
                              {formatRelativeTime(pulse.fetchedAt)}
                            </span>
                          </div>
                          <button
                            type="button"
                            onClick={handleSurpriseDiscovery}
                            className="inline-flex items-center gap-1 rounded-full border border-fuchsia-400/40 bg-fuchsia-500/20 px-2.5 py-0.5 text-[10px] font-bold text-fuchsia-200 transition hover:bg-fuchsia-500/35 sm:px-3 sm:py-1 sm:text-[11px]"
                          >
                            <Shuffle className="h-3 w-3" />
                            Surprise
                          </button>
                        </div>

                        <h1 className="font-display text-2xl font-extrabold leading-[1.12] text-white sm:text-4xl lg:text-[2.85rem]">
                          Everything Moving in{' '}
                          <span className="purple-text-gradient">AI Right Now</span>
                        </h1>

                        <p className="text-xs leading-relaxed text-slate-300 sm:hidden">
                          {pulse.stats.toolsCount}+ AI tools, 3D AI academy, live news, offers &amp; shorts in one dark-glass app.
                        </p>
                        <p className="hidden max-w-2xl text-base leading-relaxed text-slate-300 sm:block">
                          Your one-stop AI intelligence desk — explore{' '}
                          <strong className="text-white">{pulse.stats.toolsCount}+ live AI tools</strong>,
                          read breaking articles inside the app, grab free developer credits, and
                          learn with 60-second visual explainers.
                        </p>

                        {/* Primary Reader Action CTAs */}
                        <div className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap sm:items-center sm:gap-2.5">
                          {leadHeadline && (
                            <button
                              type="button"
                              onClick={() =>
                                setInspectItem({
                                  id: leadHeadline.id,
                                  title: leadHeadline.title,
                                  summary: leadHeadline.summary,
                                  url: leadHeadline.url,
                                  discussionUrl: leadHeadline.discussionUrl,
                                  source: leadHeadline.source,
                                  author: leadHeadline.author,
                                  publishedAt: leadHeadline.publishedAt,
                                  tags: leadHeadline.tags,
                                  imageUrl: leadHeadline.imageUrl,
                                  kind: 'news',
                                })
                              }
                              className="purple-accent-btn inline-flex items-center justify-center gap-1.5 rounded-2xl px-3 py-2.5 text-xs font-bold active:scale-95 sm:px-4"
                            >
                              <BookOpen className="h-3.5 w-3.5 shrink-0" />
                              <span className="truncate">Read Top Story</span>
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => setActiveTab('academy')}
                            className="glass-pill inline-flex items-center justify-center gap-1.5 rounded-2xl border-purple-400/50 bg-purple-500/20 px-3 py-2.5 text-xs font-bold text-purple-100 active:scale-95 sm:px-4"
                          >
                            <GraduationCap className="h-3.5 w-3.5 shrink-0 text-fuchsia-300" />
                            <span className="truncate">Learn AI 3D</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => setBriefOpen(true)}
                            className="glass-pill hidden items-center gap-1.5 rounded-2xl border-emerald-400/35 bg-emerald-500/15 px-4 py-2.5 text-xs font-semibold text-emerald-200 active:scale-95 sm:inline-flex"
                          >
                            <Sparkles className="h-3.5 w-3.5 text-emerald-300" />
                            60s Daily Brief
                          </button>
                          <button
                            type="button"
                            onClick={() => setActiveTab('toolkit')}
                            className="glass-pill hidden items-center gap-1.5 rounded-2xl px-4 py-2.5 text-xs font-semibold text-purple-100 active:scale-95 sm:inline-flex"
                          >
                            <Compass className="h-3.5 w-3.5 text-purple-300" />
                            Find Best AI Tool
                          </button>
                          <button
                            type="button"
                            onClick={() => setActiveTab('videos')}
                            className="glass-pill hidden items-center gap-1.5 rounded-2xl px-4 py-2.5 text-xs font-semibold text-slate-200 active:scale-95 sm:inline-flex"
                          >
                            <Video className="h-3.5 w-3.5 text-fuchsia-300" />
                            60s AI Shorts
                          </button>
                        </div>

                        {/* Top Breaking Spotlight (Opens in In-App Reader) */}
                        {leadHeadline && (
                          <button
                            type="button"
                            onClick={() =>
                              setInspectItem({
                                id: leadHeadline.id,
                                title: leadHeadline.title,
                                summary: leadHeadline.summary,
                                url: leadHeadline.url,
                                discussionUrl: leadHeadline.discussionUrl,
                                source: leadHeadline.source,
                                author: leadHeadline.author,
                                publishedAt: leadHeadline.publishedAt,
                                tags: leadHeadline.tags,
                                imageUrl: leadHeadline.imageUrl,
                                kind: 'news',
                              })
                            }
                            className="glass-inset block w-full rounded-2xl p-3 text-left transition hover:border-purple-400/50 active:scale-[0.99] sm:p-4"
                          >
                            <div className="flex items-center justify-between gap-2 text-[10px] sm:text-[11px]">
                              <span className="inline-flex items-center gap-1 font-bold uppercase tracking-wide text-purple-300">
                                <Zap className="h-3 w-3 text-fuchsia-400 sm:h-3.5 sm:w-3.5" />
                                Top Signal · {leadHeadline.source}
                              </span>
                              <span className="font-mono-num text-slate-400">
                                {formatRelativeTime(leadHeadline.publishedAt)}
                              </span>
                            </div>
                            <div className="mt-1 flex items-center justify-between gap-2.5 font-display text-xs font-bold text-white transition hover:text-purple-300 sm:mt-1.5 sm:text-base">
                              <span className="line-clamp-2">{leadHeadline.title}</span>
                              <BookOpen className="h-4 w-4 shrink-0 text-purple-300" />
                            </div>
                          </button>
                        )}

                        {/* Compact Bento KPI Row: horizontal 1-line rail on mobile, 5-column grid on sm+ */}
                        <div className="no-scrollbar flex flex-nowrap gap-2 overflow-x-auto pb-0.5 sm:grid sm:grid-cols-5 sm:gap-2.5 sm:overflow-visible sm:pb-0">
                          <button
                            type="button"
                            onClick={() => setActiveTab('tools')}
                            className="glass-inset min-w-[104px] shrink-0 rounded-2xl p-2.5 text-left transition hover:-translate-y-0.5 hover:border-purple-400/50 sm:min-w-0 sm:p-3"
                          >
                            <Cpu className="h-4 w-4 text-purple-300" />
                            <div className="font-mono-num mt-1 text-base font-extrabold text-white sm:mt-1.5 sm:text-lg">
                              {pulse.stats.toolsCount}
                            </div>
                            <div className="text-[10px] font-semibold text-slate-400 sm:text-[11px]">AI Tools</div>
                          </button>

                          <button
                            type="button"
                            onClick={() => setActiveTab('huggingface')}
                            className="glass-inset min-w-[104px] shrink-0 rounded-2xl p-2.5 text-left transition hover:-translate-y-0.5 hover:border-purple-400/50 sm:min-w-0 sm:p-3"
                          >
                            <Box className="h-4 w-4 text-indigo-300" />
                            <div className="font-mono-num mt-1 text-base font-extrabold text-white sm:mt-1.5 sm:text-lg">
                              {pulse.stats.hfSpacesCount ?? hfSpaces.length}
                            </div>
                            <div className="text-[10px] font-semibold text-slate-400 sm:text-[11px]">HF Spaces</div>
                          </button>

                          <button
                            type="button"
                            onClick={() => setActiveTab('market')}
                            className="glass-inset min-w-[104px] shrink-0 rounded-2xl p-2.5 text-left transition hover:-translate-y-0.5 hover:border-purple-400/50 sm:min-w-0 sm:p-3"
                          >
                            <TrendingUp className="h-4 w-4 text-violet-300" />
                            <div className="font-mono-num mt-1 text-base font-extrabold text-white sm:mt-1.5 sm:text-lg">
                              {pulse.stats.modelsCount}
                            </div>
                            <div className="text-[10px] font-semibold text-slate-400 sm:text-[11px]">HF Models</div>
                          </button>

                          <button
                            type="button"
                            onClick={() => setActiveTab('offers')}
                            className="glass-inset min-w-[104px] shrink-0 rounded-2xl p-2.5 text-left transition hover:-translate-y-0.5 hover:border-purple-400/50 sm:min-w-0 sm:p-3"
                          >
                            <Gift className="h-4 w-4 text-fuchsia-300" />
                            <div className="font-mono-num mt-1 text-base font-extrabold text-white sm:mt-1.5 sm:text-lg">
                              {pulse.stats.offersCount}
                            </div>
                            <div className="text-[10px] font-semibold text-slate-400 sm:text-[11px]">AI Offers</div>
                          </button>

                          <button
                            type="button"
                            onClick={() => setActiveTab('videos')}
                            className="glass-inset min-w-[104px] shrink-0 rounded-2xl p-2.5 text-left transition hover:-translate-y-0.5 hover:border-purple-400/50 sm:min-w-0 sm:p-3"
                          >
                            <Video className="h-4 w-4 text-purple-300" />
                            <div className="font-mono-num mt-1 text-base font-extrabold text-white sm:mt-1.5 sm:text-lg">
                              {pulse.stats.videosCount}
                            </div>
                            <div className="text-[10px] font-semibold text-slate-400 sm:text-[11px]">AI Videos</div>
                          </button>
                        </div>
                      </div>

                      {/* 3D Holographic Crystal Core — desktop showcase */}
                      <div className="hidden md:col-span-5 md:block">
                        <HeroCrystal3D
                          liveSources={pulse.stats.liveSources}
                          totalSources={pulse.stats.totalSources}
                          toolsCount={pulse.stats.toolsCount}
                          hfSpacesCount={pulse.stats.hfSpacesCount ?? hfSpaces.length}
                          topModel={hfModels[0]}
                          topSpace={hfSpaces[0]}
                        />
                      </div>
                    </div>
                  </GlassCard3D>
                )}

                {activeTab === 'all' && (
                  <>
                    <LogoEcosystemStrip onSelectBrand={(q) => void handleSubmitSearch(q)} />

                    <MascotShowcaseStrip
                      toolsCount={pulse.stats.toolsCount}
                      hfAssetsCount={
                        (pulse.stats.hfSpacesCount ?? hfSpaces.length) +
                        hfModels.length +
                        hfDatasets.length
                      }
                      offersCount={pulse.stats.offersCount}
                      skepticCount={pulse.stats.skepticCount ?? skepticSignals.length}
                      onNavigate={setActiveTab}
                    />

                    <AcademyCompactBanner onOpenFullAcademy={() => setActiveTab('academy')} />

                    <OneStopAiToolkit
                      compact
                      onSeeAll={() => setActiveTab('toolkit')}
                      onSearchTopic={(q) => void handleSubmitSearch(q)}
                      onSelectInspect={setInspectItem}
                      isSaved={isSaved}
                      onToggleSave={toggleSave}
                    />

                    <NewsSection
                      news={pulse.news}
                      compact
                      onSelectInspect={setInspectItem}
                      isSaved={isSaved}
                      onToggleSave={toggleSave}
                      onSeeAll={() => setActiveTab('news')}
                    />

                    <ToolsSection
                      tools={pulse.tools}
                      compact
                      onSelectInspect={setInspectItem}
                      isSaved={isSaved}
                      onToggleSave={toggleSave}
                      onSeeAll={() => setActiveTab('tools')}
                    />

                    <VideosSection
                      videos={pulse.videos.items}
                      channels={pulse.videos.channels}
                      compact
                      onPlayVideo={setPlayingVideo}
                      isSaved={isSaved}
                      onToggleSave={toggleSave}
                      onSeeAll={() => setActiveTab('videos')}
                      onOpenStory={(storyId) => {
                        setPendingStoryId(storyId);
                        setActiveTab('academy');
                      }}
                    />

                    <HomeHighlightHub
                      topModels={hfModels}
                      topTricks={curatedTricks}
                      skepticSignals={skepticSignals}
                      topOffers={pulse.offers.all}
                      onNavigate={setActiveTab}
                      onSelectInspect={setInspectItem}
                    />
                  </>
                )}

                {activeTab === 'academy' && (
                  <Suspense
                    fallback={
                      <GlassCard3D className="p-8 text-center text-xs text-purple-200" strong>
                        Loading 95 Interactive 3D Modules &amp; Sims…
                      </GlassCard3D>
                    }
                  >
                    <AcademySection
                      onNavigateTab={setActiveTab}
                      news={pulse.news}
                      socialPosts={liveSocialPosts}
                      onSelectInspect={setInspectItem}
                      initialStoryId={pendingStoryId}
                      onClearInitialStory={() => setPendingStoryId(null)}
                    />
                  </Suspense>
                )}

                {activeTab === 'toolkit' && (
                  <OneStopAiToolkit
                    onSearchTopic={(q) => void handleSubmitSearch(q)}
                    onSelectInspect={setInspectItem}
                    isSaved={isSaved}
                    onToggleSave={toggleSave}
                  />
                )}

                {activeTab === 'tools' && (
                  <ToolsSection
                    tools={pulse.tools}
                    onSelectInspect={setInspectItem}
                    isSaved={isSaved}
                    onToggleSave={toggleSave}
                  />
                )}

                {activeTab === 'huggingface' && (
                  <HuggingFaceHubSection
                    spaces={hfSpaces}
                    models={hfModels}
                    datasets={hfDatasets}
                    isSaved={isSaved}
                    onToggleSave={toggleSave}
                  />
                )}

                {activeTab === 'tricks' && (
                  <TricksSocialSection
                    curatedTricks={curatedTricks}
                    liveSocialPosts={liveSocialPosts}
                    xSearchTopics={xSearchTopics}
                    onSelectInspect={setInspectItem}
                    isSaved={isSaved}
                    onToggleSave={toggleSave}
                  />
                )}

                {activeTab === 'market' && (
                  <MarketSection
                    topModels={pulse.market.topModels}
                    topRepos={pulse.market.topRepos}
                    marketNews={pulse.market.marketNews}
                    sectorPulse={pulse.market.sectorPulse}
                    onSelectInspect={setInspectItem}
                    isSaved={isSaved}
                    onToggleSave={toggleSave}
                  />
                )}

                {activeTab === 'skeptic' && (
                  <SkepticSection signals={skepticSignals} onSelectInspect={setInspectItem} />
                )}

                {activeTab === 'news' && (
                  <NewsSection
                    news={pulse.news}
                    onSelectInspect={setInspectItem}
                    isSaved={isSaved}
                    onToggleSave={toggleSave}
                  />
                )}

                {activeTab === 'offers' && (
                  <OffersSection
                    offers={pulse.offers.all}
                    isSaved={isSaved}
                    onToggleSave={toggleSave}
                    onSelectInspect={setInspectItem}
                  />
                )}

                {activeTab === 'videos' && (
                  <VideosSection
                    videos={pulse.videos.items}
                    channels={pulse.videos.channels}
                    onPlayVideo={setPlayingVideo}
                    isSaved={isSaved}
                    onToggleSave={toggleSave}
                    onOpenStory={(storyId) => {
                      setPendingStoryId(storyId);
                      setActiveTab('academy');
                    }}
                  />
                )}

                {activeTab === 'saved' && (
                  <SavedSection
                    bookmarks={bookmarks}
                    onRemove={(id) => setBookmarks((prev) => prev.filter((b) => b.id !== id))}
                    onClearAll={() => setBookmarks([])}
                  />
                )}
              </>
            )}
          </>
        )}
      </main>

      {/* Dark Glass Footer */}
      <footer className="mx-auto mt-10 max-w-7xl px-3 pb-24 sm:mt-16 sm:px-6 md:pb-8">
        <div className="glass-surface flex flex-wrap items-center justify-between gap-3 rounded-2xl px-4 py-3.5 text-xs text-slate-300 sm:gap-4 sm:rounded-3xl sm:px-6 sm:py-4">
          <div className="flex items-center gap-2">
            <ShieldAlert className="h-4 w-4 text-purple-300" />
            <span>
              <strong className="text-white">Aetheria AI Pulse</strong> — Aggregating{' '}
              {pulse?.stats.toolsCount ?? 200}+ AI tools, Hugging Face Spaces/Models/Datasets,
              GitHub, Hacker News, arXiv, OpenAI, DeepMind, TechCrunch, MIT Tech Review, The Verge,
              WIRED, Dev.to, Lobste.rs &amp; YouTube AI creators.
            </span>
          </div>
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => setActiveTab('skeptic')}
              className="inline-flex items-center gap-1 font-semibold text-amber-300 hover:underline"
            >
              <Newspaper className="h-3.5 w-3.5" /> Reality Watch
            </button>
            <button
              type="button"
              onClick={() => setHealthOpen(true)}
              className="font-semibold text-purple-300 hover:underline"
            >
              Feed Health ({pulse?.stats.liveSources ?? 0}/{pulse?.stats.totalSources ?? 43} Live)
            </button>
          </div>
        </div>
      </footer>

      <CuteBuddyDock
        toolsCount={pulse?.stats.toolsCount ?? 320}
        newsCount={pulse?.stats.newsCount ?? 75}
        kawaiiBoost={kawaiiBoost}
        onToggleKawaii={() => setKawaiiBoost((k) => !k)}
        onSurprise={handleSurpriseDiscovery}
        onOpenBrief={() => setBriefOpen(true)}
        onNavigate={(tab) => {
          clearSearch();
          setActiveTab(tab);
        }}
      />

      <MobileBottomNav
        activeTab={activeTab}
        onTabChange={(tab) => {
          clearSearch();
          setActiveTab(tab);
        }}
        liveSources={pulse?.stats.liveSources ?? 0}
        totalSources={pulse?.stats.totalSources ?? 43}
        savedCount={bookmarks.length}
        autopilotEnabled={autopilotEnabled}
        nextSyncInSec={nextSyncInSec}
        isRefreshing={isRefreshing}
        onToggleAutopilot={() => setAutopilotEnabled((v) => !v)}
        onRefresh={() => loadPulse(true)}
        onOpenHealth={() => setHealthOpen(true)}
      />

      <VideoTheatreModal video={playingVideo} onClose={() => setPlayingVideo(null)} />
      <QuickInspectModal
        item={inspectItem}
        onClose={() => setInspectItem(null)}
        isSaved={isSaved}
        onToggleSave={toggleSave}
      />
      <SourceHealthModal
        open={healthOpen}
        sources={pulse?.sourceHealth ?? []}
        fetchedAt={pulse?.fetchedAt}
        onClose={() => setHealthOpen(false)}
      />
      <DailyBriefModal
        open={briefOpen}
        pulse={pulse}
        onClose={() => setBriefOpen(false)}
        onNavigateTab={(tab) => {
          clearSearch();
          setActiveTab(tab);
        }}
        onSelectInspect={setInspectItem}
      />
    </div>
  );
}
