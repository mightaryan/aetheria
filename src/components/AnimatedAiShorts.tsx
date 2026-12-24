import { useState } from 'react';
import { ArrowRight, Play, Sparkles } from 'lucide-react';
import { GlassCard3D } from './GlassCard3D';

interface ConceptShort {
  id: string;
  storyId: string;
  badge: string;
  title: string;
  simpleSummary: string;
  analogy: string;
  steps: string[];
  visualType: 'tokens' | 'rag' | 'agent' | 'diffusion' | 'neural' | 'aiops';
}

const CONCEPT_SHORTS: ConceptShort[] = [
  {
    id: 'short-llm',
    storyId: 'story-llm',
    badge: '6-Scene 3D',
    title: 'How LLMs Work (Next-Word Engine)',
    simpleSummary:
      'An LLM turns text into BPE tokens, connects context via Self-Attention Q·K^T, and streams predictions via KV Cache.',
    analogy: 'Ultra-smart autocomplete trained on books, code, and verifiable reasoning.',
    steps: ['Split prompt into tokens', 'Score context with Attention', 'Stream via KV cache loop'],
    visualType: 'tokens',
  },
  {
    id: 'short-rag',
    storyId: 'story-rag',
    badge: '6-Scene 3D',
    title: 'What Is RAG (AI + Your Files)',
    simpleSummary:
      'Hybrid Vector + BM25 search finds exact evidence in your docs first, reranks top passages, and answers with citations.',
    analogy: 'Like bringing an open, cited textbook into an exam instead of guessing.',
    steps: ['Hybrid Vector + BM25 search', 'Cross-Encoder reranking', 'Cite verified sources'],
    visualType: 'rag',
  },
  {
    id: 'short-agents',
    storyId: 'story-agents-mcp',
    badge: 'Interactive Story',
    title: 'How AI Agents & MCP Work',
    simpleSummary:
      'Agents run closed verification loops: Plan -> Call scoped tools via MCP -> Inspect real stdout/tests -> Iterate until green.',
    analogy: 'A chatbot talks; an agent executes tools, checks tests, and fixes bugs.',
    steps: ['Reason & plan next step', 'Invoke MCP / API tool', 'Verify result & iterate'],
    visualType: 'agent',
  },
  {
    id: 'short-diffusion',
    storyId: 'story-diffusion',
    badge: 'Interactive Story',
    title: 'How Image & Video AI Paints',
    simpleSummary:
      'Latent Diffusion & Flow Matching start from pure noise and subtract guided noise steps until 4K artwork emerges.',
    analogy: 'Sculpting glowing 3D art smoothly out of a static fog cloud step by step.',
    steps: ['Start with static latent z_T', 'Denoise guided by prompt', 'VAE decode crisp detail'],
    visualType: 'diffusion',
  },
  {
    id: 'short-neural',
    storyId: 'story-neural',
    badge: 'Interactive Story',
    title: 'Neural Nets & Backpropagation',
    simpleSummary:
      'Predictions flow forward through weighted layers & SwiGLU activations; backprop uses the Chain Rule to fix errors backward.',
    analogy: 'Every wrong guess sends blame notes backward so millions of weights improve.',
    steps: ['Forward weighted pass', 'Measure loss error', 'Backprop gradient update'],
    visualType: 'neural',
  },
  {
    id: 'short-aiops',
    storyId: 'story-aiops',
    badge: '6-Scene 3D',
    title: 'AIOps: Black Friday Outage to Self-Heal',
    simpleSummary:
      'Collapse 1,200 noisy threshold alerts into 1 causal topology root cause and propose safe rollback with policy guardrails.',
    analogy: 'Turning frantic chaos into 1 pinpoint root cause + safe recovery in 2 min.',
    steps: ['Ingest logs & traces', 'Correlate 1 root cause', 'Guardrailed recovery'],
    visualType: 'aiops',
  },
];

function MiniAnimation({ type }: { type: ConceptShort['visualType'] }) {
  if (type === 'tokens') {
    return (
      <div className="glass-inset flex items-center justify-center gap-1.5 rounded-xl px-3 py-2.5 font-mono-num text-[11px]">
        <span className="rounded-lg bg-purple-500/20 px-2 py-1 text-purple-200">BPE</span>
        <ArrowRight className="h-3 w-3 animate-pulse text-purple-400" />
        <span className="rounded-lg bg-indigo-500/20 px-2 py-1 text-indigo-200">Attn Q·K^T</span>
        <ArrowRight className="h-3 w-3 animate-pulse text-purple-400" />
        <span className="animate-pulse rounded-lg border border-fuchsia-400/50 bg-fuchsia-500/25 px-2 py-1 font-bold text-white">
          Token ✨
        </span>
      </div>
    );
  }
  if (type === 'rag') {
    return (
      <div className="glass-inset flex items-center justify-center gap-1.5 rounded-xl px-3 py-2.5 font-mono-num text-[11px]">
        <span className="rounded-lg bg-sky-500/20 px-2 py-1 text-sky-200">Hybrid</span>
        <ArrowRight className="h-3 w-3 text-purple-400" />
        <span className="animate-pulse rounded-lg bg-purple-500/25 px-2 py-1 text-purple-200">Rerank</span>
        <ArrowRight className="h-3 w-3 text-purple-400" />
        <span className="rounded-lg bg-emerald-500/20 px-2 py-1 text-emerald-200">[Cited]</span>
      </div>
    );
  }
  if (type === 'agent') {
    return (
      <div className="glass-inset flex items-center justify-center gap-1.5 rounded-xl px-3 py-2.5 font-mono-num text-[11px]">
        <span className="rounded-lg bg-purple-500/20 px-2 py-1 text-purple-200">Plan</span>
        <ArrowRight className="h-3 w-3 animate-pulse text-fuchsia-400" />
        <span className="animate-bounce rounded-lg border border-purple-400/40 bg-indigo-500/25 px-2 py-1 text-white">
          MCP Tool
        </span>
        <ArrowRight className="h-3 w-3 animate-pulse text-fuchsia-400" />
        <span className="rounded-lg bg-emerald-500/20 px-2 py-1 text-emerald-200">Verify</span>
      </div>
    );
  }
  if (type === 'neural') {
    return (
      <div className="glass-inset flex items-center justify-center gap-1.5 rounded-xl px-3 py-2.5 font-mono-num text-[11px]">
        <span className="rounded-lg bg-sky-500/20 px-2 py-1 text-sky-200">W·x+b</span>
        <ArrowRight className="h-3 w-3 animate-pulse text-purple-400" />
        <span className="rounded-lg bg-purple-500/25 px-2 py-1 text-purple-200">Loss</span>
        <ArrowRight className="h-3 w-3 animate-pulse text-amber-400" />
        <span className="rounded-lg bg-amber-500/20 px-2 py-1 font-bold text-amber-200">∇L Back</span>
      </div>
    );
  }
  if (type === 'aiops') {
    return (
      <div className="glass-inset flex items-center justify-center gap-1.5 rounded-xl px-3 py-2.5 font-mono-num text-[11px]">
        <span className="rounded-lg bg-rose-500/20 px-2 py-1 text-rose-200">1200 Alerts</span>
        <ArrowRight className="h-3 w-3 animate-pulse text-amber-400" />
        <span className="rounded-lg bg-purple-500/25 px-2 py-1 text-purple-200">1 Root</span>
        <ArrowRight className="h-3 w-3 animate-pulse text-emerald-400" />
        <span className="rounded-lg bg-emerald-500/20 px-2 py-1 text-emerald-200">Self-Heal</span>
      </div>
    );
  }
  return (
    <div className="glass-inset flex items-center justify-center gap-2 rounded-xl px-3 py-2.5 font-mono-num text-[11px]">
      <span className="rounded-lg bg-slate-500/30 px-2 py-1 text-slate-300 blur-[0.7px]">Noise</span>
      <ArrowRight className="h-3 w-3 animate-pulse text-purple-400" />
      <span className="rounded-lg bg-purple-500/25 px-2 py-1 text-purple-200">Flow DiT</span>
      <ArrowRight className="h-3 w-3 animate-pulse text-purple-400" />
      <span className="rounded-lg border border-fuchsia-400/45 bg-fuchsia-500/25 px-2 py-1 font-bold text-white">
        4K Art ✨
      </span>
    </div>
  );
}

export function AnimatedAiShorts({ onOpenStory }: { onOpenStory?: (storyId: string) => void }) {
  const [activeStepMap, setActiveStepMap] = useState<Record<string, number>>({});

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-purple-200">
          <Sparkles className="h-3.5 w-3.5 text-fuchsia-300" />
          <span>Interactive AI Explainers — Visual Stories &amp; Architecture</span>
        </div>
        <span className="text-[11px] text-slate-400">
          Tap step cards or launch full interactive scene player
        </span>
      </div>

      <div className="no-scrollbar flex flex-nowrap snap-x snap-mandatory gap-3 overflow-x-auto pb-1.5 sm:grid sm:grid-cols-2 sm:gap-4 sm:overflow-visible sm:pb-0 lg:grid-cols-3">
        {CONCEPT_SHORTS.map((item) => {
          const stepIdx = activeStepMap[item.id] ?? 0;
          return (
            <GlassCard3D
              key={item.id}
              onClick={() =>
                setActiveStepMap((prev) => ({
                  ...prev,
                  [item.id]: ((prev[item.id] ?? 0) + 1) % item.steps.length,
                }))
              }
              className="w-[82vw] max-w-[310px] shrink-0 snap-start p-4 sm:w-auto sm:max-w-none"
            >
              <div className="flex h-full flex-col justify-between space-y-3">
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1 rounded-lg border border-fuchsia-400/35 bg-fuchsia-500/20 px-2 py-0.5 text-[10px] font-bold text-fuchsia-200">
                      <Play className="h-2.5 w-2.5 fill-current" />
                      {item.badge}
                    </span>
                    <span className="font-mono-num text-[10px] text-purple-300">
                      Step {stepIdx + 1}/{item.steps.length}
                    </span>
                  </div>

                  <MiniAnimation type={item.visualType} />

                  <h3 className="font-display text-sm font-bold text-white">{item.title}</h3>
                  <p className="line-clamp-2 text-xs leading-relaxed text-slate-300">
                    {item.simpleSummary}
                  </p>
                </div>

                <div className="space-y-2 border-t border-purple-400/15 pt-2.5">
                  <div className="flex items-center gap-1.5 text-[11px] font-semibold text-purple-200">
                    <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-purple-400" />
                    <span className="truncate">{item.steps[stepIdx]}</span>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="truncate text-[10px] text-slate-400">{item.analogy}</span>
                    {onOpenStory && (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onOpenStory(item.storyId);
                        }}
                        className="purple-accent-btn shrink-0 rounded-xl px-2.5 py-1 text-[10px] font-bold"
                      >
                        3D Story →
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </GlassCard3D>
          );
        })}
      </div>
    </div>
  );
}
