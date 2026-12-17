import { useEffect } from 'react';
import type { OfficeHolder } from '../data/communityLeadership';
import type { CommunityPhotoEntry, CommunityVideoEntry } from '../data/communityMedia';
import type { Aspirant, CommunityEvent } from '../types/ngwatano';
import { extractYouTubeId } from './videoUtils';

export const DEFAULT_SITE_ORIGIN = 'https://ngwatano-mye9.vercel.app';
export const DEFAULT_SHARE_IMAGE_PATH = '/images/og-default.jpg';
export const DEFAULT_SHARE_IMAGE_ALT =
  'NGWATANO — The Kilifi Kamba Community members gathered outdoors in matching shirts and caps';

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

export interface SeoFaqEntry {
  question: string;
  answer: string;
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

function resolveEncodingFormat(path: string): string {
  const lower = path.toLowerCase();
  if (lower.endsWith('.webp')) return 'image/webp';
  if (lower.endsWith('.png')) return 'image/png';
  if (lower.endsWith('.svg')) return 'image/svg+xml';
  return 'image/jpeg';
}

function extractSmallestWebpPath(webpSrcSet: string | undefined, fallback: string): string {
  if (!webpSrcSet) return fallback;
  const firstEntry = webpSrcSet.split(',')[0]?.trim().split(/\s+/)[0];
  return firstEntry && firstEntry.startsWith('/') ? firstEntry : fallback;
}

export function buildImageObjectJsonLd(
  origin: string,
  photo: CommunityPhotoEntry,
  options?: { representativeOfPage?: boolean }
): Record<string, unknown> {
  const contentUrl = buildCanonicalUrl(origin, photo.src);
  const thumbPath = extractSmallestWebpPath(photo.webpSrcSet, photo.fallbackSrc);
  const placeName = photo.locationName || 'Kilifi County, Kenya';

  return {
    '@type': 'ImageObject',
    '@id': `${contentUrl}#image`,
    name: photo.title,
    caption: photo.caption,
    description: photo.alt,
    url: contentUrl,
    contentUrl,
    thumbnailUrl: buildCanonicalUrl(origin, thumbPath),
    encodingFormat: resolveEncodingFormat(photo.src),
    width: photo.width,
    height: photo.height,
    ...(options?.representativeOfPage ? { representativeOfPage: true } : {}),
    ...(photo.datePublished ? { datePublished: photo.datePublished } : {}),
    creator: {
      '@type': 'Organization',
      name: 'NGWATANO — The Kilifi Kamba Community',
    },
    copyrightHolder: {
      '@type': 'Organization',
      name: 'NGWATANO — The Kilifi Kamba Community',
    },
    creditText: 'NGWATANO — The Kilifi Kamba Community',
    contentLocation: {
      '@type': 'Place',
      name: placeName,
      address: {
        '@type': 'PostalAddress',
        addressRegion: 'Kilifi County',
        addressCountry: 'KE',
      },
    },
    ...(photo.depicts && photo.depicts.length > 0
      ? {
          about: photo.depicts.map((entity) => ({
            '@type': 'Thing',
            name: entity,
          })),
        }
      : {}),
  };
}

export function buildHomeJsonLd(
  origin: string,
  heroPhotos: CommunityPhotoEntry[],
  faqs: SeoFaqEntry[]
): Record<string, unknown> {
  const homeUrl = buildCanonicalUrl(origin, '/');
  const primaryImage = heroPhotos[0]
    ? buildImageObjectJsonLd(origin, heroPhotos[0], { representativeOfPage: true })
    : undefined;

  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebPage',
        '@id': `${homeUrl}#webpage`,
        url: homeUrl,
        name: 'NGWATANO — The Kilifi Kamba Community',
        description:
          'The community home for all Kambas and their individual economic and social groups from across the entire Kilifi County. Purpose: Unity.',
        inLanguage: 'en',
        ...(primaryImage ? { primaryImageOfPage: primaryImage } : {}),
        about: {
          '@type': 'Organization',
          name: 'NGWATANO — The Kilifi Kamba Community',
          areaServed: {
            '@type': 'AdministrativeArea',
            name: 'Kilifi County, Kenya',
          },
        },
      },
      ...heroPhotos.slice(0, 5).map((photo, idx) =>
        buildImageObjectJsonLd(origin, photo, { representativeOfPage: idx === 0 })
      ),
      {
        '@type': 'FAQPage',
        '@id': `${homeUrl}#faq`,
        mainEntity: faqs.map((faq) => ({
          '@type': 'Question',
          name: faq.question,
          acceptedAnswer: {
            '@type': 'Answer',
            text: faq.answer,
          },
        })),
      },
    ],
  };
}

export function buildAboutJsonLd(
  origin: string,
  leaders: OfficeHolder[],
  featuredPhotos: CommunityPhotoEntry[],
  faqs: SeoFaqEntry[]
): Record<string, unknown> {
  const aboutUrl = buildCanonicalUrl(origin, '/about');

  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'AboutPage',
        '@id': `${aboutUrl}#webpage`,
        url: aboutUrl,
        name: 'About & Charter — NGWATANO (The Kilifi Kamba Community)',
        description:
          'Official NGWATANO Charter, community leadership, welfare principles, and Kilifi chapter photography.',
        inLanguage: 'en',
        mainEntity: {
          '@type': 'Organization',
          name: 'NGWATANO — The Kilifi Kamba Community',
          alternateName: 'Kilifi Kamba Unity',
          areaServed: {
            '@type': 'AdministrativeArea',
            name: 'Kilifi County, Kenya',
          },
          member: leaders.map((leader) => ({
            '@type': 'Person',
            name: leader.name,
            jobTitle: leader.role,
            description: leader.foreword,
            ...(leader.photoUrl
              ? { image: buildCanonicalUrl(origin, leader.photoUrl) }
              : {}),
            ...(leader.videoUrl ? { sameAs: [leader.videoUrl] } : {}),
          })),
        },
      },
      ...featuredPhotos.map((photo, idx) =>
        buildImageObjectJsonLd(origin, photo, { representativeOfPage: idx === 0 })
      ),
      {
        '@type': 'FAQPage',
        '@id': `${aboutUrl}#faq`,
        mainEntity: faqs.map((faq) => ({
          '@type': 'Question',
          name: faq.question,
          acceptedAnswer: {
            '@type': 'Answer',
            text: faq.answer,
          },
        })),
      },
    ],
  };
}

export function buildEventsJsonLd(
  origin: string,
  events: CommunityEvent[],
  ceremonyImagePath?: string
): Record<string, unknown> {
  const eventsUrl = buildCanonicalUrl(origin, '/events');
  const installationImg = ceremonyImagePath
    ? buildCanonicalUrl(origin, ceremonyImagePath)
    : undefined;

  return {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    '@id': `${eventsUrl}#webpage`,
    url: eventsUrl,
    name: 'Meetings & Baraza Dates — NGWATANO (The Kilifi Kamba Community)',
    description:
      'Upcoming delegates barazas, bursary clinics, women chama forums, and past ceremony recaps across Kilifi County.',
    mainEntity: {
      '@type': 'ItemList',
      numberOfItems: events.length,
      itemListElement: events.slice(0, 12).map((evt, index) => {
        const areaLabel = evt.ward
          ? `${evt.ward}, ${evt.constituency}`
          : evt.constituency;
        return {
          '@type': 'ListItem',
          position: index + 1,
          item: {
            '@type': 'Event',
            name: evt.title,
            description: evt.summary,
            startDate: evt.date,
            eventAttendanceMode: 'https://schema.org/OfflineEventAttendanceMode',
            eventStatus: 'https://schema.org/EventScheduled',
            ...(evt.id === 'evt-installation-2026' && installationImg
              ? { image: installationImg }
              : {}),
            location: {
              '@type': 'Place',
              name: evt.venue,
              address: {
                '@type': 'PostalAddress',
                addressLocality: areaLabel,
                addressRegion: 'Kilifi County',
                addressCountry: 'KE',
              },
            },
            organizer: {
              '@type': 'Organization',
              name:
                evt.chairpersonOrHost || 'NGWATANO — The Kilifi Kamba Community',
            },
          },
        };
      }),
    },
  };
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
      image: {
        '@type': 'ImageObject',
        url: resolvedImage,
        contentUrl: resolvedImage,
        name: `${aspirant.fullName} — ${aspirant.seat}`,
        caption: `${aspirant.fullName}, ${aspirant.seat} aspirant for ${areaLabel}`,
        encodingFormat: resolveEncodingFormat(resolvedImage),
        representativeOfPage: true,
        contentLocation: {
          '@type': 'Place',
          name: `${areaLabel}, Kenya`,
        },
      },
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
    url: pageUrl,
    name: 'Gallery & Videos — NGWATANO (The Kilifi Kamba Community)',
    description:
      'Community photographs and YouTube recordings from Kilifi Kamba Unity meetings, leadership remarks, and the Barani Spokesperson installation ceremony in Malindi.',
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
          item: buildImageObjectJsonLd(origin, photo, {
            representativeOfPage: idx === 0,
          }),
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
