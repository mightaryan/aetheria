import { useMemo } from 'react';
import { ArrowRight, GraduationCap } from 'lucide-react';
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
 * Lightweight 12-column Academy teaser card rendered on the Home tab so all 95 multi-scene
 * curriculum modules and 3D lab chunks remain lazy-loaded until opened.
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
    <GlassCard3D className="overflow-hidden p-5 sm:p-7" strong tiltMax={1.2}>
      <div className="grid grid-cols-12 items-center gap-6">
        <div className="col-span-12 space-y-3 lg:col-span-8">
          <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.04] px-3 py-1">
            <GraduationCap className="h-3.5 w-3.5 text-[#ef233c]" />
            <span className="type-label text-zinc-200">
              Interactive 3D AI Academy · Scratch to AI Engineer
            </span>
          </div>

          <h2 className="type-h2 text-white">
            Understand How{' '}
            <span className="silver-text-gradient">Neural Nets, LLMs &amp; Agents</span> Work in 3D
          </h2>

          <p className="max-w-2xl text-zinc-400">
            Orbit live 3D Neural Networks, Self-Attention beams, Gradient Descent valleys, Vector
            Galaxies, and RAG/MCP pipelines across{' '}
            <strong className="font-semibold text-zinc-100">
              {TOTAL_MODULES_COUNT} interactive multi-scene modules
            </strong>
            —plus live tokenizer simulations and 16 portfolio capstones.
          </p>

          <div className="grid grid-cols-2 gap-2 pt-1 sm:grid-cols-4">
            {[
              { value: `${TOTAL_MODULES_COUNT}`, label: 'Modules' },
              { value: '8 Tracks', label: 'Beginner → Eng' },
              { value: '16 Builds', label: 'Capstones' },
              { value: '5 Sims', label: '3D Playgrounds' },
            ].map((stat) => (
              <div key={stat.label} className="glass-inset rounded-xl px-3 py-2">
                <div className="font-mono-num text-sm font-bold text-white">{stat.value}</div>
                <div className="text-[10px] uppercase tracking-wider text-zinc-500">
                  {stat.label}
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="col-span-12 lg:col-span-4">
          <div className="glass-inset flex flex-col justify-between gap-4 rounded-2xl p-4 sm:p-5">
            <div>
              <div className="flex items-center justify-between">
                <span className="type-label text-zinc-400">Your Progress</span>
                <span className="font-mono-num text-xs font-bold text-white">{masteryPct}%</span>
              </div>
              <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                <div
                  className="h-full rounded-full bg-[#ef233c] transition-all duration-500"
                  style={{ width: `${Math.max(4, masteryPct)}%` }}
                />
              </div>
              <div className="mt-3 flex items-center justify-between text-xs">
                <span className="font-medium text-zinc-300">{rank.label}</span>
                <span className="font-mono-num text-zinc-400">{totalXp} XP</span>
              </div>
            </div>

            <button
              type="button"
              onClick={onOpenFullAcademy}
              className="crimson-accent-btn group inline-flex w-full items-center justify-center gap-2 rounded-xl px-5 py-3 text-xs font-semibold sm:text-sm"
            >
              <span>Launch 3D Academy</span>
              <ArrowRight className="arrow-nudge h-4 w-4" />
            </button>
          </div>
        </div>
      </div>
    </GlassCard3D>
  );
}
