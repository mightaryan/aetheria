import { useState } from 'react';
import { BookOpen, ShieldAlert, Sparkles } from 'lucide-react';
import type { SkepticSignalItem } from '../types/pulse';
import { formatRelativeTime, sanitizeImageUrl } from '../utils/format';
import { BrandBadge } from './BrandLogos';
import { ClayCoverFallback } from './ClayCoverFallback';
import { GlassCard3D } from './GlassCard3D';
import type { InspectPayload } from './Modals';

interface SkepticSectionProps {
  signals: SkepticSignalItem[];
  compact?: boolean;
  onSelectInspect?: (item: InspectPayload) => void;
  onSeeAll?: () => void;
}

export function SkepticSection({
  signals,
  compact = false,
  onSelectInspect,
  onSeeAll,
}: SkepticSectionProps) {
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});
  const [expandedSummaries, setExpandedSummaries] = useState<Record<string, boolean>>({});
  if (!signals || signals.length === 0) return null;
  const visible = compact ? signals.slice(0, 4) : signals;

  const openSignal = (item: SkepticSignalItem) => {
    onSelectInspect?.({
      id: item.id,
      title: item.title,
      summary: item.summary,
      summaryWordCount: item.summaryWordCount,
      contentText: item.contentText,
      articleWordCount: item.articleWordCount,
      keyPoints: item.keyPoints,
      readMinutes: item.readMinutes,
      url: item.url,
      discussionUrl: item.discussionUrl,
      source: item.source,
      publishedAt: item.publishedAt,
      tags: item.tags,
      imageUrl: item.imageUrl,
      kind: 'news',
    });
  };

  return (
    <section className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3.5">
          <div className="clay-art-frame hidden h-14 w-14 shrink-0 overflow-hidden sm:block">
            <img
              src="/images/mascot-owl-clay.jpg"
              alt="Reality Watch Cyber Owl Mascot"
              className="h-full w-full object-cover"
            />
          </div>
          <div>
            <div className="mb-1 inline-flex items-center gap-1.5 rounded-full border border-amber-400/30 bg-amber-500/15 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-amber-200">
              <ShieldAlert className="h-3.5 w-3.5 text-amber-300" />
              <span>AI Reality &amp; Skeptic Watch</span>
            </div>
            <h2 className="font-display text-2xl font-extrabold text-white sm:text-3xl">
              Hype vs. Reality: <span className="purple-text-gradient">Critical AI Signals</span>
            </h2>
          </div>
        </div>

        {compact && onSeeAll && (
          <button
            type="button"
            onClick={onSeeAll}
            className="glass-pill rounded-2xl px-4 py-2 text-xs font-semibold text-purple-200 transition hover:border-purple-400/50 hover:text-white active:scale-95"
          >
            View All {signals.length} Reality Signals →
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
        {visible.map((item) => {
          const imgUrl = sanitizeImageUrl(item.imageUrl);
          const showCover = Boolean(imgUrl) && !failedImages[item.id];
          return (
            <GlassCard3D key={item.id} className="overflow-hidden p-5" onClick={() => openSignal(item)}>
              <div className="flex h-full flex-col justify-between">
                <div>
                  {showCover ? (
                    <div className="clay-art-frame mb-3.5 block aspect-[16/7] w-full overflow-hidden">
                      <img
                        src={imgUrl!}
                        alt={item.title}
                        loading="lazy"
                        referrerPolicy="no-referrer"
                        onLoad={(e) => {
                          if (e.currentTarget.naturalWidth < 60 || e.currentTarget.naturalHeight < 60) {
                            setFailedImages((prev) => ({ ...prev, [item.id]: true }));
                          }
                        }}
                        onError={() => setFailedImages((prev) => ({ ...prev, [item.id]: true }))}
                        className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                      />
                    </div>
                  ) : (
                    <ClayCoverFallback
                      title={item.title}
                      source={item.source}
                      badgeText={item.lens}
                      variant="owl"
                      accentRed
                    />
                  )}

                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <BrandBadge hint={item.source} size="sm" />
                      <span className="inline-flex items-center gap-1 rounded-xl border border-amber-400/30 bg-amber-500/15 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-amber-200">
                        <Sparkles className="h-3 w-3" />
                        {item.lens}
                      </span>
                    </div>
                    <span className="font-mono-num text-[11px] text-slate-400">
                      {item.source} · {formatRelativeTime(item.publishedAt)}
                    </span>
                  </div>

                  <h3 className="mt-3 block font-display text-base font-bold leading-snug text-white transition group-hover:text-purple-300">
                    {item.title}
                  </h3>

                  {(() => {
                    const summaryWords =
                      item.summaryWordCount ??
                      (item.summary ? item.summary.trim().split(/\s+/).filter(Boolean).length : 0);
                    const isExpanded = Boolean(expandedSummaries[item.id]);
                    const shouldClamp = compact && !isExpanded && summaryWords > 75;
                    return (
                      <div className="mt-2.5">
                        <div className="mb-1.5 flex flex-wrap items-center gap-1.5 text-[10px]">
                          <span className="glass-inset rounded-md px-2 py-0.5 font-mono-num font-semibold text-zinc-200">
                            {summaryWords}w summary
                          </span>
                          {item.readMinutes && item.readMinutes > 1 && (
                            <span className="font-mono-num text-slate-400">
                              · {item.readMinutes} min read
                            </span>
                          )}
                          {item.contentFetched && (
                            <span className="rounded-md border border-[#ef233c]/35 bg-[#ef233c]/12 px-1.5 py-0.5 font-semibold text-zinc-100">
                              Full content
                            </span>
                          )}
                        </div>
                        <p
                          className={`text-xs leading-[1.6] text-slate-200/95 ${
                            shouldClamp ? 'line-clamp-6' : ''
                          }`}
                        >
                          {item.summary}
                        </p>
                        {compact && summaryWords > 75 && (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setExpandedSummaries((prev) => ({
                                ...prev,
                                [item.id]: !prev[item.id],
                              }));
                            }}
                            className="mt-1 text-[11px] font-semibold text-zinc-300 underline decoration-white/25 underline-offset-2 transition hover:text-white"
                          >
                            {isExpanded ? 'Show less' : `Expand full ${summaryWords}w brief`}
                          </button>
                        )}
                      </div>
                    );
                  })()}
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-purple-400/15 pt-3">
                  <div className="flex flex-wrap gap-1.5">
                    {item.matchedSignals.map((sig) => (
                      <span
                        key={sig}
                        className="glass-inset rounded-lg px-2 py-0.5 font-mono-num text-[10px] text-purple-200"
                      >
                        #{sig}
                      </span>
                    ))}
                  </div>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      openSignal(item);
                    }}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-purple-300 hover:text-white"
                  >
                    <BookOpen className="h-3.5 w-3.5" /> Read In-App
                  </button>
                </div>
              </div>
            </GlassCard3D>
          );
        })}
      </div>
    </section>
  );
}
