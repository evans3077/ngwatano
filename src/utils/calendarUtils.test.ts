import assert from 'node:assert/strict';
import test from 'node:test';
import type { CommunityEvent } from '../types/ngwatano';
import { isEventPast, sortEventsForAgenda } from './calendarUtils';

const baseEvent: Omit<CommunityEvent, 'id' | 'date' | 'endDate' | 'status'> = {
  title: 'Community Baraza',
  category: 'Baraza',
  timeLabel: '10:00 A.M.',
  venue: 'Malindi Town Hall',
  constituency: 'Malindi',
  summary: 'Community coordination.',
  featured: false,
  isMajorAnnouncement: false,
};

test('isEventPast detects elapsed dates automatically even before admin marks Recap', () => {
  const pastByDate: CommunityEvent = {
    ...baseEvent,
    id: 'e1',
    date: '2026-12-10',
    status: 'Upcoming',
  };
  const ongoingMultiDay: CommunityEvent = {
    ...baseEvent,
    id: 'e2',
    date: '2026-12-14',
    endDate: '2026-12-18',
    status: 'Upcoming',
  };
  const markedRecapEarly: CommunityEvent = {
    ...baseEvent,
    id: 'e3',
    date: '2026-12-22',
    status: 'Recap',
  };

  assert.equal(isEventPast(pastByDate, '2026-12-16'), true);
  assert.equal(isEventPast(ongoingMultiDay, '2026-12-16'), false);
  assert.equal(isEventPast(markedRecapEarly, '2026-12-16'), true);
});

test('sortEventsForAgenda places elapsed dates in recaps and active dates in active', () => {
  const { active, recaps } = sortEventsForAgenda(
    [
      { ...baseEvent, id: 'past-1', date: '2026-12-01', status: 'Upcoming' },
      { ...baseEvent, id: 'future-1', date: '2026-12-25', status: 'Upcoming' },
      {
        ...baseEvent,
        id: 'major-1',
        date: '2026-12-28',
        isMajorAnnouncement: true,
        status: 'Upcoming',
      },
    ],
    '2026-12-16'
  );

  assert.deepEqual(
    active.map((e) => e.id),
    ['major-1', 'future-1']
  );
  assert.deepEqual(
    recaps.map((e) => e.id),
    ['past-1']
  );
});
