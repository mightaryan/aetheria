import { useState } from 'react';
import { ArrowUpRight, Check, Compass, Copy, Sparkles, Wand2 } from 'lucide-react';
import { BrandBadge } from './BrandLogos';
import { GlassCard3D } from './GlassCard3D';

interface OneStopAiToolkitProps {
  compact?: boolean;
  onSeeAll?: () => void;
  onSearchTopic?: (q: string) => void;
}

interface GoalBlueprint {
  id: string;
  goal: string;
  emoji: string;
  bestOverall: { name: string; why: string; url: string };
  freeOpenAlternative: { name: string; why: string; url: string };
  proPrompt: string;
}

const GOAL_BLUEPRINTS: GoalBlueprint[] = [
  {
    id: 'coding',
    goal: 'Coding & Agents',
    emoji: '💻',
    bestOverall: {
      name: 'Google Antigravity / Claude Code / Cursor',
      why: 'Full-repo multi-agent edits, browser QA verification, and MCP tool execution.',
      url: 'https://antigravity.google/',
    },
    freeOpenAlternative: {
      name: 'Ollama (Qwen2.5-Coder) + GitHub Models Free',
      why: 'Run local coding weights offline or prototype frontier models free in GitHub Models.',
      url: 'https://github.com/marketplace/models',
    },
    proPrompt:
      'Act as a senior staff engineer. Inspect the existing patterns in this codebase first, outline a minimal modular plan, implement with strict types and zero duplicated logic, and verify via tests.',
  },
  {
    id: 'images',
    goal: 'Images & Design',
    emoji: '🎨',
    bestOverall: {
      name: 'Flux Pro / Midjourney / Krea AI',
      why: 'Photorealism, sharp typography rendering, real-time canvas edits, and style consistency.',
      url: 'https://www.krea.ai',
    },
    freeOpenAlternative: {
      name: 'ComfyUI + Hugging Face Flux Spaces',
      why: 'Run modular open-weight diffusion workflows free in HF Spaces or locally.',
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
      why: 'Consistent characters, physics-aware camera sweeps, and cinematic storyboarding.',
      url: 'https://runwayml.com',
    },
    freeOpenAlternative: {
      name: 'Hugging Face Open Video Spaces',
      why: 'Test Wan, HunyuanVideo, and CogVideoX open models directly in browser.',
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
      why: 'Sub-100ms lifelike voice agents, dubbing, and full-song studio stems.',
      url: 'https://elevenlabs.io',
    },
    freeOpenAlternative: {
      name: 'Kokoro / Whisper / HF Audio Spaces',
      why: 'Open-weight ultra-fast TTS and speech recognition running free or locally.',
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
      why: 'Live web citations plus multi-document Audio Overviews grounded strictly in your sources.',
      url: 'https://notebooklm.google.com',
    },
    freeOpenAlternative: {
      name: 'Google AI Studio (1M+ Context) + arXiv',
      why: 'Analyze massive codebases and research PDFs free inside Google AI Studio.',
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
      why: 'Visual multi-step AI orchestration connecting Slack, GitHub, Postgres, and LLMs.',
      url: 'https://dify.ai',
    },
    freeOpenAlternative: {
      name: 'Cloudflare Workers AI + OpenRouter :free',
      why: '10,000 daily free edge neurons + zero-cost model routing endpoints.',
      url: 'https://developers.cloudflare.com/workers-ai/',
    },
    proPrompt:
      'Design an idempotent workflow: validate input schema -> route to fast model for classification -> escalate edge cases -> emit structured JSON audit log.',
  },
];

const PROMPT_VAULT = [
  {
    id: 'pv-agents-md',
    title: 'AGENTS.md / CLAUDE.md Project Starter',
    tag: 'Antigravity & Claude',
    prompt:
      '# Rules\n- Reuse existing helpers; zero duplicated logic.\n- TypeScript strict mode; verify with check + build + tests after every edit.\n- Never fabricate test results or external API URLs.',
  },
  {
    id: 'pv-bug-hunter',
    title: 'Root-Cause Bug Hunter',
    tag: 'Debugging',
    prompt:
      'Reproduce the failure first, inspect exact stack trace and state transitions, identify root cause (not symptom), apply minimal fix, and add a regression test.',
  },
  {
    id: 'pv-compare',
    title: 'AI Model & Cost Decision Matrix',
    tag: 'Architecture',
    prompt:
      'Compare latency, context window, tool-calling accuracy, and cost per 1M tokens for this workload. Recommend a fast primary model + fallback open-weight option.',
  },
  {
    id: 'pv-ui-polish',
    title: 'UI & Accessibility Audit',
    tag: 'Frontend',
    prompt:
      'Audit this view at 375px, 960px, and 1280px for contrast, keyboard navigation, zero horizontal overflow, clean loading/empty states, and smooth reduced-motion support.',
  },
];

export function OneStopAiToolkit({
  compact = false,
  onSeeAll,
  onSearchTopic,
}: OneStopAiToolkitProps) {
  const [selectedGoalId, setSelectedGoalId] = useState(GOAL_BLUEPRINTS[0].id);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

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

  return (
    <section className="space-y-5">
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
              <span>One-Stop AI Workbench</span>
            </div>
            <h2 className="font-display text-2xl font-extrabold text-white sm:text-3xl">
              Which AI Tool Should I Use? <span className="purple-text-gradient">Instant Stack &amp; Prompts</span>
            </h2>
          </div>
        </div>

        {compact && onSeeAll && (
          <button
            type="button"
            onClick={onSeeAll}
            className="glass-pill rounded-2xl px-4 py-2 text-xs font-semibold text-purple-200 transition hover:border-purple-400/50 hover:text-white active:scale-95"
          >
            Open Full AI Workbench →
          </button>
        )}
      </div>

      {/* Interactive Goal Selector Pills */}
      <div className="flex flex-wrap items-center gap-2">
        {GOAL_BLUEPRINTS.map((bp) => {
          const isActive = bp.id === active.id;
          return (
            <button
              key={bp.id}
              type="button"
              onClick={() => setSelectedGoalId(bp.id)}
              className={`inline-flex items-center gap-1.5 rounded-2xl px-4 py-2 text-xs font-semibold transition active:scale-95 ${
                isActive
                  ? 'purple-accent-btn'
                  : 'glass-pill text-slate-300 hover:border-purple-400/45 hover:text-white'
              }`}
            >
              <span>{bp.emoji}</span>
              <span>{bp.goal}</span>
            </button>
          );
        })}
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Best Overall + Free/Open-Source Stack */}
        <GlassCard3D className="p-5 lg:col-span-7" strong>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="glass-inset flex flex-col justify-between rounded-2xl p-4">
              <div>
                <div className="flex items-center justify-between">
                  <span className="rounded-lg border border-purple-400/35 bg-purple-500/20 px-2 py-0.5 text-[10px] font-bold uppercase text-purple-200">
                    Best Overall
                  </span>
                  <BrandBadge hint={active.bestOverall.name} size="sm" />
                </div>
                <h3 className="mt-3 font-display text-base font-bold text-white">
                  {active.bestOverall.name}
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-300">
                  {active.bestOverall.why}
                </p>
              </div>

              <div className="mt-4 flex items-center justify-between gap-2">
                {onSearchTopic && (
                  <button
                    type="button"
                    onClick={() => onSearchTopic(active.goal.split(' ')[0])}
                    className="text-[11px] font-semibold text-purple-300 hover:text-white"
                  >
                    Live Feed →
                  </button>
                )}
                <a
                  href={active.bestOverall.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="purple-accent-btn inline-flex items-center gap-1 rounded-xl px-3 py-1.5 text-[11px] font-semibold"
                >
                  Open <ArrowUpRight className="h-3 w-3" />
                </a>
              </div>
            </div>

            <div className="glass-inset flex flex-col justify-between rounded-2xl p-4">
              <div>
                <div className="flex items-center justify-between">
                  <span className="rounded-lg border border-emerald-400/35 bg-emerald-500/20 px-2 py-0.5 text-[10px] font-bold uppercase text-emerald-200">
                    Free / Open Source
                  </span>
                  <BrandBadge hint={active.freeOpenAlternative.name} size="sm" />
                </div>
                <h3 className="mt-3 font-display text-base font-bold text-white">
                  {active.freeOpenAlternative.name}
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-300">
                  {active.freeOpenAlternative.why}
                </p>
              </div>

              <div className="mt-4 flex items-center justify-end">
                <a
                  href={active.freeOpenAlternative.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="glass-pill inline-flex items-center gap-1 rounded-xl px-3 py-1.5 text-[11px] font-semibold text-emerald-200 hover:text-white"
                >
                  Try Free <ArrowUpRight className="h-3 w-3" />
                </a>
              </div>
            </div>
          </div>

          {/* Ready-to-Copy Pro Prompt */}
          <div className="glass-inset mt-4 rounded-2xl p-4">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-purple-300">
                <Wand2 className="h-3.5 w-3.5" />
                Ready-to-Copy {active.goal} Prompt
              </span>
              <button
                type="button"
                onClick={() => void handleCopy(`goal-${active.id}`, active.proPrompt)}
                className="inline-flex items-center gap-1 rounded-xl bg-purple-500/25 px-3 py-1 text-[11px] font-semibold text-purple-100 transition hover:bg-purple-500/45 active:scale-95"
              >
                {copiedKey === `goal-${active.id}` ? (
                  <>
                    <Check className="h-3 w-3 text-emerald-300" /> Copied!
                  </>
                ) : (
                  <>
                    <Copy className="h-3 w-3" /> Copy Prompt
                  </>
                )}
              </button>
            </div>
            <p className="mt-2 font-mono-num text-xs leading-relaxed text-slate-200">
              {active.proPrompt}
            </p>
          </div>
        </GlassCard3D>

        {/* Copy-Ready Prompt Vault */}
        <GlassCard3D className="p-5 lg:col-span-5">
          <div className="mb-3 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-fuchsia-300" />
              <h3 className="font-display text-base font-bold text-white">AI Prompt Vault</h3>
            </div>
            <span className="text-[11px] text-slate-400">1-Click Copy</span>
          </div>

          <div className="space-y-2.5">
            {(compact ? PROMPT_VAULT.slice(0, 3) : PROMPT_VAULT).map((pv) => {
              const copied = copiedKey === pv.id;
              return (
                <div key={pv.id} className="glass-inset rounded-2xl p-3">
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <span className="rounded-md bg-purple-500/20 px-1.5 py-0.5 text-[10px] font-bold text-purple-200">
                        {pv.tag}
                      </span>
                      <div className="mt-1 text-xs font-bold text-white">{pv.title}</div>
                    </div>
                    <button
                      type="button"
                      onClick={() => void handleCopy(pv.id, pv.prompt)}
                      className="glass-pill shrink-0 rounded-xl px-2.5 py-1.5 text-[11px] font-semibold text-purple-200 transition hover:text-white active:scale-95"
                    >
                      {copied ? <Check className="h-3.5 w-3.5 text-emerald-300" /> : <Copy className="h-3.5 w-3.5" />}
                    </button>
                  </div>
                  <p className="mt-1.5 line-clamp-2 font-mono-num text-[11px] text-slate-300">
                    {pv.prompt}
                  </p>
                </div>
              );
            })}
          </div>
        </GlassCard3D>
      </div>
    </section>
  );
}
