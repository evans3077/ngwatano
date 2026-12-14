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

function getPlatformTapLabel(platform: VideoPlatform): string {
  switch (platform) {
    case 'youtube':
      return 'Tap to open on YouTube';
    case 'vimeo':
      return 'Tap to open on Vimeo';
    case 'tiktok':
      return 'Tap to open on TikTok';
    case 'instagram':
      return 'Tap to open on Instagram';
    case 'facebook':
      return 'Tap to open on Facebook';
    default:
      return 'Tap to open video';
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
  const [thumbStage, setThumbStage] = useState<'primary' | 'fallback' | 'failed'>(
    'primary'
  );

  useEffect(() => {
    setThumbStage('primary');
  }, [video.url]);

  const platform = getVideoPlatform(video.url);
  const youtubeId = extractYouTubeId(video.url);
  const youtubeThumbs = youtubeId ? getYouTubeThumbnailUrls(youtubeId) : null;
  const thumbnailSrc =
    thumbStage === 'failed'
      ? null
      : video.thumbnailUrl && thumbStage === 'primary'
      ? video.thumbnailUrl
      : youtubeThumbs
      ? thumbStage === 'primary'
        ? youtubeThumbs.primary
        : youtubeThumbs.fallback
      : null;

  const tapLabel = getPlatformTapLabel(platform);
  const platformLabel = getPlatformLinkLabel(platform);

  return (
    <div
      className={
        framed
          ? 'bg-white border border-[#B5AA94] rounded-lg overflow-hidden'
          : 'bg-[#FBF8F1] border border-[#B5AA94] rounded-md overflow-hidden'
      }
    >
      {/* Low-data external video card: opens directly on YouTube / external platform without heavy embedded iframes */}
      <div className="relative aspect-video bg-[#0D1524] text-white overflow-hidden">
        <a
          href={video.url}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`${video.title} — ${tapLabel}`}
          className="group relative w-full h-full block text-left"
        >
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
            <div className="w-full h-full bg-gradient-to-br from-[#0D1524] via-[#152033] to-[#0D3456]" />
          )}

          {/* Strong measured contrast scrim for top title and bottom external-open prompt */}
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-[#0D1524]/95 via-[#0D1524]/30 to-[#0D1524]/88 transition-opacity duration-200 group-hover:opacity-95"
          />

          {/* Top platform header */}
          <div className="absolute inset-x-0 top-0 p-2.5 sm:p-3 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <span className="inline-flex items-center justify-center rounded bg-white px-1.5 py-1 shadow-sm shrink-0">
                <PlatformBadgeIcon platform={platform} className="w-4 h-3.5" />
              </span>
              <span className="text-xs sm:text-sm font-semibold text-white line-clamp-1 drop-shadow-sm">
                {video.title}
              </span>
            </div>
            <span className="inline-flex items-center justify-center w-7 h-7 rounded bg-[#0D1524]/90 text-[#F7D154] shrink-0">
              <ExternalLink className="w-3.5 h-3.5" />
            </span>
          </div>

          {/* Center play action badge */}
          <div className="absolute inset-0 flex items-center justify-center">
            {platform === 'youtube' ? (
              <span
                className={`rounded-xl bg-[#C71211] group-hover:bg-[#E01615] text-white flex items-center justify-center shadow-[0_10px_24px_rgba(0,0,0,0.55)] transition-[transform,background-color] duration-150 group-hover:scale-110 ${
                  compact ? 'w-14 h-10' : 'w-16 h-11'
                }`}
              >
                <Play className={`${compact ? 'w-5 h-5' : 'w-6 h-6'} fill-current ml-0.5`} />
              </span>
            ) : (
              <span
                className={`rounded-full bg-[#E2AD24] group-hover:bg-[#F0C042] text-[#0B111C] flex items-center justify-center shadow-lg transition-[transform,background-color] duration-150 group-hover:scale-105 ${
                  compact ? 'w-12 h-12' : 'w-14 h-14'
                }`}
              >
                <Play className={`${compact ? 'w-5 h-5' : 'w-6 h-6'} fill-current ml-0.5`} />
              </span>
            )}
          </div>

          {/* Bottom low-data external prompt & optional duration */}
          <div className="absolute inset-x-0 bottom-0 p-2.5 sm:p-3 flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded bg-[#0D1524]/85 text-xs font-semibold text-[#F7D154]">
              <span>{tapLabel}</span>
              <ExternalLink className="w-3 h-3" />
            </span>
            {video.duration && (
              <span className="px-2 py-0.5 rounded bg-[#0D1524]/95 text-white text-xs font-mono tabular-nums font-semibold tracking-tight">
                {video.duration}
              </span>
            )}
          </div>
        </a>
      </div>

      {compact ? (
        <div className="p-3 space-y-1.5">
          <h4 className="font-display text-sm font-bold text-[#0B111C] leading-snug">
            {video.title}
          </h4>
          {video.description && (
            <p className="text-xs text-[#1F2735] leading-snug">
              {video.description}
            </p>
          )}
          <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5 text-xs text-[#363F4F]">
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
              className="inline-flex items-center gap-1.5 min-h-[40px] lg:min-h-0 font-semibold text-[#0D3456] hover:text-[#0B111C] hover:underline whitespace-nowrap shrink-0"
            >
              <PlatformBadgeIcon platform={platform} className="w-3.5 h-3.5" />
              <span>{platformLabel}</span>
              <ExternalLink className="w-3 h-3" />
            </a>
          </div>
        </div>
      ) : (
        <div className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="space-y-1 min-w-0">
            <h4 className="font-display text-base font-bold text-[#0B111C]">
              {video.title}
            </h4>
            <div className="flex flex-wrap items-center gap-2 text-xs text-[#363F4F]">
              <span className="font-mono tabular-nums">{video.publishedAt}</span>
              {video.duration && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono tabular-nums">{video.duration}</span>
                </>
              )}
            </div>
            {video.description && (
              <p className="text-sm text-[#1F2735] pt-1">{video.description}</p>
            )}
          </div>

          <a
            href={video.url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0D3456] hover:text-[#0B111C] hover:underline whitespace-nowrap shrink-0 min-h-[44px] lg:min-h-[40px]"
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
