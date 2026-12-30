import { Cpu, Flame, Globe2, Sparkles, TrendingUp, Zap } from 'lucide-react';
import type { AiModelItem, AiToolItem } from '../types/pulse';
import { formatCompactNumber } from '../utils/format';

interface HeroCrystal3DProps {
  liveSources: number;
  totalSources: number;
  toolsCount: number;
  hfSpacesCount: number;
  topModel?: AiModelItem;
  topSpace?: AiToolItem;
}

export function HeroCrystal3D({
  liveSources,
  totalSources,
  toolsCount,
  hfSpacesCount,
  topModel,
  topSpace,
}: HeroCrystal3DProps) {
  return (
    <div className="relative flex min-h-[240px] w-full flex-col justify-between gap-2 py-0.5 sm:min-h-[268px] sm:gap-2.5">
      {/* Volumetric violet plasma glow behind 3D prism */}
      <div
        className="pointer-events-none absolute top-1/2 left-1/2 h-48 w-48 -translate-x-1/2 -translate-y-1/2 rounded-full blur-3xl sm:h-64 sm:w-64"
        style={{
          background:
            'radial-gradient(circle, rgba(168,85,247,0.42) 0%, rgba(124,58,237,0.22) 52%, rgba(7,5,17,0) 78%)',
        }}
        aria-hidden="true"
      />

      {/* Top 2 Telemetry Pills — guaranteed non-overlapping */}
      <div className="relative z-20 flex items-start justify-between gap-2">
        <div className="glass-pill flex shrink-0 items-center gap-1.5 rounded-xl px-2.5 py-1.5 text-[11px] shadow-2xl sm:gap-2 sm:rounded-2xl sm:px-3 sm:py-2 sm:text-xs">
          <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-purple-500/25 text-purple-300 ring-1 ring-purple-400/40 sm:h-7 sm:w-7 sm:rounded-xl">
            <Globe2 className="h-3 w-3 sm:h-3.5 sm:w-3.5" />
          </span>
          <div>
            <div className="text-[9px] font-medium text-slate-400 sm:text-[10px]">Live Feeds</div>
            <div className="font-mono-num text-[11px] font-bold text-emerald-300 sm:text-xs">
              {liveSources}/{totalSources} Online
            </div>
          </div>
        </div>

        <div className="glass-pill min-w-0 max-w-[148px] rounded-xl px-2.5 py-1.5 text-[11px] shadow-2xl sm:max-w-[185px] sm:rounded-2xl sm:px-3 sm:py-2 sm:text-xs">
          <div className="flex items-center gap-1 text-[9px] font-semibold text-purple-300 sm:gap-1.5 sm:text-[10px]">
            <Flame className="h-3 w-3 shrink-0 text-fuchsia-400" />
            <span className="truncate">#1 HF Model</span>
          </div>
          <div className="mt-0.5 truncate font-mono-num text-[10px] font-bold text-white sm:text-[11px]">
            {topModel?.name || `${toolsCount}+ Tracked`}
          </div>
        </div>
      </div>

      {/* Centered Nested Dual 3D Translucent Obsidian-Purple Cube + Orbital Ring */}
      <div className="relative z-10 flex items-center justify-center py-2">
        <div className="orbit-ring pointer-events-none" aria-hidden="true" />
        <div className="prism-scene">
          <div className="prism-float">
            <div className="prism-cube">
              <div className="prism-inner-cube">
                <div className="prism-inner-face prism-inner-front" />
                <div className="prism-inner-face prism-inner-back" />
                <div className="prism-inner-face prism-inner-right" />
                <div className="prism-inner-face prism-inner-left" />
                <div className="prism-inner-face prism-inner-top" />
                <div className="prism-inner-face prism-inner-bottom" />
              </div>

              <div className="prism-face prism-face-front overflow-hidden p-1.5">
                <div className="relative h-full w-full overflow-hidden rounded-[20px]">
                  <img
                    src="/images/mascot-fox-clay.jpg"
                    alt="Aetheria Crystal Fox"
                    className="h-full w-full object-cover"
                  />
                  <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent py-1.5 text-center">
                    <span className="font-mono-num text-[9px] font-bold tracking-widest uppercase text-purple-100">
                      AI Pulse 3D
                    </span>
                  </div>
                </div>
              </div>
              <div className="prism-face prism-face-back">
                <Cpu className="h-8 w-8 text-indigo-200" />
              </div>
              <div className="prism-face prism-face-right">
                <TrendingUp className="h-8 w-8 text-purple-200" />
              </div>
              <div className="prism-face prism-face-left">
                <Zap className="h-8 w-8 text-fuchsia-200" />
              </div>
              <div className="prism-face prism-face-top" />
              <div className="prism-face prism-face-bottom" />
            </div>
          </div>
        </div>
      </div>

      {/* Bottom 2 Telemetry Pills — guaranteed non-overlapping */}
      <div className="relative z-20 flex items-end justify-between gap-2">
        <div className="glass-pill min-w-0 max-w-[162px] rounded-xl px-2.5 py-1.5 text-[11px] shadow-2xl sm:max-w-[195px] sm:rounded-2xl sm:px-3 sm:py-2 sm:text-xs">
          <div className="flex items-center gap-1 text-[9px] font-semibold text-indigo-300 sm:gap-1.5 sm:text-[10px]">
            <Sparkles className="h-3 w-3 shrink-0 text-purple-300" />
            <span className="truncate">Hot HF Space ({hfSpacesCount})</span>
          </div>
          <div className="mt-0.5 truncate font-mono-num text-[10px] font-bold text-white sm:text-[11px]">
            {topSpace ? `${topSpace.title} · ${formatCompactNumber(topSpace.metricValue)}♥` : 'Live Spaces'}
          </div>
        </div>

        <div className="glass-pill flex shrink-0 items-center gap-1.5 rounded-xl px-2.5 py-1.5 text-[11px] shadow-2xl sm:rounded-2xl sm:px-3 sm:py-2 sm:text-xs">
          <Zap className="h-3.5 w-3.5 text-purple-300" />
          <span className="font-mono-num font-bold text-purple-100">{toolsCount}+ Tools</span>
        </div>
      </div>
    </div>
  );
}
