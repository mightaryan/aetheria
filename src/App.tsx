import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react';
import { DollarSign, Newspaper, ShieldAlert, Trophy } from 'lucide-react';
import { AcademyCompactBanner } from './components/AcademyCompactBanner';
import { AmbientPrismCanvas } from './components/AmbientPrismCanvas';
import { CuteBuddyDock } from './components/CuteBuddyDock';
import { DailyBriefModal } from './components/DailyBriefModal';
import { GlassCard3D } from './components/GlassCard3D';
import { HeaderDock } from './components/HeaderDock';
import { LandingHero } from './components/hero/LandingHero';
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
import { Reveal, ScrollBand } from './components/motion/Reveal';
import { NewsSection } from './components/NewsSection';
import { OffersSection } from './components/OffersSection';
import { OneStopAiToolkit } from './components/OneStopAiToolkit';
import { SavedSection } from './components/SavedSection';
import { SkepticSection } from './components/SkepticSection';
import { ToolsSection } from './components/ToolsSection';
import { TricksSocialSection } from './components/TricksSocialSection';
import { VideosSection } from './components/VideosSection';
import { useGlobalScrollProgress, usePrefersReducedMotion } from './hooks/useMotion';

const AcademySection = lazy(() =>
  import('./components/AcademySection').then((m) => ({ default: m.AcademySection }))
);
const SearchResultsView = lazy(() =>
  import('./components/SearchResultsView').then((m) => ({ default: m.SearchResultsView }))
);
const BenchmarksHubSection = lazy(() =>
  import('./components/BenchmarksHubSection').then((m) => ({ default: m.BenchmarksHubSection }))
);
const PricingHubSection = lazy(() =>
  import('./components/PricingHubSection').then((m) => ({ default: m.PricingHubSection }))
);
import type {
  AiVideoItem,
  NavTab,
  PulseOverview,
  SavedBookmark,
  SearchResponse,
} from './types/pulse';

const BOOKMARKS_KEY = 'aetheria-ai-pulse-bookmarks-v1';
const PULSE_CACHE_KEY = 'aetheria-ai-pulse-snapshot-v2';
const AUTOPILOT_INTERVAL_SEC = 120;

export default function App() {
  const reducedMotion = usePrefersReducedMotion();
  useGlobalScrollProgress(reducedMotion);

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

      <main className="mx-auto mt-2.5 max-w-[1720px] space-y-5 px-3 sm:mt-4 sm:space-y-8 sm:px-5 lg:px-6">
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
                {/* 12-Column Lightweight WebGL Hero */}
                {activeTab === 'all' && (
                  <LandingHero
                    pulse={pulse}
                    leadHeadline={leadHeadline}
                    topModel={hfModels[0]}
                    topSpace={hfSpaces[0]}
                    hfSpacesCount={pulse.stats.hfSpacesCount ?? hfSpaces.length}
                    onNavigate={setActiveTab}
                    onOpenLeadHeadline={() => {
                      if (!leadHeadline) return;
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
                      });
                    }}
                    onOpenBrief={() => setBriefOpen(true)}
                    onSurprise={handleSurpriseDiscovery}
                    onOpenHealth={() => setHealthOpen(true)}
                  />
                )}

                {activeTab === 'all' && (
                  <>
                    <ScrollBand index="01" eyebrow="Ecosystem & Companions">
                      <div className="space-y-4">
                        <Reveal delayMs={0}>
                          <LogoEcosystemStrip onSelectBrand={(q) => void handleSubmitSearch(q)} />
                        </Reveal>
                        <Reveal delayMs={90}>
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
                        </Reveal>
                      </div>
                    </ScrollBand>

                    <ScrollBand index="02" eyebrow="Interactive 3D AI Academy" shift>
                      <Reveal delayMs={40}>
                        <AcademyCompactBanner onOpenFullAcademy={() => setActiveTab('academy')} />
                      </Reveal>
                    </ScrollBand>

                    <ScrollBand index="03" eyebrow="Benchmarks & Token Price Hub">
                      <Reveal delayMs={40}>
                        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
                          <button
                            type="button"
                            onClick={() => setActiveTab('benchmarks')}
                            className="glass-surface group flex flex-col justify-between rounded-2xl p-5 text-left transition hover:border-white/25"
                          >
                            <div>
                              <div className="flex items-center justify-between gap-2">
                                <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.05] px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-zinc-200">
                                  <Trophy className="h-3 w-3 text-[#ef233c]" /> Auto-Updated Evals
                                </span>
                                <span className="font-mono-num text-[11px] text-zinc-400">
                                  {pulse.benchmarksSummary?.totalSuites ?? pulse.stats.benchmarkSuitesCount ?? 7} live suites
                                </span>
                              </div>
                              <h3 className="mt-3 font-display text-lg font-extrabold text-white group-hover:text-[#ef233c]">
                                AI Model Benchmarks &amp; Accuracy Matrix
                              </h3>
                              <p className="mt-1 text-xs text-zinc-400">
                                SWE-bench Verified/Multimodal/Multilingual, Aider Polyglot &amp; Code Edit, LiveCodeBench, and Open LLM Leaderboard.
                              </p>
                              <div className="mt-3 space-y-1.5">
                                {(pulse.benchmarksSummary?.topPreview || []).slice(0, 3).map((m, idx) => (
                                  <div key={m.key} className="glass-inset flex items-center justify-between rounded-xl px-3 py-1.5 text-xs">
                                    <span className="truncate font-semibold text-white">
                                      <span className="mr-1.5 font-mono-num text-zinc-500">#{idx + 1}</span>
                                      <span className="mr-1.5 font-mono-num text-[10px] text-[#ef233c]">{m.flag}</span>
                                      {m.model}
                                    </span>
                                    <span className="shrink-0 font-mono-num font-bold text-white">
                                      {m.overallScore.toFixed(1)}%
                                    </span>
                                  </div>
                                ))}
                              </div>
                            </div>
                            <span className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-[#ef233c]">
                              Open Full {pulse.benchmarksSummary?.totalModelsTested ?? 0}-Model Matrix →
                            </span>
                          </button>

                          <button
                            type="button"
                            onClick={() => setActiveTab('pricing')}
                            className="glass-surface group flex flex-col justify-between rounded-2xl p-5 text-left transition hover:border-white/25"
                          >
                            <div>
                              <div className="flex items-center justify-between gap-2">
                                <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.05] px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-zinc-200">
                                  <DollarSign className="h-3 w-3 text-[#ef233c]" /> Live Token Rates
                                </span>
                                <span className="font-mono-num text-[11px] text-zinc-400">
                                  {pulse.pricingSummary?.totalModels ?? pulse.stats.pricingModelsCount ?? 400}+ models · {pulse.pricingSummary?.freeCount ?? 0} free
                                </span>
                              </div>
                              <h3 className="mt-3 font-display text-lg font-extrabold text-white group-hover:text-[#ef233c]">
                                Token Price Comparison Hub &amp; Cost Calculator
                              </h3>
                              <p className="mt-1 text-xs text-zinc-400">
                                Compare Input, Output, Cache Read &amp; Blended $/1M tokens across US, China, Korea, Europe &amp; global labs with live monthly cost estimation.
                              </p>
                              <div className="mt-3 space-y-1.5">
                                {(pulse.pricingSummary?.topValuePreview || []).slice(0, 3).map((m) => (
                                  <div key={m.id} className="glass-inset flex items-center justify-between rounded-xl px-3 py-1.5 text-xs">
                                    <span className="truncate font-semibold text-white">
                                      <span className="mr-1.5 font-mono-num text-[10px] text-[#ef233c]">{m.flag}</span>
                                      {m.name}
                                    </span>
                                    <span className="shrink-0 font-mono-num text-zinc-200">
                                      ${m.blendedPer1M < 1 ? m.blendedPer1M.toFixed(3) : m.blendedPer1M.toFixed(2)}/1M
                                      {m.benchmarkScore !== null && (
                                        <span className="ml-1.5 text-zinc-400">· {m.benchmarkScore}%</span>
                                      )}
                                    </span>
                                  </div>
                                ))}
                              </div>
                            </div>
                            <span className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-[#ef233c]">
                              Compare All {pulse.pricingSummary?.totalModels ?? 400}+ Token Prices →
                            </span>
                          </button>
                        </div>
                      </Reveal>
                    </ScrollBand>

                    <ScrollBand index="04" eyebrow="AI Finder & Prompt Vault">
                      <Reveal delayMs={40}>
                        <OneStopAiToolkit
                          compact
                          onSeeAll={() => setActiveTab('toolkit')}
                          onSearchTopic={(q) => void handleSubmitSearch(q)}
                          onSelectInspect={setInspectItem}
                          isSaved={isSaved}
                          onToggleSave={toggleSave}
                        />
                      </Reveal>
                    </ScrollBand>

                    <ScrollBand index="05" eyebrow="Global AI News (US · CN · KR · JP · EU · IN)">
                      <Reveal delayMs={40}>
                        <NewsSection
                          news={pulse.news}
                          globalModels={pulse.globalModels}
                          compact
                          onSelectInspect={setInspectItem}
                          isSaved={isSaved}
                          onToggleSave={toggleSave}
                          onSeeAll={() => setActiveTab('news')}
                        />
                      </Reveal>
                    </ScrollBand>

                    <ScrollBand index="05" eyebrow="Tools & Open Releases">
                      <Reveal delayMs={40}>
                        <ToolsSection
                          tools={pulse.tools}
                          compact
                          onSelectInspect={setInspectItem}
                          isSaved={isSaved}
                          onToggleSave={toggleSave}
                          onSeeAll={() => setActiveTab('tools')}
                        />
                      </Reveal>
                    </ScrollBand>

                    <ScrollBand index="06" eyebrow="Shorts & Creator Video">
                      <Reveal delayMs={40}>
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
                      </Reveal>
                    </ScrollBand>

                    <ScrollBand index="07" eyebrow="Quick-Digest Command Deck" shift>
                      <Reveal delayMs={40}>
                        <HomeHighlightHub
                          topModels={hfModels}
                          topTricks={curatedTricks}
                          skepticSignals={skepticSignals}
                          topOffers={pulse.offers.all}
                          onNavigate={setActiveTab}
                          onSelectInspect={setInspectItem}
                        />
                      </Reveal>
                    </ScrollBand>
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

                {activeTab === 'benchmarks' && (
                  <Suspense
                    fallback={
                      <div className="glass-surface rounded-2xl p-8 text-center text-sm text-zinc-300">
                        Loading live AI Benchmarks &amp; Accuracy Hub…
                      </div>
                    }
                  >
                    <BenchmarksHubSection onOpenPricing={() => setActiveTab('pricing')} />
                  </Suspense>
                )}

                {activeTab === 'pricing' && (
                  <Suspense
                    fallback={
                      <div className="glass-surface rounded-2xl p-8 text-center text-sm text-zinc-300">
                        Loading live Token Price Comparison Hub…
                      </div>
                    }
                  >
                    <PricingHubSection onOpenBenchmarks={() => setActiveTab('benchmarks')} />
                  </Suspense>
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
                    globalModels={pulse.globalModels}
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

      {/* Obsidian & Silver Footer */}
      <footer className="mx-auto mt-10 max-w-[1720px] px-3 pb-24 sm:mt-14 sm:px-5 lg:px-6 md:pb-6">
        <div className="glass-surface flex flex-wrap items-center justify-between gap-3 rounded-2xl px-4 py-3.5 text-xs text-zinc-400 sm:gap-4 sm:px-6 sm:py-4">
          <div className="flex items-center gap-2.5">
            <span className="h-2 w-2 shrink-0 rounded-full bg-[#ef233c]" aria-hidden="true" />
            <span>
              <strong className="font-semibold text-white">Aetheria AI Pulse</strong> — Live index of{' '}
              {pulse?.stats.toolsCount ?? 200}+ AI tools, Hugging Face Spaces/Models/Datasets,
              GitHub, Hacker News, arXiv, labs, media &amp; YouTube AI creators.
            </span>
          </div>
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => setActiveTab('skeptic')}
              className="inline-flex items-center gap-1.5 font-medium text-zinc-300 transition hover:text-white"
            >
              <Newspaper className="h-3.5 w-3.5 text-[#ef233c]" /> Reality Watch
            </button>
            <button
              type="button"
              onClick={() => setHealthOpen(true)}
              className="inline-flex items-center gap-1.5 font-medium text-zinc-300 transition hover:text-white"
            >
              <ShieldAlert className="h-3.5 w-3.5 text-zinc-400" />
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
