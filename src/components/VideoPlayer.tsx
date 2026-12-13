import { useState } from 'react';
import { ExternalLink, Play } from 'lucide-react';
import type { CampaignVideo } from '../types/ngwatano';

interface VideoPlayerProps {
  video: CampaignVideo;
  compact?: boolean;
  framed?: boolean;
}

export function extractEmbedUrl(rawUrl: string): string | null {
  try {
    const url = new URL(rawUrl.trim());
    if (url.hostname.includes('youtube.com')) {
      if (url.pathname.startsWith('/embed/')) {
        return rawUrl;
      }
      const v = url.searchParams.get('v');
      if (v) {
        return `https://www.youtube-nocookie.com/embed/${v}?autoplay=1&rel=0`;
      }
      if (url.pathname.startsWith('/shorts/')) {
        const id = url.pathname.split('/shorts/')[1]?.split('/')[0];
        if (id) return `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0`;
      }
    }
    if (url.hostname === 'youtu.be') {
      const id = url.pathname.replace('/', '');
      if (id) return `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0`;
    }
    if (url.hostname.includes('vimeo.com')) {
      const id = url.pathname.split('/').filter(Boolean)[0];
      if (id && /^\d+$/.test(id)) {
        return `https://player.vimeo.com/video/${id}?autoplay=1`;
      }
    }
  } catch {
    return null;
  }
  return null;
}

export function VideoPlayer({
  video,
  compact = false,
  framed = true,
}: VideoPlayerProps) {
  const [loaded, setLoaded] = useState(false);
  const embedUrl = extractEmbedUrl(video.url);

  return (
    <div
      className={
        framed
          ? 'bg-white border border-[#E2DDD2] rounded-lg overflow-hidden'
          : 'bg-[#F8F6F1] border border-[#E2DDD2] rounded-md overflow-hidden'
      }
    >
      <div className="relative aspect-video bg-[#0B1220] text-white">
        {loaded && embedUrl ? (
          <iframe
            src={embedUrl}
            title={video.title}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
            className="ngwatano-panel-enter w-full h-full border-0"
          />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center bg-gradient-to-br from-[#0B1220] via-[#10192D] to-[#1E3A5F]">
            {embedUrl ? (
              <button
                type="button"
                onClick={() => setLoaded(true)}
                className={`group flex flex-col items-center focus-visible:outline-2 focus-visible:outline-[#C69722] rounded-lg ${
                  compact ? 'gap-2 p-3' : 'gap-3 p-4'
                }`}
              >
                <span
                  className={`rounded-full bg-[#C69722] group-hover:bg-[#E3B84F] text-[#0B1220] flex items-center justify-center transition-[transform,background-color] duration-150 group-hover:scale-105 ${
                    compact ? 'w-12 h-12' : 'w-14 h-14'
                  }`}
                >
                  <Play className={`${compact ? 'w-5 h-5' : 'w-6 h-6'} fill-current ml-0.5`} />
                </span>
                <span className="text-sm font-semibold text-white">
                  Tap to Load Video
                </span>
                <span className="text-xs text-slate-300 max-w-sm">
                  Keeps mobile data usage low until you choose to play.
                </span>
              </button>
            ) : (
              <div className="space-y-3">
                <p className="text-sm font-medium text-slate-200">
                  External campaign video
                </p>
                <a
                  href={video.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-4 py-2 min-h-[44px] rounded-lg bg-[#C69722] text-[#0B1220] text-sm font-semibold hover:bg-[#AD8218] transition-colors"
                >
                  <span>Watch Video</span>
                  <ExternalLink className="w-4 h-4" />
                </a>
              </div>
            )}
          </div>
        )}
      </div>

      {compact ? (
        <div className="p-3 space-y-1">
          <h4 className="font-display text-sm font-semibold text-[#0B1220] leading-snug">
            {video.title}
          </h4>
          {video.description && (
            <p className="text-xs text-slate-600 leading-snug">
              {video.description}
            </p>
          )}
          <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5 text-[11px] text-slate-500">
            <div className="flex items-center gap-1.5">
              <span className="font-mono tabular-nums">{video.publishedAt}</span>
              {video.duration && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono tabular-nums">{video.duration}</span>
                </>
              )}
            </div>
            <a
              href={video.url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 min-h-[36px] sm:min-h-0 font-semibold text-[#1E3A5F] hover:text-[#0B1220] whitespace-nowrap shrink-0"
            >
              <span>Open Source</span>
              <ExternalLink className="w-3 h-3" />
            </a>
          </div>
        </div>
      ) : (
        <div className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="space-y-1 min-w-0">
            <h4 className="font-display text-base font-semibold text-[#0B1220]">
              {video.title}
            </h4>
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
              <span className="font-mono tabular-nums">{video.publishedAt}</span>
              {video.duration && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono tabular-nums">{video.duration}</span>
                </>
              )}
            </div>
            {video.description && (
              <p className="text-sm text-slate-600 pt-1">{video.description}</p>
            )}
          </div>

          <a
            href={video.url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1E3A5F] hover:text-[#0B1220] whitespace-nowrap shrink-0 min-h-[44px] sm:min-h-[40px]"
          >
            <span>Open Source</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
        </div>
      )}
    </div>
  );
}
