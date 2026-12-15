export type VideoPlatform =
  | 'youtube'
  | 'vimeo'
  | 'tiktok'
  | 'instagram'
  | 'facebook'
  | 'external';

const YOUTUBE_ID_PATTERN = /^[a-zA-Z0-9_-]{6,20}$/;

export function extractYouTubeId(rawUrl: string): string | null {
  try {
    const url = new URL(rawUrl.trim());
    const host = url.hostname.toLowerCase();

    if (host === 'youtu.be' || host === 'www.youtu.be') {
      const id = url.pathname.split('/').filter(Boolean)[0] ?? '';
      return YOUTUBE_ID_PATTERN.test(id) ? id : null;
    }

    if (host === 'youtube.com' || host.endsWith('.youtube.com') || host === 'youtube-nocookie.com' || host.endsWith('.youtube-nocookie.com')) {
      const v = url.searchParams.get('v')?.trim() ?? '';
      if (YOUTUBE_ID_PATTERN.test(v)) return v;

      const segments = url.pathname.split('/').filter(Boolean);
      const prefix = segments[0];
      const candidate = segments[1] ?? '';
      if (
        (prefix === 'embed' || prefix === 'shorts' || prefix === 'live' || prefix === 'v') &&
        YOUTUBE_ID_PATTERN.test(candidate)
      ) {
        return candidate;
      }
    }
  } catch {
    return null;
  }
  return null;
}

export function getYouTubeThumbnailUrls(videoId: string): {
  primary: string;
  fallback: string;
  mq: string;
} {
  return {
    primary: `https://i.ytimg.com/vi/${videoId}/maxresdefault.jpg`,
    fallback: `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`,
    mq: `https://i.ytimg.com/vi/${videoId}/mqdefault.jpg`,
  };
}

export function getVideoPlatform(rawUrl: string): VideoPlatform {
  if (extractYouTubeId(rawUrl)) return 'youtube';
  try {
    const host = new URL(rawUrl.trim()).hostname.toLowerCase();
    if (host === 'vimeo.com' || host.endsWith('.vimeo.com')) return 'vimeo';
    if (host === 'tiktok.com' || host.endsWith('.tiktok.com')) return 'tiktok';
    if (host === 'instagram.com' || host.endsWith('.instagram.com')) return 'instagram';
    if (
      host === 'facebook.com' ||
      host.endsWith('.facebook.com') ||
      host === 'fb.watch'
    ) {
      return 'facebook';
    }
  } catch {
    return 'external';
  }
  return 'external';
}

export function extractEmbedUrl(
  rawUrl: string,
  autoplay = true
): string | null {
  const ytId = extractYouTubeId(rawUrl);
  if (ytId) {
    return autoplay
      ? `https://www.youtube-nocookie.com/embed/${ytId}?autoplay=1&rel=0`
      : `https://www.youtube-nocookie.com/embed/${ytId}?rel=0`;
  }

  try {
    const url = new URL(rawUrl.trim());
    const host = url.hostname.toLowerCase();
    if (host === 'vimeo.com' || host.endsWith('.vimeo.com')) {
      const id = url.pathname.split('/').filter(Boolean)[0];
      if (id && /^\d+$/.test(id)) {
        return autoplay
          ? `https://player.vimeo.com/video/${id}?autoplay=1`
          : `https://player.vimeo.com/video/${id}`;
      }
    }
  } catch {
    return null;
  }
  return null;
}

export function buildFacebookShareUrl(targetUrl: string): string {
  return `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(
    targetUrl
  )}`;
}
