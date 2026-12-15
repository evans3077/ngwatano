import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import {
  COMMUNITY_LEADERSHIP,
  OFFICIAL_TAGLINE,
  VMVO_SECTIONS,
} from './communityLeadership.ts';
import {
  COMMUNITY_PHOTOS,
  COMMUNITY_VIDEOS,
  FEATURED_COMMUNITY_VIDEO,
  HERO_GROUP_PHOTO,
  NGWATANO_YOUTUBE_CHANNEL,
  resolveAspirantVideos,
} from './communityMedia.ts';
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
    resolveAspirantVideos('dr-peter-mutua-kilifi-governor', 'Governor', saved),
    saved
  );
  assert.deepEqual(
    resolveAspirantVideos('dr-peter-mutua-kilifi-governor', 'Governor', []),
    []
  );
});

test('official tagline, leadership roles, and VMVO charter sections match stakeholder copy', () => {
  assert.equal(OFFICIAL_TAGLINE, 'ONE COMMUNITY. ONE VOICE. ONE FUTURE');

  assert.deepEqual(
    COMMUNITY_LEADERSHIP.map((l) => ({ role: l.role, name: l.name })),
    [
      { role: 'Patron', name: 'Advocate Geoffrey Wambua Kilonzo' },
      { role: 'Spokesperson', name: 'Dr. Titus Mutua Kangangi, PhD' },
      { role: 'Chairman', name: 'Mr. Augustus Munyoki Mulwa' },
    ]
  );

  assert.deepEqual(
    VMVO_SECTIONS.map((s) => s.title),
    ['Vision', 'Mission', 'Values', 'Objectives']
  );
});

test('Hon. Joseph Munyoki Nzioka real candidate dossier and portrait assets are complete', () => {
  const portraitFiles = [
    'public/assets/aistudio/joseph11_96a0adc7.jpeg',
    'public/assets/aistudio/joseph111_feb3af32.jpeg',
    'public/assets/aistudio/joseph1_b778e2ce.jpeg',
  ];
  for (const rel of portraitFiles) {
    assert.equal(existsSync(resolve(process.cwd(), rel)), true, `Missing asset: ${rel}`);
  }

  const seedText = readFileSync(resolve(process.cwd(), 'src/data/seedData.ts'), 'utf8');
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
  ];
  for (const fact of requiredFacts) {
    assert.equal(seedText.includes(fact), true, `Missing required candidate detail: ${fact}`);
  }
});

test('curated Ngwatano group photos are arranged cleanly with landscape dimensions and WebP + JPEG assets', () => {
  assert.equal(COMMUNITY_PHOTOS.length, 10);
  const groupPhotos = COMMUNITY_PHOTOS.filter((p) => p.category === 'Group Photos');
  assert.equal(groupPhotos.length, 4);
  assert.equal(groupPhotos[0].id, HERO_GROUP_PHOTO.id);
  for (const photo of groupPhotos) {
    assert.equal(photo.width > photo.height, true, `Expected landscape width > height for ${photo.id}`);
    assert.equal(
      existsSync(resolve(process.cwd(), 'public', photo.src.replace(/^\//, ''))),
      true,
      `Missing group WebP: ${photo.src}`
    );
    assert.equal(
      existsSync(resolve(process.cwd(), 'public', photo.fallbackSrc.replace(/^\//, ''))),
      true,
      `Missing group JPEG fallback: ${photo.fallbackSrc}`
    );
  }
});
