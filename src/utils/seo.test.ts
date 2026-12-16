import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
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

test('ARD manifest at public/.well-known/ard.json is valid JSON and wired in HTML and vercel.json', () => {
  const ardPath = resolve(process.cwd(), 'public/.well-known/ard.json');
  assert.equal(existsSync(ardPath), true, 'Missing public/.well-known/ard.json');

  const ard = JSON.parse(readFileSync(ardPath, 'utf8')) as {
    specVersion: string;
    host?: { displayName?: string };
    entries: unknown[];
  };
  assert.equal(typeof ard.specVersion, 'string');
  assert.ok(ard.specVersion.length > 0);
  assert.equal(Array.isArray(ard.entries), true);
  assert.equal(typeof ard.host?.displayName, 'string');

  const html = readFileSync(resolve(process.cwd(), 'index.html'), 'utf8');
  assert.match(html, /rel="ard"/);
  assert.match(html, /href="\/\.well-known\/ard\.json"/);

  const vercel = JSON.parse(
    readFileSync(resolve(process.cwd(), 'vercel.json'), 'utf8')
  ) as {
    headers: Array<{ source: string; headers: Array<{ key: string; value: string }> }>;
    rewrites: Array<{ source: string; destination: string }>;
  };

  const ardHeaders = vercel.headers.find((h) => h.source === '/.well-known/ard.json');
  assert.ok(ardHeaders, 'vercel.json must configure headers for /.well-known/ard.json');
  assert.ok(
    ardHeaders.headers.some(
      (h) => h.key === 'Content-Type' && h.value.includes('application/json')
    )
  );
  assert.ok(
    vercel.rewrites[0].source.includes('\\.well-known/'),
    'SPA fallback rewrite must exclude /.well-known/'
  );
});
