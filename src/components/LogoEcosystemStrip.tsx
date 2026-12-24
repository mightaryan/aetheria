import { ECOSYSTEM_LOGO_ITEMS } from './BrandLogos';
import { GlassCard3D } from './GlassCard3D';

interface LogoEcosystemStripProps {
  onSelectBrand: (query: string) => void;
}

export function LogoEcosystemStrip({ onSelectBrand }: LogoEcosystemStripProps) {
  return (
    <GlassCard3D className="p-4 sm:p-5" tiltMax={1.5}>
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="h-2 w-2 rounded-full bg-purple-400 shadow-[0_0_8px_rgba(192,132,252,0.9)]" />
          <h3 className="font-display text-xs font-bold uppercase tracking-wider text-purple-200">
            AI Labs, Model Families &amp; Tool Ecosystems — Click any logo for instant live pulse
          </h3>
        </div>
        <span className="font-mono-num text-[11px] text-slate-400">14 Ecosystems</span>
      </div>

      <div className="no-scrollbar flex flex-nowrap gap-2 overflow-x-auto pb-1 sm:flex-wrap sm:gap-2.5 sm:overflow-visible sm:pb-0">
        {ECOSYSTEM_LOGO_ITEMS.map(({ key, label, query, brand }) => (
          <button
            key={key}
            type="button"
            onClick={() => onSelectBrand(query)}
            className="glass-inset group flex shrink-0 items-center gap-2 rounded-2xl px-3 py-2 text-left transition hover:-translate-y-0.5 hover:border-purple-400/55 sm:gap-2.5 sm:px-3.5"
          >
            <div
              className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-xl border bg-gradient-to-br ${brand.bg} ${brand.ring} transition group-hover:scale-110`}
            >
              {brand.renderSvg()}
            </div>
            <span className="whitespace-nowrap text-xs font-semibold text-slate-200 group-hover:text-white">
              {label}
            </span>
          </button>
        ))}
      </div>
    </GlassCard3D>
  );
}
