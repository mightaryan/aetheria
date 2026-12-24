import { BookOpen, Globe2, GraduationCap, Loader2, Play, Search, X } from 'lucide-react';
import { ALL_ACADEMY_LESSONS } from '../data/academyAllLessons';
import type { SearchResponse } from '../types/pulse';
import { formatRelativeTime } from '../utils/format';
import { GlassCard3D } from './GlassCard3D';
import type { InspectPayload } from './Modals';

interface SearchResultsViewProps {
  query: string;
  results: SearchResponse | null;
  isSearching: boolean;
  onSelectInspect?: (item: InspectPayload) => void;
  onOpenStory?: (storyId: string) => void;
  onClear: () => void;
}

export function SearchResultsView({
  query,
  results,
  isSearching,
  onSelectInspect,
  onOpenStory,
  onClear,
}: SearchResultsViewProps) {
  const qLower = query.trim().toLowerCase();
  const matchedStories = ALL_ACADEMY_LESSONS.filter((st) =>
    `${st.title} ${st.moduleCode} ${st.level} ${st.scenes[0]?.headline ?? ''}`
      .toLowerCase()
      .includes(qLower)
  );
  const local = results?.localMatches;
  const totalLocal = local
    ? local.tools.length +
      local.news.length +
      local.videos.length +
      local.offers.length +
      local.models.length
    : 0;

  return (
    <section className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="mb-1 inline-flex items-center gap-1.5 rounded-full border border-purple-400/30 bg-purple-500/15 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-purple-200">
            <Search className="h-3.5 w-3.5 text-purple-300" />
            <span>Cross-Feed Live Search</span>
          </div>
          <h2 className="font-display text-2xl font-extrabold text-white">
            Results for <span className="purple-text-gradient">&ldquo;{query}&rdquo;</span>
          </h2>
        </div>

        <button
          type="button"
          onClick={onClear}
          className="glass-pill inline-flex items-center gap-1.5 rounded-2xl px-4 py-2 text-xs font-semibold text-slate-200 hover:border-purple-400/50 hover:text-white"
        >
          <X className="h-3.5 w-3.5" /> Exit Search
        </button>
      </div>

      {isSearching && (
        <GlassCard3D className="flex items-center justify-center gap-3 p-8" strong>
          <Loader2 className="h-5 w-5 animate-spin text-purple-300" />
          <span className="text-sm font-semibold text-slate-200">
            Querying 320+ indexed tools, Hugging Face Spaces &amp; Models, Hacker News, and GitHub live…
          </span>
        </GlassCard3D>
      )}

      {!isSearching && matchedStories.length > 0 && onOpenStory && (
        <div className="space-y-2.5">
          <h3 className="font-display flex items-center gap-2 text-base font-bold text-white">
            <GraduationCap className="h-4 w-4 text-fuchsia-300" />
            <span>
              Interactive 3D Learning Modules ({matchedStories.length}
              {matchedStories.length > 9 ? ' · showing top 9' : ''})
            </span>
          </h3>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {matchedStories.slice(0, 9).map((st) => (
              <GlassCard3D
                key={st.id}
                onClick={() => onOpenStory(st.id)}
                className="p-4"
              >
                <div className="flex items-center justify-between text-[10px] font-bold">
                  <span className="font-mono-num text-purple-300">{st.moduleCode} · {st.level}</span>
                  <span className="inline-flex items-center gap-1 text-fuchsia-300">
                    <Play className="h-3 w-3 fill-current" /> 3D Story
                  </span>
                </div>
                <div className="mt-1.5 font-display text-sm font-bold text-white">{st.title}</div>
                <div className="mt-1 text-[11px] text-slate-400">
                  {st.scenes.length} interactive scenes · {st.duration}
                </div>
              </GlassCard3D>
            ))}
          </div>
        </div>
      )}

      {!isSearching && results && (
        <div className="space-y-6">
          {/* Live Upstream API Search Results */}
          <div className="space-y-3">
            <h3 className="font-display flex items-center gap-2 text-base font-bold text-white">
              <Globe2 className="h-4 w-4 text-purple-300" />
              <span>Real-Time API Hits ({results.liveApiMatches.length})</span>
            </h3>
            {results.liveApiMatches.length === 0 ? (
              <GlassCard3D className="p-5 text-xs text-slate-400">
                No direct upstream API hits returned for this query.
              </GlassCard3D>
            ) : (
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {results.liveApiMatches.map((item) => (
                  <GlassCard3D
                    key={item.id}
                    className="p-4"
                    onClick={() =>
                      onSelectInspect?.({
                        id: item.id,
                        title: item.title,
                        summary: `${item.kind} · ${item.source} (${item.metric})`,
                        url: item.url,
                        source: item.source,
                        publishedAt: item.publishedAt,
                        kind: 'news',
                      })
                    }
                  >
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="rounded-lg border border-purple-400/30 bg-purple-500/20 px-2 py-0.5 font-bold text-purple-200">
                        {item.kind}
                      </span>
                      <span className="font-mono-num text-slate-400">
                        {formatRelativeTime(item.publishedAt)}
                      </span>
                    </div>
                    <h4 className="mt-2.5 block break-words font-display text-sm font-bold text-white group-hover:text-purple-300">
                      {item.title}
                    </h4>
                    <div className="mt-3 flex items-center justify-between text-xs">
                      <span className="font-medium text-slate-400">
                        {item.source} · <strong className="font-mono-num text-purple-300">{item.metric}</strong>
                      </span>
                      <span className="inline-flex items-center gap-1 font-semibold text-purple-300">
                        <BookOpen className="h-3.5 w-3.5" /> Read
                      </span>
                    </div>
                  </GlassCard3D>
                ))}
              </div>
            )}
          </div>

          {/* Local Feed Index Matches */}
          <div className="space-y-3">
            <h3 className="font-display text-base font-bold text-white">
              Matched Across Current Pulse ({totalLocal})
            </h3>
            {totalLocal === 0 ? (
              <GlassCard3D className="p-6 text-center text-xs text-slate-400">
                No cached feed items matched &ldquo;{query}&rdquo;.
              </GlassCard3D>
            ) : (
              <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                {[
                  ...local!.tools.map((t) => ({
                    id: t.id,
                    label: `Tool · ${t.source}`,
                    title: t.title,
                    desc: t.summary,
                    url: t.url,
                    source: t.source,
                  })),
                  ...local!.news.map((n) => ({
                    id: n.id,
                    label: `News · ${n.source}`,
                    title: n.title,
                    desc: n.summary,
                    url: n.url,
                    source: n.source,
                  })),
                  ...local!.offers.map((o) => ({
                    id: o.id,
                    label: `Offer · ${o.provider}`,
                    title: o.title,
                    desc: o.perk,
                    url: o.url,
                    source: o.provider,
                  })),
                  ...local!.videos.map((v) => ({
                    id: v.id,
                    label: `Video · ${v.channelName}`,
                    title: v.title,
                    desc: v.summary,
                    url: v.url,
                    source: 'YouTube AI',
                  })),
                  ...local!.models.map((m) => ({
                    id: m.id,
                    label: `Model · ${m.pipelineTag}`,
                    title: m.fullName || m.name,
                    desc: `${m.likes} likes · ${m.downloads} downloads`,
                    url: m.url,
                    source: 'Hugging Face',
                  })),
                ].map((hit) => (
                  <GlassCard3D
                    key={hit.id}
                    className="p-4"
                    onClick={() =>
                      onSelectInspect?.({
                        id: hit.id,
                        title: hit.title,
                        summary: hit.desc,
                        url: hit.url,
                        source: hit.source,
                        kind: 'news',
                      })
                    }
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <span className="rounded-lg border border-indigo-400/30 bg-indigo-500/20 px-2 py-0.5 text-[10px] font-bold text-indigo-200">
                          {hit.label}
                        </span>
                        <h4 className="mt-1.5 block truncate font-display text-sm font-bold text-white group-hover:text-purple-300">
                          {hit.title}
                        </h4>
                        <p className="mt-1 line-clamp-2 text-xs text-slate-300">{hit.desc}</p>
                      </div>
                      <span className="glass-pill shrink-0 rounded-xl p-2 text-purple-200">
                        <BookOpen className="h-4 w-4" />
                      </span>
                    </div>
                  </GlassCard3D>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
