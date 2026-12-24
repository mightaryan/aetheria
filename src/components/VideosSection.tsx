import { useMemo, useState } from 'react';
import { Bookmark, ExternalLink, Eye, Play, Sparkles, Video, Zap } from 'lucide-react';
import type { AiVideoItem, SavedBookmark, YouTubeChannel } from '../types/pulse';
import { formatCompactNumber, formatRelativeTime } from '../utils/format';
import { AnimatedAiShorts } from './AnimatedAiShorts';
import { GlassCard3D } from './GlassCard3D';

interface VideosSectionProps {
  videos: AiVideoItem[];
  channels: YouTubeChannel[];
  compact?: boolean;
  onPlayVideo: (video: AiVideoItem) => void;
  isSaved: (id: string) => boolean;
  onToggleSave: (bookmark: Omit<SavedBookmark, 'savedAt'>) => void;
  onSeeAll?: () => void;
  onOpenStory?: (storyId: string) => void;
}

type FormatFilter = 'all' | 'shorts' | 'explainers';

export function VideosSection({
  videos,
  channels,
  compact = false,
  onPlayVideo,
  isSaved,
  onToggleSave,
  onSeeAll,
  onOpenStory,
}: VideosSectionProps) {
  const [selectedChannel, setSelectedChannel] = useState('all');
  const [formatFilter, setFormatFilter] = useState<FormatFilter>('all');

  const filtered = useMemo(() => {
    let list = videos;
    if (formatFilter === 'shorts') {
      list = list.filter((v) => v.isShort);
    } else if (formatFilter === 'explainers') {
      list = list.filter((v) => v.isExplainer);
    }
    if (selectedChannel !== 'all') {
      list = list.filter((v) => v.channelId === selectedChannel);
    }
    return list;
  }, [videos, selectedChannel, formatFilter]);

  const visible = compact ? filtered.slice(0, 4) : filtered;
  const shortsCount = useMemo(() => videos.filter((v) => v.isShort).length, [videos]);
  const explainersCount = useMemo(() => videos.filter((v) => v.isExplainer).length, [videos]);

  return (
    <section className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <div className="mb-1 inline-flex items-center gap-1.5 rounded-full border border-purple-400/30 bg-purple-500/15 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-purple-200">
            <Video className="h-3.5 w-3.5 text-purple-300" />
            <span>AI Shorts, Animated Explainers &amp; YouTube</span>
          </div>
          <h2 className="font-display text-2xl font-extrabold text-white sm:text-3xl">
            AI <span className="purple-text-gradient">Shorts, Explainers</span> &amp; Creator Drops
          </h2>
        </div>

        {compact && onSeeAll && (
          <button
            type="button"
            onClick={onSeeAll}
            className="glass-pill rounded-2xl px-4 py-2 text-xs font-semibold text-purple-200 transition hover:border-purple-400/50 hover:text-white active:scale-95"
          >
            All {videos.length} Videos &amp; Shorts →
          </button>
        )}
      </div>

      {/* Interactive Animated 60s AI Concept Shorts */}
      <AnimatedAiShorts onOpenStory={onOpenStory} />

      {/* Format + Creator Filter Chips */}
      <div className="space-y-2.5">
        <div className="no-scrollbar flex flex-nowrap items-center gap-2 overflow-x-auto pb-1 sm:flex-wrap sm:overflow-visible sm:pb-0">
          <button
            type="button"
            onClick={() => setFormatFilter('all')}
            className={`shrink-0 whitespace-nowrap rounded-2xl px-3.5 py-1.5 text-xs font-semibold transition active:scale-95 ${
              formatFilter === 'all'
                ? 'purple-accent-btn'
                : 'glass-pill text-slate-300 hover:border-purple-400/45 hover:text-white'
            }`}
          >
            All Videos ({videos.length})
          </button>
          <button
            type="button"
            onClick={() => setFormatFilter('shorts')}
            className={`inline-flex shrink-0 whitespace-nowrap items-center gap-1.5 rounded-2xl px-3.5 py-1.5 text-xs font-semibold transition active:scale-95 ${
              formatFilter === 'shorts'
                ? 'purple-accent-btn'
                : 'glass-pill text-slate-300 hover:border-purple-400/45 hover:text-white'
            }`}
          >
            <Zap className="h-3.5 w-3.5 text-fuchsia-300" />
            AI Shorts &amp; Quick Bites ({shortsCount})
          </button>
          <button
            type="button"
            onClick={() => setFormatFilter('explainers')}
            className={`inline-flex shrink-0 whitespace-nowrap items-center gap-1.5 rounded-2xl px-3.5 py-1.5 text-xs font-semibold transition active:scale-95 ${
              formatFilter === 'explainers'
                ? 'purple-accent-btn'
                : 'glass-pill text-slate-300 hover:border-purple-400/45 hover:text-white'
            }`}
          >
            <Sparkles className="h-3.5 w-3.5 text-purple-300" />
            Animated &amp; Simple Explainers ({explainersCount})
          </button>
        </div>

        <div className="no-scrollbar flex flex-nowrap items-center gap-2 overflow-x-auto pb-1 sm:flex-wrap sm:overflow-visible sm:pb-0">
          <button
            type="button"
            onClick={() => setSelectedChannel('all')}
            className={`shrink-0 whitespace-nowrap rounded-2xl px-3 py-1 text-[11px] font-semibold transition ${
              selectedChannel === 'all'
                ? 'border border-purple-400/60 bg-purple-500/25 text-white'
                : 'glass-inset text-slate-300 hover:text-white'
            }`}
          >
            All Creators
          </button>
          {channels.map((ch) => {
            const active = selectedChannel === ch.id;
            return (
              <button
                key={ch.id}
                type="button"
                onClick={() => setSelectedChannel(ch.id)}
                className={`shrink-0 whitespace-nowrap rounded-2xl px-3 py-1 text-[11px] font-semibold transition ${
                  active
                    ? 'border border-purple-400/60 bg-purple-500/25 text-white'
                    : 'glass-inset text-slate-300 hover:text-white'
                }`}
              >
                {ch.name}
              </button>
            );
          })}
        </div>
      </div>

      {visible.length === 0 ? (
        <GlassCard3D className="p-8 text-center">
          <p className="text-xs text-slate-300">
            No videos matched this filter combination. Try selecting &ldquo;All Videos&rdquo; or another creator.
          </p>
        </GlassCard3D>
      ) : (
        <div
          className={
            compact
              ? 'no-scrollbar flex flex-nowrap snap-x snap-mandatory gap-3 overflow-x-auto pb-1.5 sm:grid sm:grid-cols-2 sm:gap-4 sm:overflow-visible sm:pb-0 lg:grid-cols-3 xl:grid-cols-4'
              : 'grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4'
          }
        >
          {visible.map((video) => {
            const saved = isSaved(video.id);
            return (
              <GlassCard3D
                key={video.id}
                className={`overflow-hidden p-3.5 ${
                  compact ? 'w-[80vw] max-w-[295px] shrink-0 snap-start sm:w-auto sm:max-w-none' : ''
                }`}
              >
                <div className="flex h-full flex-col justify-between">
                  <div>
                    {/* Thumbnail with Inline Theatre Play Trigger */}
                    <button
                      type="button"
                      onClick={() => {
                        if (video.videoId) onPlayVideo(video);
                        else window.open(video.url, '_blank', 'noopener,noreferrer');
                      }}
                      className="group/thumb glass-inset relative aspect-video w-full overflow-hidden rounded-2xl text-left"
                    >
                      {video.thumbnail ? (
                        <img
                          src={video.thumbnail}
                          alt={video.title}
                          loading={compact ? 'eager' : 'lazy'}
                          className="h-full w-full object-cover transition duration-500 group-hover/thumb:scale-105"
                        />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center bg-purple-950/60">
                          <Video className="h-10 w-10 text-purple-300" />
                        </div>
                      )}
                      <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-transparent" />
                      <div className="absolute inset-0 flex items-center justify-center">
                        <span className="flex h-12 w-12 items-center justify-center rounded-full border border-purple-300/60 bg-purple-950/75 text-white shadow-xl backdrop-blur-md transition group-hover/thumb:scale-110 group-hover/thumb:bg-purple-600">
                          <Play className="ml-0.5 h-5 w-5 fill-current" />
                        </span>
                      </div>
                      <span className="absolute bottom-2.5 left-2.5 rounded-xl border border-purple-300/35 bg-purple-950/80 px-2.5 py-1 text-[10px] font-bold text-purple-100 backdrop-blur-md">
                        {video.channelName}
                      </span>
                      {(video.isShort || video.isExplainer) && (
                        <span className="absolute top-2.5 right-2.5 rounded-xl border border-fuchsia-300/40 bg-fuchsia-950/80 px-2 py-0.5 text-[10px] font-bold text-fuchsia-200 backdrop-blur-md">
                          {video.isShort ? '⚡ Short' : '🎨 Explainer'}
                        </span>
                      )}
                    </button>

                    <div className="mt-3 flex items-center justify-between text-[11px] text-slate-400">
                      <span className="font-medium text-purple-300">{video.channelFocus}</span>
                      <span className="font-mono-num">{formatRelativeTime(video.publishedAt)}</span>
                    </div>

                    <button
                      type="button"
                      onClick={() =>
                        video.videoId
                          ? onPlayVideo(video)
                          : window.open(video.url, '_blank', 'noopener,noreferrer')
                      }
                      className="mt-1.5 line-clamp-2 text-left font-display text-sm font-bold leading-snug text-white transition hover:text-purple-300"
                    >
                      {video.title}
                    </button>
                  </div>

                  <div className="mt-3 flex items-center justify-between border-t border-purple-400/15 pt-3">
                    <div className="flex items-center gap-1.5 font-mono-num text-[11px] text-slate-400">
                      <Eye className="h-3.5 w-3.5 text-purple-300" />
                      <span>
                        {video.views > 0 ? `${formatCompactNumber(video.views)} views` : 'New drop'}
                      </span>
                    </div>

                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() =>
                          onToggleSave({
                            id: video.id,
                            kind: 'video',
                            title: video.title,
                            subtitle: `${video.channelName} · ${video.channelFocus}`,
                            url: video.url,
                            source: 'YouTube AI',
                            tags: video.tags || ['Video'],
                          })
                        }
                        className={`rounded-xl p-1.5 transition active:scale-90 ${
                          saved
                            ? 'bg-purple-600 text-white'
                            : 'glass-inset text-slate-400 hover:text-purple-200'
                        }`}
                        aria-label="Bookmark video"
                      >
                        <Bookmark className="h-3.5 w-3.5" />
                      </button>
                      <a
                        href={video.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="glass-inset rounded-xl p-1.5 text-slate-300 hover:text-purple-200"
                        aria-label="Open on YouTube"
                      >
                        <ExternalLink className="h-3.5 w-3.5" />
                      </a>
                    </div>
                  </div>
                </div>
              </GlassCard3D>
            );
          })}
        </div>
      )}
    </section>
  );
}
