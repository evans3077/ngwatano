import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import {
  ABOUT_UNITY_STATEMENT,
  COMMUNITY_HOME_STATEMENT,
  COMMUNITY_LEADERSHIP,
  COMMUNITY_OBJECTIVES,
  CORE_VALUES,
  KEY_PILLARS,
  OFFICIAL_MISSION,
  OFFICIAL_PURPOSE,
  OFFICIAL_TAGLINE,
  OFFICIAL_VISION,
  VMVO_SECTIONS,
} from './communityLeadership.ts';
import {
  CEREMONY_INSTALLATION_PHOTOS,
  COMMUNITY_PHOTOS,
  COMMUNITY_VIDEOS,
  FEATURED_COMMUNITY_VIDEO,
  HERO_GROUP_PHOTO,
  HERO_MEMBER_SLIDES,
  NGWATANO_YOUTUBE_CHANNEL,
  buildAspirantPhotoGroups,
  getAspirantImages,
  resolveAspirantVideos,
} from './communityMedia.ts';
import { SEED_DATABASE } from './seedData.ts';
import { extractYouTubeId } from '../utils/videoUtils.ts';

test('NGWATANO YouTube channel and featured address video match client links', () => {
  assert.equal(
    NGWATANO_YOUTUBE_CHANNEL.url,
    'https://www.youtube.com/@kilifikambaunity'
  );
  assert.equal(
    extractYouTubeId(FEATURED_COMMUNITY_VIDEO.url),
    'KpIQFfWNcaQ'
  );
  assert.equal(COMMUNITY_VIDEOS.length, 9);
  for (const video of COMMUNITY_VIDEOS) {
    const id = extractYouTubeId(video.url);
    assert.ok(id, `Expected valid YouTube ID for ${video.id}`);
    assert.notEqual(id, 'aqz-KE-bpKQ');
  }
});

test('resolveAspirantVideos prioritizes saved videos and returns empty when none exist', () => {
  const saved = [
    {
      id: 'custom-1',
      title: 'Kilifi Town Hall',
      url: 'https://youtu.be/KpIQFfWNcaQ',
      publishedAt: '2026-12-09',
    },
  ];
  assert.deepEqual(
    resolveAspirantVideos('hon-joseph-munyoki-nzioka-senator', 'Senator', saved),
    saved
  );
  assert.deepEqual(
    resolveAspirantVideos('hon-joseph-munyoki-nzioka-senator', 'Senator', []),
    []
  );
});

test('official tagline, charter statements, pillars, values, objectives, and leadership match stakeholder copy', () => {
  assert.equal(OFFICIAL_TAGLINE, 'ONE COMMUNITY. ONE VOICE. ONE FUTURE');
  assert.equal(OFFICIAL_VISION, 'To be the Pillar of hope to the Community.');
  assert.equal(OFFICIAL_MISSION, 'To provide transformative leadership to our community.');
  assert.equal(OFFICIAL_PURPOSE, 'Unity');
  assert.equal(
    COMMUNITY_HOME_STATEMENT,
    'The community home for all Kambas and their individual economic and social groups from across the entire Kilifi County.'
  );

  assert.deepEqual(
    KEY_PILLARS.map((p) => p.title),
    ['Social', 'Economic', 'Political']
  );

  assert.deepEqual(CORE_VALUES, [
    'Fear of God',
    'Unity',
    'Integrity',
    'Accountability',
    'Excellence',
    'Servant Leadership',
  ]);

  assert.equal(COMMUNITY_OBJECTIVES.length, 7);
  assert.equal(COMMUNITY_OBJECTIVES[0].text, 'To promote education in our community');
  assert.equal(COMMUNITY_OBJECTIVES[6].text, 'To provide guidance to the Kamba community');

  assert.notEqual(ABOUT_UNITY_STATEMENT, COMMUNITY_HOME_STATEMENT);
  assert.equal(ABOUT_UNITY_STATEMENT.includes('Kilifi County'), true);

  assert.deepEqual(
    COMMUNITY_LEADERSHIP.map((l) => ({ role: l.role, name: l.name })),
    [
      { role: 'Patron', name: 'Advocate Geoffrey Wambua Kilonzo' },
      { role: 'Spokesperson', name: 'Dr. Titus Mutua Kangangi, PhD' },
      { role: 'Chairman', name: 'Mr. Augustus Munyoki Mulwa' },
    ]
  );
  for (const leader of COMMUNITY_LEADERSHIP) {
    assert.ok(leader.romanIndex);
    assert.ok(leader.foreword.length >= 80, `Expected foreword for ${leader.name}`);
    assert.equal(leader.isPlaceholderPortrait, false);
    if (leader.id === 'lead-chairman') {
      assert.equal(leader.photoUrl, undefined);
    } else {
      assert.ok(leader.photoUrl, `Expected verified portrait URL for ${leader.name}`);
      assert.equal(
        existsSync(resolve(process.cwd(), 'public', leader.photoUrl.replace(/^\//, ''))),
        true,
        `Missing steward portrait file: ${leader.photoUrl}`
      );
      for (const variant of [320, 640]) {
        const webpPath = leader.photoUrl.replace('.jpg', `-${variant}.webp`).replace(/^\//, '');
        assert.equal(
          existsSync(resolve(process.cwd(), 'public', webpPath)),
          true,
          `Missing steward WebP variant: ${webpPath}`
        );
      }
    }
    if (leader.videoUrl) {
      assert.ok(extractYouTubeId(leader.videoUrl));
    }
  }

  assert.deepEqual(
    VMVO_SECTIONS.map((s) => s.title),
    ['Vision', 'Mission', 'Core Values', 'Objectives']
  );
  for (const section of VMVO_SECTIONS) {
    assert.equal(section.content.includes('coming from leadership'), false);
  }
});

test('Hon. Joseph Munyoki Nzioka and Priscillah Kissangi dossiers and portrait assets are complete and demo aspirants are removed', () => {
  const portraitFiles = [
    'public/assets/aistudio/joseph11_96a0adc7.jpeg',
    'public/assets/aistudio/joseph111_feb3af32.jpeg',
    'public/assets/aistudio/joseph1_b778e2ce.jpeg',
    'public/assets/aistudio/WhatsApp_Image_2026-12-15_at_12.17.07_10746158.jpeg',
    'public/assets/aistudio/priscillah_kissangi_sokoni.webp',
    'public/assets/aistudio/irene_221c663e.jpeg',
    'public/assets/aistudio/irene_221c663e.webp',
    'public/assets/aistudio/WhatsApp_Image_2026-12-16_at_12.10.02_9771586d.jpeg',
    'public/assets/aistudio/WhatsApp_Image_2026-12-16_at_12.10.02__1__8da5dabd.jpeg',
    'public/assets/aistudio/stephen_kimanthi_musyoka_adu.webp',
    'public/assets/aistudio/stephen_kimanthi_musyoka_adu_2.webp',
  ];
  for (const rel of portraitFiles) {
    assert.equal(existsSync(resolve(process.cwd(), rel)), true, `Missing asset: ${rel}`);
  }

  const seedText = readFileSync(resolve(process.cwd(), 'src/data/seedData.ts'), 'utf8');
  assert.equal(seedText.includes('assets/images'), false, 'Expected zero AI-generated demo image imports');

  const removedDemoIds = [
    'asp-gov-1',
    'asp-wrep-1',
    'asp-mp-1',
    'asp-mp-2',
    'asp-mp-3',
    'asp-mca-1',
    'asp-mca-2',
    'asp-mca-3',
  ];
  const seedIds = SEED_DATABASE.aspirants.map((a) => a.id);
  for (const demoId of removedDemoIds) {
    assert.equal(seedIds.includes(demoId), false, `Demo aspirant should be removed: ${demoId}`);
  }
  assert.deepEqual(seedIds, [
    'asp-sen-1',
    'asp-mca-sokoni-1',
    'asp-mca-sabaki-1',
    'asp-mca-adu-1',
  ]);

  const requiredFacts = [
    'Hon. Joseph Munyoki Nzioka',
    'hon-joseph-munyoki-nzioka-senator',
    'Mariakani, Kaloleni Sub-County',
    'Pamoja African Alliance (PAA)',
    'Institute of Chartered Shipbrokers',
    'Bandari College, Mombasa',
    'ZIM Kenya',
    'Star East Africa Co.',
    'Kilifi County International Investment Conference 2024',
    'Gender Committee',
    'Gender-Based Violence (GBV)',
    'boy child',
    '2027',
    '/assets/aistudio/joseph11_96a0adc7.jpeg',
    '/assets/aistudio/joseph111_feb3af32.jpeg',
    '/assets/aistudio/joseph1_b778e2ce.jpeg',
    'Priscillah Kissangi',
    'priscillah-kissangi-sokoni-mca',
    'Sokoni',
    'Kilifi North',
    'Dairy Technology and Management',
    'Egerton University',
    'JKUAT',
    'Pwani University',
    'NG-CDF Committee',
    'Together for a Stronger Sokoni Ward',
    'Access to Water and Essential Services',
    'Quality Healthcare and Education',
    'Youth and Women Empowerment',
    'Better Roads and Infrastructure',
    'Accountable Management of Public Resources',
    '/assets/aistudio/WhatsApp_Image_2026-12-15_at_12.17.07_10746158.jpeg',
    'Irene Kitala',
    'irene-kitala-sabaki-mca',
    'Sabaki',
    'Magarini',
    'hardware business',
    'ECDE',
    'ONE PEOPLE. ONE SABAKI. ONE FUTURE.',
    'Leadership through service. Development through accountability.',
    'Stephen Kimanthi Musyoka',
    'stephen-kimanthi-musyoka-adu-mca',
    'Marereni Location, Adu Ward',
    'Advanced Diploma in Theology, Divinity and Ministry',
    'Resource Mobilisation',
    'Representation, Oversight & Legislation',
    'Mwananchi Kwanza. Adu Ward Kwanza.',
  ];
  for (const fact of requiredFacts) {
    assert.equal(seedText.includes(fact), true, `Missing required candidate detail: ${fact}`);
  }
});

test('each aspirant gets strictly their own unique images and dedicated gallery album', () => {
  const groups = buildAspirantPhotoGroups(SEED_DATABASE.aspirants);
  assert.equal(groups.length, 4);
  assert.equal(groups[0].aspirant.id, 'asp-sen-1');
  assert.equal(groups[0].photos.length, 3);
  assert.equal(groups[0].photos[0]?.objectPosition, '50% 18%');
  assert.equal(
    groups[0].photos.every((p) => p.category === 'Aspirants' && p.aspirantId === 'asp-sen-1'),
    true
  );

  assert.equal(groups[1].aspirant.id, 'asp-mca-sokoni-1');
  assert.equal(groups[1].photos.length, 1);
  assert.equal(groups[1].photos[0]?.objectPosition, '50% 16%');
  assert.equal(
    groups[1].photos[0]?.fallbackSrc,
    '/assets/aistudio/WhatsApp_Image_2026-12-15_at_12.17.07_10746158.jpeg'
  );
  assert.equal(
    groups[1].photos[0]?.src,
    '/assets/aistudio/priscillah_kissangi_sokoni.webp'
  );

  assert.equal(groups[2].aspirant.id, 'asp-mca-sabaki-1');
  assert.equal(groups[2].photos.length, 1);
  assert.equal(groups[2].photos[0]?.objectPosition, '56% 18%');
  assert.equal(
    groups[2].photos[0]?.fallbackSrc,
    '/assets/aistudio/irene_221c663e.jpeg'
  );
  assert.equal(
    groups[2].photos[0]?.src,
    '/assets/aistudio/irene_221c663e.webp'
  );

  assert.equal(groups[3].aspirant.id, 'asp-mca-adu-1');
  assert.equal(groups[3].photos.length, 2);
  assert.equal(groups[3].photos[0]?.objectPosition, '50% 14%');
  assert.equal(
    groups[3].photos[0]?.fallbackSrc,
    '/assets/aistudio/WhatsApp_Image_2026-12-16_at_12.10.02__1__8da5dabd.jpeg'
  );
  assert.equal(
    groups[3].photos[0]?.src,
    '/assets/aistudio/stephen_kimanthi_musyoka_adu_2.webp'
  );
  assert.equal(
    groups[3].photos[1]?.src,
    '/assets/aistudio/stephen_kimanthi_musyoka_adu.webp'
  );

  const imagelessAspirant = {
    ...SEED_DATABASE.aspirants[0],
    id: 'test-empty',
    slug: 'test-empty',
    fullName: 'Test Candidate Without Photos',
    portraitUrl: '',
    galleryUrls: [],
  };
  assert.deepEqual(getAspirantImages(imagelessAspirant), []);
});

test('curated Ngwatano group and ceremony photos are arranged chronologically with responsive WebP + JPEG assets', () => {
  assert.equal(COMMUNITY_PHOTOS.length, 21);
  const groupPhotos = COMMUNITY_PHOTOS.filter((p) => p.category === 'Group Photos');
  const ceremonyAndIdentityPhotos = COMMUNITY_PHOTOS.filter(
    (p) => p.category === 'Ceremony & Identity'
  );
  assert.equal(groupPhotos.length, 4);
  assert.equal(CEREMONY_INSTALLATION_PHOTOS.length, 14);
  assert.equal(ceremonyAndIdentityPhotos.length, 17);
  assert.equal(groupPhotos[0].id, HERO_GROUP_PHOTO.id);
  assert.equal(HERO_MEMBER_SLIDES.length, 5);

  for (const photo of [...groupPhotos, ...CEREMONY_INSTALLATION_PHOTOS]) {
    assert.equal(photo.width > photo.height, true, `Expected landscape width > height for ${photo.id}`);
    assert.equal(
      existsSync(resolve(process.cwd(), 'public', photo.src.replace(/^\//, ''))),
      true,
      `Missing WebP asset: ${photo.src}`
    );
    assert.equal(
      existsSync(resolve(process.cwd(), 'public', photo.fallbackSrc.replace(/^\//, ''))),
      true,
      `Missing JPEG fallback: ${photo.fallbackSrc}`
    );
  }

  for (const photo of CEREMONY_INSTALLATION_PHOTOS) {
    assert.ok(photo.ceremonyMoment, `Expected ceremonyMoment label for ${photo.id}`);
    for (const width of [480, 768, 1200]) {
      const variant = photo.src.replace('-1200.webp', `-${width}.webp`).replace(/^\//, '');
      assert.equal(
        existsSync(resolve(process.cwd(), 'public', variant)),
        true,
        `Missing responsive ceremony WebP variant: ${variant}`
      );
    }
  }

  for (const slide of HERO_MEMBER_SLIDES) {
    assert.equal(slide.width > slide.height, true, `Expected landscape hero slide: ${slide.id}`);
    assert.equal(slide.aspirantId, undefined);
    assert.equal(slide.aspirantSlug, undefined);
  }
});

test('demo committee members and fabricated names are removed while community leaders remain intact', () => {
  assert.deepEqual(SEED_DATABASE.committee, []);
  const seedText = readFileSync(resolve(process.cwd(), 'src/data/seedData.ts'), 'utf8');
  const removedDemoNames = [
    'Meshack Mulwa',
    'Miriam Mwikali',
    'David Kilonzo',
    'Malindi Bodabodas Chairman',
    'Joyce Ndunge',
    'Brian Mutuku',
    'Jonathan Mwangangi',
    'Agnes Kavata',
    'Peter Kioko',
    'Stephen Wambua',
  ];
  for (const name of removedDemoNames) {
    assert.equal(seedText.includes(name), false, `Demo committee name should be removed: ${name}`);
  }
  assert.equal(COMMUNITY_LEADERSHIP.length, 3);
});

