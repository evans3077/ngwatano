import type { CampaignVideo, SeatType } from '../types/ngwatano';

/**
 * Central YouTube & community media configuration for NGWATANO.
 * Update channel URL or add per-aspirant / per-seat YouTube links here
 * as additional recordings are published by the communications desk.
 */
export const NGWATANO_YOUTUBE_CHANNEL = {
  name: 'Kilifi Kamba Unity',
  handle: '@kilifikambaunity',
  url: 'https://www.youtube.com/@kilifikambaunity',
} as const;

export const FEATURED_COMMUNITY_VIDEO: CampaignVideo = {
  id: 'yt-kilifi-installation-ceremony',
  title: 'Kilifi Kamba Community — Installation & First Inaugural Ceremony',
  url: 'https://youtu.be/KpIQFfWNcaQ?si=6oTC-YuDmwIknpiB',
  publishedAt: 'Ceremony Highlight',
  thumbnailUrl: 'https://i.ytimg.com/vi/KpIQFfWNcaQ/hqdefault.jpg',
  description:
    'Highlights from the Kamba community installation and first inaugural ceremony in Kilifi.',
};

/**
 * Optional per-aspirant YouTube links keyed by aspirant slug.
 * Replace or extend entries as individual aspirant videos go live.
 */
export const ASPIRANT_YOUTUBE_LINKS: Partial<Record<string, CampaignVideo[]>> = {};

/**
 * Optional seat-level YouTube playlist/video fallback keyed by SeatType.
 */
export const SEAT_YOUTUBE_LINKS: Partial<Record<SeatType, CampaignVideo[]>> = {};

export function resolveAspirantVideos(
  slug: string,
  seat: SeatType,
  savedVideos: CampaignVideo[]
): CampaignVideo[] {
  if (savedVideos.length > 0) return savedVideos;
  const bySlug = ASPIRANT_YOUTUBE_LINKS[slug];
  if (bySlug && bySlug.length > 0) return bySlug;
  const bySeat = SEAT_YOUTUBE_LINKS[seat];
  if (bySeat && bySeat.length > 0) return bySeat;
  return [];
}
