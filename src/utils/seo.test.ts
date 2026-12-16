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
import {
  DEFAULT_SHARE_IMAGE_PATH,
  DEFAULT_SITE_ORIGIN,
  buildAspirantJsonLd,
  buildCanonicalUrl,
  buildGalleryJsonLd,
  getSiteOrigin,
  resolveShareImageUrl,
} from './seo.ts';

test('buildCanonicalUrl and getSiteOrigin normalize origin and paths', () => {
  assert.equal(
    buildCanonicalUrl('https://ngwatano.example/', '/gallery'),
    'https://ngwatano.example/gallery'
  );
  assert.equal(
    buildCanonicalUrl('https://ngwatano.example', 'aspirants'),
    'https://ngwatano.example/aspirants'
  );
  assert.equal(getSiteOrigin('https://ngwatano-mye9.vercel.app/'), 'https://ngwatano-mye9.vercel.app');
  assert.equal(getSiteOrigin(''), DEFAULT_SITE_ORIGIN);
});

test('resolveShareImageUrl handles relative asset paths, external HTTPS URLs, and unsafe fallbacks', () => {
  assert.equal(
    resolveShareImageUrl('https://ngwatano-mye9.vercel.app', undefined),
    `https://ngwatano-mye9.vercel.app${DEFAULT_SHARE_IMAGE_PATH}`
  );
  assert.equal(
    resolveShareImageUrl(
      'https://ngwatano-mye9.vercel.app',
      '/assets/aistudio/joseph11_96a0adc7.jpeg'
    ),
    'https://ngwatano-mye9.vercel.app/assets/aistudio/joseph11_96a0adc7.jpeg'
  );
  assert.equal(
    resolveShareImageUrl('https://ngwatano-mye9.vercel.app', 'https://cdn.example.com/p.jpg'),
    'https://cdn.example.com/p.jpg'
  );
  assert.equal(
    resolveShareImageUrl('https://ngwatano-mye9.vercel.app', 'javascript:alert(1)'),
    `https://ngwatano-mye9.vercel.app${DEFAULT_SHARE_IMAGE_PATH}`
  );
});

test('buildAspirantJsonLd emits ProfilePage and Person structured data with resolved portrait URL', () => {
  const aspirant = SEED_DATABASE.aspirants[0];
  const schema = buildAspirantJsonLd(
    'https://ngwatano-mye9.vercel.app',
    aspirant,
    aspirant.portraitUrl
  ) as {
    '@type': string;
    url: string;
    mainEntity: { '@type': string; name: string; image: string; jobTitle: string };
  };

  assert.equal(schema['@type'], 'ProfilePage');
  assert.equal(
    schema.url,
    `https://ngwatano-mye9.vercel.app/aspirants/${aspirant.slug}`
  );
  assert.equal(schema.mainEntity['@type'], 'Person');
  assert.equal(schema.mainEntity.name, aspirant.fullName);
  assert.equal(
    schema.mainEntity.image,
    `https://ngwatano-mye9.vercel.app${aspirant.portraitUrl}`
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

test('index.html, robots.txt, and sitemap.xml align domain, disallow /admin, include aspirant slugs, and provide og:image', () => {
  const html = readFileSync(resolve(process.cwd(), 'index.html'), 'utf8');
  assert.match(html, /property="og:image"/);
  assert.match(html, /name="twitter:image"/);
  assert.match(html, /og-default\.jpg/);
  assert.equal(html.includes('rel="preload"'), false);
  assert.equal(html.includes('ngwatano-kilifi.org'), false);

  const ogImagePath = resolve(
    process.cwd(),
    'public',
    DEFAULT_SHARE_IMAGE_PATH.replace(/^\//, '')
  );
  assert.equal(existsSync(ogImagePath), true, 'Missing public/images/og-default.jpg');

  const robots = readFileSync(resolve(process.cwd(), 'public/robots.txt'), 'utf8');
  assert.match(robots, /Disallow:\s*\/admin/);
  assert.match(robots, /Sitemap:\s*https:\/\/ngwatano-mye9\.vercel\.app\/sitemap\.xml/);
  assert.equal(robots.includes('ngwatano-kilifi.org'), false);

  const sitemap = readFileSync(resolve(process.cwd(), 'public/sitemap.xml'), 'utf8');
  assert.equal(sitemap.includes('/admin'), false);
  assert.equal(sitemap.includes('ngwatano-kilifi.org'), false);
  for (const aspirant of SEED_DATABASE.aspirants) {
    assert.ok(
      sitemap.includes(`/aspirants/${aspirant.slug}`),
      `Missing candidate URL in sitemap.xml: /aspirants/${aspirant.slug}`
    );
  }
});

test('ARD manifest at public/.well-known/ard.json is valid JSON and wired in HTML and vercel.json', () => {
  const ardPath = resolve(process.cwd(), 'public/.well-known/ard.json');
  assert.equal(existsSync(ardPath), true, 'Missing public/.well-known/ard.json');

  const ard = JSON.parse(readFileSync(ardPath, 'utf8')) as {
    specVersion: string;
    host?: { displayName?: string; documentationUrl?: string };
    entries: unknown[];
  };
  assert.equal(typeof ard.specVersion, 'string');
  assert.ok(ard.specVersion.length > 0);
  assert.equal(Array.isArray(ard.entries), true);
  assert.equal(typeof ard.host?.displayName, 'string');
  assert.equal(ard.host?.documentationUrl?.includes('ngwatano-kilifi.org'), false);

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
