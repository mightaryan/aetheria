import { lazy, Suspense, useEffect, useMemo, useRef, useState } from 'react';
import {
  Award,
  BookOpen,
  Bot,
  CheckCircle2,
  Circle,
  Clock,
  Code2,
  Compass,
  Eye,
  Flame,
  GraduationCap,
  HelpCircle,
  Layers,
  Loader2,
  Network,
  Play,
  Radio,
  RotateCcw,
  Search,
  Sparkles,
  Terminal,
  Trophy,
} from 'lucide-react';
import {
  ACADEMY_CONCEPTS,
  ACADEMY_STAGES,
  CAREER_CAPSTONES,
  type AcademyConcept,
  type AcademyVisualMode,
  type CareerProjectMilestone,
} from '../data/academyCurriculum';
import { ALL_AI_TRACKS } from '../data/academyStories';
import { ALL_ACADEMY_LESSONS } from '../data/academyAllLessons';
import {
  ACADEMY_STORAGE_KEY,
  computeMasteryPct,
  computeTotalXp,
  getRank,
  readAcademyProgress,
  type AcademyProgress,
} from '../data/academyProgress';
import type { AiNewsItem, LiveSocialPostItem, NavTab } from '../types/pulse';
import { formatRelativeTime } from '../utils/format';
import { GlassCard3D } from './GlassCard3D';
import type { InspectPayload } from './Modals';

const NeuralPrism3DCanvas = lazy(() =>
  import('./academy/NeuralPrism3DCanvas').then((m) => ({ default: m.NeuralPrism3DCanvas }))
);
const LiveTokenPlayground = lazy(() =>
  import('./academy/LiveTokenPlayground').then((m) => ({ default: m.LiveTokenPlayground }))
);
const AiStoryPlayerModal = lazy(() =>
  import('./academy/AiStoryPlayerModal').then((m) => ({ default: m.AiStoryPlayerModal }))
);

interface AcademySectionProps {
  onNavigateTab?: (tab: NavTab) => void;
  news?: AiNewsItem[];
  socialPosts?: LiveSocialPostItem[];
  onSelectInspect?: (item: InspectPayload) => void;
  initialStoryId?: string | null;
  onClearInitialStory?: () => void;
}

const DEFAULT_VISIBLE_MODULES = 16;
const DEFAULT_VISIBLE_CAPSTONES = 6;

const CAPSTONE_TIER_STYLES: Record<CareerProjectMilestone['tier'], string> = {
  Beginner: 'border-emerald-400/40 bg-emerald-500/15 text-emerald-200',
  Intermediate: 'border-sky-400/40 bg-sky-500/15 text-sky-200',
  Advanced: 'border-amber-400/40 bg-amber-500/15 text-amber-200',
  Production: 'border-fuchsia-400/40 bg-fuchsia-500/15 text-fuchsia-200',
};

export function AcademySection({
  onNavigateTab,
  news = [],
  socialPosts = [],
  onSelectInspect,
  initialStoryId = null,
  onClearInitialStory,
}: AcademySectionProps) {
  const labContainerRef = useRef<HTMLDivElement | null>(null);

  const [progress, setProgress] = useState<AcademyProgress>(() => readAcademyProgress());

  const [visualMode, setVisualMode] = useState<AcademyVisualMode>('network');
  const [selectedStageId, setSelectedStageId] = useState<string>('all');
  const [storyTrackFilter, setStoryTrackFilter] = useState<string>('all');
  const [storyLevelFilter, setStoryLevelFilter] = useState<string>('all');
  const [trackSearch, setTrackSearch] = useState('');
  const [visibleModuleCount, setVisibleModuleCount] = useState<number>(DEFAULT_VISIBLE_MODULES);
  const [activeStoryId, setActiveStoryId] = useState<string | null>(initialStoryId);
  const [depthMode, setDepthMode] = useState<'eli5' | 'engineer'>('eli5');
  const [expandedQuizId, setExpandedQuizId] = useState<string | null>(null);
  const [quizAnswers, setQuizAnswers] = useState<Record<string, number>>({});
  const [challengeConcept, setChallengeConcept] = useState<AcademyConcept | null>(null);
  const [xpToast, setXpToast] = useState<string | null>(null);

  const selectStoryTrackFilter = (trackId: string) => {
    setStoryTrackFilter(trackId);
    setVisibleModuleCount(DEFAULT_VISIBLE_MODULES);
  };

  const selectStoryLevelFilter = (lvl: string) => {
    setStoryLevelFilter(lvl);
    setVisibleModuleCount(DEFAULT_VISIBLE_MODULES);
  };

  const updateTrackSearch = (val: string) => {
    setTrackSearch(val);
    setVisibleModuleCount(DEFAULT_VISIBLE_MODULES);
  };

  const [capstoneTierFilter, setCapstoneTierFilter] = useState<'all' | CareerProjectMilestone['tier']>('all');
  const [visibleCapstoneCount, setVisibleCapstoneCount] = useState<number>(DEFAULT_VISIBLE_CAPSTONES);

  const selectCapstoneTier = (tier: 'all' | CareerProjectMilestone['tier']) => {
    setCapstoneTierFilter(tier);
    setVisibleCapstoneCount(tier === 'all' ? DEFAULT_VISIBLE_CAPSTONES : CAREER_CAPSTONES.length);
  };

  const filteredCapstones = useMemo(
    () =>
      capstoneTierFilter === 'all'
        ? CAREER_CAPSTONES
        : CAREER_CAPSTONES.filter((c) => c.tier === capstoneTierFilter),
    [capstoneTierFilter]
  );

  const visibleCapstones = useMemo(
    () => filteredCapstones.slice(0, visibleCapstoneCount),
    [filteredCapstones, visibleCapstoneCount]
  );

  useEffect(() => {
    if (initialStoryId) {
      setActiveStoryId(initialStoryId);
      onClearInitialStory?.();
    }
  }, [initialStoryId, onClearInitialStory]);

  useEffect(() => {
    try {
      localStorage.setItem(ACADEMY_STORAGE_KEY, JSON.stringify(progress));
    } catch {
      // ignore storage quota
    }
  }, [progress]);

  const totalXp = computeTotalXp(progress);

  const { current: rank, next: nextRank } = useMemo(() => getRank(totalXp), [totalXp]);
  const masteryPct = computeMasteryPct(
    progress,
    ACADEMY_CONCEPTS.length,
    ALL_ACADEMY_LESSONS.length
  );

  const notifyXp = (msg: string) => {
    setXpToast(msg);
    window.setTimeout(() => {
      setXpToast((prev) => (prev === msg ? null : prev));
    }, 2600);
  };

  const recordLabInteraction = (reason: string) => {
    setProgress((prev) => ({
      ...prev,
      labInteractions: Math.min(99, prev.labInteractions + 1),
    }));
    if (progress.labInteractions < 10) {
      notifyXp(`+5 XP · ${reason}`);
    }
  };

  const toggleConceptDone = (id: string) => {
    setProgress((prev) => {
      const exists = prev.completedIds.includes(id);
      if (!exists) notifyXp('+25 XP · Concept mastered!');
      return {
        ...prev,
        completedIds: exists
          ? prev.completedIds.filter((item) => item !== id)
          : [...prev.completedIds, id],
      };
    });
  };

  const handleAnswerQuiz = (concept: AcademyConcept, chosenIdx: number) => {
    setQuizAnswers((prev) => ({ ...prev, [concept.id]: chosenIdx }));
    if (chosenIdx === concept.quiz.correctIndex) {
      setProgress((prev) => {
        if (prev.solvedQuizIds.includes(concept.id)) return prev;
        notifyXp('+40 XP · Checkpoint quiz aced!');
        return {
          ...prev,
          solvedQuizIds: [...prev.solvedQuizIds, concept.id],
        };
      });
    }
  };

  const toggleProjectBuilt = (projectId: string) => {
    setProgress((prev) => {
      const exists = prev.builtProjects.includes(projectId);
      if (!exists) notifyXp('+60 XP · Capstone milestone completed!');
      return {
        ...prev,
        builtProjects: exists
          ? prev.builtProjects.filter((id) => id !== projectId)
          : [...prev.builtProjects, projectId],
      };
    });
  };

  const launchVisualForConcept = (mode: AcademyVisualMode) => {
    setVisualMode(mode);
    labContainerRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  const startRandomChallenge = () => {
    const unsolved = ACADEMY_CONCEPTS.filter((c) => !progress.solvedQuizIds.includes(c.id));
    const pool = unsolved.length > 0 ? unsolved : ACADEMY_CONCEPTS;
    const pick = pool[Math.floor(Math.random() * pool.length)];
    setChallengeConcept(pick);
    setExpandedQuizId(pick.id);
  };

  const baseFilteredStories = useMemo(() => {
    const q = trackSearch.trim().toLowerCase();
    return ALL_ACADEMY_LESSONS.filter((st) => {
      const trackMatch = storyTrackFilter === 'all' || st.trackId === storyTrackFilter;
      const queryMatch =
        !q ||
        `${st.title} ${st.moduleCode} ${st.level} ${st.scenes[0]?.headline ?? ''}`
          .toLowerCase()
          .includes(q);
      return trackMatch && queryMatch;
    });
  }, [storyTrackFilter, trackSearch]);

  const filteredStories = useMemo(() => {
    if (storyLevelFilter === 'all') return baseFilteredStories;
    return baseFilteredStories.filter(
      (st) => st.level.toLowerCase() === storyLevelFilter.toLowerCase()
    );
  }, [baseFilteredStories, storyLevelFilter]);

  const visibleStories = useMemo(
    () =>
      trackSearch.trim()
        ? filteredStories
        : filteredStories.slice(0, visibleModuleCount),
    [filteredStories, trackSearch, visibleModuleCount]
  );

  const levelCounts = useMemo(() => {
    const counts: Record<string, number> = {
      all: baseFilteredStories.length,
      Beginner: 0,
      Intermediate: 0,
      Advanced: 0,
      'AI Engineer': 0,
    };
    for (const st of baseFilteredStories) {
      counts[st.level] = (counts[st.level] ?? 0) + 1;
    }
    return counts;
  }, [baseFilteredStories]);

  const visibleConcepts = useMemo(() => {
    if (selectedStageId === 'all') return ACADEMY_CONCEPTS;
    return ACADEMY_CONCEPTS.filter((c) => c.stageId === selectedStageId);
  }, [selectedStageId]);

  const filteredTracks = useMemo(() => {
    const q = trackSearch.trim().toLowerCase();
    if (!q) return ALL_AI_TRACKS;
    return ALL_AI_TRACKS.filter((t) =>
      `${t.title} ${t.summary} ${t.topics.join(' ')}`.toLowerCase().includes(q)
    );
  }, [trackSearch]);

  const crossPlatformLearningFeed = useMemo(() => {
    const combined = [
      ...news.map((n) => ({
        id: n.id,
        title: n.title,
        url: n.url,
        summary: n.summary,
        source: n.source,
        publishedAt: n.publishedAt,
        imageUrl: n.imageUrl,
        discussionUrl: n.discussionUrl,
        tags: n.tags,
      })),
      ...socialPosts.map((s) => ({
        id: s.id,
        title: s.title,
        url: s.url,
        summary: s.summary,
        source: s.source,
        publishedAt: s.publishedAt,
        imageUrl: s.imageUrl,
        discussionUrl: s.discussionUrl,
        tags: s.tags,
      })),
    ];

    return combined
      .filter((item) =>
        /(llm|agent|rag|transformer|attention|diffusion|lora|aiops|mlops|neural|paper|claude|gemini|deepseek|openai|mcp|eval|python)/i.test(
          `${item.title} ${item.summary} ${(item.tags || []).join(' ')}`
        )
      )
      .slice(0, 6);
  }, [news, socialPosts]);

  const markStoryCompleted = (storyId: string) => {
    setProgress((prev) => {
      if (prev.completedStoryIds.includes(storyId)) return prev;
      notifyXp('+35 XP · Interactive AI story finished!');
      return {
        ...prev,
        completedStoryIds: [...prev.completedStoryIds, storyId],
      };
    });
  };

  const solveStoryQuiz = (storyId: string) => {
    setProgress((prev) => {
      if (prev.solvedQuizIds.includes(storyId)) return prev;
      notifyXp('+40 XP · Story check passed!');
      return {
        ...prev,
        solvedQuizIds: [...prev.solvedQuizIds, storyId],
      };
    });
  };

  return (
    <section className="space-y-7">
      {/* Floating XP Notification */}
      {xpToast && (
        <div className="fixed bottom-20 left-1/2 z-50 -translate-x-1/2 rounded-full border border-emerald-400/50 bg-[#0d1921]/95 px-4 py-2 text-xs font-bold text-emerald-200 shadow-2xl backdrop-blur-xl sm:bottom-6">
          <Sparkles className="mr-1.5 inline h-3.5 w-3.5 text-amber-300" />
          {xpToast}
        </div>
      )}

      {/* Academy Hero & Gamified Mastery HUD */}
      <GlassCard3D className="p-4 sm:p-7" strong tiltMax={1.3}>
        <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="space-y-2.5">
            <div className="inline-flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-purple-400/40 bg-purple-500/20 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-purple-200">
                <GraduationCap className="h-3.5 w-3.5 text-fuchsia-300" />
                Zero to AI Engineer · Interactive 3D Curriculum
              </span>
              <span className="glass-inset font-mono-num rounded-full px-3 py-1 text-[11px] font-bold text-amber-300">
                <Trophy className="mr-1 inline h-3 w-3" />
                {totalXp} XP · {rank.label}
              </span>
            </div>

            <h1 className="font-display text-2xl font-extrabold text-white sm:text-4xl">
              Learn How <span className="purple-text-gradient">AI Actually Works</span> Inside 3D
            </h1>
            <p className="max-w-2xl text-xs leading-relaxed text-slate-300 sm:text-sm">
              From basic vectors and neurons all the way to Transformers, RoPE, KV caches, Diffusion, Hybrid RAG, MCP Tool Agents, LoRA fine-tuning, and Production Evals. Toggle between <strong className="text-white">Simple Intuitive Mode</strong> and <strong className="text-purple-200">Deep Engineer Mode</strong> anytime.
            </p>
          </div>

          {/* Mastery Card */}
          <div className="glass-inset w-full shrink-0 rounded-2xl p-4 lg:w-80">
            <div className="flex items-center justify-between text-xs">
              <span className="font-bold text-purple-200">AI Engineer Mastery</span>
              <span className="font-mono-num font-extrabold text-white">{masteryPct}%</span>
            </div>
            <div className="mt-2 h-2.5 w-full overflow-hidden rounded-full bg-white/10">
              <div
                className="h-full rounded-full bg-gradient-to-r from-violet-500 via-fuchsia-400 to-emerald-400 transition-all duration-500"
                style={{ width: `${Math.max(4, masteryPct)}%` }}
              />
            </div>

            <div className="mt-3 grid grid-cols-3 gap-2 text-center text-[10px]">
              <div className="rounded-xl bg-white/[0.04] p-2">
                <div className="font-mono-num text-sm font-extrabold text-white">
                  {progress.completedIds.length}/{ACADEMY_CONCEPTS.length}
                </div>
                <div className="text-slate-400">Concepts</div>
              </div>
              <div className="rounded-xl bg-white/[0.04] p-2">
                <div className="font-mono-num text-sm font-extrabold text-emerald-300">
                  {progress.solvedQuizIds.length}/{ACADEMY_CONCEPTS.length}
                </div>
                <div className="text-slate-400">Quizzes</div>
              </div>
              <div className="rounded-xl bg-white/[0.04] p-2">
                <div className="font-mono-num text-sm font-extrabold text-amber-300">
                  {progress.builtProjects.length}/{CAREER_CAPSTONES.length}
                </div>
                <div className="text-slate-400">Capstones</div>
              </div>
            </div>

            {nextRank && (
              <p className="mt-2.5 text-[10px] text-slate-400">
                <Flame className="mr-1 inline h-3 w-3 text-fuchsia-300" />
                {Math.max(0, nextRank.minXp - totalXp)} XP away from{' '}
                <strong className="text-purple-200">{nextRank.label}</strong>
              </p>
            )}

            <div className="mt-3 flex gap-2">
              <button
                type="button"
                onClick={startRandomChallenge}
                className="purple-accent-btn flex-1 rounded-xl px-3 py-2 text-[11px] font-bold"
              >
                <HelpCircle className="mr-1 inline h-3.5 w-3.5" />
                Quiz Challenge
              </button>
              {totalXp > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    setProgress({
                      completedIds: [],
                      completedStoryIds: [],
                      solvedQuizIds: [],
                      builtProjects: [],
                      labInteractions: 0,
                    });
                    setQuizAnswers({});
                    setChallengeConcept(null);
                  }}
                  className="glass-pill rounded-xl px-2.5 py-2 text-[11px] text-slate-300 hover:text-white"
                  title="Reset academy progress"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          </div>
        </div>
      </GlassCard3D>

      {/* Optional Highlighted Random Interview Challenge */}
      {challengeConcept && (
        <GlassCard3D className="border-fuchsia-400/50 p-4 sm:p-5" strong>
          <div className="flex items-start justify-between gap-3">
            <div>
              <span className="rounded-full bg-fuchsia-500/20 px-2.5 py-0.5 text-[10px] font-bold uppercase text-fuchsia-200">
                AI Engineer Spot Challenge · {challengeConcept.title}
              </span>
              <h3 className="mt-2 font-display text-sm font-bold text-white sm:text-base">
                {challengeConcept.quiz.question}
              </h3>
            </div>
            <button
              type="button"
              onClick={() => setChallengeConcept(null)}
              className="glass-pill rounded-xl px-2.5 py-1 text-[11px] text-slate-300"
            >
              Close
            </button>
          </div>
          <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
            {challengeConcept.quiz.options.map((opt, idx) => {
              const chosen = quizAnswers[challengeConcept.id];
              const answered = chosen !== undefined;
              const isCorrect = idx === challengeConcept.quiz.correctIndex;
              const isChosen = chosen === idx;
              return (
                <button
                  key={opt}
                  type="button"
                  onClick={() => handleAnswerQuiz(challengeConcept, idx)}
                  className={`rounded-xl border px-3 py-2 text-left text-xs transition ${
                    answered && isCorrect
                      ? 'border-emerald-400/60 bg-emerald-500/20 text-emerald-100'
                      : answered && isChosen
                        ? 'border-rose-400/60 bg-rose-500/20 text-rose-100'
                        : 'glass-inset text-slate-200 hover:border-purple-400/50'
                  }`}
                >
                  {opt}
                </button>
              );
            })}
          </div>
          {quizAnswers[challengeConcept.id] !== undefined && (
            <p className="mt-2.5 text-xs text-purple-200">
              <strong>Explanation:</strong> {challengeConcept.quiz.explanation}
            </p>
          )}
        </GlassCard3D>
      )}

      {/* AI ATLAS STUDIO: Searchable 8 AI-Only Tracks + Interactive Multi-Scene Stories */}
      <GlassCard3D className="p-4 sm:p-6" strong tiltMax={1.1}>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-fuchsia-400/35 bg-fuchsia-500/15 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-fuchsia-200">
              <Play className="h-3 w-3 fill-current" />
              AI Atlas Multi-Scene Studio · 100% AI-Focused
            </span>
            <h2 className="mt-1 font-display text-xl font-extrabold text-white sm:text-2xl">
              Explore All 8 AI Engineering Tracks &amp; Visual Stories
            </h2>
          </div>

          <div className="relative w-full sm:w-80">
            <Search className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-purple-300" />
            <input
              type="text"
              value={trackSearch}
              onChange={(e) => updateTrackSearch(e.target.value)}
              placeholder={`Search all ${ALL_ACADEMY_LESSONS.length} modules: LoRA, MCP, FlashAttention...`}
              className="glass-inset w-full rounded-2xl py-2 pr-3 pl-9 text-base text-white placeholder-slate-400 outline-none focus:border-purple-400 sm:text-xs"
            />
          </div>
        </div>

        {/* 8 Complete AI-Only Track Cards (inspired by AI Atlas Catalog!) */}
        <div className="no-scrollbar mt-4 flex flex-nowrap snap-x snap-mandatory gap-3 overflow-x-auto pb-1.5 sm:grid sm:grid-cols-2 sm:overflow-visible sm:pb-0 lg:grid-cols-4">
          {filteredTracks.map((trk) => {
            const trackStories = ALL_ACADEMY_LESSONS.filter((l) => l.trackId === trk.id);
            const totalScenesInTrack = trackStories.reduce((sum, l) => sum + l.scenes.length, 0);
            const doneInTrack = trackStories.filter((l) =>
              progress.completedStoryIds.includes(l.id)
            ).length;
            const totalInTrack = Math.max(1, trackStories.length);
            const pct = Math.round((doneInTrack / totalInTrack) * 100);
            const isTrackSelected = storyTrackFilter === trk.id;
            return (
              <button
                key={trk.id}
                type="button"
                onClick={() => {
                  setSelectedStageId(trk.stageMapping);
                  setVisualMode(trk.linkedVisualMode);
                  selectStoryTrackFilter(trk.id);
                  setActiveStoryId(trk.featuredStoryId);
                }}
                className={`glass-inset group flex w-[80vw] max-w-[290px] shrink-0 snap-start flex-col justify-between rounded-2xl p-4 text-left transition hover:-translate-y-0.5 hover:border-purple-400/60 hover:shadow-[0_0_24px_rgba(168,85,247,0.28)] sm:w-auto sm:max-w-none ${
                  isTrackSelected ? 'border-purple-400/70 bg-purple-500/15' : ''
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`rounded-xl bg-gradient-to-br ${trk.accentGradient} px-2.5 py-1 text-[10px] font-bold text-white ring-1 ring-white/15`}
                    >
                      {trk.badgeText}
                    </span>
                    <span className="font-mono-num text-[10px] font-bold text-purple-300">
                      {trackStories.length} mod · {totalScenesInTrack} scenes
                    </span>
                  </div>
                  <h3 className="mt-2.5 font-display text-sm font-extrabold text-white group-hover:text-purple-200">
                    {trk.title}
                  </h3>
                  <p className="mt-1 line-clamp-2 text-[11px] leading-relaxed text-slate-300">
                    {trk.summary}
                  </p>
                </div>

                <div className="mt-3 space-y-2 border-t border-white/10 pt-2.5">
                  <div className="flex items-center justify-between text-[10px] font-semibold text-purple-200">
                    <span>Launch Interactive Story →</span>
                    <span className="font-mono-num text-slate-400">{trk.estimatedTime}</span>
                  </div>
                  <div className="h-1 w-full overflow-hidden rounded-full bg-white/10">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-violet-400 to-fuchsia-400"
                      style={{ width: `${Math.max(8, pct)}%` }}
                    />
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        {/* Interactive Multi-Scene Story Cards Strip */}
        <div className="mt-5 border-t border-purple-400/15 pt-4">
          <div className="mb-3 space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-bold text-white">
                {ALL_ACADEMY_LESSONS.length} Interactive Visual Modules (Beginner → AI Engineer + Audio Narrator)
              </span>
              <span className="font-mono-num text-[11px] text-purple-300">
                {progress.completedStoryIds.length}/{ALL_ACADEMY_LESSONS.length} Modules Completed
              </span>
            </div>

            {/* Track Filter Pills */}
            <div className="no-scrollbar flex flex-nowrap items-center gap-1.5 overflow-x-auto pb-1">
              <button
                type="button"
                onClick={() => selectStoryTrackFilter('all')}
                className={`shrink-0 rounded-xl px-2.5 py-1 text-[10px] font-bold transition ${
                  storyTrackFilter === 'all'
                    ? 'purple-accent-btn'
                    : 'glass-pill text-slate-300 hover:text-white'
                }`}
              >
                All Tracks ({ALL_ACADEMY_LESSONS.length})
              </button>
              {ALL_AI_TRACKS.map((t) => {
                const count = ALL_ACADEMY_LESSONS.filter((l) => l.trackId === t.id).length;
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => selectStoryTrackFilter(t.id)}
                    className={`shrink-0 rounded-xl px-2.5 py-1 text-[10px] font-bold transition ${
                      storyTrackFilter === t.id
                        ? 'purple-accent-btn'
                        : 'glass-pill text-slate-300 hover:text-white'
                    }`}
                  >
                    {t.title.split(',')[0].split('&')[0].trim()} ({count})
                  </button>
                );
              })}
            </div>

            {/* Difficulty Filter Pills */}
            <div className="no-scrollbar flex flex-nowrap items-center gap-1.5 overflow-x-auto pb-1">
              {(['all', 'Beginner', 'Intermediate', 'Advanced', 'AI Engineer'] as const).map(
                (lvl) => (
                  <button
                    key={lvl}
                    type="button"
                    onClick={() => selectStoryLevelFilter(lvl)}
                    className={`shrink-0 rounded-xl px-2.5 py-1 text-[10px] font-bold transition ${
                      storyLevelFilter === lvl
                        ? 'purple-accent-btn'
                        : 'glass-pill text-slate-300 hover:text-white'
                    }`}
                  >
                    {lvl === 'all' ? `All Levels (${levelCounts.all})` : `${lvl} (${levelCounts[lvl] ?? 0})`}
                  </button>
                )
              )}
            </div>
          </div>

          <div className="no-scrollbar flex flex-nowrap snap-x snap-mandatory gap-3 overflow-x-auto pb-1 sm:grid sm:grid-cols-2 sm:overflow-visible sm:pb-0 lg:grid-cols-3 xl:grid-cols-4">
            {visibleStories.map((st) => {
              const done = progress.completedStoryIds.includes(st.id);
              const lvlBadgeCls =
                st.level === 'Beginner'
                  ? 'bg-emerald-500/20 text-emerald-300'
                  : st.level === 'Intermediate'
                    ? 'bg-sky-500/20 text-sky-300'
                    : st.level === 'Advanced'
                      ? 'bg-amber-500/20 text-amber-200'
                      : 'bg-fuchsia-500/20 text-fuchsia-200';
              return (
                <button
                  key={st.id}
                  type="button"
                  onClick={() => setActiveStoryId(st.id)}
                  className="flex w-[78vw] max-w-[285px] shrink-0 snap-start items-center justify-between gap-3 rounded-2xl border border-purple-400/25 bg-[#0c071b]/80 p-3 text-left transition hover:border-fuchsia-400/60 hover:bg-purple-500/15 sm:w-auto sm:max-w-none"
                >
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-1.5 text-[10px] font-bold">
                      <span className="font-mono-num text-purple-300">{st.moduleCode}</span>
                      <span className={`rounded-md px-1.5 py-0.5 text-[9px] ${lvlBadgeCls}`}>
                        {st.level}
                      </span>
                      <span className="text-slate-400">· {st.scenes.length}s</span>
                      {done && <span className="text-emerald-300">✓ Done</span>}
                    </div>
                    <div className="mt-1 truncate font-display text-xs font-bold text-white">
                      {st.title}
                    </div>
                  </div>
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-purple-500/25 text-purple-200 ring-1 ring-purple-400/40">
                    <Play className="h-3.5 w-3.5 fill-current" />
                  </span>
                </button>
              );
            })}
          </div>

          {/* Progressive Pagination Controls */}
          {!trackSearch.trim() && filteredStories.length > DEFAULT_VISIBLE_MODULES && (
            <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-3">
              <span className="font-mono-num text-[11px] text-slate-400">
                Showing {visibleStories.length} of {filteredStories.length} modules
              </span>
              <div className="flex flex-wrap items-center gap-2">
                {visibleStories.length < filteredStories.length && (
                  <>
                    <button
                      type="button"
                      onClick={() => setVisibleModuleCount((c) => c + 24)}
                      className="purple-accent-btn rounded-xl px-3.5 py-1.5 text-[11px] font-bold active:scale-95"
                    >
                      + Show {Math.min(24, filteredStories.length - visibleStories.length)} More Modules
                    </button>
                    <button
                      type="button"
                      onClick={() => setVisibleModuleCount(filteredStories.length)}
                      className="glass-pill rounded-xl px-3 py-1.5 text-[11px] font-semibold text-purple-200 hover:text-white"
                    >
                      Show All ({filteredStories.length})
                    </button>
                  </>
                )}
                {visibleModuleCount > DEFAULT_VISIBLE_MODULES && (
                  <button
                    type="button"
                    onClick={() => setVisibleModuleCount(DEFAULT_VISIBLE_MODULES)}
                    className="glass-pill rounded-xl px-3 py-1.5 text-[11px] font-semibold text-slate-300 hover:text-white"
                  >
                    Collapse
                  </button>
                )}
              </div>
            </div>
          )}
        </div>
      </GlassCard3D>

      {/* Live Cross-Platform Updates Directly Linked to AI Learning */}
      {crossPlatformLearningFeed.length > 0 && (
        <GlassCard3D className="p-4 sm:p-5" strong tiltMax={1.1}>
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="flex h-7 w-7 items-center justify-center rounded-xl bg-emerald-500/20 text-emerald-300">
                <Radio className="h-3.5 w-3.5 animate-pulse" />
              </span>
              <div>
                <h3 className="font-display text-sm font-extrabold text-white">
                  Live Cross-Platform AI Research &amp; Engineering Updates
                </h3>
                <p className="text-[11px] text-slate-400">
                  Auto-fetched across OpenAI, Anthropic, arXiv, HF Papers, Reddit, Mastodon, Substack, Medium &amp; HN
                </p>
              </div>
            </div>
            {onNavigateTab && (
              <button
                type="button"
                onClick={() => onNavigateTab('news')}
                className="text-xs font-semibold text-purple-300 hover:text-white"
              >
                Read All News →
              </button>
            )}
          </div>

          <div className="no-scrollbar flex flex-nowrap snap-x snap-mandatory gap-3 overflow-x-auto pb-1 sm:grid sm:grid-cols-2 sm:overflow-visible sm:pb-0 lg:grid-cols-3 xl:grid-cols-4">
            {crossPlatformLearningFeed.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() =>
                  onSelectInspect
                    ? onSelectInspect({
                        id: item.id,
                        title: item.title,
                        summary: item.summary,
                        url: item.url,
                        discussionUrl: item.discussionUrl,
                        source: item.source,
                        publishedAt: item.publishedAt,
                        tags: item.tags,
                        imageUrl: item.imageUrl,
                        kind: 'news',
                      })
                    : window.open(item.url, '_blank', 'noopener,noreferrer')
                }
                className="glass-inset flex w-[80vw] max-w-[295px] shrink-0 snap-start flex-col justify-between rounded-2xl p-3 text-left transition hover:border-purple-400/50 sm:w-auto sm:max-w-none"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 text-[10px]">
                    <span className="rounded-md bg-purple-500/20 px-2 py-0.5 font-bold text-purple-200">
                      {item.source}
                    </span>
                    <span className="font-mono-num text-slate-400">
                      {formatRelativeTime(item.publishedAt)}
                    </span>
                  </div>
                  <div className="mt-1.5 line-clamp-2 text-xs font-bold leading-snug text-white">
                    {item.title}
                  </div>
                </div>
                <div className="mt-2 text-[10px] font-semibold text-purple-300">
                  Read inside Aetheria →
                </div>
              </button>
            ))}
          </div>
        </GlassCard3D>
      )}

      {/* Interactive 3D Visualization Viewport */}
      <div ref={labContainerRef}>
        <Suspense
          fallback={
            <GlassCard3D className="flex h-[320px] items-center justify-center gap-2 p-6" strong>
              <Loader2 className="h-5 w-5 animate-spin text-purple-300" />
              <span className="text-xs font-semibold text-purple-100">
                Initializing Interactive 3D Neural Engine…
              </span>
            </GlassCard3D>
          }
        >
          <NeuralPrism3DCanvas
            mode={visualMode}
            onModeChange={setVisualMode}
            onInteract={recordLabInteraction}
          />
        </Suspense>
      </div>

      {/* Interactive Micro-Playgrounds (Tokenizer, Temp/Top-P Softmax, Neuron Math) */}
      <Suspense
        fallback={
          <GlassCard3D className="flex h-40 items-center justify-center gap-2 p-6" strong>
            <Loader2 className="h-4 w-4 animate-spin text-purple-300" />
            <span className="text-xs text-slate-300">Loading AI Playgrounds…</span>
          </GlassCard3D>
        }
      >
        <LiveTokenPlayground onInteract={recordLabInteraction} />
      </Suspense>

      {/* 6-Stage Learning Path Roadmap */}
      <div className="space-y-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-purple-400/30 bg-purple-500/15 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-purple-200">
              <Layers className="h-3.5 w-3.5 text-purple-300" />
              Structured 6-Stage Mastery Roadmap
            </span>
            <h2 className="mt-1 font-display text-2xl font-extrabold text-white">
              Core Concepts: <span className="purple-text-gradient">Scratch → Production AI</span>
            </h2>
          </div>

          {/* Simple ELI5 vs Engineer Mode Toggle */}
          <div className="glass-pill inline-flex w-fit items-center gap-1 rounded-2xl p-1">
            <button
              type="button"
              onClick={() => setDepthMode('eli5')}
              className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold transition ${
                depthMode === 'eli5' ? 'purple-accent-btn' : 'text-slate-300 hover:text-white'
              }`}
            >
              <Eye className="h-3.5 w-3.5" /> Intuitive &amp; Visual
            </button>
            <button
              type="button"
              onClick={() => setDepthMode('engineer')}
              className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold transition ${
                depthMode === 'engineer' ? 'purple-accent-btn' : 'text-slate-300 hover:text-white'
              }`}
            >
              <Terminal className="h-3.5 w-3.5" /> Engineer &amp; Math
            </button>
          </div>
        </div>

        {/* Stage Selector Cards (Swipeable on mobile) */}
        <div className="no-scrollbar flex flex-nowrap gap-2.5 overflow-x-auto pb-1.5 md:grid md:grid-cols-3 md:overflow-visible lg:grid-cols-6">
          {ACADEMY_STAGES.map((stage) => {
            const stageConcepts = ACADEMY_CONCEPTS.filter((c) => c.stageId === stage.id);
            const doneCount = stageConcepts.filter((c) =>
              progress.completedIds.includes(c.id)
            ).length;
            const active = selectedStageId === stage.id;
            return (
              <button
                key={stage.id}
                type="button"
                onClick={() =>
                  setSelectedStageId((prev) => (prev === stage.id ? 'all' : stage.id))
                }
                className={`flex min-w-[205px] shrink-0 flex-col justify-between rounded-2xl border p-3.5 text-left transition active:scale-[0.98] md:min-w-0 ${
                  active
                    ? 'border-purple-400 bg-purple-500/20 shadow-[0_0_24px_rgba(168,85,247,0.3)]'
                    : 'glass-inset hover:border-purple-400/50'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`rounded-lg bg-gradient-to-r ${stage.badgeColor} px-2 py-0.5 font-mono-num text-[10px] font-bold text-white`}
                    >
                      Stage {stage.number}
                    </span>
                    <span className="font-mono-num text-[10px] text-slate-400">
                      {doneCount}/{stageConcepts.length}
                    </span>
                  </div>
                  <div className="mt-2 font-display text-xs font-extrabold text-white">
                    {stage.title}
                  </div>
                  <div className="mt-0.5 text-[10px] font-semibold text-purple-300">
                    {stage.roleTitle} · {stage.estimatedHours}
                  </div>
                </div>
                <div className="mt-2.5 flex flex-wrap gap-1">
                  {stage.skills.slice(0, 2).map((sk) => (
                    <span
                      key={sk}
                      className="rounded-md bg-white/5 px-1.5 py-0.5 text-[9px] text-slate-300"
                    >
                      {sk}
                    </span>
                  ))}
                </div>
              </button>
            );
          })}
        </div>

        {selectedStageId !== 'all' && (
          <div className="flex items-center justify-between rounded-2xl border border-purple-400/25 bg-purple-500/10 px-4 py-2 text-xs text-purple-200">
            <span>
              Filtering by{' '}
              <strong>
                {ACADEMY_STAGES.find((s) => s.id === selectedStageId)?.title}
              </strong>{' '}
              ({visibleConcepts.length} lessons)
            </span>
            <button
              type="button"
              onClick={() => setSelectedStageId('all')}
              className="font-bold underline hover:text-white"
            >
              Show All {ACADEMY_CONCEPTS.length} Concepts
            </button>
          </div>
        )}

        {/* Interactive Concept Cards Grid */}
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2 xl:grid-cols-3">
          {visibleConcepts.map((concept) => {
            const isDone = progress.completedIds.includes(concept.id);
            const isQuizSolved = progress.solvedQuizIds.includes(concept.id);
            const stage = ACADEMY_STAGES.find((s) => s.id === concept.stageId);
            const quizOpen = expandedQuizId === concept.id;
            const chosenAnswer = quizAnswers[concept.id];

            return (
              <GlassCard3D key={concept.id} className="p-4 sm:p-5" tiltMax={1.4}>
                <div className="flex h-full flex-col justify-between gap-4">
                  <div className="space-y-3">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-1.5">
                        {stage && (
                          <span className="rounded-xl border border-purple-400/35 bg-purple-500/20 px-2.5 py-0.5 font-mono-num text-[10px] font-bold text-purple-200">
                            Stage {stage.number}: {stage.roleTitle}
                          </span>
                        )}
                        {isQuizSolved && (
                          <span className="inline-flex items-center gap-1 rounded-xl border border-emerald-400/40 bg-emerald-500/20 px-2 py-0.5 text-[10px] font-bold text-emerald-200">
                            <Award className="h-3 w-3" /> Quiz Passed
                          </span>
                        )}
                      </div>

                      <button
                        type="button"
                        onClick={() => toggleConceptDone(concept.id)}
                        className={`inline-flex shrink-0 items-center gap-1 rounded-xl px-2.5 py-1 text-[11px] font-semibold transition ${
                          isDone
                            ? 'border border-emerald-400/50 bg-emerald-500/20 text-emerald-200'
                            : 'glass-pill text-slate-300 hover:text-white'
                        }`}
                      >
                        {isDone ? (
                          <CheckCircle2 className="h-3.5 w-3.5 text-emerald-300" />
                        ) : (
                          <Circle className="h-3.5 w-3.5" />
                        )}
                        {isDone ? 'Learned' : 'Mark Read'}
                      </button>
                    </div>

                    <div>
                      <h3 className="font-display text-base font-extrabold text-white sm:text-lg">
                        {concept.title}
                      </h3>
                      <p className="mt-0.5 text-xs font-medium text-purple-300">
                        {concept.tagline}
                      </p>
                    </div>

                    <div className="glass-inset rounded-2xl p-3.5 text-xs leading-relaxed text-slate-200">
                      <div className="mb-1 flex items-center justify-between text-[10px] font-bold uppercase tracking-wider text-purple-300">
                        <span>
                          {depthMode === 'eli5'
                            ? 'Intuition Breakdown'
                            : 'Systems & Architecture Mechanics'}
                        </span>
                      </div>
                      {depthMode === 'eli5' ? concept.eli5 : concept.engineerDeepDive}
                    </div>

                    <div className="rounded-xl border border-indigo-400/25 bg-[#090617] px-3 py-2 font-mono-num text-[11px] text-indigo-200">
                      <Code2 className="mr-1.5 inline h-3.5 w-3.5 text-fuchsia-300" />
                      {concept.keyFormula}
                    </div>

                    <p className="text-[11px] leading-relaxed text-slate-400">
                      <strong className="text-slate-200">Real-World AI: </strong>
                      {concept.realWorldExample}
                    </p>
                  </div>

                  <div className="space-y-3 border-t border-purple-400/15 pt-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => launchVisualForConcept(concept.visualMode)}
                        className="glass-pill inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-[11px] font-semibold text-purple-200 hover:border-purple-400/60 hover:text-white"
                      >
                        <Network className="h-3.5 w-3.5 text-fuchsia-300" />
                        Inspect in 3D ({concept.visualMode})
                      </button>

                      <button
                        type="button"
                        onClick={() =>
                          setExpandedQuizId((prev) => (prev === concept.id ? null : concept.id))
                        }
                        className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-[11px] font-bold transition ${
                          quizOpen ? 'purple-accent-btn' : 'glass-pill text-slate-200 hover:text-white'
                        }`}
                      >
                        <HelpCircle className="h-3.5 w-3.5" />
                        {quizOpen ? 'Hide Checkpoint Quiz' : 'Take Checkpoint Quiz (+40 XP)'}
                      </button>
                    </div>

                    {quizOpen && (
                      <div className="glass-inset space-y-2 rounded-2xl p-3.5">
                        <p className="text-xs font-bold text-white">{concept.quiz.question}</p>
                        <div className="space-y-1.5">
                          {concept.quiz.options.map((opt, idx) => {
                            const answered = chosenAnswer !== undefined;
                            const isCorrect = idx === concept.quiz.correctIndex;
                            const isChosen = chosenAnswer === idx;
                            return (
                              <button
                                key={opt}
                                type="button"
                                onClick={() => handleAnswerQuiz(concept, idx)}
                                className={`block w-full rounded-xl border px-3 py-2 text-left text-xs transition ${
                                  answered && isCorrect
                                    ? 'border-emerald-400/60 bg-emerald-500/20 text-emerald-100'
                                    : answered && isChosen
                                      ? 'border-rose-400/60 bg-rose-500/20 text-rose-100'
                                      : 'border-white/10 bg-white/[0.03] text-slate-200 hover:border-purple-400/50'
                                }`}
                              >
                                {opt}
                              </button>
                            );
                          })}
                        </div>
                        {chosenAnswer !== undefined && (
                          <div className="rounded-xl bg-purple-500/10 p-2.5 text-[11px] text-purple-100">
                            <strong>
                              {chosenAnswer === concept.quiz.correctIndex
                                ? 'Correct!'
                                : 'Not quite — review why:'}
                            </strong>{' '}
                            {concept.quiz.explanation}
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              </GlassCard3D>
            );
          })}
        </div>
      </div>

      {/* Career Capstone Builds + Live Ecosystem Connections */}
      <GlassCard3D className="p-4 sm:p-6" strong tiltMax={1.2}>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/35 bg-emerald-500/15 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-emerald-200">
              <Bot className="h-3.5 w-3.5" />
              Portfolio Roadmap to Hired AI Engineer
            </span>
            <h3 className="mt-1 font-display text-xl font-extrabold text-white">
              {CAREER_CAPSTONES.length} Capstone Projects That Prove Your Skills
            </h3>
            <p className="mt-0.5 text-xs text-slate-300">
              Build real end-to-end systems from scratch autograd &amp; NanoGPT to Hybrid RAG, Red-Team Firewalls, MCP Agents &amp; 100k Scale Gateways ({progress.builtProjects.length}/{CAREER_CAPSTONES.length} shipped).
            </p>
          </div>

          {onNavigateTab && (
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => onNavigateTab('toolkit')}
                className="glass-pill inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold text-purple-200 hover:text-white"
              >
                <Compass className="h-3.5 w-3.5" /> Prompt Vault &amp; Stack
              </button>
              <button
                type="button"
                onClick={() => onNavigateTab('videos')}
                className="glass-pill inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold text-slate-200 hover:text-white"
              >
                <BookOpen className="h-3.5 w-3.5" /> Karpathy / 3B1B Videos
              </button>
            </div>
          )}
        </div>

        {/* Tier Filter Pills */}
        <div className="no-scrollbar mt-4 flex flex-nowrap items-center gap-1.5 overflow-x-auto pb-1">
          {(['all', 'Beginner', 'Intermediate', 'Advanced', 'Production'] as const).map((tier) => {
            const count =
              tier === 'all'
                ? CAREER_CAPSTONES.length
                : CAREER_CAPSTONES.filter((c) => c.tier === tier).length;
            return (
              <button
                key={tier}
                type="button"
                onClick={() => selectCapstoneTier(tier)}
                className={`shrink-0 rounded-xl px-3 py-1.5 text-[11px] font-bold transition ${
                  capstoneTierFilter === tier
                    ? 'purple-accent-btn'
                    : 'glass-pill text-slate-300 hover:text-white'
                }`}
              >
                {tier === 'all' ? `All Capstones (${count})` : `${tier} (${count})`}
              </button>
            );
          })}
        </div>

        <div className="mt-4 grid grid-cols-1 gap-3.5 md:grid-cols-2 xl:grid-cols-3">
          {visibleCapstones.map((proj) => {
            const built = progress.builtProjects.includes(proj.id);
            const tierBadgeCls = CAPSTONE_TIER_STYLES[proj.tier];
            return (
              <div
                key={proj.id}
                className={`flex flex-col justify-between rounded-2xl border p-4 transition ${
                  built ? 'border-emerald-400/50 bg-emerald-500/10' : 'glass-inset'
                }`}
              >
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span
                        className={`rounded-lg border px-2 py-0.5 text-[10px] font-bold uppercase ${tierBadgeCls}`}
                      >
                        {proj.tier}
                      </span>
                      {proj.trackTag && (
                        <span className="rounded-lg bg-white/[0.06] px-2 py-0.5 text-[10px] font-semibold text-purple-200">
                          {proj.trackTag}
                        </span>
                      )}
                      {proj.estimatedHours && (
                        <span className="inline-flex items-center gap-1 font-mono-num text-[10px] text-slate-400">
                          <Clock className="h-3 w-3" />
                          {proj.estimatedHours}
                        </span>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() => toggleProjectBuilt(proj.id)}
                      className={`inline-flex items-center gap-1 rounded-xl px-2.5 py-1 text-[11px] font-semibold ${
                        built
                          ? 'border border-emerald-400/50 bg-emerald-500/25 text-emerald-100'
                          : 'glass-pill text-slate-300 hover:text-white'
                      }`}
                    >
                      {built ? (
                        <CheckCircle2 className="h-3.5 w-3.5 text-emerald-300" />
                      ) : (
                        <Circle className="h-3.5 w-3.5" />
                      )}
                      {built ? 'Shipped!' : 'Mark Built (+60 XP)'}
                    </button>
                  </div>
                  <h4 className="mt-2 font-display text-sm font-extrabold text-white">
                    {proj.title}
                  </h4>
                  <p className="mt-1 text-xs leading-relaxed text-slate-300">{proj.description}</p>

                  {proj.architectureSteps && proj.architectureSteps.length > 0 && (
                    <div className="mt-3 rounded-xl border border-white/10 bg-black/25 p-2.5">
                      <div className="text-[10px] font-bold uppercase tracking-wider text-purple-300">
                        Build Blueprint Milestones
                      </div>
                      <ol className="mt-1.5 space-y-1">
                        {proj.architectureSteps.map((step, idx) => (
                          <li
                            key={step}
                            className="flex items-start gap-1.5 text-[11px] leading-snug text-slate-200"
                          >
                            <span className="font-mono-num mt-0.5 text-[10px] font-bold text-fuchsia-300">
                              {idx + 1}.
                            </span>
                            <span>{step}</span>
                          </li>
                        ))}
                      </ol>
                    </div>
                  )}
                </div>

                <div className="mt-3 space-y-2 border-t border-white/10 pt-2.5">
                  <div className="flex flex-wrap gap-1.5">
                    {proj.stack.map((st) => (
                      <span
                        key={st}
                        className="rounded-lg bg-white/[0.06] px-2 py-0.5 font-mono-num text-[10px] text-purple-200"
                      >
                        {st}
                      </span>
                    ))}
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="min-w-0 flex-1 text-[11px] text-emerald-300/90">
                      <strong>Deliverable:</strong> {proj.deliverable}
                    </p>
                    {proj.linkedStoryId && (
                      <button
                        type="button"
                        onClick={() => setActiveStoryId(proj.linkedStoryId ?? null)}
                        className="glass-pill inline-flex shrink-0 items-center gap-1 rounded-xl px-2.5 py-1 text-[10px] font-bold text-fuchsia-200 hover:border-fuchsia-400/50 hover:text-white"
                      >
                        <Play className="h-3 w-3 fill-current" /> Study 3D Module
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Progressive Pagination for 16 Capstones */}
        {filteredCapstones.length > DEFAULT_VISIBLE_CAPSTONES && (
          <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-3">
            <span className="font-mono-num text-[11px] text-slate-400">
              Showing {visibleCapstones.length} of {filteredCapstones.length} capstones
            </span>
            <div className="flex flex-wrap items-center gap-2">
              {visibleCapstones.length < filteredCapstones.length && (
                <>
                  <button
                    type="button"
                    onClick={() => setVisibleCapstoneCount((c) => c + 6)}
                    className="purple-accent-btn rounded-xl px-3.5 py-1.5 text-[11px] font-bold active:scale-95"
                  >
                    + Show {Math.min(6, filteredCapstones.length - visibleCapstones.length)} More Capstones
                  </button>
                  <button
                    type="button"
                    onClick={() => setVisibleCapstoneCount(filteredCapstones.length)}
                    className="glass-pill rounded-xl px-3 py-1.5 text-[11px] font-semibold text-purple-200 hover:text-white"
                  >
                    Show All ({filteredCapstones.length})
                  </button>
                </>
              )}
              {visibleCapstoneCount > DEFAULT_VISIBLE_CAPSTONES && (
                <button
                  type="button"
                  onClick={() => setVisibleCapstoneCount(DEFAULT_VISIBLE_CAPSTONES)}
                  className="glass-pill rounded-xl px-3 py-1.5 text-[11px] font-semibold text-slate-300 hover:text-white"
                >
                  Collapse
                </button>
              )}
            </div>
          </div>
        )}
      </GlassCard3D>

      {activeStoryId && (
        <Suspense fallback={null}>
          <AiStoryPlayerModal
            lessonId={activeStoryId}
            completedStoryIds={progress.completedStoryIds}
            solvedQuizIds={progress.solvedQuizIds}
            onClose={() => setActiveStoryId(null)}
            onSelectLesson={(id) => setActiveStoryId(id)}
            onMarkLessonComplete={markStoryCompleted}
            onSolveQuiz={solveStoryQuiz}
            onOpenInteractiveLab={(mode) => launchVisualForConcept(mode)}
          />
        </Suspense>
      )}
    </section>
  );
}
