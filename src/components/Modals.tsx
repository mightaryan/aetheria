import { Activity, ArrowUpRight, CheckCircle2, ExternalLink, X, XCircle } from 'lucide-react';
import type { AiVideoItem, SourceHealthItem } from '../types/pulse';
import { formatRelativeTime } from '../utils/format';

interface VideoModalProps {
  video: AiVideoItem | null;
  onClose: () => void;
}

export function VideoTheatreModal({ video, onClose }: VideoModalProps) {
  if (!video) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-md"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={video.title}
    >
      <div
        className="glass-surface-strong relative w-full max-w-4xl overflow-hidden rounded-3xl p-4 sm:p-6"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-3 flex items-start justify-between gap-3">
          <div>
            <span className="rounded-xl border border-purple-400/35 bg-purple-500/20 px-2.5 py-1 text-[11px] font-bold text-purple-200">
              {video.channelName} · {video.channelFocus}
            </span>
            <h3 className="mt-2 font-display text-lg font-extrabold text-white sm:text-xl">
              {video.title}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close video player"
            className="glass-pill rounded-2xl p-2 text-slate-300 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="aspect-video w-full overflow-hidden rounded-2xl bg-black shadow-2xl ring-1 ring-purple-400/25">
          <iframe
            className="h-full w-full"
            src={`https://www.youtube-nocookie.com/embed/${encodeURIComponent(video.videoId)}?autoplay=1`}
            title={video.title}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
          />
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-300">
          <p className="line-clamp-2 max-w-2xl">{video.summary}</p>
          <a
            href={video.url}
            target="_blank"
            rel="noopener noreferrer"
            className="purple-accent-btn inline-flex items-center gap-1.5 rounded-2xl px-4 py-2 font-semibold"
          >
            Watch on YouTube <ExternalLink className="h-3.5 w-3.5" />
          </a>
        </div>
      </div>
    </div>
  );
}

export interface InspectPayload {
  title: string;
  summary: string;
  url: string;
  source: string;
  author?: string;
  publishedAt?: string;
  tags?: string[];
}

export function QuickInspectModal({
  item,
  onClose,
}: {
  item: InspectPayload | null;
  onClose: () => void;
}) {
  if (!item) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-md"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
    >
      <div
        className="glass-surface-strong w-full max-w-xl rounded-3xl p-6"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-xl border border-purple-400/35 bg-purple-500/20 px-2.5 py-1 text-xs font-bold text-purple-200">
              {item.source}
            </span>
            {item.publishedAt && (
              <span className="font-mono-num text-xs text-slate-400">
                {formatRelativeTime(item.publishedAt)}
              </span>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="glass-pill rounded-xl p-1.5 text-slate-300 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <h3 className="mt-4 font-display text-xl font-extrabold leading-snug text-white">
          {item.title}
        </h3>
        {item.author && (
          <p className="mt-1 text-xs font-medium text-purple-300">By {item.author}</p>
        )}

        <p className="glass-inset mt-4 rounded-2xl p-4 text-sm leading-relaxed text-slate-200">
          {item.summary || 'Open the source link below for full documentation and live details.'}
        </p>

        {item.tags && item.tags.length > 0 && (
          <div className="mt-4 flex flex-wrap gap-1.5">
            {item.tags.map((t) => (
              <span
                key={t}
                className="rounded-lg border border-purple-400/25 bg-purple-500/15 px-2.5 py-1 text-[11px] font-semibold text-purple-200"
              >
                #{t}
              </span>
            ))}
          </div>
        )}

        <div className="mt-6 flex justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="glass-pill rounded-2xl px-4 py-2 text-xs font-semibold text-slate-200"
          >
            Close
          </button>
          <a
            href={item.url}
            target="_blank"
            rel="noopener noreferrer"
            className="purple-accent-btn inline-flex items-center gap-1.5 rounded-2xl px-5 py-2 text-xs font-semibold"
          >
            Open Source Page <ArrowUpRight className="h-4 w-4" />
          </a>
        </div>
      </div>
    </div>
  );
}

export function SourceHealthModal({
  open,
  sources,
  fetchedAt,
  onClose,
}: {
  open: boolean;
  sources: SourceHealthItem[];
  fetchedAt?: string;
  onClose: () => void;
}) {
  if (!open) return null;

  const liveCount = sources.filter((s) => s.status === 'live').length;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-md"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
    >
      <div
        className="glass-surface-strong flex max-h-[82vh] w-full max-w-2xl flex-col rounded-3xl p-6"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <Activity className="h-5 w-5 text-purple-300" />
              <h3 className="font-display text-lg font-extrabold text-white">
                Upstream Live Feed Diagnostics
              </h3>
            </div>
            <p className="mt-1 text-xs text-slate-400">
              {liveCount}/{sources.length} feeds reachable live · Last synced{' '}
              {formatRelativeTime(fetchedAt)}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close health drawer"
            className="glass-pill rounded-xl p-1.5 text-slate-300 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-4 grid flex-1 grid-cols-1 gap-2.5 overflow-y-auto pr-1 sm:grid-cols-2">
          {sources.map((src) => {
            const isLive = src.status === 'live';
            return (
              <div
                key={src.id}
                className="glass-inset flex items-center justify-between rounded-2xl px-3.5 py-2.5 text-xs"
              >
                <div className="min-w-0 pr-2">
                  <div className="flex items-center gap-1.5">
                    {isLive ? (
                      <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-400" />
                    ) : (
                      <XCircle className="h-3.5 w-3.5 shrink-0 text-rose-400" />
                    )}
                    <span className="truncate font-semibold text-white">{src.name}</span>
                  </div>
                  <div className="mt-0.5 text-[10px] text-slate-400">
                    {isLive
                      ? `${src.itemCount} items · ${src.latencyMs}ms`
                      : src.error || 'Unavailable'}
                  </div>
                </div>
                <span
                  className={`shrink-0 rounded-lg px-2 py-0.5 font-mono-num text-[10px] font-bold uppercase ${
                    isLive
                      ? 'bg-emerald-500/20 text-emerald-300'
                      : 'bg-rose-500/20 text-rose-300'
                  }`}
                >
                  {src.status}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
