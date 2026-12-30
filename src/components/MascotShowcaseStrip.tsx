import { ArrowUpRight } from 'lucide-react';
import type { NavTab } from '../types/pulse';
import { GlassCard3D } from './GlassCard3D';

interface MascotShowcaseStripProps {
  toolsCount: number;
  hfAssetsCount: number;
  offersCount: number;
  skepticCount: number;
  onNavigate: (tab: NavTab) => void;
}

export function MascotShowcaseStrip({
  toolsCount,
  hfAssetsCount,
  offersCount,
  skepticCount,
  onNavigate,
}: MascotShowcaseStripProps) {
  const companions: {
    id: string;
    name: string;
    role: string;
    quip: string;
    image: string;
    badge: string;
    tab: NavTab;
  }[] = [
    {
      id: 'fox',
      name: 'Kitsune Core',
      role: 'AI Tools Scout',
      quip: `${toolsCount}+ live AI tools, IDEs, agents & GitHub launches indexed.`,
      image: '/images/mascot-fox.jpg',
      badge: `${toolsCount}+ Tools`,
      tab: 'tools',
    },
    {
      id: 'shiba',
      name: 'Huggle Pup',
      role: 'Hugging Face Guide',
      quip: `${hfAssetsCount}+ trending HF Spaces, open weights & datasets ready to test.`,
      image: '/images/mascot-shiba.jpg',
      badge: 'HF Ecosystem',
      tab: 'huggingface',
    },
    {
      id: 'gift',
      name: 'Lumi Spirit',
      role: 'Perks & Free Credits',
      quip: `${offersCount} active free API tiers, cloud GPU grants & live promo scans.`,
      image: '/images/mascot-gift.jpg',
      badge: `${offersCount} Offers`,
      tab: 'offers',
    },
    {
      id: 'owl',
      name: 'Vesper Owl',
      role: 'Reality & Hype Inspector',
      quip: `${skepticCount} critical safety, benchmark & valuation checks flagged live.`,
      image: '/images/mascot-owl.jpg',
      badge: 'Reality Watch',
      tab: 'skeptic',
    },
  ];

  return (
    <section className="space-y-3">
      <div className="no-scrollbar grid grid-cols-12 gap-3 sm:gap-4">
        {companions.map((c) => (
          <GlassCard3D
            key={c.id}
            onClick={() => onNavigate(c.tab)}
            className="col-span-12 p-3.5 sm:col-span-6 lg:col-span-3"
            tiltMax={3}
          >
            <div className="flex items-start gap-3">
              <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-xl border border-white/15 bg-black">
                <img
                  src={c.image}
                  alt={c.name}
                  className="h-full w-full object-cover grayscale-[0.45] contrast-[1.08] transition duration-300 group-hover:scale-105 group-hover:grayscale-0"
                />
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="truncate font-display text-sm font-semibold text-white">
                    {c.name}
                  </span>
                  <ArrowUpRight className="arrow-nudge h-3.5 w-3.5 shrink-0 text-zinc-500 transition group-hover:text-[#ef233c]" />
                </div>
                <div className="mt-0.5 flex flex-wrap items-center gap-1.5">
                  <span className="text-[10px] font-medium text-zinc-400">{c.role}</span>
                  <span className="rounded border border-white/12 bg-white/[0.05] px-1.5 py-0.5 font-mono-num text-[9px] font-semibold text-zinc-200">
                    {c.badge}
                  </span>
                </div>
                <p className="mt-1.5 line-clamp-2 text-[11px] leading-snug text-zinc-400">
                  {c.quip}
                </p>
              </div>
            </div>
          </GlassCard3D>
        ))}
      </div>
    </section>
  );
}
