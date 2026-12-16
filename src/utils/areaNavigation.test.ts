import assert from 'node:assert/strict';
import test from 'node:test';
import type { Aspirant } from '../types/ngwatano';
import {
  buildDirectoryUrl,
  filterAspirantsList,
  getWardsToDisplay,
  hasDistinctHomeRoots,
  isValidConstituency,
  isValidWardForConstituency,
} from './areaNavigation';

const MOCK_ASPIRANTS: Aspirant[] = [
  {
    id: 'test-gov-1',
    slug: 'sample-gov',
    fullName: 'Hon. Joseph Munyoki Nzioka',
    seat: 'Governor',
    constituency: 'Countywide',
    partyOrCoalition: 'Independent',
    endorsedStatus: 'Official Flagbearer',
    featured: true,
    portraitUrl: '',
    tagline: 'Clean water and accountable county budgets.',
    bio: 'Serving communities across Kilifi.',
    messageToKilifi: 'Together we deliver.',
    manifestoPillars: [
      { id: 'p1', title: 'Clean Water', summary: 'Fix boreholes across Kilifi.' },
    ],
  },
  {
    id: 'test-mca-1',
    slug: 'sample-watamu',
    fullName: 'Faith Kavesu',
    seat: 'MCA',
    constituency: 'Kilifi North',
    ward: 'Watamu',
    partyOrCoalition: 'Independent',
    endorsedStatus: 'Community Candidate',
    featured: false,
    portraitUrl: '',
    tagline: 'Safe markets and reliable water kiosks in Watamu.',
    bio: 'Local trader leader in Watamu.',
    messageToKilifi: 'Listen first.',
    manifestoPillars: [
      { id: 'p2', title: 'Market Shades', summary: 'Build dry market stalls.' },
    ],
  },
];

test('validates constituency values cleanly', () => {
  assert.equal(isValidConstituency('Kilifi North'), true);
  assert.equal(isValidConstituency('Countywide'), true);
  assert.equal(isValidConstituency('All'), true);
  assert.equal(isValidConstituency('Mombasa'), false);
});

test('returns only 4 to 7 local wards when a specific constituency is chosen', () => {
  assert.deepEqual(getWardsToDisplay('All'), []);
  assert.deepEqual(getWardsToDisplay('Countywide'), []);
  const northWards = getWardsToDisplay('Kilifi North');
  assert.equal(northWards.includes('Watamu'), true);
  assert.equal(northWards.length, 7);
});

test('checks ward membership within selected constituency', () => {
  assert.equal(isValidWardForConstituency('Watamu', 'Kilifi North'), true);
  assert.equal(isValidWardForConstituency('Watamu', 'Malindi'), false);
  assert.equal(isValidWardForConstituency('All', 'Countywide'), true);
});

test('builds clean directory URLs with constituency, ward, seat, and query', () => {
  assert.equal(buildDirectoryUrl({}), '/aspirants');
  assert.equal(
    buildDirectoryUrl({ constituency: 'Kilifi North', ward: 'Watamu' }),
    '/aspirants?constituency=Kilifi+North&ward=Watamu'
  );
  assert.equal(
    buildDirectoryUrl({ constituency: 'Malindi', ward: 'Watamu' }),
    '/aspirants?constituency=Malindi'
  );
  assert.equal(
    buildDirectoryUrl({ query: 'Mariakani' }),
    '/aspirants?q=Mariakani'
  );
});

test('filters aspirants by ward, constituency, backed status, and search query', () => {
  const countywideOnly = filterAspirantsList(MOCK_ASPIRANTS, {
    seat: 'All',
    constituency: 'Countywide',
    ward: 'All',
    query: '',
  });
  assert.equal(countywideOnly.length, 1);
  assert.equal(countywideOnly[0]?.constituency, 'Countywide');

  const watamuOnly = filterAspirantsList(MOCK_ASPIRANTS, {
    seat: 'All',
    constituency: 'Kilifi North',
    ward: 'Watamu',
    query: '',
  });
  assert.equal(watamuOnly.length, 1);
  assert.equal(watamuOnly[0]?.ward, 'Watamu');

  const searchWater = filterAspirantsList(MOCK_ASPIRANTS, {
    seat: 'All',
    constituency: 'All',
    ward: 'All',
    query: 'boreholes',
  });
  assert.equal(searchWater.length, 1);

  const backedOnly = filterAspirantsList(MOCK_ASPIRANTS, {
    seat: 'All',
    constituency: 'All',
    ward: 'All',
    backedOnly: true,
    query: '',
  });
  assert.equal(backedOnly.length, 1);
  assert.equal(backedOnly[0]?.endorsedStatus, 'Official Flagbearer');
});

test('distinguishes countywide home roots from duplicated ward and constituency labels', () => {
  assert.equal(
    hasDistinctHomeRoots('Countywide', undefined, 'Mariakani, Kaloleni Sub-County'),
    true
  );
  assert.equal(
    hasDistinctHomeRoots(
      'Kilifi North',
      'Sokoni',
      'Sokoni Ward, Kilifi North Constituency'
    ),
    false
  );
  assert.equal(
    hasDistinctHomeRoots(
      'Magarini',
      'Sabaki',
      'Sabaki Ward, Magarini Constituency'
    ),
    false
  );
  assert.equal(hasDistinctHomeRoots('Countywide', undefined, ''), false);
});

