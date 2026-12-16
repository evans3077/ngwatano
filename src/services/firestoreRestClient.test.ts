import test from 'node:test';
import assert from 'node:assert/strict';
import {
  decodeFirestoreFields,
  decodeFirestoreValue,
  extractDocIdFromResourceName,
  fetchPublicDatabaseViaRest,
} from './firestoreRestClient';
import {
  buildPublicDatabaseSnapshot,
  LEGACY_DEMO_ASPIRANT_IDS,
} from './publicSnapshotNormalizer';

test('decodeFirestoreValue handles primitives, timestamps, arrays, and nested maps', () => {
  assert.equal(decodeFirestoreValue({ stringValue: 'Kilifi North' }), 'Kilifi North');
  assert.equal(decodeFirestoreValue({ booleanValue: true }), true);
  assert.equal(decodeFirestoreValue({ integerValue: '42' }), 42);
  assert.equal(decodeFirestoreValue({ doubleValue: 3.5 }), 3.5);
  assert.equal(
    decodeFirestoreValue({ timestampValue: '2026-12-16T08:00:00Z' }),
    '2026-12-16T08:00:00Z'
  );
  assert.equal(decodeFirestoreValue({ nullValue: null }), undefined);

  const decodedMap = decodeFirestoreFields({
    title: { stringValue: 'Clean Water' },
    videos: {
      arrayValue: {
        values: [
          {
            mapValue: {
              fields: {
                id: { stringValue: 'vid-1' },
                title: { stringValue: 'Launch Talk' },
              },
            },
          },
        ],
      },
    },
  });

  assert.deepEqual(decodedMap, {
    title: 'Clean Water',
    videos: [{ id: 'vid-1', title: 'Launch Talk' }],
  });
});

test('extractDocIdFromResourceName returns final segment cleanly', () => {
  assert.equal(
    extractDocIdFromResourceName(
      'projects/p/databases/d/documents/aspirants/asp-hon-1'
    ),
    'asp-hon-1'
  );
});

test('buildPublicDatabaseSnapshot falls back to seed catalog when cloud catalog is empty while preserving cloud announcement and inquiries', () => {
  const snap = buildPublicDatabaseSnapshot({
    announcementData: {
      enabled: true,
      text: 'Malindi Baraza this Saturday',
      linkLabel: 'See Events',
      linkTo: '/events',
    },
    aspirantsDocs: [],
    eventsDocs: [],
    committeeDocs: [],
    inquiriesDocs: [
      {
        id: 'inq-cloud-1',
        data: {
          aspirantId: 'asp-priscillah-kissangi',
          aspirantName: 'Hon. Priscillah Kissangi',
          inquiryType: 'Question',
          senderName: 'Mutua',
          senderWard: 'Sokoni',
          question: 'When is the next ward clinic?',
          status: 'New',
          createdAt: '2026-12-16T09:00:00Z',
        },
      },
    ],
  });

  assert.equal(snap.isCatalogSeeded, false);
  assert.equal(snap.database.announcement.enabled, true);
  assert.equal(snap.database.announcement.text, 'Malindi Baraza this Saturday');
  assert.ok(snap.database.aspirants.length > 0);
  assert.equal(snap.firestoreInquiryIds.has('inq-cloud-1'), true);
  assert.equal(snap.database.inquiries[0]?.id, 'inq-cloud-1');
});

test('buildPublicDatabaseSnapshot filters legacy demo IDs and merges missing seed aspirants when catalog is seeded', () => {
  const legacyId = Array.from(LEGACY_DEMO_ASPIRANT_IDS)[0];
  const snap = buildPublicDatabaseSnapshot({
    announcementData: null,
    aspirantsDocs: [
      {
        id: legacyId,
        data: {
          id: legacyId,
          slug: 'legacy-demo',
          fullName: 'Legacy Demo',
          seat: 'Governor',
          constituency: 'Countywide',
          tagline: 'Legacy',
          bio: 'Legacy',
          messageToKilifi: 'Legacy',
          portraitUrl: '',
          createdAt: '2026-01-01T00:00:00Z',
        },
      },
      {
        id: 'asp-custom-new',
        data: {
          id: 'asp-custom-new',
          slug: 'custom-leader',
          fullName: 'Custom Leader',
          seat: 'MP',
          constituency: 'Malindi',
          tagline: 'Fresh focus',
          bio: 'Bio text',
          messageToKilifi: 'Message text',
          portraitUrl: '',
          createdAt: '2026-12-16T10:00:00Z',
        },
      },
    ],
    eventsDocs: [],
    committeeDocs: [],
    inquiriesDocs: [],
  });

  assert.equal(snap.isCatalogSeeded, true);
  assert.equal(
    snap.database.aspirants.some((a) => a.id === legacyId),
    false
  );
  assert.equal(
    snap.database.aspirants.some((a) => a.id === 'asp-custom-new'),
    true
  );
  assert.equal(snap.database.aspirants[0]?.id, 'asp-custom-new');
});

test('fetchPublicDatabaseViaRest uses batchGet + runQuery with rule-compliant limits and parses response', async () => {
  const calls: Array<{ url: string; body: Record<string, unknown> }> = [];

  const mockFetch = (async (input: RequestInfo | URL, init?: RequestInit) => {
    const url = String(input);
    const body = JSON.parse(String(init?.body ?? '{}')) as Record<string, unknown>;
    calls.push({ url, body });

    if (url.endsWith(':batchGet')) {
      return new Response(
        JSON.stringify([
          {
            missing:
              'projects/p/databases/d/documents/settings/announcement',
          },
        ]),
        { status: 200 }
      );
    }

    const colId = (
      (body.structuredQuery as { from?: Array<{ collectionId?: string }> })
        ?.from?.[0]?.collectionId ?? ''
    );
    if (colId === 'events') {
      return new Response(
        JSON.stringify([
          {
            document: {
              name: 'projects/p/databases/d/documents/events/evt-cloud-1',
              fields: {
                title: { stringValue: 'Malindi Community Meeting' },
                category: { stringValue: 'Baraza' },
                date: { stringValue: '2026-12-22' },
                timeLabel: { stringValue: '10:00 A.M.' },
                venue: { stringValue: 'Barani Hall' },
                constituency: { stringValue: 'Malindi' },
                summary: { stringValue: 'Open consultation' },
                featured: { booleanValue: true },
                isMajorAnnouncement: { booleanValue: false },
                status: { stringValue: 'Upcoming' },
              },
            },
          },
        ]),
        { status: 200 }
      );
    }

    return new Response(JSON.stringify([{ readTime: '2026-12-16T00:00:00Z' }]), {
      status: 200,
    });
  }) as unknown as typeof fetch;

  const snap = await fetchPublicDatabaseViaRest(mockFetch);

  assert.equal(calls.length, 5);
  assert.equal(snap.isCatalogSeeded, true);
  assert.equal(snap.database.events.length, 1);
  assert.equal(snap.database.events[0]?.title, 'Malindi Community Meeting');

  const queryCalls = calls.filter((c) => c.url.endsWith(':runQuery'));
  assert.equal(queryCalls.length, 4);
  for (const call of queryCalls) {
    const sq = call.body.structuredQuery as {
      from: Array<{ collectionId: string }>;
      limit: number;
    };
    if (sq.from[0].collectionId === 'inquiries') {
      assert.ok(sq.limit <= 250 && sq.limit > 0);
    } else {
      assert.ok(sq.limit <= 200 && sq.limit > 0);
    }
  }
});

test('fetchPublicDatabaseViaRest throws cleanly when a collection query fails with 403/500', async () => {
  const failingFetch = (async (input: RequestInfo | URL) => {
    const url = String(input);
    if (url.endsWith(':batchGet')) {
      return new Response(JSON.stringify([]), { status: 200 });
    }
    return new Response('Forbidden', { status: 403 });
  }) as unknown as typeof fetch;

  await assert.rejects(
    () => fetchPublicDatabaseViaRest(failingFetch),
    /Cloud query failed/
  );
});
