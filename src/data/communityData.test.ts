import test from 'node:test';
import assert from 'node:assert/strict';
import {
  COMMUNITY_LEADERSHIP,
  OFFICIAL_TAGLINE,
  VMVO_SECTIONS,
} from './communityLeadership.ts';
import {
  FEATURED_COMMUNITY_VIDEO,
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
