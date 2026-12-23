import { useMemo, useState } from 'react';
import { Bookmark, ExternalLink, Eye, Play, Video } from 'lucide-react';
import type { AiVideoItem, SavedBookmark, YouTubeChannel } from '../types/pulse';
import { formatCompactNumber, formatRelativeTime } from '../utils/format';
import { GlassCard3D } from './GlassCard3D';

interface VideosSectionProps {
  videos: AiVideoItem[];
  channels: YouTubeChannel[];
  compact?: boolean;
  onPlayVideo: (video: AiVideoItem) => void;
  isSaved: (id: string) => boolean;
  onToggleSave: (bookmark: Omit<SavedBookmark, 'savedAt'>) => void;
  onSeeAll?: () => void;
}

export function VideosSection({
  videos,
  channels,
  compact = false,
  onPlayVideo,
  isSaved,
  onToggleSave,
  onSeeAll,
}: VideosSectionProps) {
  const [selectedChannel, setSelectedChannel] = useState('all');

  const filtered = useMemo(() => {
    if (selectedChannel === 'all') return videos;
    return videos.filter((v) => v.channelId === selectedChannel);
  }, [videos, selectedChannel]);

  const visible = compact ? filtered.slice(0, 6) : filtered;

  return (
    <section className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <div className="mb-1 inline-flex items-center gap-1.5 rounded-full border border-purple-400/30 bg-purple-500/15 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-purple-200">
            <Video className="h-3.5 w-3.5 text-purple-300" />
            <span>YouTube AI Video Hub</span>
          </div>
          <h2 className="font-display text-2xl font-extrabold text-white sm:text-3xl">
            Latest <span className="purple-text-gradient">AI YouTube</span> Creator Drops
          </h2>
        </div>

        {compact && onSeeAll && (
          <button
            type="button"
            onClick={onSeeAll}
            className="glass-pill rounded-2xl px-4 py-2 text-xs font-semibold text-purple-200 transition hover:border-purple-400/50 hover:text-white"
          >
            All {videos.length} Videos →
          </button>
        )}
      </div>

      {/* Creator Filter Chips */}
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => setSelectedChannel('all')}
          className={`rounded-2xl px-3.5 py-1.5 text-xs font-semibold transition ${
            selectedChannel === 'all'
              ? 'purple-accent-btn'
              : 'glass-pill text-slate-300 hover:border-purple-400/45 hover:text-white'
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
              className={`rounded-2xl px-3.5 py-1.5 text-xs font-semibold transition ${
                active
                  ? 'purple-accent-btn'
                  : 'glass-pill text-slate-300 hover:border-purple-400/45 hover:text-white'
              }`}
            >
              {ch.name}
            </button>
          );
        })}
      </div>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {visible.map((video) => {
          const saved = isSaved(video.id);
          return (
            <GlassCard3D key={video.id} className="overflow-hidden p-3.5">
              <div className="flex h-full flex-col justify-between">
                <div>
                  {/* Thumbnail with Play Trigger */}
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
                  </button>

                  <div className="mt-3 flex items-center justify-between text-[11px] text-slate-400">
                    <span className="font-medium text-purple-300">{video.channelFocus}</span>
                    <span className="font-mono-num">{formatRelativeTime(video.publishedAt)}</span>
                  </div>

                  <button
                    type="button"
                    onClick={() => (video.videoId ? onPlayVideo(video) : window.open(video.url, '_blank', 'noopener,noreferrer'))}
                    className="mt-1.5 line-clamp-2 text-left font-display text-sm font-bold leading-snug text-white transition hover:text-purple-300"
                  >
                    {video.title}
                  </button>
                </div>

                <div className="mt-3 flex items-center justify-between border-t border-purple-400/15 pt-3">
                  <div className="flex items-center gap-1.5 font-mono-num text-[11px] text-slate-400">
                    <Eye className="h-3.5 w-3.5 text-purple-300" />
                    <span>{video.views > 0 ? `${formatCompactNumber(video.views)} views` : 'New drop'}</span>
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
                      className={`rounded-xl p-1.5 transition ${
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
    </section>
  );
}
