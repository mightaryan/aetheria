import { ArrowRight, Sparkles } from 'lucide-react';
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
      quip: `${toolsCount}+ live AI tools, IDEs, agents & GitHub launches indexed!`,
      image: '/images/mascot-fox.jpg',
      badge: `${toolsCount}+ Tools`,
      tab: 'tools',
    },
    {
      id: 'shiba',
      name: 'Huggle Pup',
      role: 'Hugging Face Guide',
      quip: `${hfAssetsCount}+ trending HF Spaces, open weights & datasets ready to test!`,
      image: '/images/mascot-shiba.jpg',
      badge: 'HF Ecosystem',
      tab: 'huggingface',
    },
    {
      id: 'gift',
      name: 'Lumi Spirit',
      role: 'Perks & Free Credits',
      quip: `${offersCount} active free API tiers, cloud GPU grants & live promo scans!`,
      image: '/images/mascot-gift.jpg',
      badge: `${offersCount} Offers`,
      tab: 'offers',
    },
    {
      id: 'owl',
      name: 'Vesper Owl',
      role: 'Reality & Hype Inspector',
      quip: `${skepticCount} critical safety, benchmark & valuation checks flagged live!`,
      image: '/images/mascot-owl.jpg',
      badge: 'Reality Watch',
      tab: 'skeptic',
    },
  ];

  return (
    <section className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="inline-flex items-center gap-1.5 rounded-full border border-purple-400/30 bg-purple-500/15 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-purple-200">
          <Sparkles className="h-3.5 w-3.5 text-fuchsia-300" />
          <span>Meet Your Cute AI Companions</span>
        </div>
        <span className="text-xs text-slate-400">Click any companion to jump into their hub</span>
      </div>

      <div className="no-scrollbar flex flex-nowrap snap-x snap-mandatory gap-3 overflow-x-auto pb-1 sm:grid sm:grid-cols-2 sm:gap-4 sm:overflow-visible sm:pb-0 lg:grid-cols-4">
        {companions.map((c) => (
          <GlassCard3D
            key={c.id}
            onClick={() => onNavigate(c.tab)}
            className="w-[74vw] max-w-[260px] shrink-0 snap-start p-3.5 sm:w-auto sm:max-w-none"
            tiltMax={6}
          >
            <div className="flex items-center gap-3">
              <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-2xl border border-purple-400/40 bg-[#090616] shadow-lg shadow-purple-900/40 xl:h-20 xl:w-20">
                <img
                  src={c.image}
                  alt={c.name}
                  className="h-full w-full object-cover transition duration-500 group-hover:scale-110"
                />
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center justify-between gap-1">
                  <span className="font-display text-[13px] font-extrabold text-white">
                    {c.name}
                  </span>
                  <span className="shrink-0 rounded-lg border border-purple-400/30 bg-purple-500/20 px-1.5 py-0.5 font-mono-num text-[10px] font-bold text-purple-200">
                    {c.badge}
                  </span>
                </div>
                <div className="text-[11px] font-semibold text-purple-300">{c.role}</div>
                <p className="mt-1 line-clamp-2 text-[11px] leading-snug text-slate-300">
                  {c.quip}
                </p>
                <div className="mt-1.5 inline-flex items-center gap-1 text-[10px] font-bold text-purple-200 group-hover:text-white">
                  Explore <ArrowRight className="h-3 w-3 transition-transform group-hover:translate-x-0.5" />
                </div>
              </div>
            </div>
          </GlassCard3D>
        ))}
      </div>
    </section>
  );
}
