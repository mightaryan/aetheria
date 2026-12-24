import { useMemo } from 'react';
import { Brain, GraduationCap } from 'lucide-react';
import {
  computeMasteryPct,
  computeTotalXp,
  getRank,
  readAcademyProgress,
  TOTAL_MODULES_COUNT,
} from '../data/academyProgress';
import { GlassCard3D } from './GlassCard3D';

interface AcademyCompactBannerProps {
  onOpenFullAcademy: () => void;
}

/**
 * Lightweight teaser card rendered on the Home tab so all 95 multi-scene curriculum modules
 * and 3D lab chunks remain lazy-loaded until a user opens Learn AI 3D or Search.
 */
export function AcademyCompactBanner({ onOpenFullAcademy }: AcademyCompactBannerProps) {
  const { totalXp, rank, masteryPct } = useMemo(() => {
    const progress = readAcademyProgress();
    const xp = computeTotalXp(progress);
    const { current } = getRank(xp);
    const pct = computeMasteryPct(progress);
    return { totalXp: xp, rank: current, masteryPct: pct };
  }, []);

  return (
    <section className="space-y-4">
      <GlassCard3D className="overflow-hidden p-5 sm:p-7" strong tiltMax={1.4}>
        <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-2xl space-y-2.5">
            <div className="inline-flex items-center gap-1.5 rounded-full border border-purple-400/35 bg-purple-500/20 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-purple-200">
              <GraduationCap className="h-3.5 w-3.5 text-fuchsia-300" />
              <span>Interactive 3D AI Academy · Scratch to AI Engineer</span>
            </div>
            <h2 className="font-display text-2xl font-extrabold text-white sm:text-3xl">
              Understand How{' '}
              <span className="purple-text-gradient">Neural Nets, LLMs &amp; Agents</span> Work in 3D
            </h2>
            <p className="text-xs leading-relaxed text-slate-300 sm:text-sm">
              Orbit live 3D Neural Networks, Self-Attention beams, Gradient Descent valleys, Vector
              Galaxies, and RAG/MCP pipelines across{' '}
              <strong className="text-white">{TOTAL_MODULES_COUNT} interactive multi-scene modules</strong>
              —plus play with a live Tokenizer, Temperature simulator, and earn AI Engineer XP.
            </p>

            <div className="flex flex-wrap items-center gap-2 pt-1 text-[11px] font-semibold">
              <span className="glass-inset rounded-xl px-3 py-1 text-fuchsia-200">
                {TOTAL_MODULES_COUNT} Interactive Modules · 8 AI Tracks
              </span>
              <span className="glass-inset rounded-xl px-3 py-1 text-purple-200">
                6 Mastery Stages
              </span>
              <span className="glass-inset rounded-xl px-3 py-1 text-amber-200">
                16 Capstones
              </span>
              <span className="glass-inset rounded-xl px-3 py-1 text-sky-200">
                5 Interactive 3D Sims
              </span>
              <span className="glass-inset rounded-xl px-3 py-1 text-emerald-200">
                Live Quizzing &amp; XP ({totalXp} XP)
              </span>
            </div>
          </div>

          <div className="flex shrink-0 flex-col items-start gap-2.5 lg:items-end">
            <button
              type="button"
              onClick={onOpenFullAcademy}
              className="purple-accent-btn inline-flex items-center gap-2 rounded-2xl px-5 py-3 text-xs font-bold active:scale-95 sm:text-sm"
            >
              <Brain className="h-4 w-4" />
              Launch Interactive 3D Academy →
            </button>
            <span className="font-mono-num text-[11px] text-slate-400">
              Current Rank: <strong className={rank.color}>{rank.label}</strong> ({masteryPct}%
              complete)
            </span>
          </div>
        </div>
      </GlassCard3D>
    </section>
  );
}
