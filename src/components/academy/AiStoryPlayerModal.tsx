import { useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  Award,
  BookOpen,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Circle,
  Code2,
  Copy,
  HelpCircle,
  Layers,
  ListChecks,
  Network,
  Pause,
  Play,
  Sparkles,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import {
  ALL_AI_TRACKS,
  type StoryLesson,
} from '../../data/academyStories';
import { ALL_ACADEMY_LESSONS } from '../../data/academyAllLessons';
import type { AcademyVisualMode } from '../../data/academyCurriculum';
import { StorySceneDiagram } from './StorySceneDiagram';

interface AiStoryPlayerModalProps {
  lessonId: string | null;
  completedStoryIds: string[];
  solvedQuizIds: string[];
  onClose: () => void;
  onSelectLesson: (id: string) => void;
  onMarkLessonComplete: (id: string) => void;
  onSolveQuiz: (id: string) => void;
  onOpenInteractiveLab?: (mode: AcademyVisualMode) => void;
}

export function AiStoryPlayerModal({
  lessonId,
  completedStoryIds,
  solvedQuizIds,
  onClose,
  onSelectLesson,
  onMarkLessonComplete,
  onSolveQuiz,
  onOpenInteractiveLab,
}: AiStoryPlayerModalProps) {
  const lesson: StoryLesson | null = useMemo(
    () =>
      lessonId
        ? ALL_ACADEMY_LESSONS.find((l) => l.id === lessonId) ?? ALL_ACADEMY_LESSONS[0]
        : null,
    [lessonId]
  );

  const [sceneIdx, setSceneIdx] = useState(0);
  const [rightTab, setRightTab] = useState<'explain' | 'scenes' | 'check'>('explain');
  const [mobilePane, setMobilePane] = useState<'stage' | 'explain' | 'syllabus'>('stage');
  const [syllabusOpen, setSyllabusOpen] = useState(true);
  const [syllabusQuery, setSyllabusQuery] = useState('');
  const [syllabusTrackFilter, setSyllabusTrackFilter] = useState<string>('all');
  const [chosenQuizIdx, setChosenQuizIdx] = useState<number | null>(null);
  const [copiedCode, setCopiedCode] = useState(false);

  // Built-in Web Speech Narrator
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [selectedVoiceURI, setSelectedVoiceURI] = useState<string>('');
  const [speechRate, setSpeechRate] = useState<number>(1.0);
  const [voiceMenuOpen, setVoiceMenuOpen] = useState(false);

  const speechSupported =
    typeof window !== 'undefined' && 'speechSynthesis' in window;

  useEffect(() => {
    setSceneIdx(0);
    setRightTab('explain');
    setMobilePane('stage');
    setChosenQuizIdx(null);
    if (speechSupported) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
    }
  }, [lessonId, speechSupported]);

  useEffect(() => {
    if (!speechSupported) return;
    const loadVoices = () => {
      const available = window.speechSynthesis
        .getVoices()
        .filter((v) => v.lang.toLowerCase().startsWith('en'));
      setVoices(available);
      if (available.length > 0 && !selectedVoiceURI) {
        setSelectedVoiceURI(available[0].voiceURI);
      }
    };
    loadVoices();
    window.speechSynthesis.onvoiceschanged = loadVoices;
    return () => {
      window.speechSynthesis.onvoiceschanged = null;
      window.speechSynthesis.cancel();
    };
  }, [speechSupported, selectedVoiceURI]);

  // Keyboard shortcuts: Esc close, Space narrate, Arrows step scenes
  useEffect(() => {
    if (!lesson) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
        return;
      }
      if (document.activeElement?.tagName === 'INPUT') return;
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        setSceneIdx((i) => Math.min(lesson.scenes.length - 1, i + 1));
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        setSceneIdx((i) => Math.max(0, i - 1));
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [lesson, onClose]);

  const stopSpeech = () => {
    if (speechSupported) window.speechSynthesis.cancel();
    setIsSpeaking(false);
  };

  if (!lesson) return null;

  const scene = lesson.scenes[Math.min(sceneIdx, lesson.scenes.length - 1)] ?? lesson.scenes[0];
  const track = ALL_AI_TRACKS.find((t) => t.id === lesson.trackId);

  const speakCurrentScene = () => {
    if (!speechSupported) return;
    if (isSpeaking) {
      stopSpeech();
      return;
    }
    window.speechSynthesis.cancel();
    const text = `${scene.headline}. ${scene.narrativeParagraphs.join(' ')} Key idea: ${scene.keyIdea}`;
    const utter = new SpeechSynthesisUtterance(text);
    const matchedVoice = voices.find((v) => v.voiceURI === selectedVoiceURI);
    if (matchedVoice) utter.voice = matchedVoice;
    utter.rate = speechRate;
    utter.onend = () => setIsSpeaking(false);
    utter.onerror = () => setIsSpeaking(false);
    setIsSpeaking(true);
    window.speechSynthesis.speak(utter);
  };

  const goToScene = (nextIdx: number) => {
    stopSpeech();
    setSceneIdx(Math.max(0, Math.min(lesson.scenes.length - 1, nextIdx)));
  };

  const filteredLessons = useMemo(
    () =>
      ALL_ACADEMY_LESSONS.filter((l) => {
        const trackMatch =
          syllabusTrackFilter === 'all' || l.trackId === syllabusTrackFilter;
        const queryMatch =
          !syllabusQuery.trim() ||
          `${l.title} ${l.moduleCode} ${l.level}`
            .toLowerCase()
            .includes(syllabusQuery.toLowerCase());
        return trackMatch && queryMatch;
      }),
    [syllabusQuery, syllabusTrackFilter]
  );

  const isCompleted = completedStoryIds.includes(lesson.id);
  const isQuizSolved = solvedQuizIds.includes(lesson.id);

  return createPortal(
    <div
      className="fixed inset-0 z-[90] flex items-center justify-center bg-[#04020b]/92 p-0 backdrop-blur-xl md:p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={lesson.title}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="glass-surface-strong flex h-[100dvh] w-full max-w-[1640px] flex-col overflow-hidden md:h-[94dvh] md:rounded-3xl"
      >
        {/* Top Studio Bar */}
        <header className="flex flex-wrap items-center justify-between gap-2 border-b border-purple-400/20 px-3 py-2.5 sm:px-5">
          <div className="flex min-w-0 items-center gap-2.5">
            <button
              type="button"
              onClick={() => setSyllabusOpen((v) => !v)}
              className="glass-pill hidden items-center gap-1 rounded-xl px-2.5 py-1.5 text-xs font-semibold text-purple-200 md:inline-flex"
              title="Toggle Syllabus"
            >
              <Layers className="h-3.5 w-3.5" />
              <span className="hidden lg:inline">Syllabus</span>
            </button>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-purple-300">
                <span className="rounded-md bg-purple-500/20 px-1.5 py-0.5 font-mono-num">
                  {lesson.moduleCode}
                </span>
                <span className="hidden sm:inline">{track?.title}</span>
              </div>
              <h2 className="truncate font-display text-sm font-extrabold text-white sm:text-base">
                {lesson.title}
              </h2>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {onOpenInteractiveLab && (
              <button
                type="button"
                onClick={() => {
                  stopSpeech();
                  onClose();
                  onOpenInteractiveLab(lesson.linkedVisualMode);
                }}
                className="glass-pill hidden items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold text-fuchsia-200 hover:text-white sm:inline-flex"
              >
                <Network className="h-3.5 w-3.5" />
                Open 3D Sandbox
              </button>
            )}

            <button
              type="button"
              onClick={() => {
                onMarkLessonComplete(lesson.id);
              }}
              className={`inline-flex items-center gap-1 rounded-xl px-3 py-1.5 text-xs font-bold transition ${
                isCompleted
                  ? 'border border-emerald-400/50 bg-emerald-500/20 text-emerald-200'
                  : 'glass-pill text-purple-200 hover:text-white'
              }`}
            >
              <CheckCircle2 className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">{isCompleted ? 'Completed' : 'Complete +35 XP'}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                stopSpeech();
                onClose();
              }}
              aria-label="Close AI story player"
              className="glass-pill rounded-xl p-1.5 text-slate-300 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </header>

        {/* Mobile Pane Switcher */}
        <div className="flex items-center gap-1 border-b border-purple-400/15 bg-black/30 px-3 py-1.5 md:hidden">
          {[
            { id: 'stage' as const, label: 'Visual Stage' },
            { id: 'explain' as const, label: 'Explain & Quiz' },
            { id: 'syllabus' as const, label: `Modules (${ALL_ACADEMY_LESSONS.length})` },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setMobilePane(tab.id)}
              className={`flex-1 rounded-xl py-1.5 text-[11px] font-bold transition ${
                mobilePane === tab.id ? 'purple-accent-btn' : 'text-slate-300'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* 3-Column Interactive Studio Body */}
        <div className="flex min-h-0 flex-1 overflow-hidden">
          {/* LEFT COLUMN: Course Syllabus Sidebar */}
          {(syllabusOpen || mobilePane === 'syllabus') && (
            <aside
              className={`${
                mobilePane === 'syllabus' ? 'flex w-full' : 'hidden md:flex md:w-64 lg:w-72'
              } shrink-0 flex-col border-r border-purple-400/20 bg-black/25 p-3.5`}
            >
              <div className="flex items-center justify-between text-xs">
                <span className="font-display font-bold text-white">Beginner → Advanced Path</span>
                <span className="font-mono-num text-[11px] text-purple-300">
                  {completedStoryIds.length}/{ALL_ACADEMY_LESSONS.length} done
                </span>
              </div>

              <input
                type="text"
                value={syllabusQuery}
                onChange={(e) => setSyllabusQuery(e.target.value)}
                placeholder="Filter 95 AI modules..."
                className="glass-inset mt-2.5 w-full rounded-xl px-3 py-1.5 text-base text-white placeholder-slate-400 outline-none focus:border-purple-400 sm:text-xs"
              />

              <select
                value={syllabusTrackFilter}
                onChange={(e) => setSyllabusTrackFilter(e.target.value)}
                aria-label="Filter syllabus by track"
                className="glass-inset mt-2 w-full rounded-xl bg-[#0b0618] px-2.5 py-1.5 text-[11px] font-semibold text-purple-200 outline-none focus:border-purple-400"
              >
                <option value="all">All 8 Tracks ({ALL_ACADEMY_LESSONS.length} modules)</option>
                {ALL_AI_TRACKS.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.title} ({ALL_ACADEMY_LESSONS.filter((l) => l.trackId === t.id).length})
                  </option>
                ))}
              </select>

              <div className="mt-3 flex-1 space-y-1.5 overflow-y-auto pr-1">
                {filteredLessons.map((item) => {
                  const active = item.id === lesson.id;
                  const done = completedStoryIds.includes(item.id);
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        onSelectLesson(item.id);
                        setMobilePane('stage');
                      }}
                      className={`flex w-full items-start gap-2 rounded-2xl border p-2.5 text-left transition ${
                        active
                          ? 'border-purple-400/70 bg-purple-500/20 text-white'
                          : 'border-white/5 bg-white/[0.02] text-slate-300 hover:border-purple-400/35'
                      }`}
                    >
                      {done ? (
                        <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-400" />
                      ) : (
                        <Circle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-slate-500" />
                      )}
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-1 font-mono-num text-[9px] font-bold text-purple-300">
                          <span>{item.moduleCode}</span>
                          <span
                            className={`rounded px-1 py-0.5 text-[8px] uppercase ${
                              item.level === 'Beginner'
                                ? 'bg-emerald-500/20 text-emerald-300'
                                : item.level === 'Intermediate'
                                  ? 'bg-sky-500/20 text-sky-300'
                                  : 'bg-fuchsia-500/20 text-fuchsia-200'
                            }`}
                          >
                            {item.level}
                          </span>
                          <span className="text-slate-400">· {item.scenes.length}s</span>
                        </div>
                        <div className="line-clamp-2 text-xs font-bold leading-snug">
                          {item.title}
                        </div>
                        <div className="mt-0.5 text-[10px] text-slate-400">{item.duration}</div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </aside>
          )}

          {/* CENTER COLUMN: Interactive Multi-Scene Visual Canvas & Voice Controls */}
          <main
            className={`${
              mobilePane === 'stage' ? 'flex' : 'hidden md:flex'
            } min-w-0 flex-1 flex-col justify-between overflow-y-auto p-3 sm:p-5`}
          >
            <div>
              <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="rounded-lg border border-purple-400/40 bg-purple-500/20 px-2 py-0.5 font-mono-num text-[10px] font-bold uppercase text-purple-200">
                    {scene.stepTag}
                  </span>
                  <span className="font-mono-num text-xs text-slate-400">
                    Scene {sceneIdx + 1} of {lesson.scenes.length}
                  </span>
                </div>

                <div className="flex items-center gap-1.5 text-[11px]">
                  <span className="rounded-lg bg-emerald-500/15 px-2 py-0.5 font-semibold text-emerald-200">
                    {lesson.level}
                  </span>
                  <span className="rounded-lg bg-white/10 px-2 py-0.5 font-mono-num text-slate-300">
                    {lesson.duration}
                  </span>
                </div>
              </div>

              <h3 className="mb-3 font-display text-lg font-extrabold text-white sm:text-xl">
                {scene.headline}
              </h3>

              <StorySceneDiagram scene={scene} isPlaying={isSpeaking} />
            </div>

            {/* Unified Bottom Timeline + Audio Narrator + Prev/Next Scene Bar */}
            <div className="mt-3 space-y-2.5 border-t border-purple-400/15 pt-2.5">
              {/* Scene Dots Stepper */}
              <div className="no-scrollbar flex flex-nowrap items-center gap-1.5 overflow-x-auto pb-0.5">
                {lesson.scenes.map((sc, idx) => {
                  const isCurrent = idx === sceneIdx;
                  const isPast = idx < sceneIdx;
                  return (
                    <button
                      key={sc.id}
                      type="button"
                      onClick={() => goToScene(idx)}
                      className={`inline-flex shrink-0 items-center gap-1.5 rounded-2xl border px-2.5 py-1 text-[11px] font-semibold transition ${
                        isCurrent
                          ? 'border-fuchsia-400 bg-fuchsia-500/25 text-white shadow-[0_0_16px_rgba(232,121,249,0.35)]'
                          : isPast
                            ? 'border-emerald-400/40 bg-emerald-500/15 text-emerald-200'
                            : 'glass-inset text-slate-400 hover:text-white'
                      }`}
                    >
                      <span className="font-mono-num font-bold">{idx + 1}</span>
                      <span>{sc.stepShortLabel}</span>
                    </button>
                  );
                })}
              </div>

              {/* Single Clean Unified Transport Bar */}
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="relative flex items-center gap-2">
                  {speechSupported && (
                    <>
                      <button
                        type="button"
                        onClick={speakCurrentScene}
                        className={`inline-flex items-center gap-1.5 rounded-2xl px-3.5 py-2 text-xs font-bold transition ${
                          isSpeaking
                            ? 'border border-fuchsia-400/60 bg-fuchsia-500/25 text-white'
                            : 'glass-pill text-purple-200 hover:text-white'
                        }`}
                      >
                        {isSpeaking ? (
                          <>
                            <Pause className="h-3.5 w-3.5" /> Pause Voice
                          </>
                        ) : (
                          <>
                            <Play className="h-3.5 w-3.5 fill-current" /> Play Narrator
                          </>
                        )}
                      </button>

                      <button
                        type="button"
                        onClick={() => setVoiceMenuOpen((v) => !v)}
                        className="glass-pill inline-flex items-center gap-1 rounded-xl px-2.5 py-2 text-[11px] font-semibold text-slate-300 hover:text-white"
                        title="Pick narrator voice & speed"
                      >
                        {isSpeaking ? (
                          <Volume2 className="h-3.5 w-3.5 text-purple-300" />
                        ) : (
                          <VolumeX className="h-3.5 w-3.5" />
                        )}
                        <span className="hidden sm:inline">Narrator</span>
                      </button>
                    </>
                  )}

                  {voiceMenuOpen && speechSupported && (
                    <div className="glass-surface-strong absolute bottom-12 left-0 z-30 w-64 space-y-2 rounded-2xl p-3 shadow-2xl">
                      <div className="text-[10px] font-bold uppercase text-purple-300">
                        Voice not to your taste? Pick Narrator
                      </div>
                      <select
                        value={selectedVoiceURI}
                        onChange={(e) => setSelectedVoiceURI(e.target.value)}
                        className="glass-inset w-full rounded-xl bg-[#0c071b] px-2.5 py-1.5 text-xs text-white outline-none"
                      >
                        {voices.map((v) => (
                          <option key={v.voiceURI} value={v.voiceURI}>
                            {v.name} ({v.lang})
                          </option>
                        ))}
                      </select>
                      <div className="flex items-center gap-1.5">
                        {[0.9, 1.0, 1.25].map((rate) => (
                          <button
                            key={rate}
                            type="button"
                            onClick={() => setSpeechRate(rate)}
                            className={`flex-1 rounded-lg py-1 font-mono-num text-[11px] font-bold ${
                              speechRate === rate ? 'purple-accent-btn' : 'glass-inset text-slate-300'
                            }`}
                          >
                            {rate}x
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={sceneIdx === 0}
                    onClick={() => goToScene(sceneIdx - 1)}
                    className="glass-pill inline-flex items-center gap-1 rounded-2xl px-3.5 py-2 text-xs font-semibold text-slate-200 disabled:opacity-40"
                  >
                    <ChevronLeft className="h-3.5 w-3.5" /> Previous
                  </button>

                  {sceneIdx < lesson.scenes.length - 1 ? (
                    <button
                      type="button"
                      onClick={() => goToScene(sceneIdx + 1)}
                      className="purple-accent-btn inline-flex items-center gap-1 rounded-2xl px-4 py-2 text-xs font-bold"
                    >
                      Next Scene <ChevronRight className="h-3.5 w-3.5" />
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => {
                        onMarkLessonComplete(lesson.id);
                        setRightTab('check');
                        setMobilePane('explain');
                      }}
                      className="purple-accent-btn inline-flex items-center gap-1 rounded-2xl px-4 py-2 text-xs font-bold"
                    >
                      <Award className="h-3.5 w-3.5" /> Take Final Check
                    </button>
                  )}
                </div>
              </div>
            </div>
          </main>

          {/* RIGHT COLUMN: Explain / Scenes / Quiz Drawer (AI Atlas Right Panel!) */}
          <aside
            className={`${
              mobilePane === 'explain' ? 'flex w-full' : 'hidden md:flex md:w-72 xl:w-84'
            } shrink-0 flex-col border-l border-purple-400/20 bg-black/25`}
          >
            <div className="grid grid-cols-3 gap-1 border-b border-purple-400/20 p-2">
              {[
                { id: 'explain' as const, label: 'Explain', icon: BookOpen },
                { id: 'scenes' as const, label: `Scenes · ${lesson.scenes.length}`, icon: ListChecks },
                { id: 'check' as const, label: isQuizSolved ? 'Aced ✓' : 'Check', icon: HelpCircle },
              ].map(({ id, label, icon: Icon }) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setRightTab(id)}
                  className={`inline-flex items-center justify-center gap-1 rounded-xl py-1.5 text-[11px] font-bold transition ${
                    rightTab === id
                      ? 'purple-accent-btn'
                      : 'text-slate-300 hover:bg-white/5 hover:text-white'
                  }`}
                >
                  <Icon className="h-3 w-3" />
                  <span>{label}</span>
                </button>
              ))}
            </div>

            <div className="flex-1 overflow-y-auto p-4">
              {rightTab === 'explain' && (
                <div className="space-y-4">
                  <div>
                    <div className="flex items-center justify-between text-[10px] font-bold uppercase tracking-wider text-purple-300">
                      <span>{scene.stepTag}</span>
                      <span>
                        Scene {sceneIdx + 1}/{lesson.scenes.length}
                      </span>
                    </div>
                    <h4 className="mt-1 font-display text-base font-extrabold text-white">
                      {scene.headline}
                    </h4>
                  </div>

                  <div className="space-y-2.5 text-xs leading-relaxed text-slate-200">
                    {scene.narrativeParagraphs.map((para, i) => (
                      <p key={i}>{para}</p>
                    ))}
                  </div>

                  <div className="rounded-2xl border border-purple-400/40 bg-purple-500/15 p-3.5">
                    <div className="flex items-center gap-1.5 text-[10px] font-extrabold uppercase tracking-wider text-purple-200">
                      <Sparkles className="h-3.5 w-3.5 text-fuchsia-300" />
                      <span>Key Idea</span>
                    </div>
                    <p className="mt-1.5 text-xs font-medium leading-relaxed text-purple-50">
                      {scene.keyIdea}
                    </p>
                  </div>

                  {scene.codeSnippet && (
                    <div className="rounded-2xl border border-indigo-400/35 bg-[#0a0618] p-3">
                      <div className="mb-1.5 flex items-center justify-between">
                        <span className="inline-flex items-center gap-1 font-mono-num text-[10px] font-bold uppercase text-indigo-300">
                          <Code2 className="h-3 w-3 text-fuchsia-300" />
                          Code &amp; Math View
                        </span>
                        <button
                          type="button"
                          onClick={async () => {
                            try {
                              await navigator.clipboard.writeText(scene.codeSnippet!);
                              setCopiedCode(true);
                              setTimeout(() => setCopiedCode(false), 1600);
                            } catch {
                              // ignore
                            }
                          }}
                          className="inline-flex items-center gap-1 rounded-lg bg-purple-500/20 px-2 py-0.5 text-[10px] font-semibold text-purple-200 hover:bg-purple-500/40"
                        >
                          {copiedCode ? <Check className="h-3 w-3 text-emerald-300" /> : <Copy className="h-3 w-3" />}
                          {copiedCode ? 'Copied' : 'Copy'}
                        </button>
                      </div>
                      <pre className="overflow-x-auto font-mono-num text-[11px] leading-relaxed text-indigo-100">
                        <code>{scene.codeSnippet}</code>
                      </pre>
                    </div>
                  )}

                  <div>
                    <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                      In This Scene You Learn
                    </div>
                    <ol className="mt-2 space-y-2">
                      {scene.objectives.map((obj, idx) => (
                        <li key={obj} className="flex items-start gap-2 text-xs text-slate-200">
                          <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full border border-purple-400/35 bg-purple-500/20 font-mono-num text-[10px] font-bold text-purple-200">
                            {idx + 1}
                          </span>
                          <span className="leading-snug">{obj}</span>
                        </li>
                      ))}
                    </ol>
                  </div>
                </div>
              )}

              {rightTab === 'scenes' && (
                <div className="space-y-2">
                  {lesson.scenes.map((sc, idx) => (
                    <button
                      key={sc.id}
                      type="button"
                      onClick={() => goToScene(idx)}
                      className={`w-full rounded-2xl border p-3 text-left transition ${
                        idx === sceneIdx
                          ? 'border-purple-400 bg-purple-500/20 text-white'
                          : 'glass-inset text-slate-300 hover:border-purple-400/40'
                      }`}
                    >
                      <div className="flex items-center justify-between font-mono-num text-[10px] font-bold text-purple-300">
                        <span>
                          Scene {idx + 1} · {sc.stepTag}
                        </span>
                      </div>
                      <div className="mt-1 text-xs font-bold leading-snug">{sc.headline}</div>
                    </button>
                  ))}
                </div>
              )}

              {rightTab === 'check' && (
                <div className="space-y-3">
                  <span className="inline-flex items-center gap-1 rounded-full border border-amber-400/35 bg-amber-500/15 px-2.5 py-0.5 text-[10px] font-bold uppercase text-amber-200">
                    <Award className="h-3 w-3" /> Checkpoint (+40 XP)
                  </span>
                  <h4 className="font-display text-sm font-bold text-white">
                    {lesson.quizQuestion}
                  </h4>

                  <div className="space-y-2">
                    {lesson.quizOptions.map((opt, idx) => {
                      const answered = chosenQuizIdx !== null;
                      const correct = idx === lesson.quizCorrectIndex;
                      const chosen = chosenQuizIdx === idx;
                      return (
                        <button
                          key={opt}
                          type="button"
                          onClick={() => {
                            setChosenQuizIdx(idx);
                            if (idx === lesson.quizCorrectIndex) {
                              onSolveQuiz(lesson.id);
                              onMarkLessonComplete(lesson.id);
                            }
                          }}
                          className={`block w-full rounded-xl border p-2.5 text-left text-xs transition ${
                            answered && correct
                              ? 'border-emerald-400/60 bg-emerald-500/20 text-emerald-100'
                              : answered && chosen
                                ? 'border-rose-400/60 bg-rose-500/20 text-rose-100'
                                : 'glass-inset text-slate-200 hover:border-purple-400/50'
                          }`}
                        >
                          {opt}
                        </button>
                      );
                    })}
                  </div>

                  {chosenQuizIdx !== null && (
                    <div className="rounded-xl border border-purple-400/30 bg-purple-500/15 p-3 text-xs leading-relaxed text-purple-100">
                      <strong>
                        {chosenQuizIdx === lesson.quizCorrectIndex
                          ? 'Exact Match! '
                          : 'Close — Key Insight: '}
                      </strong>
                      {lesson.quizExplanation}
                    </div>
                  )}
                </div>
              )}
            </div>
          </aside>
        </div>
      </div>
    </div>,
    document.body
  );
}
