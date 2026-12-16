import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
import {
  COMMUNITY_PHOTOS,
  COMMUNITY_VIDEOS,
  buildAspirantPhotoGroups,
  flattenAspirantPhotoGroups,
} from '../data/communityMedia.ts';
import { SEED_DATABASE } from '../data/seedData.ts';
import { buildCanonicalUrl, buildGalleryJsonLd } from './seo.ts';

test('buildCanonicalUrl normalizes origin and path', () => {
  assert.equal(
    buildCanonicalUrl('https://ngwatano.example/', '/gallery'),
    'https://ngwatano.example/gallery'
  );
  assert.equal(
    buildCanonicalUrl('https://ngwatano.example', 'aspirants'),
    'https://ngwatano.example/aspirants'
  );
});

test('buildGalleryJsonLd outputs VideoObject and ImageObject Schema.org entries', () => {
  const allGalleryPhotos = [
    ...flattenAspirantPhotoGroups(buildAspirantPhotoGroups(SEED_DATABASE.aspirants)),
    ...COMMUNITY_PHOTOS,
  ];
  const schema = buildGalleryJsonLd(
    'https://ngwatano.example',
    COMMUNITY_VIDEOS,
    allGalleryPhotos
  ) as {
    '@type': string;
    mainEntity: {
      numberOfItems: number;
      itemListElement: Array<{ item: { '@type': string; embedUrl?: string } }>;
    };
  };

  assert.equal(schema['@type'], 'CollectionPage');
  assert.equal(
    schema.mainEntity.numberOfItems,
    COMMUNITY_VIDEOS.length + allGalleryPhotos.length
  );
  assert.equal(
    schema.mainEntity.itemListElement[0].item['@type'],
    'VideoObject'
  );
  assert.equal(
    schema.mainEntity.itemListElement[0].item.embedUrl,
    'https://www.youtube-nocookie.com/embed/KpIQFfWNcaQ'
  );
  assert.equal(
    schema.mainEntity.itemListElement[COMMUNITY_VIDEOS.length].item['@type'],
    'ImageObject'
  );
});

test('all gallery photos reference real existing local asset files', () => {
  assert.equal(COMMUNITY_PHOTOS.length >= 6, true);
  for (const photo of COMMUNITY_PHOTOS) {
    const webpPath = resolve(process.cwd(), 'public', photo.src.replace(/^\//, ''));
    const fallbackPath = resolve(
      process.cwd(),
      'public',
      photo.fallbackSrc.replace(/^\//, '')
    );
    assert.equal(existsSync(webpPath), true, `Missing WebP photo: ${webpPath}`);
    assert.equal(
      existsSync(fallbackPath),
      true,
      `Missing fallback photo: ${fallbackPath}`
    );
  }
});
