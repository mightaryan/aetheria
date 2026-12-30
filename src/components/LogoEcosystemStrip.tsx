import { ECOSYSTEM_LOGO_ITEMS } from './BrandLogos';
import { GlassCard3D } from './GlassCard3D';

interface LogoEcosystemStripProps {
  onSelectBrand: (query: string) => void;
}

export function LogoEcosystemStrip({ onSelectBrand }: LogoEcosystemStripProps) {
  return (
    <GlassCard3D className="p-4 sm:p-5" tiltMax={1.4}>
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-2.5">
        <div className="flex items-center gap-2">
          <span className="h-1.5 w-1.5 rounded-full bg-[#ef233c]" aria-hidden="true" />
          <h3 className="type-label text-zinc-300">
            AI Labs, Model Families &amp; Tool Ecosystems — Click any chip for live pulse
          </h3>
        </div>
        <span className="font-mono-num text-[10px] uppercase tracking-wider text-zinc-500">
          14 Ecosystems
        </span>
      </div>

      <div className="no-scrollbar flex flex-nowrap gap-2 overflow-x-auto pb-1 sm:flex-wrap sm:gap-2 sm:overflow-visible sm:pb-0">
        {ECOSYSTEM_LOGO_ITEMS.map(({ key, label, query, brand }) => (
          <button
            key={key}
            type="button"
            onClick={() => onSelectBrand(query)}
            className="glass-inset logo-mono-chip group flex shrink-0 items-center gap-2 rounded-xl px-3 py-1.5 text-left"
          >
            <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg border border-white/12 bg-white/[0.04] transition group-hover:border-[#ef233c]/45 group-hover:bg-white/[0.08]">
              {brand.renderSvg()}
            </div>
            <span className="whitespace-nowrap text-xs font-medium text-zinc-300 transition group-hover:text-white">
              {label}
            </span>
          </button>
        ))}
      </div>
    </GlassCard3D>
  );
}
