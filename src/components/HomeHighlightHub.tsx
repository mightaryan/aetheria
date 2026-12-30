import { ArrowRight, ArrowUpRight, Flame, Gift, ShieldAlert, Wand2 } from 'lucide-react';
import type {
  AiModelItem,
  AiOfferItem,
  AiTrickItem,
  NavTab,
  SkepticSignalItem,
} from '../types/pulse';
import { formatCompactNumber } from '../utils/format';
import { BrandBadge } from './BrandLogos';
import { GlassCard3D } from './GlassCard3D';
import type { InspectPayload } from './Modals';

interface HomeHighlightHubProps {
  topModels: AiModelItem[];
  topTricks: AiTrickItem[];
  skepticSignals: SkepticSignalItem[];
  topOffers: AiOfferItem[];
  onNavigate: (tab: NavTab) => void;
  onSelectInspect: (item: InspectPayload) => void;
}

export function HomeHighlightHub({
  topModels,
  topTricks,
  skepticSignals,
  topOffers,
  onNavigate,
  onSelectInspect,
}: HomeHighlightHubProps) {
  return (
    <section className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <span className="type-label text-zinc-400">Reader Quick-Digest Hub</span>
          <h2 className="type-h2 mt-1 text-white">
            Market, Tricks, <span className="silver-text-gradient">Reality &amp; Free Perks</span>
          </h2>
        </div>
      </div>

      <div className="grid grid-cols-12 gap-4 lg:gap-5">
        {/* Column 1: Trending Models & Market Pulse */}
        <GlassCard3D
          className="col-span-12 flex flex-col justify-between p-4 sm:p-5 lg:col-span-4"
          strong
        >
          <div>
            <div className="mb-4 flex items-center justify-between border-b border-white/10 pb-3">
              <div className="flex items-center gap-2.5">
                <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/12 bg-white/[0.04] text-[#ef233c]">
                  <Flame className="h-4 w-4" />
                </span>
                <div>
                  <h3 className="type-h3 text-white">Trending Models</h3>
                  <p className="text-[11px] text-zinc-500">Live Hugging Face leaderboard</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('market')}
                className="group inline-flex items-center gap-1 text-xs font-medium text-zinc-300 transition hover:text-white"
              >
                Market <ArrowUpRight className="arrow-nudge h-3 w-3 text-[#ef233c]" />
              </button>
            </div>

            <div className="space-y-2">
              {topModels.slice(0, 4).map((m) => (
                <a
                  key={m.id}
                  href={m.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="glass-inset logo-mono-chip group flex items-center justify-between gap-2.5 rounded-xl p-2.5"
                >
                  <div className="flex min-w-0 items-center gap-2.5">
                    <BrandBadge hint={`${m.org} ${m.name}`} size="sm" />
                    <div className="min-w-0">
                      <div className="truncate text-xs font-semibold text-zinc-100 group-hover:text-white">
                        {m.name}
                      </div>
                      <div className="text-[10px] text-zinc-500">
                        {m.pipelineTag} · {formatCompactNumber(m.downloads)} dl
                      </div>
                    </div>
                  </div>
                  <span className="shrink-0 rounded border border-white/12 bg-white/[0.05] px-2 py-0.5 font-mono-num text-[10px] font-semibold text-zinc-200">
                    {formatCompactNumber(m.likes)}♥
                  </span>
                </a>
              ))}
            </div>
          </div>

          <button
            type="button"
            onClick={() => onNavigate('huggingface')}
            className="glass-pill group mt-4 flex w-full items-center justify-center gap-1.5 rounded-xl py-2.5 text-xs font-semibold text-zinc-200 hover:text-white"
          >
            Explore Hugging Face Hub
            <ArrowRight className="arrow-nudge h-3.5 w-3.5 text-[#ef233c]" />
          </button>
        </GlassCard3D>

        {/* Column 2: Antigravity / Claude Tricks & Reality Watch */}
        <GlassCard3D
          className="col-span-12 flex flex-col justify-between p-4 sm:p-5 lg:col-span-4"
          strong
        >
          <div>
            <div className="mb-4 flex items-center justify-between border-b border-white/10 pb-3">
              <div className="flex items-center gap-2.5">
                <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/12 bg-white/[0.04] text-zinc-200">
                  <Wand2 className="h-4 w-4" />
                </span>
                <div>
                  <h3 className="type-h3 text-white">Tricks &amp; Reality Check</h3>
                  <p className="text-[11px] text-zinc-500">Antigravity, Claude &amp; Hype Alerts</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('tricks')}
                className="group inline-flex items-center gap-1 text-xs font-medium text-zinc-300 transition hover:text-white"
              >
                Tricks <ArrowUpRight className="arrow-nudge h-3 w-3 text-[#ef233c]" />
              </button>
            </div>

            <div className="space-y-2">
              {topTricks.slice(0, 2).map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() =>
                    onSelectInspect({
                      id: t.id,
                      title: t.title,
                      summary: t.summary,
                      snippet: t.snippet,
                      badge: t.badge,
                      url: t.url,
                      source: `${t.tool} · ${t.source}`,
                      tags: t.tags,
                      kind: 'tool',
                    })
                  }
                  className="glass-inset group block w-full rounded-xl p-2.5 text-left"
                >
                  <div className="flex items-center justify-between gap-2 text-[10px]">
                    <span className="font-mono-num font-semibold uppercase tracking-wider text-zinc-300">
                      {t.tool}
                    </span>
                    <span className="text-[#ff6b7d]">{t.badge}</span>
                  </div>
                  <div className="mt-1 line-clamp-1 text-xs font-semibold text-white">
                    {t.title}
                  </div>
                  <div className="mt-0.5 truncate font-mono-num text-[10px] text-zinc-500">
                    {t.snippet}
                  </div>
                </button>
              ))}

              {skepticSignals.slice(0, 2).map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() =>
                    onSelectInspect({
                      id: s.id,
                      title: s.title,
                      summary: s.summary,
                      url: s.url,
                      discussionUrl: s.discussionUrl,
                      source: s.source,
                      publishedAt: s.publishedAt,
                      tags: s.tags,
                      imageUrl: s.imageUrl,
                      kind: 'news',
                    })
                  }
                  className="glass-inset group block w-full rounded-xl p-2.5 text-left"
                >
                  <div className="flex items-center gap-1.5 font-mono-num text-[10px] font-semibold uppercase tracking-wider text-zinc-400">
                    <ShieldAlert className="h-3 w-3 text-[#ef233c]" />
                    <span>
                      {s.lens} · {s.source}
                    </span>
                  </div>
                  <div className="mt-1 line-clamp-2 text-xs font-semibold text-zinc-100 group-hover:text-white">
                    {s.title}
                  </div>
                </button>
              ))}
            </div>
          </div>

          <button
            type="button"
            onClick={() => onNavigate('skeptic')}
            className="glass-pill group mt-4 flex w-full items-center justify-center gap-1.5 rounded-xl py-2.5 text-xs font-semibold text-zinc-200 hover:text-white"
          >
            View Reality Signals
            <ArrowRight className="arrow-nudge h-3.5 w-3.5 text-[#ef233c]" />
          </button>
        </GlassCard3D>

        {/* Column 3: Free AI Credits & Perks */}
        <GlassCard3D
          className="col-span-12 flex flex-col justify-between p-4 sm:p-5 lg:col-span-4"
          strong
        >
          <div>
            <div className="mb-4 flex items-center justify-between border-b border-white/10 pb-3">
              <div className="flex items-center gap-2.5">
                <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/12 bg-white/[0.04] text-[#ef233c]">
                  <Gift className="h-4 w-4" />
                </span>
                <div>
                  <h3 className="type-h3 text-white">Free AI Credits</h3>
                  <p className="text-[11px] text-zinc-500">Active developer perks &amp; deals</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('offers')}
                className="group inline-flex items-center gap-1 text-xs font-medium text-zinc-300 transition hover:text-white"
              >
                All {topOffers.length} <ArrowUpRight className="arrow-nudge h-3 w-3 text-[#ef233c]" />
              </button>
            </div>

            <div className="space-y-2">
              {topOffers.slice(0, 4).map((o) => (
                <a
                  key={o.id}
                  href={o.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="glass-inset logo-mono-chip group flex items-start gap-2.5 rounded-xl p-2.5"
                >
                  <BrandBadge hint={`${o.provider} ${o.title}`} size="sm" />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="truncate text-xs font-semibold text-zinc-100 group-hover:text-white">
                        {o.provider}
                      </span>
                      <span className="shrink-0 rounded border border-white/12 bg-white/[0.05] px-1.5 py-0.5 font-mono-num text-[9px] font-semibold text-zinc-200">
                        {o.badge}
                      </span>
                    </div>
                    <div className="mt-0.5 line-clamp-2 text-[11px] text-zinc-400">{o.title}</div>
                  </div>
                </a>
              ))}
            </div>
          </div>

          <button
            type="button"
            onClick={() => onNavigate('offers')}
            className="crimson-accent-btn group mt-4 flex w-full items-center justify-center gap-1.5 rounded-xl py-2.5 text-xs font-semibold"
          >
            Claim Free AI Perks
            <ArrowRight className="arrow-nudge h-3.5 w-3.5" />
          </button>
        </GlassCard3D>
      </div>
    </section>
  );
}
