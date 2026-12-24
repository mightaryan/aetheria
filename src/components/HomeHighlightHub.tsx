import { ArrowRight, Flame, Gift, ShieldAlert, Sparkles, Wand2 } from 'lucide-react';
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
    <section className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <div className="mb-1 inline-flex items-center gap-1.5 rounded-full border border-purple-400/30 bg-purple-500/15 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-purple-200">
            <Sparkles className="h-3.5 w-3.5 text-purple-300" />
            <span>Reader Quick-Digest Hub</span>
          </div>
          <h2 className="font-display text-2xl font-extrabold text-white sm:text-3xl">
            Market, Tricks, <span className="purple-text-gradient">Reality &amp; Free Perks</span>
          </h2>
        </div>
      </div>

      <div className="no-scrollbar flex flex-nowrap snap-x snap-mandatory gap-3 overflow-x-auto pb-1.5 lg:grid lg:grid-cols-3 lg:gap-5 lg:overflow-visible lg:pb-0">
        {/* Column 1: Trending Models & Market Pulse */}
        <GlassCard3D
          className="flex w-[86vw] max-w-[330px] shrink-0 snap-start flex-col justify-between p-4 sm:p-5 lg:w-auto lg:max-w-none"
          strong
        >
          <div>
            <div className="mb-4 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-purple-500/20 text-purple-200">
                  <Flame className="h-4 w-4 text-fuchsia-300" />
                </span>
                <div>
                  <h3 className="font-display text-sm font-bold text-white">Trending Models</h3>
                  <p className="text-[11px] text-slate-400">Live Hugging Face leaderboard</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('market')}
                className="text-xs font-semibold text-purple-300 hover:text-white"
              >
                Market →
              </button>
            </div>

            <div className="space-y-2.5">
              {topModels.slice(0, 4).map((m) => (
                <a
                  key={m.id}
                  href={m.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="glass-inset flex items-center justify-between gap-2.5 rounded-2xl p-3"
                >
                  <div className="flex min-w-0 items-center gap-2.5">
                    <BrandBadge hint={`${m.org} ${m.name}`} size="sm" />
                    <div className="min-w-0">
                      <div className="truncate text-xs font-bold text-white">{m.name}</div>
                      <div className="text-[10px] text-slate-400">
                        {m.pipelineTag} · {formatCompactNumber(m.downloads)} dl
                      </div>
                    </div>
                  </div>
                  <span className="shrink-0 rounded-lg bg-purple-500/20 px-2 py-0.5 font-mono-num text-[10px] font-bold text-purple-200">
                    {formatCompactNumber(m.likes)}♥
                  </span>
                </a>
              ))}
            </div>
          </div>

          <button
            type="button"
            onClick={() => onNavigate('huggingface')}
            className="glass-pill mt-4 flex w-full items-center justify-center gap-1.5 rounded-2xl py-2 text-xs font-semibold text-purple-200 hover:text-white"
          >
            Explore Hugging Face Hub <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </GlassCard3D>

        {/* Column 2: Antigravity / Claude Tricks & Reality Watch */}
        <GlassCard3D
          className="flex w-[86vw] max-w-[330px] shrink-0 snap-start flex-col justify-between p-4 sm:p-5 lg:w-auto lg:max-w-none"
          strong
        >
          <div>
            <div className="mb-4 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-amber-500/20 text-amber-200">
                  <Wand2 className="h-4 w-4 text-fuchsia-300" />
                </span>
                <div>
                  <h3 className="font-display text-sm font-bold text-white">Tricks &amp; Reality Check</h3>
                  <p className="text-[11px] text-slate-400">Antigravity, Claude &amp; Hype Alerts</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('tricks')}
                className="text-xs font-semibold text-purple-300 hover:text-white"
              >
                All Tricks →
              </button>
            </div>

            <div className="space-y-2.5">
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
                  className="glass-inset block w-full rounded-2xl p-3 text-left transition hover:border-purple-400/50"
                >
                  <div className="flex items-center justify-between gap-2 text-[10px]">
                    <span className="font-bold text-purple-300">{t.tool}</span>
                    <span className="text-fuchsia-300">{t.badge}</span>
                  </div>
                  <div className="mt-1 line-clamp-1 text-xs font-bold text-white">{t.title}</div>
                  <div className="mt-0.5 truncate font-mono-num text-[10px] text-slate-400">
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
                  className="glass-inset block w-full rounded-2xl p-3 text-left"
                >
                  <div className="flex items-center gap-1.5 text-[10px] font-bold text-amber-300">
                    <ShieldAlert className="h-3 w-3" />
                    <span>{s.lens} · {s.source}</span>
                  </div>
                  <div className="mt-1 line-clamp-2 text-xs font-bold text-white">{s.title}</div>
                </button>
              ))}
            </div>
          </div>

          <button
            type="button"
            onClick={() => onNavigate('skeptic')}
            className="glass-pill mt-4 flex w-full items-center justify-center gap-1.5 rounded-2xl py-2 text-xs font-semibold text-amber-200 hover:text-white"
          >
            View All Reality Signals <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </GlassCard3D>

        {/* Column 3: Free AI Credits & Perks */}
        <GlassCard3D
          className="flex w-[86vw] max-w-[330px] shrink-0 snap-start flex-col justify-between p-4 sm:p-5 lg:w-auto lg:max-w-none"
          strong
        >
          <div>
            <div className="mb-4 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-fuchsia-500/20 text-fuchsia-200">
                  <Gift className="h-4 w-4" />
                </span>
                <div>
                  <h3 className="font-display text-sm font-bold text-white">Free AI Credits &amp; Offers</h3>
                  <p className="text-[11px] text-slate-400">Active developer perks &amp; deals</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('offers')}
                className="text-xs font-semibold text-purple-300 hover:text-white"
              >
                All {topOffers.length} →
              </button>
            </div>

            <div className="space-y-2.5">
              {topOffers.slice(0, 4).map((o) => (
                <a
                  key={o.id}
                  href={o.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="glass-inset flex items-start gap-2.5 rounded-2xl p-3"
                >
                  <BrandBadge hint={`${o.provider} ${o.title}`} size="sm" />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="truncate text-xs font-bold text-white">{o.provider}</span>
                      <span className="shrink-0 rounded-md bg-purple-500/25 px-1.5 py-0.5 text-[9px] font-bold text-purple-200">
                        {o.badge}
                      </span>
                    </div>
                    <div className="mt-0.5 line-clamp-2 text-[11px] text-slate-300">{o.title}</div>
                  </div>
                </a>
              ))}
            </div>
          </div>

          <button
            type="button"
            onClick={() => onNavigate('offers')}
            className="purple-accent-btn mt-4 flex w-full items-center justify-center gap-1.5 rounded-2xl py-2 text-xs font-semibold"
          >
            Claim Free AI Perks <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </GlassCard3D>
      </div>
    </section>
  );
}
