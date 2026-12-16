import type {
  Aspirant,
  AspirantInquiry,
  CommitteeMember,
  CommunityAnnouncement,
  CommunityEvent,
  MemberParticipationRole,
  MemberRegistration,
  SeatType,
} from '../types/ngwatano';

/**
 * Schema constants synced verbatim with firebase-blueprint.json & firestore.rules.
 */
export const BLUEPRINT_LIMITS = {
  idPattern: /^[a-zA-Z0-9_-]+$/,
  idMaxLength: 128,
  slugPattern: /^[a-z0-9-]+$/,
  slugMaxLength: 160,
  isoDatePattern: /^\d{4}-\d{2}-\d{2}$/,
  routePattern: /^\/[a-zA-Z0-9_\-/]*$/,
  emailPattern: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
  safeUrlPattern: /^(\/|https?:\/\/)/i,
  announcementTextMax: 280,
  announcementLinkLabelMax: 60,
  announcementLinkToMax: 120,
  fullNameMax: 140,
  memberNameMax: 120,
  phoneMax: 32,
  inquiryPhoneMax: 40,
  emailMax: 160,
  constituencyMax: 80,
  wardMax: 80,
  taglineMax: 280,
  bioMax: 6000,
  messageMax: 1200,
  urlMax: 500,
  notesMax: 500,
  questionMax: 1000,
  eventTitleMax: 180,
  eventSummaryMax: 1200,
  eventVenueMax: 160,
  committeeRoleMax: 120,
  committeeChapterMax: 100,
  committeeRespMax: 500,
  maxGalleryUrls: 10,
  maxCredentials: 15,
  maxManifestoPillars: 12,
  maxPolicyCommitments: 10,
  maxVideos: 20,
  maxCoSignCount: 50000,
} as const;

const VALID_SEATS: SeatType[] = [
  'Governor',
  'Senator',
  'Women Representative',
  'MP',
  'MCA',
];

const VALID_ENDORSED_STATUSES: Aspirant['endorsedStatus'][] = [
  'Official Flagbearer',
  'Endorsed',
  'Community Candidate',
  'Archived',
];

const VALID_EVENT_CATEGORIES: CommunityEvent['category'][] = [
  'Baraza',
  'Ceremony',
  'Mobilization',
  'Welfare',
  'Announcement',
];

const VALID_EVENT_STATUSES: CommunityEvent['status'][] = [
  'Upcoming',
  'Postponed / Updated',
  'Recap',
];

const VALID_MEMBER_ROLES: MemberParticipationRole[] = [
  'General Member',
  'Ward Volunteer',
  'Chama / Group Representative',
  'Event & Baraza Updates',
  'Volunteer Mobilizer',
  'Youth Wing',
  'Women League',
  'Elders Council',
];

const VALID_INQUIRY_STATUSES: AspirantInquiry['status'][] = [
  'New',
  'Reviewed',
  'Replied/Resolved',
];

export function isValidFirestoreId(id: string): boolean {
  return (
    typeof id === 'string' &&
    id.length >= 1 &&
    id.length <= BLUEPRINT_LIMITS.idMaxLength &&
    BLUEPRINT_LIMITS.idPattern.test(id)
  );
}

export function isValidAspirantSlug(slug: string): boolean {
  return (
    typeof slug === 'string' &&
    slug.length >= 2 &&
    slug.length <= BLUEPRINT_LIMITS.slugMaxLength &&
    BLUEPRINT_LIMITS.slugPattern.test(slug)
  );
}

export function clampText(value: string | undefined, maxLen: number): string {
  return (value ?? '').trim().slice(0, maxLen);
}

export function generateFirestoreId(prefix: string): string {
  const safePrefix = prefix.replace(/[^a-zA-Z0-9_-]/g, '') || 'rec';
  const rand = Math.random().toString(36).slice(2, 8);
  return `${safePrefix}-${Date.now()}-${rand}`.slice(
    0,
    BLUEPRINT_LIMITS.idMaxLength
  );
}

export interface ValidationResult<T> {
  ok: true;
  data: T;
}

export interface ValidationFailure {
  ok: false;
  error: string;
}

export function sanitizeAnnouncement(
  raw: CommunityAnnouncement
): ValidationResult<CommunityAnnouncement> | ValidationFailure {
  const text = clampText(raw.text, BLUEPRINT_LIMITS.announcementTextMax);
  const linkLabel = clampText(
    raw.linkLabel,
    BLUEPRINT_LIMITS.announcementLinkLabelMax
  );
  const candidateRoute = clampText(
    raw.linkTo,
    BLUEPRINT_LIMITS.announcementLinkToMax
  );
  const linkTo = BLUEPRINT_LIMITS.routePattern.test(candidateRoute)
    ? candidateRoute
    : '/events';

  return {
    ok: true,
    data: {
      enabled: Boolean(raw.enabled),
      text,
      linkLabel,
      linkTo,
    },
  };
}

export function sanitizeMemberRegistration(
  raw: Omit<MemberRegistration, 'id' | 'createdAt'> & { id?: string }
):
  | ValidationResult<Omit<MemberRegistration, 'createdAt'>>
  | ValidationFailure {
  const id = raw.id ?? generateFirestoreId('mem');
  if (!isValidFirestoreId(id)) {
    return { ok: false, error: 'Invalid registration ID.' };
  }

  const fullName = clampText(raw.fullName, BLUEPRINT_LIMITS.memberNameMax);
  const phone = clampText(raw.phone, BLUEPRINT_LIMITS.phoneMax);
  const email = raw.email ? clampText(raw.email, BLUEPRINT_LIMITS.emailMax) : undefined;
  const constituency = clampText(
    raw.constituency,
    BLUEPRINT_LIMITS.constituencyMax
  );
  const ward = clampText(raw.ward, BLUEPRINT_LIMITS.wardMax);
  const notes = raw.notes ? clampText(raw.notes, BLUEPRINT_LIMITS.notesMax) : undefined;

  if (fullName.length < 2) {
    return { ok: false, error: 'Please enter your full name (at least 2 letters).' };
  }
  if (phone.length < 7) {
    return { ok: false, error: 'Please enter a valid mobile phone number.' };
  }
  if (constituency.length < 2 || ward.length < 2) {
    return { ok: false, error: 'Please choose your Kilifi constituency and ward.' };
  }
  if (email && !BLUEPRINT_LIMITS.emailPattern.test(email)) {
    return {
      ok: false,
      error: 'Please enter a valid email address or leave email blank.',
    };
  }
  if (!VALID_MEMBER_ROLES.includes(raw.interest)) {
    return { ok: false, error: 'Please choose a valid participation role.' };
  }

  const clean: Omit<MemberRegistration, 'createdAt'> = {
    id,
    fullName,
    phone,
    constituency,
    ward,
    interest: raw.interest,
    ...(email ? { email } : {}),
    ...(notes ? { notes } : {}),
  };

  return { ok: true, data: clean };
}

export interface SanitizedPublicInquiry {
  id: string;
  aspirantId: string;
  aspirantName: string;
  inquiryType: 'Question' | 'Endorsement Note';
  senderName: string;
  senderRole?: string;
  senderWard: string;
  question: string;
  coSignCount: number;
  status: AspirantInquiry['status'];
}

export interface SanitizedInquiryContact {
  inquiryId: string;
  aspirantId: string;
  senderName: string;
  senderPhone: string;
  senderEmail?: string;
}

export function sanitizeInquiryPair(
  raw: Omit<AspirantInquiry, 'id' | 'status' | 'createdAt'> & {
    id?: string;
    status?: AspirantInquiry['status'];
  }
):
  | ValidationResult<{
      publicInquiry: SanitizedPublicInquiry;
      contact: SanitizedInquiryContact;
    }>
  | ValidationFailure {
  const id = raw.id ?? generateFirestoreId('inq');
  if (!isValidFirestoreId(id) || !isValidFirestoreId(raw.aspirantId)) {
    return { ok: false, error: 'Invalid inquiry reference ID.' };
  }

  const inquiryType: 'Question' | 'Endorsement Note' =
    raw.inquiryType === 'Endorsement Note' ? 'Endorsement Note' : 'Question';
  const aspirantName = clampText(raw.aspirantName, BLUEPRINT_LIMITS.fullNameMax);
  const senderName = clampText(raw.senderName, BLUEPRINT_LIMITS.memberNameMax);
  const senderRole =
    inquiryType === 'Endorsement Note' && raw.senderRole
      ? clampText(raw.senderRole, BLUEPRINT_LIMITS.committeeRoleMax)
      : undefined;
  const senderWard = clampText(raw.senderWard, BLUEPRINT_LIMITS.wardMax);
  const question = clampText(raw.question, BLUEPRINT_LIMITS.questionMax);
  const senderPhone = clampText(
    raw.senderPhone || 'Not provided',
    BLUEPRINT_LIMITS.inquiryPhoneMax
  );
  const senderEmail = raw.senderEmail
    ? clampText(raw.senderEmail, BLUEPRINT_LIMITS.emailMax)
    : undefined;

  if (senderName.length < 2) {
    return { ok: false, error: 'Please enter your full name.' };
  }
  if (senderWard.length < 2) {
    return { ok: false, error: 'Please select your Kilifi ward.' };
  }
  if (question.length < 3) {
    return { ok: false, error: 'Please write at least a short sentence in your message.' };
  }
  if (senderPhone.length < 4 && !senderEmail) {
    return { ok: false, error: 'Please include a phone number or email address.' };
  }
  if (senderEmail && !BLUEPRINT_LIMITS.emailPattern.test(senderEmail)) {
    return {
      ok: false,
      error: 'Please enter a valid email address or leave email blank.',
    };
  }

  const status =
    raw.status && VALID_INQUIRY_STATUSES.includes(raw.status)
      ? raw.status
      : 'New';

  const coSignCount =
    typeof raw.coSignCount === 'number' && Number.isInteger(raw.coSignCount)
      ? Math.max(0, Math.min(BLUEPRINT_LIMITS.maxCoSignCount, raw.coSignCount))
      : inquiryType === 'Endorsement Note'
      ? 1
      : 0;

  return {
    ok: true,
    data: {
      publicInquiry: {
        id,
        aspirantId: raw.aspirantId,
        aspirantName: aspirantName.length >= 2 ? aspirantName : 'Candidate',
        inquiryType,
        senderName,
        senderWard,
        question,
        coSignCount,
        status,
        ...(senderRole ? { senderRole } : {}),
      },
      contact: {
        inquiryId: id,
        aspirantId: raw.aspirantId,
        senderName,
        senderPhone: senderPhone.length >= 4 ? senderPhone : 'Email provided',
        ...(senderEmail ? { senderEmail } : {}),
      },
    },
  };
}

export function sanitizeAspirantPayload(
  raw: Aspirant
): ValidationResult<Omit<Aspirant, 'createdAt'>> | ValidationFailure {
  if (!isValidFirestoreId(raw.id)) {
    return { ok: false, error: 'Invalid candidate document ID.' };
  }

  const rawSlug = (raw.slug || raw.fullName)
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-');
  const slug = rawSlug.slice(0, BLUEPRINT_LIMITS.slugMaxLength);
  if (!isValidAspirantSlug(slug)) {
    return { ok: false, error: 'Candidate URL slug must contain lowercase letters or numbers.' };
  }

  const fullName = clampText(raw.fullName, BLUEPRINT_LIMITS.fullNameMax);
  const tagline = clampText(raw.tagline, BLUEPRINT_LIMITS.taglineMax);
  const bio = clampText(raw.bio, BLUEPRINT_LIMITS.bioMax);
  const messageToKilifi = clampText(raw.messageToKilifi, BLUEPRINT_LIMITS.messageMax);

  if (fullName.length < 2 || tagline.length < 2) {
    return { ok: false, error: 'Candidate name and tagline are required.' };
  }

  const seat = VALID_SEATS.includes(raw.seat) ? raw.seat : 'MP';
  const endorsedStatus = VALID_ENDORSED_STATUSES.includes(raw.endorsedStatus)
    ? raw.endorsedStatus
    : 'Community Candidate';

  const clean: Omit<Aspirant, 'createdAt'> = {
    id: raw.id,
    slug,
    fullName,
    seat,
    constituency:
      clampText(raw.constituency, BLUEPRINT_LIMITS.constituencyMax) ||
      'Countywide',
    partyOrCoalition: clampText(raw.partyOrCoalition, 140) || 'Ngwatano Unity Slate',
    endorsedStatus,
    featured: Boolean(raw.featured),
    tagline,
    bio: bio.length >= 2 ? bio : `${fullName} serves Kilifi County residents.`,
    messageToKilifi:
      messageToKilifi.length >= 2
        ? messageToKilifi
        : 'Working together for Kilifi County.',
    portraitUrl: (() => {
      const candidate = clampText(raw.portraitUrl, BLUEPRINT_LIMITS.urlMax);
      return !candidate || BLUEPRINT_LIMITS.safeUrlPattern.test(candidate)
        ? candidate
        : '';
    })(),
    manifestoPillars: (raw.manifestoPillars ?? [])
      .slice(0, BLUEPRINT_LIMITS.maxManifestoPillars)
      .map((p, idx) => ({
        id: clampText(p.id, 64) || `pil-${idx}`,
        title: clampText(p.title, 140) || 'Community Priority',
        summary: clampText(p.summary, 400) || 'Key local priority.',
      })),
    videos: (raw.videos ?? [])
      .slice(0, BLUEPRINT_LIMITS.maxVideos)
      .map((v, idx) => ({
        id: clampText(v.id, 64) || `vid-${idx}`,
        title: clampText(v.title, 180) || 'Community Talk',
        url: clampText(v.url, BLUEPRINT_LIMITS.urlMax),
        publishedAt: clampText(v.publishedAt, 32) || new Date().toISOString().slice(0, 10),
        ...(v.duration ? { duration: clampText(v.duration, 24) } : {}),
        ...(v.description ? { description: clampText(v.description, 400) } : {}),
        ...(v.thumbnailUrl
          ? { thumbnailUrl: clampText(v.thumbnailUrl, BLUEPRINT_LIMITS.urlMax) }
          : {}),
      })),
    ...(raw.ward ? { ward: clampText(raw.ward, BLUEPRINT_LIMITS.wardMax) } : {}),
    ...(raw.homeRoots ? { homeRoots: clampText(raw.homeRoots, 160) } : {}),
    ...(raw.galleryUrls && raw.galleryUrls.length > 0
      ? {
          galleryUrls: raw.galleryUrls
            .map((u) => clampText(u, BLUEPRINT_LIMITS.urlMax))
            .filter(Boolean)
            .slice(0, BLUEPRINT_LIMITS.maxGalleryUrls),
        }
      : {}),
    ...(raw.credentials && raw.credentials.length > 0
      ? {
          credentials: raw.credentials
            .slice(0, BLUEPRINT_LIMITS.maxCredentials)
            .map((c) => ({
              label: clampText(c.label, 80),
              value: clampText(c.value, 300),
            })),
        }
      : {}),
    ...(raw.whatsappNumber
      ? { whatsappNumber: clampText(raw.whatsappNumber, BLUEPRINT_LIMITS.phoneMax) }
      : {}),
    ...(raw.policyCommitments && raw.policyCommitments.length > 0
      ? {
          policyCommitments: raw.policyCommitments
            .slice(0, BLUEPRINT_LIMITS.maxPolicyCommitments)
            .map((c) => ({
              domainId: c.domainId,
              level: c.level,
              pledge: clampText(c.pledge, 400),
              wardScope: clampText(c.wardScope, 160),
              deliveryMechanism: clampText(c.deliveryMechanism, 160),
            })),
        }
      : {}),
  };

  return { ok: true, data: clean };
}

export function sanitizeEventPayload(
  raw: CommunityEvent
): ValidationResult<CommunityEvent> | ValidationFailure {
  if (!isValidFirestoreId(raw.id)) {
    return { ok: false, error: 'Invalid event ID.' };
  }
  const title = clampText(raw.title, BLUEPRINT_LIMITS.eventTitleMax);
  const venue = clampText(raw.venue, BLUEPRINT_LIMITS.eventVenueMax);
  const summary = clampText(raw.summary, BLUEPRINT_LIMITS.eventSummaryMax);
  const date = clampText(raw.date, 10);

  if (title.length < 2 || venue.length < 2 || summary.length < 2) {
    return { ok: false, error: 'Event title, venue, and description are required.' };
  }
  if (!BLUEPRINT_LIMITS.isoDatePattern.test(date)) {
    return { ok: false, error: 'Event date must follow YYYY-MM-DD format.' };
  }

  const cleanEnd =
    raw.endDate &&
    BLUEPRINT_LIMITS.isoDatePattern.test(raw.endDate.trim()) &&
    raw.endDate.trim() >= date
      ? raw.endDate.trim()
      : undefined;

  const clean: CommunityEvent = {
    id: raw.id,
    title,
    category: VALID_EVENT_CATEGORIES.includes(raw.category)
      ? raw.category
      : 'Baraza',
    date,
    timeLabel: clampText(raw.timeLabel, 40) || '10:00 A.M.',
    venue,
    constituency:
      clampText(raw.constituency, BLUEPRINT_LIMITS.constituencyMax) ||
      'Countywide',
    summary,
    featured: Boolean(raw.featured),
    isMajorAnnouncement: Boolean(raw.isMajorAnnouncement),
    status: VALID_EVENT_STATUSES.includes(raw.status) ? raw.status : 'Upcoming',
    ...(cleanEnd ? { endDate: cleanEnd } : {}),
    ...(raw.ward ? { ward: clampText(raw.ward, BLUEPRINT_LIMITS.wardMax) } : {}),
    ...(raw.chairpersonOrHost
      ? { chairpersonOrHost: clampText(raw.chairpersonOrHost, 140) }
      : {}),
    ...(raw.posterUrl &&
    BLUEPRINT_LIMITS.safeUrlPattern.test(clampText(raw.posterUrl, BLUEPRINT_LIMITS.urlMax))
      ? { posterUrl: clampText(raw.posterUrl, BLUEPRINT_LIMITS.urlMax) }
      : {}),
  };

  return { ok: true, data: clean };
}

export function sanitizeCommitteePayload(
  raw: CommitteeMember,
  order: number
): ValidationResult<CommitteeMember & { order: number }> | ValidationFailure {
  if (!isValidFirestoreId(raw.id)) {
    return { ok: false, error: 'Invalid committee member ID.' };
  }
  const name = clampText(raw.name, BLUEPRINT_LIMITS.memberNameMax);
  const role = clampText(raw.role, BLUEPRINT_LIMITS.committeeRoleMax);
  const chapter = clampText(raw.chapter, BLUEPRINT_LIMITS.committeeChapterMax);
  const responsibility = clampText(
    raw.responsibility,
    BLUEPRINT_LIMITS.committeeRespMax
  );

  if (name.length < 2 || role.length < 2) {
    return { ok: false, error: 'Leader name and role are required.' };
  }

  const category: CommitteeMember['category'] =
    raw.category === 'Constituency & Ward Coordinators'
      ? 'Constituency & Ward Coordinators'
      : 'Executive';

  const clean: CommitteeMember & { order: number } = {
    id: raw.id,
    name,
    role,
    category,
    chapter: chapter.length >= 2 ? chapter : 'Kilifi Countywide',
    responsibility:
      responsibility.length >= 2
        ? responsibility
        : 'Supports Ngwatano community coordination across Kilifi County.',
    order: Math.max(0, Math.min(1000, Math.trunc(order))),
    ...(raw.contact ? { contact: clampText(raw.contact, 40) } : {}),
  };

  return { ok: true, data: clean };
}
