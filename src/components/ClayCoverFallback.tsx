import { Sparkles } from 'lucide-react';
import { BrandBadge } from './BrandLogos';

export type ClayMascotVariant = 'fox' | 'shiba' | 'gift' | 'owl';

interface ClayCoverFallbackProps {
  title: string;
  source: string;
  badgeText: string;
  variant?: ClayMascotVariant;
  accentRed?: boolean;
  compact?: boolean;
}

const MASCOT_SRC: Record<ClayMascotVariant, string> = {
  fox: '/images/mascot-fox-clay.jpg',
  shiba: '/images/mascot-shiba-clay.jpg',
  gift: '/images/mascot-gift-clay.jpg',
  owl: '/images/mascot-owl-clay.jpg',
};

/**
 * Cohesive Obsidian Black, Brushed Silver & Signal Red matte claymorphism cover card
 * used whenever a feed item truly lacks a reachable og:image or fails to load.
 */
export function ClayCoverFallback({
  title,
  source,
  badgeText,
  variant = 'fox',
  accentRed = false,
  compact = false,
}: ClayCoverFallbackProps) {
  const mascotSrc = MASCOT_SRC[variant];

  return (
    <div
      className={`glass-inset relative flex w-full items-center justify-between gap-3 overflow-hidden rounded-[20px] ${
        compact ? 'mb-3 aspect-[16/6.5] px-3.5 py-2.5' : 'mb-3.5 aspect-[16/7] px-4 py-3'
      }`}
    >
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background: accentRed
            ? 'radial-gradient(circle at 82% 35%, rgba(239,35,60,0.18), rgba(14,15,20,0.94) 68%)'
            : 'radial-gradient(circle at 82% 35%, rgba(218,222,232,0.12), rgba(14,15,20,0.94) 68%)',
        }}
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute inset-0 opacity-20"
        style={{
          backgroundImage:
            'linear-gradient(to right, rgba(218,222,232,0.16) 1px, transparent 1px), linear-gradient(to bottom, rgba(218,222,232,0.16) 1px, transparent 1px)',
          backgroundSize: '24px 24px',
        }}
        aria-hidden="true"
      />

      <div className="relative z-10 flex min-w-0 items-center gap-2.5">
        <BrandBadge hint={`${source} ${title}`} size={compact ? 'sm' : 'lg'} />
        <div className="min-w-0">
          <div className="inline-flex max-w-full items-center gap-1 rounded-lg border border-white/15 bg-white/[0.06] px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider text-zinc-200">
            <Sparkles className="h-2.5 w-2.5 shrink-0 text-[#ef233c]" />
            <span className="truncate">{badgeText}</span>
          </div>
          <div className="mt-1 truncate font-display text-xs font-bold text-white sm:text-sm">
            {source}
          </div>
        </div>
      </div>

      <div
        className={`clay-art-frame relative z-10 shrink-0 overflow-hidden ${
          compact ? 'h-12 w-12' : 'h-16 w-16'
        }`}
      >
        <img
          src={mascotSrc}
          alt={`${source} mascot`}
          loading="lazy"
          className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
        />
      </div>
    </div>
  );
}
