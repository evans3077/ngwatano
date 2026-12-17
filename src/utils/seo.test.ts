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
  buildAboutJsonLd,
  buildAspirantJsonLd,
  buildCanonicalUrl,
  buildEventsJsonLd,
  buildGalleryJsonLd,
  buildHomeJsonLd,
  getSiteOrigin,
  resolveShareImageUrl,
} from './seo.ts';
import { COMMUNITY_LEADERSHIP } from '../data/communityLeadership.ts';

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

test('buildAspirantJsonLd emits ProfilePage and ImageObject structured data with GEO location', () => {
  const aspirant = SEED_DATABASE.aspirants[0];
  const schema = buildAspirantJsonLd(
    'https://ngwatano-mye9.vercel.app',
    aspirant,
    aspirant.portraitUrl
  ) as {
    '@type': string;
    url: string;
    mainEntity: {
      '@type': string;
      name: string;
      image: { '@type': string; contentUrl: string; contentLocation: { name: string } };
      jobTitle: string;
    };
  };

  assert.equal(schema['@type'], 'ProfilePage');
  assert.equal(
    schema.url,
    `https://ngwatano-mye9.vercel.app/aspirants/${aspirant.slug}`
  );
  assert.equal(schema.mainEntity['@type'], 'Person');
  assert.equal(schema.mainEntity.name, aspirant.fullName);
  assert.equal(schema.mainEntity.image['@type'], 'ImageObject');
  assert.equal(
    schema.mainEntity.image.contentUrl,
    `https://ngwatano-mye9.vercel.app${aspirant.portraitUrl}`
  );
  assert.equal(schema.mainEntity.image.contentLocation.name.includes('Kilifi County'), true);
});

test('buildGalleryJsonLd outputs VideoObject and geo-tagged ImageObject Schema.org entries', () => {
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
      itemListElement: Array<{
        item: {
          '@type': string;
          embedUrl?: string;
          encodingFormat?: string;
          contentLocation?: { name: string };
        };
      }>;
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
  const firstImage = schema.mainEntity.itemListElement[COMMUNITY_VIDEOS.length].item;
  assert.equal(firstImage['@type'], 'ImageObject');
  assert.equal(firstImage.encodingFormat, 'image/webp');
  assert.equal(firstImage.contentLocation?.name.includes('Kilifi County'), true);
});

test('Home, About, and Events JSON-LD builders emit FAQPage AEO and Event/Organization GEO graphs', () => {
  const homeGraph = buildHomeJsonLd(
    'https://ngwatano.example',
    COMMUNITY_PHOTOS.slice(0, 2),
    [{ question: 'What is NGWATANO?', answer: 'The Kilifi Kamba Community.' }]
  ) as { '@graph': Array<{ '@type': string }> };
  assert.equal(homeGraph['@graph'].some((n) => n['@type'] === 'FAQPage'), true);
  assert.equal(homeGraph['@graph'].some((n) => n['@type'] === 'ImageObject'), true);

  const aboutGraph = buildAboutJsonLd(
    'https://ngwatano.example',
    COMMUNITY_LEADERSHIP,
    COMMUNITY_PHOTOS.slice(0, 1),
    [{ question: 'How does membership work?', answer: 'Open to Kilifi County residents.' }]
  ) as { '@graph': Array<{ '@type': string }> };
  assert.equal(aboutGraph['@graph'].some((n) => n['@type'] === 'AboutPage'), true);

  const eventsSchema = buildEventsJsonLd(
    'https://ngwatano.example',
    SEED_DATABASE.events,
    '/assets/ceremony/06-oath-of-office-1200.webp'
  ) as { '@type': string; mainEntity: { numberOfItems: number } };
  assert.equal(eventsSchema['@type'], 'CollectionPage');
  assert.equal(eventsSchema.mainEntity.numberOfItems > 0, true);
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

test('index.html, robots.txt, and sitemap.xml align domain, disallow /admin, include geo meta + image sitemap entries, and provide og:image', () => {
  const html = readFileSync(resolve(process.cwd(), 'index.html'), 'utf8');
  assert.match(html, /property="og:image"/);
  assert.match(html, /name="twitter:image"/);
  assert.match(html, /og-default\.jpg/);
  assert.match(html, /name="geo\.region" content="KE-14"/);
  assert.match(html, /name="geo\.placename" content="Kilifi County, Kenya"/);
  assert.match(html, /rel="preload"[\s\S]*as="image"[\s\S]*ngwatano_group_official_portrait-768\.webp/);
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
  assert.match(sitemap, /xmlns:image="http:\/\/www\.google\.com\/schemas\/sitemap-image\/1\.1"/);
  assert.match(sitemap, /<image:geo_location>.*Kilifi County, Kenya<\/image:geo_location>/);
  for (const aspirant of SEED_DATABASE.aspirants) {
    assert.ok(
      sitemap.includes(`/aspirants/${aspirant.slug}`),
      `Missing candidate URL in sitemap.xml: /aspirants/${aspirant.slug}`
    );
  }
});

test('ARD manifest at public/.well-known/ard.json is valid JSON with discoverable entries and wired in HTML and vercel.json', () => {
  const ardPath = resolve(process.cwd(), 'public/.well-known/ard.json');
  assert.equal(existsSync(ardPath), true, 'Missing public/.well-known/ard.json');

  const ard = JSON.parse(readFileSync(ardPath, 'utf8')) as {
    specVersion: string;
    host?: { identifier?: string; displayName?: string; documentationUrl?: string };
    entries: Array<{
      identifier?: string;
      displayName?: string;
      type?: string;
      url?: string;
      description?: string;
      representativeQueries?: string[];
    }>;
  };
  assert.equal(typeof ard.specVersion, 'string');
  assert.ok(ard.specVersion.length > 0);
  assert.equal(ard.host?.identifier, 'ngwatano-mye9.vercel.app');
  assert.equal(typeof ard.host?.displayName, 'string');
  assert.equal(ard.host?.documentationUrl?.includes('ngwatano-kilifi.org'), false);
  assert.equal(Array.isArray(ard.entries), true);
  assert.equal(ard.entries.length >= 6, true);
  for (const [idx, entry] of ard.entries.entries()) {
    assert.match(
      entry.identifier ?? '',
      /^urn:air:ngwatano-mye9\.vercel\.app:[a-z0-9-]+:[a-z0-9-]+$/,
      `ARD entries[${idx}] must have a valid domain-anchored URN identifier`
    );
    assert.equal(typeof entry.displayName, 'string', `ARD entries[${idx}] missing displayName`);
    assert.ok((entry.displayName?.length ?? 0) > 0, `ARD entries[${idx}] empty displayName`);
    assert.match(
      entry.type ?? '',
      /^[a-z]+\/[a-z0-9.+-]+$/i,
      `ARD entries[${idx}] must have a valid IANA media type`
    );
    assert.match(
      entry.url ?? '',
      /^https:\/\/ngwatano-mye9\.vercel\.app\//,
      `ARD entries[${idx}] must have a canonical HTTPS url`
    );
    assert.equal(
      Array.isArray(entry.representativeQueries) && entry.representativeQueries.length >= 2,
      true,
      `ARD entries[${idx}] must define at least 2 representativeQueries for semantic discovery`
    );
  }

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
