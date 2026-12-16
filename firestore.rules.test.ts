import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {
  BLUEPRINT_LIMITS,
  clampText,
  isValidAspirantSlug,
  isValidFirestoreId,
  sanitizeAnnouncement,
  sanitizeAspirantPayload,
  sanitizeCommitteePayload,
  sanitizeEventPayload,
  sanitizeInquiryPair,
  sanitizeMemberRegistration,
} from './src/services/firestoreValidation';
import type { Aspirant, CommunityEvent, CommitteeMember } from './src/types/ngwatano';

test('ID and slug validators enforce strict rules boundaries', () => {
  assert.equal(isValidFirestoreId('asp-sen-1'), true);
  assert.equal(isValidFirestoreId('mem_2026_01'), true);
  assert.equal(isValidFirestoreId(''), false);
  assert.equal(isValidFirestoreId('../admins/hack'), false);
  assert.equal(isValidFirestoreId('x'.repeat(BLUEPRINT_LIMITS.idMaxLength + 1)), false);

  assert.equal(isValidAspirantSlug('hon-joseph-munyoki-nzioka-senator'), true);
  assert.equal(isValidAspirantSlug('a'), false);
  assert.equal(isValidAspirantSlug('Bad_Slug!'), false);
});

test('sanitizeMemberRegistration rejects incomplete or forged payloads and clamps lengths', () => {
  const missingName = sanitizeMemberRegistration({
    fullName: 'A',
    phone: '0712345678',
    constituency: 'Malindi',
    ward: 'Malindi Town',
    interest: 'General Member',
  });
  assert.equal(missingName.ok, false);

  const badId = sanitizeMemberRegistration({
    id: '../../admins/evil',
    fullName: 'Catherine Mutheu',
    phone: '0712345678',
    constituency: 'Malindi',
    ward: 'Malindi Town',
    interest: 'General Member',
  });
  assert.equal(badId.ok, false);

  const valid = sanitizeMemberRegistration({
    fullName: '  Catherine Mutheu  ',
    phone: '0712345678',
    email: '',
    constituency: 'Malindi',
    ward: 'Malindi Town',
    interest: 'Ward Volunteer',
    notes: 'n'.repeat(1200),
  });
  assert.equal(valid.ok, true);
  if (valid.ok) {
    assert.equal(valid.data.fullName, 'Catherine Mutheu');
    assert.equal(valid.data.notes?.length, BLUEPRINT_LIMITS.notesMax);
    assert.equal('email' in valid.data, false);
  }
});

test('sanitizeInquiryPair enforces PII isolation and forces New status defaults cleanly', () => {
  const res = sanitizeInquiryPair({
    aspirantId: 'asp-sen-1',
    aspirantName: 'Hon. Joseph Munyoki Nzioka',
    inquiryType: 'Endorsement Note',
    senderName: 'Samuel Nzau',
    senderRole: 'Trader',
    senderPhone: '0722000111',
    senderEmail: 'samuel@example.com',
    senderWard: 'Shela',
    question: 'We back your clean water and market roads agenda.',
  });

  assert.equal(res.ok, true);
  if (res.ok) {
    const publicObj = res.data.publicInquiry as unknown as Record<string, unknown>;
    assert.equal('senderPhone' in publicObj, false);
    assert.equal('senderEmail' in publicObj, false);
    assert.equal(res.data.publicInquiry.coSignCount, 1);
    assert.equal(res.data.publicInquiry.status, 'New');
    assert.equal(res.data.contact.inquiryId, res.data.publicInquiry.id);
    assert.equal(res.data.contact.senderPhone, '0722000111');
    assert.equal(res.data.contact.senderEmail, 'samuel@example.com');
  }

  const questionRes = sanitizeInquiryPair({
    aspirantId: 'asp-sen-1',
    aspirantName: 'Hon. Joseph Munyoki Nzioka',
    inquiryType: 'Question',
    senderName: 'Grace Kalekye',
    senderRole: 'Should be ignored for Question',
    senderPhone: '0733111222',
    senderWard: 'Kakuyuni',
    question: 'What is the timeline for borehole repairs?',
  });

  assert.equal(questionRes.ok, true);
  if (questionRes.ok) {
    assert.equal(questionRes.data.publicInquiry.coSignCount, 0);
    assert.equal('senderRole' in questionRes.data.publicInquiry, false);
  }
});

test('sanitizeAspirantPayload, sanitizeEventPayload, sanitizeCommitteePayload, and sanitizeAnnouncement clamp oversize strings', () => {
  const asp: Aspirant = {
    id: 'asp-test-1',
    slug: 'Test Leader',
    fullName: 'Test Leader',
    seat: 'MP',
    constituency: 'Malindi',
    partyOrCoalition: 'Ngwatano Unity Slate',
    endorsedStatus: 'Endorsed',
    featured: false,
    tagline: 't'.repeat(500),
    bio: 'b'.repeat(9000),
    messageToKilifi: 'm'.repeat(2000),
    portraitUrl: 'https://example.com/p.jpg',
    manifestoPillars: Array.from({ length: 20 }, (_, i) => ({
      id: `p-${i}`,
      title: `Goal ${i}`,
      summary: 'Summary',
    })),
    videos: [],
    createdAt: '2026-12-14T00:00:00.000Z',
  };

  const cleanAsp = sanitizeAspirantPayload(asp);
  assert.equal(cleanAsp.ok, true);
  if (cleanAsp.ok) {
    assert.equal(cleanAsp.data.slug, 'test-leader');
    assert.equal(cleanAsp.data.tagline.length, BLUEPRINT_LIMITS.taglineMax);
    assert.equal(cleanAsp.data.bio.length, BLUEPRINT_LIMITS.bioMax);
    assert.equal(cleanAsp.data.manifestoPillars.length, BLUEPRINT_LIMITS.maxManifestoPillars);
  }

  const evt: CommunityEvent = {
    id: 'evt-1',
    title: 'Kilifi Town Hall',
    category: 'Baraza',
    date: '2026-12-19',
    endDate: '2026-12-10', // invalid before start -> stripped
    timeLabel: '10:00 A.M.',
    venue: 'Malindi Town Hall',
    constituency: 'Malindi',
    summary: 'Community delegates meeting.',
    featured: true,
    isMajorAnnouncement: false,
    status: 'Upcoming',
  };
  const cleanEvt = sanitizeEventPayload(evt);
  assert.equal(cleanEvt.ok, true);
  if (cleanEvt.ok) {
    assert.equal('endDate' in cleanEvt.data, false);
  }

  const badEvt = sanitizeEventPayload({ ...evt, date: '19/12/2026' });
  assert.equal(badEvt.ok, false);

  const com: CommitteeMember = {
    id: 'com-1',
    name: 'Mumo Mutua',
    role: 'Chair',
    category: 'Executive',
    chapter: 'Kilifi Countywide',
    responsibility: 'Coordinate ward chapters.',
  };
  const cleanCom = sanitizeCommitteePayload(com, 3.8);
  assert.equal(cleanCom.ok, true);
  if (cleanCom.ok) {
    assert.equal(cleanCom.data.order, 3);
  }

  const ann = sanitizeAnnouncement({
    enabled: true,
    text: clampText('Notice', 10),
    linkLabel: 'Open',
    linkTo: 'https://evil.example.com',
  });
  assert.equal(ann.ok, true);
  if (ann.ok) {
    assert.equal(ann.data.linkTo, '/events');
  }
});

test('firestore.rules enforces Eight-Pillar invariants against Dirty Dozen rules', () => {
  const rules = fs.readFileSync('firestore.rules', 'utf8');

  assert.match(rules, /match \/\{document=\*\*\} \{\s*allow read, write: if false;\s*\}/);
  assert.match(rules, /request\.auth\.token\.email_verified == true/);
  assert.match(rules, /request\.auth\.token\.email == 'kilifingwatano@gmail\.com'/);
  assert.doesNotMatch(rules, /evanoflorence307@gmail\.com/);
  assert.match(rules, /function isAdmin\(\) \{\s*return isBootstrappedAdmin\(\);\s*\}/);
  assert.match(rules, /match \/admins\/\{adminUid\} \{\s*allow read, write: if false;\s*\}/);
  assert.match(rules, /match \/members\/\{memberId\}[\s\S]*allow get: if isAdmin\(\)/);
  assert.match(rules, /match \/members\/\{memberId\}[\s\S]*allow list: if isAdmin\(\)/);
  assert.match(rules, /match \/inquiryContacts\/\{inquiryId\}[\s\S]*allow get: if isAdmin\(\)/);
  assert.match(rules, /match \/inquiryContacts\/\{inquiryId\}[\s\S]*allow list: if isAdmin\(\)/);
  assert.match(rules, /existsAfter\(\/databases\/\$\(database\)\/documents\/inquiryContacts\/\$\(inquiryId\)\)/);
  assert.match(rules, /existsAfter\(\/databases\/\$\(database\)\/documents\/inquiries\/\$\(inquiryId\)\)/);
  assert.match(rules, /getAfter\(\/databases\/\$\(database\)\/documents\/inquiryContacts\/\$\(inquiryId\)\)\.data\.aspirantId == incoming\(\)\.aspirantId/);
  assert.match(rules, /affectedKeys\(\)\.hasOnly\(\['coSignCount', 'updatedAt'\]\)/);
  assert.match(rules, /existing\(\)\.status in \['New', 'Reviewed'\]/);
  assert.match(rules, /coSignCount <= 50000/);
  assert.match(rules, /isSafeAssetOrHttpUrl/);
  assert.match(rules, /isValidEmailAddress/);
  assert.match(rules, /request\.query\.limit != null && request\.query\.limit <= 200/);
});

test('validators reject malformed optional emails and unsafe non-HTTP URLs', () => {
  const badEmailMember = sanitizeMemberRegistration({
    fullName: 'Catherine Mutheu',
    phone: '0712345678',
    email: 'not-an-email',
    constituency: 'Malindi',
    ward: 'Malindi Town',
    interest: 'General Member',
  });
  assert.equal(badEmailMember.ok, false);

  const badEmailInquiry = sanitizeInquiryPair({
    aspirantId: 'asp-sen-1',
    aspirantName: 'Hon. Joseph Munyoki Nzioka',
    inquiryType: 'Question',
    senderName: 'Grace Kalekye',
    senderPhone: '0733111222',
    senderEmail: 'invalid@bad',
    senderWard: 'Kakuyuni',
    question: 'What is the timeline for borehole repairs?',
  });
  assert.equal(badEmailInquiry.ok, false);

  const unsafeAsp = sanitizeAspirantPayload({
    id: 'asp-unsafe-1',
    slug: 'unsafe-test',
    fullName: 'Test Leader',
    seat: 'MP',
    constituency: 'Malindi',
    partyOrCoalition: 'Ngwatano Unity Slate',
    endorsedStatus: 'Endorsed',
    featured: false,
    tagline: 'Serving Kilifi',
    bio: 'Community record.',
    messageToKilifi: 'Working together.',
    portraitUrl: 'javascript:alert(1)',
    manifestoPillars: [],
    videos: [],
    createdAt: '2026-12-14T00:00:00.000Z',
  });
  assert.equal(unsafeAsp.ok, true);
  if (unsafeAsp.ok) {
    assert.equal(unsafeAsp.data.portraitUrl, '');
  }

  const cappedEndorsement = sanitizeInquiryPair({
    aspirantId: 'asp-sen-1',
    aspirantName: 'Hon. Joseph Munyoki Nzioka',
    inquiryType: 'Endorsement Note',
    senderName: 'Samuel Nzau',
    senderPhone: '0722000111',
    senderWard: 'Shela',
    question: 'Community support statement.',
    coSignCount: 999999,
  });
  assert.equal(cappedEndorsement.ok, true);
  if (cappedEndorsement.ok) {
    assert.equal(cappedEndorsement.data.publicInquiry.coSignCount, 50000);
  }
});
