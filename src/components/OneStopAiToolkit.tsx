import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowUpRight,
  BookOpen,
  Bookmark,
  Check,
  Compass,
  Copy,
  Database,
  Loader2,
  Plus,
  RefreshCw,
  Search,
  SlidersHorizontal,
  Sparkles,
  Wand2,
} from 'lucide-react';
import type {
  PromptGuideItem,
  PromptsCatalogResponse,
  PromptVaultItem,
  SavedBookmark,
} from '../types/pulse';
import { formatCompactNumber, formatRelativeTime } from '../utils/format';
import { BrandBadge } from './BrandLogos';
import { GlassCard3D } from './GlassCard3D';
import type { InspectPayload } from './Modals';
import { CreatePromptModal, PromptStudioModal } from './PromptStudioModal';

interface OneStopAiToolkitProps {
  compact?: boolean;
  onSeeAll?: () => void;
  onSearchTopic?: (q: string) => void;
  onSelectInspect?: (item: InspectPayload) => void;
  isSaved?: (id: string) => boolean;
  onToggleSave?: (bookmark: Omit<SavedBookmark, 'savedAt'>) => void;
}

interface GoalBlueprint {
  id: string;
  goal: string;
  emoji: string;
  bestOverall: {
    name: string;
    pricing: string;
    speedTag: string;
    why: string;
    highlights: string[];
    imageUrl: string;
    url: string;
  };
  freeOpenAlternative: {
    name: string;
    pricing: string;
    speedTag: string;
    why: string;
    highlights: string[];
    imageUrl: string;
    url: string;
  };
  proPrompt: string;
}

const GOAL_BLUEPRINTS: GoalBlueprint[] = [
  {
    id: 'coding',
    goal: 'Coding & Agents',
    emoji: '💻',
    bestOverall: {
      name: 'Google Antigravity / Claude Code / Cursor',
      pricing: 'Free Tier + Pro',
      speedTag: 'Multi-Agent IDE',
      why: 'Full-repo autonomous refactors, parallel terminal + browser QA verification, and MCP tool integration.',
      highlights: ['Parallel agent orchestration', 'Live browser visual QA', 'MCP & custom skills'],
      imageUrl: '/images/mascot-fox.jpg',
      url: 'https://antigravity.google/',
    },
    freeOpenAlternative: {
      name: 'Ollama (Qwen2.5-Coder) + GitHub Models',
      pricing: '100% Free / Local',
      speedTag: 'Zero API Cost',
      why: 'Run open coding models locally or prototype frontier LLMs free using your GitHub account.',
      highlights: ['Runs offline & private', 'Zero per-token billing', 'OpenAI-compatible API'],
      imageUrl: '/images/mascot-shiba.jpg',
      url: 'https://github.com/marketplace/models',
    },
    proPrompt:
      'Act as a senior staff engineer. Inspect the existing patterns in this codebase first, outline a minimal modular plan, implement with strict types and zero duplicated logic, and verify via tests.',
  },
  {
    id: 'images',
    goal: 'Images & 3D Art',
    emoji: '🎨',
    bestOverall: {
      name: 'Flux Pro / Midjourney / Krea AI',
      pricing: 'Freemium',
      speedTag: '4K & Typography',
      why: 'Studio photorealism, crisp text-in-image rendering, real-time canvas upscaling, and style consistency.',
      highlights: ['Sharp typography fidelity', 'Real-time canvas brush', 'Consistent character seeds'],
      imageUrl: '/images/mascot-shiba.jpg',
      url: 'https://www.krea.ai',
    },
    freeOpenAlternative: {
      name: 'ComfyUI + Hugging Face Flux Spaces',
      pricing: 'Open Weights / Free',
      speedTag: 'Node Studio',
      why: 'Build reproducible open-weight diffusion & LoRA pipelines locally or free in HF Spaces.',
      highlights: ['ControlNet & LoRA nodes', 'Unlimited free HF runs', 'Zero cloud censorship'],
      imageUrl: '/images/mascot-gift.jpg',
      url: 'https://huggingface.co/spaces',
    },
    proPrompt:
      '3D translucent frosted glassmorphic render, soft amethyst rim lighting, crisp studio depth of field, centered hero subject, clean composition, zero text or watermarks.',
  },
  {
    id: 'video',
    goal: 'Video & Motion',
    emoji: '🎬',
    bestOverall: {
      name: 'Runway Gen-4 / Kling AI / Veo',
      pricing: 'Credit Tiers',
      speedTag: 'Cinema Motion',
      why: 'Physics-aware camera sweeps, consistent recurring characters, and keyframe-to-video control.',
      highlights: ['Camera pan/zoom lock', 'Character reference lock', 'High temporal coherence'],
      imageUrl: '/images/mascot-fox.jpg',
      url: 'https://runwayml.com',
    },
    freeOpenAlternative: {
      name: 'Wan / HunyuanVideo on HF Spaces',
      pricing: 'Open Source Free',
      speedTag: 'Open Video',
      why: 'Test cutting-edge open-weight video synthesis directly in Hugging Face Spaces without GPU setup.',
      highlights: ['Image-to-video open weights', 'Free community ZeroGPU', 'Exportable MP4 workflows'],
      imageUrl: '/images/mascot-owl.jpg',
      url: 'https://huggingface.co/spaces?search=video',
    },
    proPrompt:
      'Slow dolly-in tracking shot, soft volumetric violet rim light, smooth 24fps motion, subject maintains steady eye contact, shallow depth of field.',
  },
  {
    id: 'voice',
    goal: 'Voice & Music',
    emoji: '🎧',
    bestOverall: {
      name: 'ElevenLabs / Suno / Udio',
      pricing: 'Free Starter Tier',
      speedTag: '<100ms Voice',
      why: 'Lifelike multilingual voice dubbing, real-time conversational agents, and full-song stem production.',
      highlights: ['29+ languages & dubbing', 'Custom voice cloning', 'Studio music stems'],
      imageUrl: '/images/mascot-shiba.jpg',
      url: 'https://elevenlabs.io',
    },
    freeOpenAlternative: {
      name: 'Kokoro TTS / Whisper / HF Audio Spaces',
      pricing: '100% Open Source',
      speedTag: 'Fast Local',
      why: 'Ultra-lightweight open TTS and Whisper speech-to-text running free on Hugging Face or local CPU.',
      highlights: ['Runs fast on laptop CPU', 'Private transcription', 'Commercial MIT/Apache'],
      imageUrl: '/images/mascot-gift.jpg',
      url: 'https://huggingface.co/spaces?search=tts',
    },
    proPrompt:
      'Warm, conversational studio voice pacing with subtle natural pauses, clear emphasis on key metrics, zero robotic cadence.',
  },
  {
    id: 'research',
    goal: 'Research & PDFs',
    emoji: '📚',
    bestOverall: {
      name: 'Perplexity / Google NotebookLM',
      pricing: 'Generous Free Tier',
      speedTag: 'Cited Answers',
      why: 'Live web citations plus multi-document Audio Overviews grounded strictly in your uploaded sources.',
      highlights: ['Inline clickable citations', '50+ PDF source notebooks', 'Podcast Audio Overviews'],
      imageUrl: '/images/mascot-owl.jpg',
      url: 'https://notebooklm.google.com',
    },
    freeOpenAlternative: {
      name: 'Google AI Studio (1M+ Context) + arXiv',
      pricing: 'Free API / Web',
      speedTag: '1M+ Tokens',
      why: 'Drop entire textbooks, legal docs, or codebases free into Gemini 1M+ token context windows.',
      highlights: ['Zero hallucination grounding', 'Free API key prototyping', 'Multimodal video/PDF input'],
      imageUrl: '/images/mascot-fox.jpg',
      url: 'https://aistudio.google.com/',
    },
    proPrompt:
      'Synthesize only verifiable claims from the provided sources. List key findings, numerical benchmarks, edge-case limitations, and open questions concisely.',
  },
  {
    id: 'automation',
    goal: 'Workflows & MCP',
    emoji: '⚡',
    bestOverall: {
      name: 'n8n + Dify + MCP Servers',
      pricing: 'Open Core / Cloud',
      speedTag: 'Visual Agents',
      why: 'Connect LLMs visually to Slack, Postgres, GitHub, Notion, and webhooks with human-in-the-loop gates.',
      highlights: ['400+ app connectors', 'RAG + evaluation studio', 'Self-hostable Docker stack'],
      imageUrl: '/images/mascot-gift.jpg',
      url: 'https://dify.ai',
    },
    freeOpenAlternative: {
      name: 'Cloudflare Workers AI + OpenRouter :free',
      pricing: '10k Neurons/Day Free',
      speedTag: 'Edge Serverless',
      why: 'Run daily free edge inference on Cloudflare and route open models zero-cost via OpenRouter `:free`.',
      highlights: ['No credit card starter', 'Global edge latency', 'OpenAI SDK compatible'],
      imageUrl: '/images/mascot-shiba.jpg',
      url: 'https://developers.cloudflare.com/workers-ai/',
    },
    proPrompt:
      'Design an idempotent workflow: validate input schema -> route to fast model for classification -> escalate edge cases -> emit structured JSON audit log.',
  },
  {
    id: 'data',
    goal: 'Data & SQL',
    emoji: '📊',
    bestOverall: {
      name: 'Claude / Julius AI / Hex Magic',
      pricing: 'Freemium',
      speedTag: 'Charts & SQL',
      why: 'Upload CSVs, generate verified Python/SQL transforms, detect anomalies, and build interactive charts.',
      highlights: ['Clean SQL & Python code', 'Automated anomaly checks', 'Instant chart narratives'],
      imageUrl: '/images/mascot-owl.jpg',
      url: 'https://julius.ai',
    },
    freeOpenAlternative: {
      name: 'DuckDB + Ollama / Kaggle Notebooks',
      pricing: '30h/wk Free GPU',
      speedTag: 'Local Fast SQL',
      why: 'Combine local DuckDB analytical speed with 30 hours/week of free Kaggle cloud GPU notebooks.',
      highlights: ['Zero data leaves laptop', 'Instant Parquet queries', 'Free T4/P100 GPUs'],
      imageUrl: '/images/mascot-fox.jpg',
      url: 'https://www.kaggle.com/code',
    },
    proPrompt:
      'Inspect this schema and sample rows. Write clean, index-friendly SQL to answer [BUSINESS_QUESTION], state edge assumptions (NULLs, timezones), and highlight anomalies.',
  },
  {
    id: 'writing',
    goal: 'Writing & Growth',
    emoji: '✍️',
    bestOverall: {
      name: 'Claude / ChatGPT Canvas / Notion AI',
      pricing: 'Free + Pro',
      speedTag: 'Editorial Craft',
      why: 'Natural human-sounding prose, inline side-by-side editing, and strict tone-of-voice matching.',
      highlights: ['Zero robotic fluff style', 'Inline section rewrites', 'Multi-format repurposing'],
      imageUrl: '/images/mascot-shiba.jpg',
      url: 'https://claude.ai',
    },
    freeOpenAlternative: {
      name: 'HuggingChat + Open-Weight Models',
      pricing: '100% Free Web',
      speedTag: 'No Paywall',
      why: 'Draft, translate, and refine articles free using open-weight Llama, Qwen, and Mistral models.',
      highlights: ['Custom system personas', 'Web search toggle', 'Zero monthly fees'],
      imageUrl: '/images/mascot-gift.jpg',
      url: 'https://huggingface.co/chat/',
    },
    proPrompt:
      'Rewrite this draft for [TARGET_AUDIENCE]. Cut filler words by 30%, lead with the sharpest concrete takeaway, use clear subheadings, and keep an authentic human tone.',
  },
];

const PROMPT_CATEGORIES = [
  { id: 'all', label: 'All Prompts' },
  { id: 'pro', label: 'Pro System Prompts' },
  { id: 'Coding & Dev', label: 'Coding & Dev' },
  { id: 'Image & 3D Visuals', label: 'Image & 3D Art' },
  { id: 'Research & Learning', label: 'Research & Study' },
  { id: 'Business & Strategy', label: 'Business & Strategy' },
  { id: 'Writing & Personas', label: 'Writing & Personas' },
];

const CUSTOM_PROMPTS_KEY = 'aetheria-custom-prompts-v1';

export function OneStopAiToolkit({
  compact = false,
  onSeeAll,
  onSearchTopic,
  onSelectInspect,
  isSaved,
  onToggleSave,
}: OneStopAiToolkitProps) {
  const [selectedGoalId, setSelectedGoalId] = useState(GOAL_BLUEPRINTS[0].id);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  // Live Prompt Vault state
  const [promptCat, setPromptCat] = useState('all');
  const [promptQuery, setPromptQuery] = useState('');
  const [promptPage, setPromptPage] = useState(1);
  const [catalog, setCatalog] = useState<PromptsCatalogResponse | null>(null);
  const [loadingPrompts, setLoadingPrompts] = useState(true);
  const [fetchingMore, setFetchingMore] = useState(false);

  const [studioPrompt, setStudioPrompt] = useState<PromptVaultItem | null>(null);
  const [createOpen, setCreateOpen] = useState(false);
  const [failedGuideImages, setFailedGuideImages] = useState<Record<string, boolean>>({});
  const hasCatalogRef = useRef(false);
  const [customPrompts, setCustomPrompts] = useState<PromptVaultItem[]>(() => {
    try {
      const raw = localStorage.getItem(CUSTOM_PROMPTS_KEY);
      return raw ? (JSON.parse(raw) as PromptVaultItem[]) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(CUSTOM_PROMPTS_KEY, JSON.stringify(customPrompts));
    } catch {
      // ignore storage quota errors
    }
  }, [customPrompts]);

  const fetchPrompts = useCallback(
    async ({ fetchMore = false, limit = compact ? 6 : 12 } = {}) => {
      if (fetchMore) setFetchingMore(true);
      else if (!hasCatalogRef.current) setLoadingPrompts(true);

      try {
        const params = new URLSearchParams({
          category: promptCat,
          q: promptQuery.trim(),
          page: '1',
          limit: String(limit * promptPage),
        });
        if (fetchMore) params.set('fetchMore', '1');
        const res = await fetch(`/api/prompts?${params.toString()}`);
        if (!res.ok) throw new Error('Prompt API unavailable');
        const data = (await res.json()) as PromptsCatalogResponse;
        hasCatalogRef.current = true;
        setCatalog(data);
      } catch {
        // leave existing catalog if transient error
      } finally {
        setLoadingPrompts(false);
        setFetchingMore(false);
      }
    },
    [promptCat, promptQuery, promptPage, compact]
  );

  useEffect(() => {
    const timer = setTimeout(() => {
      void fetchPrompts({ fetchMore: false });
    }, 150);
    return () => clearTimeout(timer);
  }, [fetchPrompts]);

  const active = GOAL_BLUEPRINTS.find((g) => g.id === selectedGoalId) || GOAL_BLUEPRINTS[0];

  const handleCopy = async (key: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      setTimeout(() => setCopiedKey((prev) => (prev === key ? null : prev)), 1800);
    } catch {
      // ignore clipboard errors
    }
  };

  const mergedPrompts = useMemo(() => {
    const apiItems = catalog?.items ?? [];
    const matchingCustom = customPrompts.filter((p) => {
      const catMatch =
        promptCat === 'all' ||
        promptCat === 'pro' ||
        p.category.toLowerCase().includes(promptCat.toLowerCase());
      const q = promptQuery.trim().toLowerCase();
      const qMatch = !q || `${p.title} ${p.summary} ${p.prompt}`.toLowerCase().includes(q);
      return catMatch && qMatch;
    });
    const combined = [...matchingCustom, ...apiItems];
    return compact ? combined.slice(0, 6) : combined;
  }, [catalog, customPrompts, promptCat, promptQuery, compact]);

  const guides: PromptGuideItem[] = catalog?.guides ?? [];
  const datasets = catalog?.datasets ?? [];
  const totalReady = (catalog?.totalCatalog ?? 0) + customPrompts.length;

  return (
    <section className="space-y-7">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3.5">
          <div className="hidden h-14 w-14 shrink-0 overflow-hidden rounded-2xl border border-purple-400/45 bg-[#090616] shadow-lg shadow-purple-900/40 sm:block">
            <img
              src="/images/mascot-shiba.jpg"
              alt="One-Stop AI Studio Companion"
              className="h-full w-full object-cover"
            />
          </div>
          <div>
            <div className="mb-1 inline-flex items-center gap-1.5 rounded-full border border-purple-400/30 bg-purple-500/15 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-purple-200">
              <Compass className="h-3.5 w-3.5 text-purple-300" />
              <span>One-Stop AI Workbench &amp; Live Prompt Vault</span>
            </div>
            <h2 className="font-display text-2xl font-extrabold text-white sm:text-3xl">
              Tool Finder, Visual Details &amp; <span className="purple-text-gradient">{totalReady || '150'}+ Live Prompts</span>
            </h2>
          </div>
        </div>

        {compact && onSeeAll && (
          <button
            type="button"
            onClick={onSeeAll}
            className="glass-pill rounded-2xl px-4 py-2 text-xs font-semibold text-purple-200 transition hover:text-white active:scale-95"
          >
            Open Full Workbench &amp; Prompt Studio →
          </button>
        )}
      </div>

      {/* Interactive Goal Selector Pills */}
      <div className="no-scrollbar flex flex-nowrap items-center gap-2 overflow-x-auto pb-1 sm:flex-wrap sm:overflow-visible sm:pb-0">
        {GOAL_BLUEPRINTS.map((bp) => {
          const isActive = bp.id === active.id;
          return (
            <button
              key={bp.id}
              type="button"
              onClick={() => setSelectedGoalId(bp.id)}
              className={`inline-flex shrink-0 whitespace-nowrap items-center gap-1.5 rounded-2xl px-4 py-2 text-xs font-semibold transition active:scale-95 ${
                isActive
                  ? 'purple-accent-btn'
                  : 'glass-pill text-slate-300 hover:text-white'
              }`}
            >
              <span>{bp.emoji}</span>
              <span>{bp.goal}</span>
            </button>
          );
        })}
      </div>

      {/* Tool Recommendation Showcase (With Rich Visuals, Specs & Details) */}
      <GlassCard3D className="p-5 sm:p-6" strong>
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          {/* Best Overall Card */}
          <div className="glass-inset glow-block flex flex-col justify-between overflow-hidden rounded-2xl p-4">
            <div>
              <div className="relative mb-3.5 aspect-[16/6] w-full overflow-hidden rounded-xl border border-white/15 bg-[#09090d]">
                <img
                  src={active.bestOverall.imageUrl}
                  alt={active.bestOverall.name}
                  className="h-full w-full object-cover opacity-80 grayscale-[0.65] contrast-[1.08] transition duration-300 group-hover:grayscale-0"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#08080c] via-[#08080c]/35 to-transparent" />
                <div className="absolute bottom-2.5 left-3 flex items-center gap-2">
                  <span className="rounded-lg border border-white/25 bg-[#ef233c]/90 px-2 py-0.5 text-[10px] font-bold uppercase text-white backdrop-blur-md">
                    Best Overall
                  </span>
                  <span className="rounded-lg bg-black/65 px-2 py-0.5 font-mono-num text-[10px] font-semibold text-purple-200 backdrop-blur-md">
                    {active.bestOverall.pricing} · {active.bestOverall.speedTag}
                  </span>
                </div>
              </div>

              <div className="flex items-start justify-between gap-2">
                <h3 className="font-display text-base font-bold text-white sm:text-lg">
                  {active.bestOverall.name}
                </h3>
                <BrandBadge hint={active.bestOverall.name} size="sm" />
              </div>

              <p className="mt-1.5 text-xs leading-relaxed text-slate-300">
                {active.bestOverall.why}
              </p>

              <ul className="mt-3 space-y-1">
                {active.bestOverall.highlights.map((pt) => (
                  <li key={pt} className="flex items-center gap-2 text-[11px] text-purple-200">
                    <span className="h-1.5 w-1.5 rounded-full bg-purple-400" />
                    <span>{pt}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-purple-400/15 pt-3">
              <div className="flex items-center gap-2">
                {onSelectInspect && (
                  <button
                    type="button"
                    onClick={() =>
                      onSelectInspect({
                        title: active.bestOverall.name,
                        summary: `${active.bestOverall.why}\n\nKey highlights: ${active.bestOverall.highlights.join(' · ')}`,
                        url: active.bestOverall.url,
                        source: active.goal,
                        imageUrl: active.bestOverall.imageUrl,
                        tags: [active.bestOverall.pricing, active.bestOverall.speedTag],
                      })
                    }
                    className="inline-flex items-center gap-1 text-[11px] font-semibold text-purple-300 hover:text-white"
                  >
                    <BookOpen className="h-3.5 w-3.5" /> Inspect Details
                  </button>
                )}
                {onSearchTopic && (
                  <button
                    type="button"
                    onClick={() => onSearchTopic(active.goal.split(' ')[0])}
                    className="text-[11px] font-semibold text-slate-400 hover:text-purple-200"
                  >
                    · Live Feed
                  </button>
                )}
              </div>
              <a
                href={active.bestOverall.url}
                target="_blank"
                rel="noopener noreferrer"
                className="purple-accent-btn inline-flex items-center gap-1 rounded-xl px-3.5 py-1.5 text-[11px] font-semibold"
              >
                Launch <ArrowUpRight className="h-3 w-3" />
              </a>
            </div>
          </div>

          {/* Free / Open Source Alternative Card */}
          <div className="glass-inset glow-block flex flex-col justify-between overflow-hidden rounded-2xl p-4">
            <div>
              <div className="relative mb-3.5 aspect-[16/6] w-full overflow-hidden rounded-xl border border-white/15 bg-[#09090d]">
                <img
                  src={active.freeOpenAlternative.imageUrl}
                  alt={active.freeOpenAlternative.name}
                  className="h-full w-full object-cover opacity-80 grayscale-[0.65] contrast-[1.08] transition duration-300 group-hover:grayscale-0"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#08080c] via-[#08080c]/35 to-transparent" />
                <div className="absolute bottom-2.5 left-3 flex items-center gap-2">
                  <span className="rounded-lg border border-white/25 bg-white/15 px-2 py-0.5 text-[10px] font-bold uppercase text-white backdrop-blur-md">
                    Free / Open Source
                  </span>
                  <span className="rounded-lg bg-black/75 px-2 py-0.5 font-mono-num text-[10px] font-semibold text-zinc-200 backdrop-blur-md">
                    {active.freeOpenAlternative.pricing} · {active.freeOpenAlternative.speedTag}
                  </span>
                </div>
              </div>

              <div className="flex items-start justify-between gap-2">
                <h3 className="font-display text-base font-bold text-white sm:text-lg">
                  {active.freeOpenAlternative.name}
                </h3>
                <BrandBadge hint={active.freeOpenAlternative.name} size="sm" />
              </div>

              <p className="mt-1.5 text-xs leading-relaxed text-slate-300">
                {active.freeOpenAlternative.why}
              </p>

              <ul className="mt-3 space-y-1">
                {active.freeOpenAlternative.highlights.map((pt) => (
                  <li key={pt} className="flex items-center gap-2 text-[11px] text-emerald-200">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                    <span>{pt}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-4 flex items-center justify-between border-t border-purple-400/15 pt-3">
              {onSelectInspect && (
                <button
                  type="button"
                  onClick={() =>
                    onSelectInspect({
                      title: active.freeOpenAlternative.name,
                      summary: `${active.freeOpenAlternative.why}\n\nKey highlights: ${active.freeOpenAlternative.highlights.join(' · ')}`,
                      url: active.freeOpenAlternative.url,
                      source: `${active.goal} (Free / Open)`,
                      imageUrl: active.freeOpenAlternative.imageUrl,
                      tags: [active.freeOpenAlternative.pricing, active.freeOpenAlternative.speedTag],
                    })
                  }
                  className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-300 hover:text-white"
                >
                  <BookOpen className="h-3.5 w-3.5" /> Inspect Details
                </button>
              )}
              <a
                href={active.freeOpenAlternative.url}
                target="_blank"
                rel="noopener noreferrer"
                className="glass-pill inline-flex items-center gap-1 rounded-xl px-3.5 py-1.5 text-[11px] font-semibold text-emerald-200 hover:text-white"
              >
                Try Free <ArrowUpRight className="h-3 w-3" />
              </a>
            </div>
          </div>
        </div>

        {/* Ready-to-Copy Pro Goal Prompt */}
        <div className="glass-inset mt-4 rounded-2xl p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-purple-300">
              <Wand2 className="h-3.5 w-3.5" />
              Ready-to-Copy {active.goal} Prompt
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() =>
                  setStudioPrompt({
                    id: `goal-studio-${active.id}`,
                    title: `${active.goal} Master Prompt`,
                    category: active.goal,
                    badge: 'Goal Prompt',
                    recommendedModel: active.bestOverall.name,
                    summary: active.bestOverall.why,
                    exampleOutput: `Produces clean ${active.goal.toLowerCase()} workflows.`,
                    imageUrl: active.bestOverall.imageUrl,
                    source: 'Aetheria Workbench',
                    author: 'Aetheria Studio',
                    url: active.bestOverall.url,
                    tags: [active.goal],
                    prompt: active.proPrompt,
                  })
                }
                className="glass-pill inline-flex items-center gap-1 rounded-xl px-3 py-1 text-[11px] font-semibold text-purple-200 hover:text-white"
              >
                <SlidersHorizontal className="h-3 w-3" /> Customize
              </button>
              <button
                type="button"
                onClick={() => void handleCopy(`goal-${active.id}`, active.proPrompt)}
                className="purple-accent-btn inline-flex items-center gap-1 rounded-xl px-3 py-1 text-[11px] font-semibold"
              >
                {copiedKey === `goal-${active.id}` ? (
                  <>
                    <Check className="h-3 w-3" /> Copied!
                  </>
                ) : (
                  <>
                    <Copy className="h-3 w-3" /> Copy Prompt
                  </>
                )}
              </button>
            </div>
          </div>
          <p className="mt-2 font-mono-num text-xs leading-relaxed text-slate-200">
            {active.proPrompt}
          </p>
        </div>
      </GlassCard3D>

      {/* LIVE AI PROMPT VAULT (Fetchable, Searchable, Customizable + Images) */}
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-fuchsia-300" />
              <h3 className="font-display text-xl font-extrabold text-white sm:text-2xl">
                Live AI Prompt Vault{' '}
                <span className="rounded-full border border-purple-400/35 bg-purple-500/20 px-2.5 py-0.5 font-mono-num text-xs font-bold text-purple-200">
                  {totalReady || 160}+ Prompts
                </span>
              </h3>
            </div>
            <p className="mt-0.5 text-xs text-slate-400">
              Live community &amp; pro system prompts — customize variables, preview visuals, and launch in 1 click.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setCreateOpen(true)}
              className="glass-pill inline-flex items-center gap-1.5 rounded-2xl px-3.5 py-2 text-xs font-semibold text-purple-200 hover:text-white active:scale-95"
            >
              <Plus className="h-3.5 w-3.5" /> Create Prompt
            </button>

            <button
              type="button"
              disabled={fetchingMore}
              onClick={() => {
                setPromptPage((p) => p + 1);
                void fetchPrompts({ fetchMore: true });
              }}
              className="purple-accent-btn inline-flex items-center gap-1.5 rounded-2xl px-4 py-2 text-xs font-semibold disabled:opacity-60"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${fetchingMore ? 'animate-spin' : ''}`} />
              {fetchingMore ? 'Fetching More…' : 'Fetch More Live Prompts'}
            </button>
          </div>
        </div>

        {/* Prompt Search & Category Filters */}
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="no-scrollbar flex flex-nowrap items-center gap-2 overflow-x-auto pb-1 sm:flex-wrap sm:overflow-visible sm:pb-0">
            {PROMPT_CATEGORIES.map((cat) => {
              const activeCat = promptCat === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => {
                    setPromptCat(cat.id);
                    setPromptPage(1);
                  }}
                  className={`shrink-0 whitespace-nowrap rounded-2xl px-3.5 py-1.5 text-xs font-semibold transition active:scale-95 ${
                    activeCat
                      ? 'purple-accent-btn'
                      : 'glass-pill text-slate-300 hover:text-white'
                  }`}
                >
                  {cat.label}
                </button>
              );
            })}
          </div>

          <div className="relative w-full lg:w-72">
            <Search className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-purple-300" />
            <input
              type="text"
              value={promptQuery}
              onChange={(e) => {
                setPromptQuery(e.target.value);
                setPromptPage(1);
              }}
              placeholder="Search prompts (e.g. react, 3d, sql)..."
              className="glass-inset w-full rounded-2xl py-2 pr-3 pl-9 text-base text-white placeholder-slate-400 outline-none focus:border-purple-400 sm:text-xs"
            />
          </div>
        </div>

        {loadingPrompts && mergedPrompts.length === 0 ? (
          <GlassCard3D className="flex items-center justify-center gap-2 p-8" strong>
            <Loader2 className="h-5 w-5 animate-spin text-purple-300" />
            <span className="text-xs font-semibold text-slate-200">
              Loading live AI Prompt Vault…
            </span>
          </GlassCard3D>
        ) : (
          <div
            className={
              compact
                ? 'no-scrollbar flex flex-nowrap snap-x snap-mandatory gap-3 overflow-x-auto pb-1.5 sm:grid sm:grid-cols-2 sm:gap-4 sm:overflow-visible sm:pb-0 lg:grid-cols-3'
                : 'grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4'
            }
          >
            {mergedPrompts.map((p) => {
              const copied = copiedKey === p.id;
              const saved = isSaved ? isSaved(p.id) : false;
              return (
                <GlassCard3D
                  key={p.id}
                  onClick={() => setStudioPrompt(p)}
                  className={`overflow-hidden p-4 sm:p-5 ${
                    compact ? 'w-[82vw] max-w-[305px] shrink-0 snap-start sm:w-auto sm:max-w-none' : ''
                  }`}
                >
                  <div className="flex h-full flex-col justify-between">
                    <div>
                      {p.imageUrl && (
                        <div className="glass-inset relative mb-3.5 aspect-[16/7] w-full overflow-hidden rounded-2xl">
                          <img
                            src={p.imageUrl}
                            alt={p.title}
                            loading="lazy"
                            className="h-full w-full object-cover grayscale-[0.68] contrast-[1.1] transition duration-500 group-hover:scale-105 group-hover:grayscale-[0.15]"
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />
                          <span className="absolute bottom-2 left-2.5 rounded-lg border border-purple-300/40 bg-purple-950/80 px-2 py-0.5 text-[10px] font-bold text-purple-100 backdrop-blur-md">
                            {p.recommendedModel}
                          </span>
                        </div>
                      )}

                      <div className="flex items-center justify-between gap-2">
                        <span className="rounded-xl border border-purple-400/30 bg-purple-500/20 px-2.5 py-0.5 text-[10px] font-bold text-purple-200">
                          {p.category}
                        </span>
                        <span className="text-[10px] font-semibold text-fuchsia-300">{p.badge}</span>
                      </div>

                      <h4 className="mt-2.5 font-display text-base font-bold leading-snug text-white group-hover:text-purple-300">
                        {p.title}
                      </h4>

                      <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-slate-300">
                        {p.summary}
                      </p>

                      <div className="glass-inset mt-3 rounded-xl p-2.5 font-mono-num text-[11px] leading-relaxed text-purple-200">
                        <span className="line-clamp-3">{p.prompt}</span>
                      </div>
                    </div>

                    <div
                      className="mt-4 flex items-center justify-between border-t border-purple-400/15 pt-3"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <span className="truncate text-[10px] text-slate-400">
                        {p.source} · {p.author}
                      </span>

                      <div className="flex items-center gap-1.5">
                        {onToggleSave && (
                          <button
                            type="button"
                            onClick={() =>
                              onToggleSave({
                                id: p.id,
                                kind: 'tool',
                                title: `Prompt: ${p.title}`,
                                subtitle: p.summary,
                                url: p.url,
                                source: p.source,
                                tags: p.tags,
                              })
                            }
                            className={`rounded-xl p-1.5 transition ${
                              saved
                                ? 'bg-purple-600 text-white'
                                : 'glass-inset text-slate-400 hover:text-purple-200'
                            }`}
                            aria-label="Bookmark prompt"
                          >
                            <Bookmark className="h-3.5 w-3.5" />
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => void handleCopy(p.id, p.prompt)}
                          className="glass-inset rounded-xl p-1.5 text-purple-200 hover:text-white"
                          title="Copy prompt"
                        >
                          {copied ? <Check className="h-3.5 w-3.5 text-emerald-300" /> : <Copy className="h-3.5 w-3.5" />}
                        </button>
                        <button
                          type="button"
                          onClick={() => setStudioPrompt(p)}
                          className="purple-accent-btn inline-flex items-center gap-1 rounded-xl px-2.5 py-1.5 text-[11px] font-semibold"
                        >
                          <SlidersHorizontal className="h-3 w-3" /> Use
                        </button>
                      </div>
                    </div>
                  </div>
                </GlassCard3D>
              );
            })}
          </div>
        )}

        {/* Pagination / Fetch More Bar on Full Workbench Tab */}
        {!compact && catalog && (
          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <span className="font-mono-num text-xs text-slate-400">
              Showing {mergedPrompts.length} of {catalog.total + customPrompts.length} matching prompts
            </span>
            {mergedPrompts.length < catalog.total ? (
              <button
                type="button"
                onClick={() => setPromptPage((p) => p + 1)}
                className="glass-pill rounded-2xl px-5 py-2 text-xs font-semibold text-purple-200 hover:text-white"
              >
                Show More Loaded Prompts
              </button>
            ) : (
              catalog.canFetchMoreChunks && (
                <button
                  type="button"
                  disabled={fetchingMore}
                  onClick={() => {
                    setPromptPage((p) => p + 1);
                    void fetchPrompts({ fetchMore: true });
                  }}
                  className="purple-accent-btn rounded-2xl px-5 py-2 text-xs font-semibold"
                >
                  {fetchingMore ? 'Fetching Live Chunk…' : 'Fetch Even More Live Prompts from GitHub'}
                </button>
              )
            )}
          </div>
        )}

        {/* Visual Prompt Engineering Guides & Hugging Face Prompt Datasets (Full Tab View) */}
        {!compact && guides.length > 0 && (
          <div className="space-y-3 pt-4">
            <div className="flex items-center justify-between">
              <h3 className="font-display flex items-center gap-2 text-lg font-bold text-white">
                <BookOpen className="h-4 w-4 text-purple-300" />
                <span>Illustrated Prompt Engineering Guides ({guides.length})</span>
              </h3>
              <span className="text-xs text-slate-400">Reads inside app</span>
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
              {guides.slice(0, 9).map((g) => (
                <GlassCard3D
                  key={g.id}
                  onClick={() =>
                    onSelectInspect?.({
                      id: g.id,
                      title: g.title,
                      summary: g.summary,
                      url: g.url,
                      source: g.source,
                      author: g.author,
                      publishedAt: g.publishedAt,
                      tags: g.tags,
                      imageUrl: g.imageUrl,
                      kind: 'news',
                    })
                  }
                  className="overflow-hidden p-4"
                >
                  <div className="flex h-full flex-col justify-between">
                    <div>
                      {g.imageUrl && !failedGuideImages[g.id] && (
                        <div className="glass-inset mb-3 aspect-[16/7] w-full overflow-hidden rounded-xl">
                          <img
                            src={g.imageUrl}
                            alt={g.title}
                            loading="lazy"
                            onError={() => setFailedGuideImages((prev) => ({ ...prev, [g.id]: true }))}
                            className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                          />
                        </div>
                      )}
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <BrandBadge hint={g.source} avatarUrl={g.avatarUrl} size="sm" />
                          <span className="text-[11px] font-semibold text-purple-200">{g.author}</span>
                        </div>
                        <span className="font-mono-num text-[10px] text-slate-400">
                          {formatRelativeTime(g.publishedAt)}
                        </span>
                      </div>
                      <h4 className="mt-2.5 line-clamp-2 font-display text-sm font-bold text-white group-hover:text-purple-300">
                        {g.title}
                      </h4>
                      <p className="mt-1.5 line-clamp-2 text-xs text-slate-300">{g.summary}</p>
                    </div>

                    <div className="mt-3 flex items-center justify-between border-t border-purple-400/15 pt-2.5 text-[11px]">
                      <span className="font-mono-num text-slate-400">{g.reactions} reactions</span>
                      <span className="inline-flex items-center gap-1 font-semibold text-purple-300">
                        <BookOpen className="h-3 w-3" /> Read In-App
                      </span>
                    </div>
                  </div>
                </GlassCard3D>
              ))}
            </div>
          </div>
        )}

        {!compact && datasets.length > 0 && (
          <div className="space-y-3 pt-2">
            <h3 className="font-display flex items-center gap-2 text-base font-bold text-white">
              <Database className="h-4 w-4 text-cyan-300" />
              <span>Trending Hugging Face Prompt Datasets</span>
            </h3>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {datasets.map((d) => (
                <a
                  key={d.id}
                  href={d.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="glass-inset flex items-center justify-between gap-2 rounded-2xl p-3"
                >
                  <div className="min-w-0">
                    <div className="truncate text-xs font-bold text-white">{d.name}</div>
                    <div className="font-mono-num text-[10px] text-slate-400">
                      {formatCompactNumber(d.downloads)} dl · {formatCompactNumber(d.likes)}♥
                    </div>
                  </div>
                  <ArrowUpRight className="h-4 w-4 shrink-0 text-purple-300" />
                </a>
              ))}
            </div>
          </div>
        )}
      </div>

      <PromptStudioModal
        item={studioPrompt}
        onClose={() => setStudioPrompt(null)}
        isSaved={isSaved}
        onToggleSave={onToggleSave}
      />
      <CreatePromptModal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        onCreate={(newPrompt) => setCustomPrompts((prev) => [newPrompt, ...prev])}
      />
    </section>
  );
}
