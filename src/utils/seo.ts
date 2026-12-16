import { useEffect } from 'react';
import type { CommunityPhotoEntry, CommunityVideoEntry } from '../data/communityMedia';
import type { Aspirant } from '../types/ngwatano';
import { extractYouTubeId } from './videoUtils';

export const DEFAULT_SITE_ORIGIN = 'https://ngwatano-mye9.vercel.app';
export const DEFAULT_SHARE_IMAGE_PATH = '/images/og-default.jpg';
export const DEFAULT_SHARE_IMAGE_ALT =
  'NGWATANO — The Kilifi Kamba Community chapter leaders, women representatives, and elders';

export interface SeoConfig {
  title: string;
  description: string;
  path: string;
  image?: string;
  imageAlt?: string;
  ogType?: 'website' | 'profile';
  robots?: 'index, follow' | 'noindex, nofollow';
  jsonLd?: Record<string, unknown> | Record<string, unknown>[];
}

function readConfiguredSiteUrl(): string {
  const metaEnv = (import.meta as { env?: Record<string, string | undefined> }).env;
  const raw = metaEnv?.VITE_SITE_URL?.trim() ?? '';
  if (/^https?:\/\/[^/\s]+/i.test(raw)) {
    return raw.replace(/\/+$/, '');
  }
  return '';
}

export function getSiteOrigin(runtimeOrigin?: string): string {
  const configured = readConfiguredSiteUrl();
  if (configured) return configured;

  const fallbackRuntime =
    runtimeOrigin ?? (typeof window !== 'undefined' ? window.location.origin : '');
  const cleanRuntime = fallbackRuntime.trim().replace(/\/+$/, '');
  if (/^https?:\/\/[^/\s]+/i.test(cleanRuntime)) {
    return cleanRuntime;
  }

  return DEFAULT_SITE_ORIGIN;
}

export function buildCanonicalUrl(origin: string, path: string): string {
  const cleanOrigin = origin.replace(/\/+$/, '');
  const cleanPath = path.startsWith('/') ? path : `/${path}`;
  return `${cleanOrigin}${cleanPath}`;
}

export function resolveShareImageUrl(origin: string, imagePath?: string): string {
  const trimmed = (imagePath ?? '').trim();
  if (!trimmed) {
    return buildCanonicalUrl(origin, DEFAULT_SHARE_IMAGE_PATH);
  }
  if (/^https?:\/\/[^\s]+$/i.test(trimmed)) {
    return trimmed;
  }
  if (trimmed.startsWith('/') && !trimmed.startsWith('//')) {
    return buildCanonicalUrl(origin, trimmed);
  }
  return buildCanonicalUrl(origin, DEFAULT_SHARE_IMAGE_PATH);
}

export function buildAspirantJsonLd(
  origin: string,
  aspirant: Aspirant,
  imagePath?: string
): Record<string, unknown> {
  const profileUrl = buildCanonicalUrl(origin, `/aspirants/${aspirant.slug}`);
  const resolvedImage = resolveShareImageUrl(origin, imagePath || aspirant.portraitUrl);
  const areaLabel = aspirant.ward
    ? `${aspirant.ward} Ward, ${aspirant.constituency}, Kilifi County`
    : `${aspirant.constituency}, Kilifi County`;

  return {
    '@context': 'https://schema.org',
    '@type': 'ProfilePage',
    url: profileUrl,
    name: `${aspirant.fullName} — ${aspirant.seat} | NGWATANO Kilifi`,
    description: aspirant.tagline,
    mainEntity: {
      '@type': 'Person',
      name: aspirant.fullName,
      jobTitle: `${aspirant.seat} Aspirant`,
      description: aspirant.tagline,
      image: resolvedImage,
      url: profileUrl,
      affiliation: {
        '@type': 'Organization',
        name: aspirant.partyOrCoalition || 'NGWATANO — The Kilifi Kamba Community',
      },
      homeLocation: {
        '@type': 'Place',
        name: areaLabel,
      },
    },
  };
}

export function buildGalleryJsonLd(
  origin: string,
  videos: CommunityVideoEntry[],
  photos: CommunityPhotoEntry[]
): Record<string, unknown> {
  const pageUrl = buildCanonicalUrl(origin, '/gallery');

  return {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: 'Gallery & Videos — NGWATANO (The Kilifi Kamba Community)',
    url: pageUrl,
    description:
      'Real photographs and embedded YouTube videos from Kilifi Kamba Unity installation ceremonies, patron and chairman remarks, and cultural gatherings.',
    isPartOf: {
      '@type': 'WebSite',
      name: 'NGWATANO — The Kilifi Kamba Community',
      url: origin,
    },
    mainEntity: {
      '@type': 'ItemList',
      numberOfItems: videos.length + photos.length,
      itemListElement: [
        ...videos.map((video, index) => {
          const ytId = extractYouTubeId(video.url);
          return {
            '@type': 'ListItem',
            position: index + 1,
            item: {
              '@type': 'VideoObject',
              name: video.title,
              description: video.description || video.speakerOrGroup,
              thumbnailUrl:
                video.thumbnailUrl ||
                (ytId ? `https://i.ytimg.com/vi/${ytId}/hqdefault.jpg` : undefined),
              embedUrl: ytId
                ? `https://www.youtube-nocookie.com/embed/${ytId}`
                : video.url,
              contentUrl: video.url,
              publisher: {
                '@type': 'Organization',
                name: 'Kilifi Kamba Unity (Ngwatano)',
              },
            },
          };
        }),
        ...photos.map((photo, idx) => ({
          '@type': 'ListItem',
          position: videos.length + idx + 1,
          item: {
            '@type': 'ImageObject',
            name: photo.title,
            description: photo.caption,
            contentUrl: buildCanonicalUrl(origin, photo.src),
            width: photo.width,
            height: photo.height,
          },
        })),
      ],
    },
  };
}

function upsertMetaTag(
  selectorAttr: 'name' | 'property',
  attrValue: string,
  content: string
) {
  let meta = document.querySelector<HTMLMetaElement>(
    `meta[${selectorAttr}="${attrValue}"]`
  );
  if (!meta) {
    meta = document.createElement('meta');
    meta.setAttribute(selectorAttr, attrValue);
    document.head.appendChild(meta);
  }
  meta.setAttribute('content', content);
}

export function usePageSeo({
  title,
  description,
  path,
  image,
  imageAlt,
  ogType = 'website',
  robots = 'index, follow',
  jsonLd,
}: SeoConfig) {
  useEffect(() => {
    document.title = title;
    const origin = getSiteOrigin();
    const canonicalUrl = buildCanonicalUrl(origin, path);
    const shareImageUrl = resolveShareImageUrl(origin, image);
    const resolvedAlt = imageAlt?.trim() || DEFAULT_SHARE_IMAGE_ALT;

    upsertMetaTag('name', 'robots', robots);
    upsertMetaTag('name', 'description', description);
    upsertMetaTag('property', 'og:type', ogType);
    upsertMetaTag('property', 'og:title', title);
    upsertMetaTag('property', 'og:description', description);
    upsertMetaTag('property', 'og:url', canonicalUrl);
    upsertMetaTag('property', 'og:image', shareImageUrl);
    upsertMetaTag('property', 'og:image:alt', resolvedAlt);
    upsertMetaTag('name', 'twitter:card', 'summary_large_image');
    upsertMetaTag('name', 'twitter:title', title);
    upsertMetaTag('name', 'twitter:description', description);
    upsertMetaTag('name', 'twitter:image', shareImageUrl);
    upsertMetaTag('name', 'twitter:image:alt', resolvedAlt);

    let canonical = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!canonical) {
      canonical = document.createElement('link');
      canonical.setAttribute('rel', 'canonical');
      document.head.appendChild(canonical);
    }
    canonical.setAttribute('href', canonicalUrl);

    const scriptId = 'ngwatano-route-jsonld';
    let jsonLdScript = document.getElementById(scriptId) as HTMLScriptElement | null;
    if (jsonLd) {
      if (!jsonLdScript) {
        jsonLdScript = document.createElement('script');
        jsonLdScript.id = scriptId;
        jsonLdScript.type = 'application/ld+json';
        document.head.appendChild(jsonLdScript);
      }
      jsonLdScript.textContent = JSON.stringify(jsonLd);
    } else if (jsonLdScript) {
      jsonLdScript.remove();
    }
  }, [title, description, path, image, imageAlt, ogType, robots, jsonLd]);
}
