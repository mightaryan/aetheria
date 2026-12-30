import { ArrowUpRight, Radio } from 'lucide-react';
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
      <div className="glass-surface ticker-wrapper relative flex items-center overflow-hidden rounded-xl py-1.5 pr-4 pl-2.5">
        <div className="z-10 mr-3 flex shrink-0 items-center gap-1.5 rounded-lg border border-[#ef233c]/40 bg-[#ef233c]/14 px-2.5 py-0.5 font-mono-num text-[10px] font-bold tracking-[0.14em] text-[#ff6b7d] uppercase">
          <Radio className="h-3 w-3 text-[#ef233c]" />
          <span>Pulse Wire</span>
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
                className="group flex shrink-0 items-center gap-2 text-xs text-zinc-400 transition hover:text-white"
              >
                <span className="rounded border border-white/12 bg-white/[0.05] px-1.5 py-0.5 font-mono-num text-[9px] font-semibold uppercase text-zinc-300">
                  {item.label}
                </span>
                <span className="max-w-[340px] truncate font-medium">{item.text}</span>
                <ArrowUpRight className="h-3 w-3 text-zinc-600 transition group-hover:text-[#ef233c]" />
                <span className="ml-2 h-1 w-1 rounded-full bg-zinc-700" aria-hidden="true" />
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
