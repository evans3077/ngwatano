import { useEffect } from 'react';
import type { CommunityPhotoEntry, CommunityVideoEntry } from '../data/communityMedia';
import { extractYouTubeId } from './videoUtils';

export interface SeoConfig {
  title: string;
  description: string;
  path: string;
  jsonLd?: Record<string, unknown> | Record<string, unknown>[];
}

export function buildCanonicalUrl(origin: string, path: string): string {
  const cleanOrigin = origin.replace(/\/+$/, '');
  const cleanPath = path.startsWith('/') ? path : `/${path}`;
  return `${cleanOrigin}${cleanPath}`;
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

export function usePageSeo({ title, description, path, jsonLd }: SeoConfig) {
  useEffect(() => {
    document.title = title;
    const origin =
      typeof window !== 'undefined' ? window.location.origin : 'https://ngwatano-kilifi.org';
    const canonicalUrl = buildCanonicalUrl(origin, path);

    upsertMetaTag('name', 'description', description);
    upsertMetaTag('property', 'og:title', title);
    upsertMetaTag('property', 'og:description', description);
    upsertMetaTag('property', 'og:url', canonicalUrl);
    upsertMetaTag('name', 'twitter:title', title);
    upsertMetaTag('name', 'twitter:description', description);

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
  }, [title, description, path, jsonLd]);
}
