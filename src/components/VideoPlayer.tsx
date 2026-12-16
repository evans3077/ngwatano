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
  headingAs?: 'h2' | 'h3' | 'h4';
  badgeLabel?: string;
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
  headingAs = 'h3',
  badgeLabel,
}: VideoPlayerProps) {
  const [thumbStage, setThumbStage] = useState<'primary' | 'fallback' | 'failed'>(
    'primary'
  );
  const [isActivated, setIsActivated] = useState(false);

  useEffect(() => {
    setThumbStage('primary');
    setIsActivated(false);
  }, [video.url]);

  const platform = getVideoPlatform(video.url);
  const autoplayEmbedUrl = extractEmbedUrl(video.url, true);
  const youtubeId = extractYouTubeId(video.url);
  const youtubeThumbs = youtubeId ? getYouTubeThumbnailUrls(youtubeId) : null;

  // Prefer hqdefault directly when provided or on fallback to avoid 404/tiny placeholder flicker
  const thumbnailSrc =
    thumbStage === 'failed'
      ? null
      : video.thumbnailUrl && thumbStage === 'primary'
      ? video.thumbnailUrl
      : youtubeThumbs
      ? thumbStage === 'primary'
        ? youtubeThumbs.fallback
        : youtubeThumbs.mq
      : null;

  const platformLabel = getPlatformLinkLabel(platform);
  const TitleTag = headingAs;
  const metaText = badgeLabel || video.publishedAt;

  return (
    <article
      className={
        framed
          ? 'bg-white border border-[#CBD5E1] rounded-lg overflow-hidden flex flex-col justify-between'
          : 'bg-[#F8FAFC] border border-[#CBD5E1] rounded-md overflow-hidden flex flex-col justify-between'
      }
    >
      <div>
        <div className="relative aspect-video bg-[#0D1524] text-white overflow-hidden">
          {autoplayEmbedUrl && isActivated ? (
            <iframe
              src={autoplayEmbedUrl}
              title={video.title}
              referrerPolicy="strict-origin-when-cross-origin"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
              className="w-full h-full border-0"
            />
          ) : autoplayEmbedUrl ? (
            <button
              type="button"
              onClick={() => setIsActivated(true)}
              aria-label={`Play embedded video: ${video.title}`}
              className="group relative w-full h-full block text-left cursor-pointer"
            >
              {thumbnailSrc ? (
                <img
                  src={thumbnailSrc}
                  alt={video.title}
                  width={480}
                  height={360}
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

              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-[#0D1524]/90 via-[#0D1524]/25 to-[#0D1524]/75 transition-opacity duration-200 group-hover:opacity-90"
              />

              <div className="absolute inset-x-0 top-0 p-2.5 sm:p-3 flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <span className="inline-flex items-center justify-center rounded bg-white px-1.5 py-1 shadow-sm shrink-0">
                    <PlatformBadgeIcon platform={platform} className="w-4 h-3.5" />
                  </span>
                  <span className="text-xs sm:text-sm font-semibold text-white line-clamp-1">
                    {video.title}
                  </span>
                </div>
              </div>

              <div className="absolute inset-0 flex items-center justify-center">
                <span
                  className={`rounded-xl bg-[#CC0000] group-hover:bg-[#E00000] text-white flex items-center justify-center shadow-lg transition-[transform,background-color] duration-150 group-hover:scale-105 ${
                    compact ? 'w-14 h-10' : 'w-16 h-11'
                  }`}
                >
                  <Play
                    className={`${compact ? 'w-5 h-5' : 'w-6 h-6'} fill-current ml-0.5`}
                  />
                </span>
              </div>

              <div className="absolute inset-x-0 bottom-0 p-2.5 sm:p-3 flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-[#0D1524]/90 text-xs font-semibold text-[#F7D154]">
                  <span>Tap to play video here</span>
                </span>
                {video.duration && (
                  <span className="px-2 py-0.5 rounded bg-[#0D1524]/95 text-white text-xs font-mono tabular-nums font-semibold tracking-tight">
                    {video.duration}
                  </span>
                )}
              </div>
            </button>
          ) : (
            <a
              href={video.url}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`${video.title} — ${platformLabel}`}
              className="group relative w-full h-full block text-left"
            >
              <div className="w-full h-full bg-gradient-to-br from-[#0D1524] via-[#152033] to-[#0D3456]" />
              <div className="absolute inset-0 flex items-center justify-center">
                <span className="w-14 h-14 rounded-full bg-[#E2AD24] text-[#0B111C] flex items-center justify-center shadow-lg">
                  <Play className="w-6 h-6 fill-current ml-0.5" />
                </span>
              </div>
            </a>
          )}
        </div>

        <div className={compact ? 'p-3.5 space-y-1.5' : 'p-4 sm:p-5 space-y-2'}>
          <TitleTag
            className={`font-display font-bold text-[#0B111C] leading-snug ${
              compact ? 'text-sm sm:text-base' : 'text-base sm:text-lg'
            }`}
          >
            {video.title}
          </TitleTag>

          {video.description && (
            <p
              className={`text-[#1F2735] leading-relaxed ${
                compact ? 'text-xs' : 'text-sm'
              }`}
            >
              {video.description}
            </p>
          )}
        </div>
      </div>

      <div
        className={`flex flex-wrap items-center justify-between gap-2 border-t border-[#EEF2F6] text-xs text-[#363F4F] ${
          compact ? 'px-3.5 py-2.5' : 'px-4 sm:px-5 py-3'
        }`}
      >
        <div className="flex items-center gap-1.5 min-w-0">
          <span className="font-medium text-[#1F2735] truncate">{metaText}</span>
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
          className="inline-flex items-center gap-1.5 min-h-[40px] lg:min-h-[32px] font-semibold text-[#0D3456] hover:text-[#0B111C] hover:underline whitespace-nowrap shrink-0"
        >
          <PlatformBadgeIcon platform={platform} className="w-3.5 h-3.5" />
          <span>{platformLabel}</span>
          <ExternalLink className="w-3 h-3" />
        </a>
      </div>
    </article>
  );
}
