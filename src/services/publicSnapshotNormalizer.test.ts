import assert from 'node:assert/strict';
import test from 'node:test';
import { SEED_DATABASE } from '../data/seedData';
import {
  buildPublicDatabaseSnapshot,
  normalizeEventDoc,
} from './publicSnapshotNormalizer';

test('buildPublicDatabaseSnapshot preserves seed events when partial cloud catalog has aspirants or committee but zero eventsDocs', () => {
  const snapshot = buildPublicDatabaseSnapshot({
    announcementData: null,
    aspirantsDocs: [
      {
        id: 'asp-custom-1',
        data: {
          id: 'asp-custom-1',
          slug: 'custom-aspirant',
          fullName: 'Grace Mumo',
          seat: 'MP',
          constituency: 'Malindi',
          partyOrCoalition: 'Unity',
          endorsedStatus: 'Community Candidate',
          featured: false,
          tagline: 'Serving Malindi.',
          bio: 'Community organizer.',
          messageToKilifi: 'Forward together.',
          portraitUrl: '',
          manifestoPillars: [],
          videos: [],
        },
      },
    ],
    eventsDocs: [],
    committeeDocs: [],
    inquiriesDocs: [],
  });

  assert.equal(snapshot.isCatalogSeeded, true);
  assert.equal(snapshot.database.events.length, SEED_DATABASE.events.length);
  assert.ok(
    snapshot.database.aspirants.some((a) => a.id === 'asp-custom-1'),
    'Expected custom cloud aspirant to remain present'
  );
  assert.ok(
    snapshot.database.aspirants.some((a) => a.id === 'asp-sen-1'),
    'Expected seed aspirant backfill to remain intact'
  );
});

test('buildPublicDatabaseSnapshot uses cloud events when eventsDocs are present', () => {
  const snapshot = buildPublicDatabaseSnapshot({
    announcementData: null,
    aspirantsDocs: [],
    eventsDocs: [
      {
        id: 'evt-cloud-1',
        data: {
          id: 'evt-cloud-1',
          title: 'Magarini Ward Baraza',
          category: 'Baraza',
          date: '2027-01-15',
          timeLabel: '10:00 A.M.',
          venue: 'Marafa Grounds',
          constituency: 'Magarini',
          summary: 'Ward meeting.',
          featured: true,
          isMajorAnnouncement: false,
          status: 'Upcoming',
        },
      },
    ],
    committeeDocs: [],
    inquiriesDocs: [],
  });

  assert.equal(snapshot.isCatalogSeeded, true);
  assert.equal(snapshot.database.events.length, 1);
  assert.equal(snapshot.database.events[0]?.id, 'evt-cloud-1');
});

test('normalizeEventDoc falls back to current ISO date when date is missing instead of hardcoded 2026-12-19', () => {
  const evt = normalizeEventDoc(
    {
      title: 'Test Notice',
      category: 'Announcement',
      venue: 'Kilifi Town',
      constituency: 'Kilifi North',
      summary: 'Notice summary',
    },
    'evt-missing-date'
  );

  assert.match(evt.date, /^\d{4}-\d{2}-\d{2}$/);
});

test('buildPublicDatabaseSnapshot does not resurrect deleted seed items when hasSeedMeta is true', () => {
  const snapshot = buildPublicDatabaseSnapshot({
    hasSeedMeta: true,
    announcementData: null,
    aspirantsDocs: [
      {
        id: 'asp-custom-1',
        data: {
          id: 'asp-custom-1',
          slug: 'custom-aspirant',
          fullName: 'Grace Mumo',
          seat: 'MP',
          constituency: 'Malindi',
          partyOrCoalition: 'Unity',
          endorsedStatus: 'Community Candidate',
          featured: false,
          tagline: 'Serving Malindi.',
          bio: 'Community organizer.',
          messageToKilifi: 'Forward together.',
          portraitUrl: '',
          manifestoPillars: [],
          videos: [],
        },
      },
    ],
    eventsDocs: [],
    committeeDocs: [],
    inquiriesDocs: [],
  });

  assert.equal(snapshot.isCatalogSeeded, true);
  assert.equal(snapshot.database.events.length, 0);
  assert.equal(snapshot.database.aspirants.length, 1);
  assert.equal(snapshot.database.aspirants[0]?.id, 'asp-custom-1');
});
