import { BookOpen, Radio } from 'lucide-react';
import type { TickerItem } from '../types/pulse';
import type { InspectPayload } from './Modals';

interface MarketTickerProps {
  items: TickerItem[];
  onSelectInspect?: (item: InspectPayload) => void;
}

export function MarketTicker({ items, onSelectInspect }: MarketTickerProps) {
  if (!items || items.length === 0) return null;
  const doubled = [...items, ...items];

  return (
    <div className="mx-auto mt-2 hidden max-w-[1720px] px-4 sm:px-5 lg:px-6 md:block">
      <div className="glass-surface ticker-wrapper relative flex items-center overflow-hidden rounded-2xl py-1.5 pr-4 pl-2.5">
        <div className="z-10 mr-3 flex shrink-0 items-center gap-1.5 rounded-xl border border-purple-400/35 bg-purple-500/20 px-2.5 py-1 text-[11px] font-bold tracking-wide text-purple-200">
          <Radio className="h-3.5 w-3.5 animate-pulse text-purple-300" />
          <span>MARKET PULSE</span>
        </div>

        <div className="relative flex-1 overflow-hidden">
          <div className="ticker-track items-center gap-6">
            {doubled.map((item, idx) => (
              <button
                key={`${item.id}-${idx}`}
                type="button"
                onClick={() =>
                  onSelectInspect?.({
                    id: item.id,
                    title: item.text,
                    summary: `${item.label} live market signal`,
                    url: item.url,
                    source: item.label,
                    kind: 'news',
                  })
                }
                className="group flex shrink-0 items-center gap-2 text-xs text-slate-300 transition hover:text-purple-200"
              >
                <span className="rounded-md border border-purple-400/25 bg-purple-950/70 px-1.5 py-0.5 font-mono-num text-[10px] font-bold text-purple-300">
                  {item.label}
                </span>
                <span className="max-w-[340px] truncate font-medium">{item.text}</span>
                <BookOpen className="h-3 w-3 text-slate-500 transition group-hover:text-purple-300" />
                <span className="ml-2 text-purple-500/60">•</span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
