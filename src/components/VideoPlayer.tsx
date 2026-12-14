import { useEffect, useState } from 'react';
import { ExternalLink, Play } from 'lucide-react';
import type { CampaignVideo } from '../types/ngwatano';
import {
  extractEmbedUrl,
  extractYouTubeId,
  getVideoPlatform,
  getYouTubeThumbnailUrls,
  type VideoPlatform,
} from '../utils/videoUtils';
import {
  FacebookIcon,
  InstagramIcon,
  TikTokIcon,
  YouTubeIcon,
} from './BrandIcons';

export { extractEmbedUrl };

interface VideoPlayerProps {
  video: CampaignVideo;
  compact?: boolean;
  framed?: boolean;
}

function PlatformBadgeIcon({
  platform,
  className = 'w-4 h-4',
}: {
  platform: VideoPlatform;
  className?: string;
}) {
  switch (platform) {
    case 'youtube':
      return <YouTubeIcon className={className} />;
    case 'tiktok':
      return <TikTokIcon className={className} />;
    case 'instagram':
      return <InstagramIcon className={className} />;
    case 'facebook':
      return <FacebookIcon className={className} />;
    default:
      return <ExternalLink className={className} />;
  }
}

function getPlatformLinkLabel(platform: VideoPlatform): string {
  switch (platform) {
    case 'youtube':
      return 'Watch on YouTube';
    case 'vimeo':
      return 'Watch on Vimeo';
    case 'tiktok':
      return 'Watch on TikTok';
    case 'instagram':
      return 'Watch on Instagram';
    case 'facebook':
      return 'Watch on Facebook';
    default:
      return 'Open Video Link';
  }
}

export function VideoPlayer({
  video,
  compact = false,
  framed = true,
}: VideoPlayerProps) {
  const [loaded, setLoaded] = useState(false);
  const [thumbStage, setThumbStage] = useState<'primary' | 'fallback' | 'failed'>(
    'primary'
  );

  useEffect(() => {
    setLoaded(false);
    setThumbStage('primary');
  }, [video.url]);

  const embedUrl = extractEmbedUrl(video.url);
  const platform = getVideoPlatform(video.url);
  const youtubeId = extractYouTubeId(video.url);
  const youtubeThumbs = youtubeId ? getYouTubeThumbnailUrls(youtubeId) : null;
  const thumbnailSrc =
    youtubeThumbs && thumbStage !== 'failed'
      ? thumbStage === 'primary'
        ? youtubeThumbs.primary
        : youtubeThumbs.fallback
      : null;

  const platformLabel = getPlatformLinkLabel(platform);

  return (
    <div
      className={
        framed
          ? 'bg-white border border-[#E2DDD2] rounded-lg overflow-hidden'
          : 'bg-[#F8F6F1] border border-[#E2DDD2] rounded-md overflow-hidden'
      }
    >
      <div className="relative aspect-video bg-[#0B1220] text-white overflow-hidden">
        {loaded && embedUrl ? (
          <iframe
            src={embedUrl}
            title={video.title}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
            className="ngwatano-panel-enter w-full h-full border-0"
          />
        ) : embedUrl ? (
          <button
            type="button"
            onClick={() => setLoaded(true)}
            aria-label={`Play ${video.title}`}
            className="group relative w-full h-full block text-left focus-visible:outline-2 focus-visible:outline-[#C69722]"
          >
            {/* Authentic YouTube thumbnail with high-res -> hqdefault -> coastal navy fallback */}
            {thumbnailSrc ? (
              <img
                src={thumbnailSrc}
                alt={video.title}
                referrerPolicy="no-referrer"
                loading="lazy"
                decoding="async"
                onLoad={(e) => {
                  if (
                    thumbStage === 'primary' &&
                    e.currentTarget.naturalWidth <= 120
                  ) {
                    setThumbStage('fallback');
                  }
                }}
                onError={() => {
                  setThumbStage((prev) =>
                    prev === 'primary' ? 'fallback' : 'failed'
                  );
                }}
                className="w-full h-full object-cover transition-transform duration-300 ease-out group-hover:scale-[1.03]"
              />
            ) : (
              <div className="w-full h-full bg-gradient-to-br from-[#0B1220] via-[#10192D] to-[#1E3A5F]" />
            )}

            {/* Measured YouTube gradient scrim for readable top title & bottom timestamp */}
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-t from-[#0B1220]/80 via-[#0B1220]/15 to-[#0B1220]/70 transition-opacity duration-200 group-hover:opacity-90"
            />

            {/* Top YouTube-style watch header */}
            <div className="absolute inset-x-0 top-0 p-2.5 sm:p-3 flex items-center gap-2">
              <span className="inline-flex items-center justify-center rounded bg-white/95 px-1.5 py-1 shadow-sm shrink-0">
                <PlatformBadgeIcon platform={platform} className="w-4 h-3.5" />
              </span>
              <span className="text-xs sm:text-sm font-semibold text-white line-clamp-1 drop-shadow-sm">
                {video.title}
              </span>
            </div>

            {/* Center signature play button */}
            <div className="absolute inset-0 flex items-center justify-center">
              {platform === 'youtube' ? (
                <span
                  className={`rounded-xl bg-[#CE1312]/95 group-hover:bg-[#FF0000] text-white flex items-center justify-center shadow-[0_10px_24px_rgba(0,0,0,0.45)] transition-[transform,background-color] duration-150 group-hover:scale-110 ${
                    compact ? 'w-14 h-10' : 'w-16 h-11'
                  }`}
                >
                  <Play className={`${compact ? 'w-5 h-5' : 'w-6 h-6'} fill-current ml-0.5`} />
                </span>
              ) : (
                <span
                  className={`rounded-full bg-[#C69722] group-hover:bg-[#E3B84F] text-[#0B1220] flex items-center justify-center shadow-lg transition-[transform,background-color] duration-150 group-hover:scale-105 ${
                    compact ? 'w-12 h-12' : 'w-14 h-14'
                  }`}
                >
                  <Play className={`${compact ? 'w-5 h-5' : 'w-6 h-6'} fill-current ml-0.5`} />
                </span>
              )}
            </div>

            {/* Bottom bar with YouTube-style duration badge */}
            <div className="absolute inset-x-0 bottom-0 p-2.5 sm:p-3 flex items-center justify-between gap-2">
              <span className="text-[11px] font-medium text-slate-200 drop-shadow-sm">
                Tap to watch
              </span>
              {video.duration && (
                <span className="px-1.5 py-0.5 rounded bg-[#0B1220]/90 text-white text-[11px] font-mono tabular-nums font-semibold tracking-tight">
                  {video.duration}
                </span>
              )}
            </div>
          </button>
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center bg-gradient-to-br from-[#0B1220] via-[#10192D] to-[#1E3A5F] space-y-3">
            <span className="inline-flex items-center justify-center w-10 h-10 rounded-lg bg-white/95 shadow-sm">
              <PlatformBadgeIcon platform={platform} className="w-6 h-6" />
            </span>
            <p className="text-sm font-medium text-slate-100 line-clamp-1 max-w-sm">
              {video.title}
            </p>
            <a
              href={video.url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-4 py-2 min-h-[44px] rounded-lg bg-[#C69722] text-[#0B1220] text-sm font-semibold hover:bg-[#AD8218] transition-colors"
            >
              <span>{platformLabel}</span>
              <ExternalLink className="w-4 h-4" />
            </a>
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
              className="inline-flex items-center gap-1.5 min-h-[40px] lg:min-h-0 font-semibold text-[#1E3A5F] hover:text-[#0B1220] whitespace-nowrap shrink-0"
            >
              <PlatformBadgeIcon platform={platform} className="w-3.5 h-3.5" />
              <span>{platformLabel}</span>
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
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1E3A5F] hover:text-[#0B1220] whitespace-nowrap shrink-0 min-h-[44px] lg:min-h-[40px]"
          >
            <PlatformBadgeIcon platform={platform} className="w-4 h-4" />
            <span>{platformLabel}</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
        </div>
      )}
    </div>
  );
}
