import { useState } from 'react';
import { ArrowRight, Play, Sparkles } from 'lucide-react';
import { GlassCard3D } from './GlassCard3D';

interface ConceptShort {
  id: string;
  badge: string;
  title: string;
  simpleSummary: string;
  analogy: string;
  steps: string[];
  visualType: 'tokens' | 'rag' | 'agent' | 'diffusion';
}

const CONCEPT_SHORTS: ConceptShort[] = [
  {
    id: 'short-llm',
    badge: '60s Animated',
    title: 'How LLMs Work (Next-Word Engine)',
    simpleSummary:
      'An LLM reads your prompt, scores thousands of possible next words using attention weights, and streams the best match one token at a time.',
    analogy: 'Think of ultra-smart autocomplete trained on books, code, and reasoning steps.',
    steps: ['Split prompt into tokens', 'Score context with Attention', 'Predict next token loop'],
    visualType: 'tokens',
  },
  {
    id: 'short-rag',
    badge: '60s Animated',
    title: 'What Is RAG (AI + Your Files)',
    simpleSummary:
      'Retrieval-Augmented Generation searches your private docs by meaning first, pastes the top snippets into the prompt, and stops the AI from guessing.',
    analogy: 'Like letting a student bring an open textbook into an exam instead of relying on memory.',
    steps: ['Embed docs into vectors', 'Match top snippets', 'Generate cited answer'],
    visualType: 'rag',
  },
  {
    id: 'short-agents',
    badge: '60s Animated',
    title: 'How AI Agents & MCP Work',
    simpleSummary:
      'Instead of only replying with text, an agent runs in a loop: Plan -> Call a tool (search, code, browser) via MCP -> Inspect result -> Repeat until done.',
    analogy: 'A chatbot talks; an agent actually opens apps, runs tests, and fixes errors.',
    steps: ['Reason & plan next step', 'Invoke MCP / API tool', 'Verify result & iterate'],
    visualType: 'agent',
  },
  {
    id: 'short-diffusion',
    badge: '60s Animated',
    title: 'How Image & Video AI Paints',
    simpleSummary:
      'Diffusion models start with pure random static noise and subtract tiny layers of noise guided by your prompt until a crisp picture emerges.',
    analogy: 'Like sculpting a statue smoothly out of a fog cloud step by step.',
    steps: ['Start with random noise', 'Denoise guided by prompt', 'Upscale crystal detail'],
    visualType: 'diffusion',
  },
];

function MiniAnimation({ type }: { type: ConceptShort['visualType'] }) {
  if (type === 'tokens') {
    return (
      <div className="glass-inset flex items-center justify-center gap-1.5 rounded-xl px-3 py-3 font-mono-num text-[11px]">
        <span className="rounded-lg bg-purple-500/20 px-2 py-1 text-purple-200">AI</span>
        <ArrowRight className="h-3 w-3 animate-pulse text-purple-400" />
        <span className="rounded-lg bg-indigo-500/20 px-2 py-1 text-indigo-200">predicts</span>
        <ArrowRight className="h-3 w-3 animate-pulse text-purple-400" />
        <span className="animate-pulse rounded-lg border border-fuchsia-400/50 bg-fuchsia-500/25 px-2 py-1 font-bold text-white">
          next token ✨
        </span>
      </div>
    );
  }
  if (type === 'rag') {
    return (
      <div className="glass-inset flex items-center justify-center gap-1.5 rounded-xl px-3 py-3 font-mono-num text-[11px]">
        <span className="rounded-lg bg-sky-500/20 px-2 py-1 text-sky-200">Docs</span>
        <ArrowRight className="h-3 w-3 text-purple-400" />
        <span className="animate-pulse rounded-lg bg-purple-500/25 px-2 py-1 text-purple-200">Vectors</span>
        <ArrowRight className="h-3 w-3 text-purple-400" />
        <span className="rounded-lg bg-emerald-500/20 px-2 py-1 text-emerald-200">Cited Answer</span>
      </div>
    );
  }
  if (type === 'agent') {
    return (
      <div className="glass-inset flex items-center justify-center gap-1.5 rounded-xl px-3 py-3 font-mono-num text-[11px]">
        <span className="rounded-lg bg-purple-500/20 px-2 py-1 text-purple-200">Think</span>
        <ArrowRight className="h-3 w-3 animate-pulse text-fuchsia-400" />
        <span className="animate-bounce rounded-lg border border-purple-400/40 bg-indigo-500/25 px-2 py-1 text-white">
          Tool / MCP
        </span>
        <ArrowRight className="h-3 w-3 animate-pulse text-fuchsia-400" />
        <span className="rounded-lg bg-emerald-500/20 px-2 py-1 text-emerald-200">Verify</span>
      </div>
    );
  }
  return (
    <div className="glass-inset flex items-center justify-center gap-2 rounded-xl px-3 py-3 font-mono-num text-[11px]">
      <span className="rounded-lg bg-slate-500/30 px-2 py-1 text-slate-300 blur-[0.7px]">Noise</span>
      <ArrowRight className="h-3 w-3 animate-pulse text-purple-400" />
      <span className="rounded-lg bg-purple-500/25 px-2 py-1 text-purple-200">Denoise</span>
      <ArrowRight className="h-3 w-3 animate-pulse text-purple-400" />
      <span className="rounded-lg border border-fuchsia-400/45 bg-fuchsia-500/25 px-2 py-1 font-bold text-white">
        Crisp Art ✨
      </span>
    </div>
  );
}

export function AnimatedAiShorts() {
  const [activeStepMap, setActiveStepMap] = useState<Record<string, number>>({});

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-purple-200">
          <Sparkles className="h-3.5 w-3.5 text-fuchsia-300" />
          <span>Interactive Animated AI Shorts — Simple Visual Explanations</span>
        </div>
        <span className="text-[11px] text-slate-400">Tap any card to step through</span>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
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
              className="p-4"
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
                  <p className="text-xs leading-relaxed text-slate-300">{item.simpleSummary}</p>
                </div>

                <div className="space-y-1.5 border-t border-purple-400/15 pt-2.5">
                  <div className="flex items-center gap-1.5 text-[11px] font-semibold text-purple-200">
                    <span className="h-1.5 w-1.5 rounded-full bg-purple-400" />
                    <span>{item.steps[stepIdx]}</span>
                  </div>
                  <p className="text-[10px] text-slate-400">{item.analogy}</p>
                </div>
              </div>
            </GlassCard3D>
          );
        })}
      </div>
    </div>
  );
}
