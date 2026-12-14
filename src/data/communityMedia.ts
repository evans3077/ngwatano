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
  id: 'yt-kilifi-unity-dec-2026',
  title: 'Kilifi Kamba Unity — Community Address (9 Dec 2026)',
  url: 'https://youtu.be/KpIQFfWNcaQ?si=o2KFqGQrN_A5utI9',
  publishedAt: '2026-12-09',
  thumbnailUrl: 'https://i.ytimg.com/vi/KpIQFfWNcaQ/hqdefault.jpg',
  description:
    'Official recording published on the Kilifi Kamba Unity YouTube channel.',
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
