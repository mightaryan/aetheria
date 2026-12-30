import { useEffect, useState } from 'react';
import { ArrowUp, Compass, GraduationCap, Heart, Newspaper, Shuffle, Sparkles, Wand2, X } from 'lucide-react';
import type { NavTab } from '../types/pulse';

interface CuteBuddyDockProps {
  toolsCount: number;
  newsCount: number;
  kawaiiBoost: boolean;
  onToggleKawaii: () => void;
  onSurprise: () => void;
  onOpenBrief?: () => void;
  onNavigate: (tab: NavTab) => void;
}

const CUTE_QUIPS = [
  'Tap any news card to read it right inside Aetheria!',
  'Autopilot is keeping 33+ live AI feeds fresh for you ✨',
  'Need a tool pick? Try our One-Stop AI Workbench!',
  'Press / anytime to search across 320+ AI tools!',
];

export function CuteBuddyDock({
  toolsCount,
  newsCount,
  kawaiiBoost,
  onToggleKawaii,
  onSurprise,
  onOpenBrief,
  onNavigate,
}: CuteBuddyDockProps) {
  const [open, setOpen] = useState(false);
  const [showTop, setShowTop] = useState(false);
  const [quipIdx, setQuipIdx] = useState(0);

  useEffect(() => {
    const onScroll = () => setShowTop(window.scrollY > 420);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const id = setInterval(() => {
      setQuipIdx((i) => (i + 1) % CUTE_QUIPS.length);
    }, 6500);
    return () => clearInterval(id);
  }, []);

  return (
    <div className="fixed right-3 bottom-[74px] z-40 flex flex-col items-end gap-2 md:right-6 md:bottom-6 md:gap-2.5">
      {open && (
        <div className="glass-surface-strong w-72 max-w-[calc(100vw-24px)] rounded-2xl p-3.5 shadow-2xl sm:w-80 sm:rounded-3xl sm:p-4">
          <div className="flex items-start justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <div className="h-11 w-11 overflow-hidden rounded-xl border border-white/20 bg-black">
                <img src="/images/mascot-fox.jpg" alt="Kitsune AI Buddy" className="h-full w-full object-cover grayscale-[0.3]" />
              </div>
              <div>
                <div className="font-display text-sm font-bold text-white">Kitsune Buddy</div>
                <div className="font-mono-num text-[10px] font-semibold text-zinc-400">
                  {toolsCount}+ Tools · {newsCount} News
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="glass-pill rounded-xl p-1 text-zinc-400 hover:text-white"
              aria-label="Close cute companion"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="glass-inset mt-3 rounded-xl p-3 text-xs leading-relaxed text-zinc-200">
            <Sparkles className="mr-1 inline h-3.5 w-3.5 text-[#ef233c]" />
            {CUTE_QUIPS[quipIdx]}
          </div>

          <div className="mt-3 grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => {
                onNavigate('academy');
                setOpen(false);
              }}
              className="glass-pill flex items-center justify-center gap-1.5 rounded-xl px-2.5 py-2 text-[11px] font-semibold text-purple-200 transition hover:text-white active:scale-95"
            >
              <GraduationCap className="h-3.5 w-3.5 text-fuchsia-300" /> 3D Academy
            </button>
            <button
              type="button"
              onClick={() => {
                onNavigate('toolkit');
                setOpen(false);
              }}
              className="glass-pill flex items-center justify-center gap-1.5 rounded-xl px-2.5 py-2 text-[11px] font-semibold text-slate-200 transition hover:text-white active:scale-95"
            >
              <Compass className="h-3.5 w-3.5 text-purple-300" /> AI Finder
            </button>
            <button
              type="button"
              onClick={() => {
                onNavigate('news');
                setOpen(false);
              }}
              className="glass-pill flex items-center justify-center gap-1.5 rounded-xl px-2.5 py-2 text-[11px] font-semibold text-slate-200 transition hover:text-white active:scale-95"
            >
              <Newspaper className="h-3.5 w-3.5 text-indigo-300" /> News Reader
            </button>
            <button
              type="button"
              onClick={() => {
                onNavigate('tricks');
                setOpen(false);
              }}
              className="glass-pill flex items-center justify-center gap-1.5 rounded-xl px-2.5 py-2 text-[11px] font-semibold text-slate-200 transition hover:text-white active:scale-95"
            >
              <Wand2 className="h-3.5 w-3.5 text-fuchsia-300" /> X &amp; Tricks
            </button>
            {onOpenBrief && (
              <button
                type="button"
                onClick={() => {
                  onOpenBrief();
                  setOpen(false);
                }}
                className="glass-pill flex items-center justify-center gap-1.5 rounded-xl border-emerald-400/35 bg-emerald-500/15 px-2.5 py-2 text-[11px] font-bold text-emerald-200 transition hover:text-white active:scale-95"
              >
                <Sparkles className="h-3.5 w-3.5 text-emerald-300" /> 60s Brief
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                onSurprise();
                setOpen(false);
              }}
              className={`purple-accent-btn flex items-center justify-center gap-1.5 rounded-xl px-2.5 py-2 text-[11px] font-semibold active:scale-95 ${
                onOpenBrief ? '' : 'col-span-2'
              }`}
            >
              <Shuffle className="h-3.5 w-3.5" /> Surprise Me
            </button>
          </div>

          <button
            type="button"
            onClick={onToggleKawaii}
            className={`mt-2.5 flex w-full items-center justify-center gap-1.5 rounded-xl border px-3 py-2 text-[11px] font-semibold transition active:scale-95 ${
              kawaiiBoost
                ? 'border-[#ef233c]/55 bg-[#ef233c]/15 text-white'
                : 'glass-inset text-zinc-300 hover:border-white/30'
            }`}
          >
            <Heart className={`h-3.5 w-3.5 ${kawaiiBoost ? 'fill-[#ef233c] text-[#ef233c]' : 'text-zinc-400'}`} />
            <span>{kawaiiBoost ? 'Signal Sparkle Mode: ON' : 'Enable Signal Sparkle Mode'}</span>
          </button>
        </div>
      )}

      <div className="flex items-center gap-2">
        {showTop && (
          <button
            type="button"
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            aria-label="Scroll back to top"
            className="glass-pill flex h-11 w-11 items-center justify-center rounded-xl text-zinc-200 shadow-xl hover:text-white"
          >
            <ArrowUp className="h-4 w-4" />
          </button>
        )}

        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-label="Toggle AI buddy"
          className="group relative flex items-center gap-2 rounded-full border border-white/20 bg-[#0b0b0f]/95 p-1 shadow-[0_14px_36px_rgba(0,0,0,0.85)] backdrop-blur-xl transition hover:-translate-y-0.5 hover:border-[#ef233c]/65 active:scale-95 sm:gap-2.5 sm:p-1.5 sm:pr-3.5"
        >
          <span className="h-9 w-9 overflow-hidden rounded-full border border-white/20 bg-black">
            <img
              src={kawaiiBoost ? '/images/mascot-shiba.jpg' : '/images/mascot-fox.jpg'}
              alt="AI Companion"
              className="h-full w-full object-cover grayscale-[0.35] transition duration-300 group-hover:scale-110 group-hover:grayscale-0"
            />
          </span>
          <span className="hidden text-left sm:block">
            <span className="block font-display text-xs font-bold text-white">AI Buddy</span>
            <span className="block font-mono-num text-[9px] uppercase tracking-wider text-zinc-400">
              {kawaiiBoost ? 'Signal On' : 'Quick Help'}
            </span>
          </span>
        </button>
      </div>
    </div>
  );
}
