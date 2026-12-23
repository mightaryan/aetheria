import { ArrowUpRight, Bookmark, Trash2 } from 'lucide-react';
import type { SavedBookmark } from '../types/pulse';
import { formatRelativeTime } from '../utils/format';
import { GlassCard3D } from './GlassCard3D';

interface SavedSectionProps {
  bookmarks: SavedBookmark[];
  onRemove: (id: string) => void;
  onClearAll: () => void;
}

export function SavedSection({ bookmarks, onRemove, onClearAll }: SavedSectionProps) {
  return (
    <section className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <div className="mb-1 inline-flex items-center gap-1.5 rounded-full border border-purple-400/30 bg-purple-500/15 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-purple-200">
            <Bookmark className="h-3.5 w-3.5 text-purple-300" />
            <span>Personal AI Watchlist</span>
          </div>
          <h2 className="font-display text-2xl font-extrabold text-white sm:text-3xl">
            Your <span className="purple-text-gradient">Saved AI Pulse</span> Items
          </h2>
        </div>

        {bookmarks.length > 0 && (
          <button
            type="button"
            onClick={onClearAll}
            className="glass-pill inline-flex items-center gap-1.5 rounded-2xl px-3.5 py-2 text-xs font-semibold text-rose-300 transition hover:border-rose-400/50 hover:text-rose-200"
          >
            <Trash2 className="h-3.5 w-3.5" />
            Clear All
          </button>
        )}
      </div>

      {bookmarks.length === 0 ? (
        <GlassCard3D className="p-10 text-center" strong>
          <Bookmark className="mx-auto mb-3 h-10 w-10 text-purple-400" />
          <h3 className="font-display text-lg font-bold text-white">Your Watchlist is Empty</h3>
          <p className="mx-auto mt-1 max-w-md text-xs text-slate-300">
            Click the bookmark icon on any AI tool, Hugging Face Space/model, news article, offer,
            or YouTube video to save it here for quick access.
          </p>
        </GlassCard3D>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {bookmarks.map((item) => (
            <GlassCard3D key={item.id} className="p-5">
              <div className="flex h-full flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="rounded-xl border border-purple-400/30 bg-purple-500/20 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-purple-200">
                      {item.kind} · {item.source}
                    </span>
                    <span className="font-mono-num text-[10px] text-slate-400">
                      Saved {formatRelativeTime(item.savedAt)}
                    </span>
                  </div>

                  <a
                    href={item.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-3 block font-display text-base font-bold text-white hover:text-purple-300"
                  >
                    {item.title}
                  </a>
                  <p className="mt-1.5 line-clamp-3 text-xs text-slate-300">{item.subtitle}</p>
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-purple-400/15 pt-3">
                  <button
                    type="button"
                    onClick={() => onRemove(item.id)}
                    className="glass-inset inline-flex items-center gap-1 rounded-xl px-2.5 py-1.5 text-[11px] font-semibold text-rose-300 hover:text-rose-200"
                  >
                    <Trash2 className="h-3 w-3" /> Remove
                  </button>
                  <a
                    href={item.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="purple-accent-btn inline-flex items-center gap-1 rounded-xl px-3 py-1.5 text-[11px] font-semibold"
                  >
                    Open <ArrowUpRight className="h-3 w-3" />
                  </a>
                </div>
              </div>
            </GlassCard3D>
          ))}
        </div>
      )}
    </section>
  );
}
