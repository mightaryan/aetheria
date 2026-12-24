import { useMemo, useState } from 'react';
import { BookOpen, Bookmark, CheckCircle2, Gift, Sparkles, Tag } from 'lucide-react';
import type { AiOfferItem, SavedBookmark } from '../types/pulse';
import { formatRelativeTime } from '../utils/format';
import { BrandBadge } from './BrandLogos';
import { GlassCard3D } from './GlassCard3D';
import type { InspectPayload } from './Modals';

interface OffersSectionProps {
  offers: AiOfferItem[];
  compact?: boolean;
  isSaved: (id: string) => boolean;
  onToggleSave: (bookmark: Omit<SavedBookmark, 'savedAt'>) => void;
  onSelectInspect?: (item: InspectPayload) => void;
  onSeeAll?: () => void;
}

const OFFER_FILTERS = [
  { id: 'all', label: 'All AI Offers' },
  { id: 'live-scanned', label: 'Live Scanned Deals' },
  { id: 'verified-tier', label: 'Free API & Credit Tiers' },
];

export function OffersSection({
  offers,
  compact = false,
  isSaved,
  onToggleSave,
  onSelectInspect,
  onSeeAll,
}: OffersSectionProps) {
  const [filter, setFilter] = useState('all');

  const filtered = useMemo(() => {
    if (filter === 'all') return offers;
    return offers.filter((o) => o.kind === filter);
  }, [offers, filter]);

  const visible = compact ? filtered.slice(0, 6) : filtered;

  return (
    <section className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3.5">
          <div className="hidden h-14 w-14 shrink-0 overflow-hidden rounded-2xl border border-purple-400/45 bg-[#090616] shadow-lg shadow-purple-900/40 sm:block">
            <img
              src="/images/mascot-gift.jpg"
              alt="AI Offers Crystal Gift Mascot"
              className="h-full w-full object-cover"
            />
          </div>
          <div>
            <div className="mb-1 inline-flex items-center gap-1.5 rounded-full border border-purple-400/30 bg-purple-500/15 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-purple-200">
              <Gift className="h-3.5 w-3.5 text-purple-300" />
              <span>AI Offers, Credits &amp; Free Tiers</span>
            </div>
            <h2 className="font-display text-2xl font-extrabold text-white sm:text-3xl">
              Free AI Credits, Deals &amp; <span className="purple-text-gradient">Open Perks</span>
            </h2>
          </div>
        </div>

        {compact && onSeeAll && (
          <button
            type="button"
            onClick={onSeeAll}
            className="glass-pill rounded-2xl px-4 py-2 text-xs font-semibold text-purple-200 transition hover:border-purple-400/50 hover:text-white"
          >
            View All {offers.length} Offers →
          </button>
        )}
      </div>

      <div className="no-scrollbar flex flex-nowrap items-center gap-2 overflow-x-auto pb-1 sm:flex-wrap sm:overflow-visible sm:pb-0">
        {OFFER_FILTERS.map((f) => {
          const active = filter === f.id;
          return (
            <button
              key={f.id}
              type="button"
              onClick={() => setFilter(f.id)}
              className={`shrink-0 whitespace-nowrap rounded-2xl px-3.5 py-1.5 text-xs font-semibold transition ${
                active
                  ? 'purple-accent-btn'
                  : 'glass-pill text-slate-300 hover:border-purple-400/45 hover:text-white'
              }`}
            >
              {f.label}
            </button>
          );
        })}
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {visible.map((offer) => {
          const saved = isSaved(offer.id);
          const isLiveDeal = offer.kind === 'live-scanned';
          const openOffer = () =>
            onSelectInspect
              ? onSelectInspect({
                  id: offer.id,
                  title: offer.title,
                  summary: `${offer.perk}${offer.verifiedNote ? ` — ${offer.verifiedNote}` : ''}`,
                  url: offer.url,
                  source: offer.provider,
                  publishedAt: offer.publishedAt,
                  tags: offer.tags,
                  kind: 'offer',
                })
              : window.open(offer.url, '_blank', 'noopener,noreferrer');
          return (
            <GlassCard3D key={offer.id} onClick={openOffer} className="p-5">
              <div className="flex h-full flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <BrandBadge hint={`${offer.provider} ${offer.title}`} size="sm" />
                      <span
                        className={`inline-flex items-center gap-1 rounded-xl border px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide ${
                          isLiveDeal
                            ? 'border-fuchsia-400/35 bg-fuchsia-500/20 text-fuchsia-200'
                            : 'border-purple-400/35 bg-purple-500/20 text-purple-200'
                        }`}
                      >
                        {isLiveDeal ? (
                          <Sparkles className="h-3 w-3" />
                        ) : (
                          <CheckCircle2 className="h-3 w-3" />
                        )}
                        {offer.badge}
                      </span>
                    </div>
                    <span className="font-mono-num text-[11px] text-slate-400">
                      {isLiveDeal ? formatRelativeTime(offer.publishedAt) : offer.offerType}
                    </span>
                  </div>

                  <h3 className="mt-3 block font-display text-base font-bold leading-snug text-white transition group-hover:text-purple-300">
                    {offer.title}
                  </h3>

                  <p className="mt-1 text-xs font-semibold text-purple-300">{offer.provider}</p>
                  <p className="mt-2 line-clamp-3 text-xs leading-relaxed text-slate-300">
                    {offer.perk}
                  </p>
                </div>

                <div
                  className="mt-4 space-y-2.5 border-t border-purple-400/15 pt-3"
                  onClick={(e) => e.stopPropagation()}
                >
                  {offer.verifiedNote && (
                    <p className="text-[10px] leading-snug text-slate-400">{offer.verifiedNote}</p>
                  )}

                  <div className="flex items-center justify-between">
                    <div className="flex flex-wrap gap-1">
                      {(offer.tags || []).slice(0, 2).map((tag) => (
                        <span
                          key={tag}
                          className="glass-inset inline-flex items-center gap-1 rounded-lg px-2 py-0.5 text-[10px] font-semibold text-slate-300"
                        >
                          <Tag className="h-2.5 w-2.5 text-purple-300" />
                          {tag}
                        </span>
                      ))}
                    </div>

                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() =>
                          onToggleSave({
                            id: offer.id,
                            kind: 'offer',
                            title: offer.title,
                            subtitle: offer.perk,
                            url: offer.url,
                            source: offer.provider,
                            tags: offer.tags,
                          })
                        }
                        className={`rounded-xl p-1.5 transition ${
                          saved
                            ? 'bg-purple-600 text-white'
                            : 'glass-inset text-slate-400 hover:text-purple-200'
                        }`}
                        aria-label="Bookmark offer"
                      >
                        <Bookmark className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={openOffer}
                        className="purple-accent-btn inline-flex items-center gap-1 rounded-xl px-3 py-1.5 text-[11px] font-semibold"
                      >
                        <BookOpen className="h-3 w-3" /> Read Details
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </GlassCard3D>
          );
        })}
      </div>
    </section>
  );
}
