import type {
  AlignmentLevel,
  Aspirant,
  AspirantInquiry,
  CampaignVideo,
  CommitteeMember,
  CommunityAnnouncement,
  CommunityEvent,
  MemberParticipationRole,
  MemberRegistration,
  PolicyDomainId,
  SeatType,
} from '../types/ngwatano.ts';

/**
 * Shared validation constants and sanitizers used by both the frontend
 * and the Express/MySQL API layer.
 */
export const VALIDATION_LIMITS = {
  idPattern: /^[a-zA-Z0-9_-]+$/,
  idMaxLength: 128,
  slugPattern: /^[a-z0-9-]+$/,
  slugMaxLength: 160,
  isoDatePattern: /^\d{4}-\d{2}-\d{2}$/,
  routePattern: /^\/(?!\/)[a-zA-Z0-9_\-/]*$/,
  emailPattern: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
  safeUrlPattern: /^(\/(?!\/)|https?:\/\/)/i,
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
  minPasscodeLength: 8,
  maxPasscodeLength: 128,
} as const;

export const VALID_SEATS: SeatType[] = [
  'Governor',
  'Senator',
  'Women Representative',
  'MP',
  'MCA',
];

export const VALID_ENDORSED_STATUSES: Aspirant['endorsedStatus'][] = [
  'Official Flagbearer',
  'Endorsed',
  'Community Candidate',
  'Archived',
];

export const VALID_EVENT_CATEGORIES: CommunityEvent['category'][] = [
  'Baraza',
  'Ceremony',
  'Mobilization',
  'Welfare',
  'Announcement',
];

export const VALID_EVENT_STATUSES: CommunityEvent['status'][] = [
  'Upcoming',
  'Postponed / Updated',
  'Recap',
];

export const VALID_MEMBER_ROLES: MemberParticipationRole[] = [
  'General Member',
  'Ward Volunteer',
  'Chama / Group Representative',
  'Event & Baraza Updates',
  'Volunteer Mobilizer',
  'Youth Wing',
  'Women League',
  'Elders Council',
];

export const VALID_INQUIRY_STATUSES: AspirantInquiry['status'][] = [
  'New',
  'Reviewed',
  'Replied/Resolved',
];

const VALID_POLICY_DOMAINS: PolicyDomainId[] = [
  'water',
  'bursaries',
  'enterprise',
  'health_land',
  'accountability',
];

const VALID_ALIGNMENT_LEVELS: AlignmentLevel[] = [
  'Primary Mandate',
  'Active Backing',
  'Oversight & Advocacy',
];

export function isValidRecordId(id: unknown): id is string {
  return (
    typeof id === 'string' &&
    id.length >= 1 &&
    id.length <= VALIDATION_LIMITS.idMaxLength &&
    VALIDATION_LIMITS.idPattern.test(id)
  );
}

export function isValidAspirantSlug(slug: unknown): slug is string {
  return (
    typeof slug === 'string' &&
    slug.length >= 2 &&
    slug.length <= VALIDATION_LIMITS.slugMaxLength &&
    VALIDATION_LIMITS.slugPattern.test(slug)
  );
}

export function isValidInquiryStatus(
  status: unknown
): status is AspirantInquiry['status'] {
  return (
    typeof status === 'string' &&
    VALID_INQUIRY_STATUSES.includes(status as AspirantInquiry['status'])
  );
}

export function clampText(value: unknown, maxLen: number): string {
  if (typeof value !== 'string') return '';
  return value.trim().slice(0, maxLen);
}

export function sanitizeSafeUrl(value: unknown, maxLen = VALIDATION_LIMITS.urlMax): string {
  const candidate = clampText(value, maxLen);
  if (!candidate) return '';
  return VALIDATION_LIMITS.safeUrlPattern.test(candidate) ? candidate : '';
}

export function generateRecordId(prefix: string): string {
  const safePrefix = prefix.replace(/[^a-zA-Z0-9_-]/g, '') || 'rec';
  const rand =
    typeof globalThis.crypto !== 'undefined' &&
    typeof globalThis.crypto.randomUUID === 'function'
      ? globalThis.crypto.randomUUID().replace(/-/g, '').slice(0, 12)
      : Math.random().toString(36).slice(2, 10);
  return `${safePrefix}-${Date.now()}-${rand}`.slice(
    0,
    VALIDATION_LIMITS.idMaxLength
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

function asRecord(value: unknown): Record<string, unknown> {
  return value && typeof value === 'object' && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : {};
}

export function sanitizeAnnouncement(
  rawInput: unknown
): ValidationResult<CommunityAnnouncement> | ValidationFailure {
  const raw = asRecord(rawInput);
  const text = clampText(raw.text, VALIDATION_LIMITS.announcementTextMax);
  const linkLabel = clampText(
    raw.linkLabel,
    VALIDATION_LIMITS.announcementLinkLabelMax
  );
  const candidateRoute = clampText(
    raw.linkTo,
    VALIDATION_LIMITS.announcementLinkToMax
  );
  const linkTo = VALIDATION_LIMITS.routePattern.test(candidateRoute)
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
  rawInput: unknown
):
  | ValidationResult<Omit<MemberRegistration, 'createdAt'>>
  | ValidationFailure {
  const raw = asRecord(rawInput);
  const id =
    typeof raw.id === 'string' && raw.id.trim()
      ? raw.id.trim()
      : generateRecordId('mem');
  if (!isValidRecordId(id)) {
    return { ok: false, error: 'Invalid registration ID.' };
  }

  const fullName = clampText(raw.fullName, VALIDATION_LIMITS.memberNameMax);
  const phone = clampText(raw.phone, VALIDATION_LIMITS.phoneMax);
  const email = raw.email ? clampText(raw.email, VALIDATION_LIMITS.emailMax) : undefined;
  const constituency = clampText(
    raw.constituency,
    VALIDATION_LIMITS.constituencyMax
  );
  const ward = clampText(raw.ward, VALIDATION_LIMITS.wardMax);
  const notes = raw.notes ? clampText(raw.notes, VALIDATION_LIMITS.notesMax) : undefined;
  const interest = raw.interest as MemberParticipationRole;

  if (fullName.length < 2) {
    return { ok: false, error: 'Please enter your full name (at least 2 letters).' };
  }
  if (phone.replace(/\D/g, '').length < 7) {
    return { ok: false, error: 'Please enter a valid mobile phone number.' };
  }
  if (constituency.length < 2 || ward.length < 2) {
    return { ok: false, error: 'Please choose your Kilifi constituency and ward.' };
  }
  if (email && !VALIDATION_LIMITS.emailPattern.test(email)) {
    return {
      ok: false,
      error: 'Please enter a valid email address or leave email blank.',
    };
  }
  if (!VALID_MEMBER_ROLES.includes(interest)) {
    return { ok: false, error: 'Please choose a valid participation role.' };
  }

  return {
    ok: true,
    data: {
      id,
      fullName,
      phone,
      constituency,
      ward,
      interest,
      ...(email ? { email } : {}),
      ...(notes ? { notes } : {}),
    },
  };
}

export function sanitizeInquiryPayload(
  rawInput: unknown,
  options: { allowStatusOverride?: boolean } = {}
): ValidationResult<Omit<AspirantInquiry, 'createdAt'>> | ValidationFailure {
  const raw = asRecord(rawInput);
  const id =
    typeof raw.id === 'string' && raw.id.trim()
      ? raw.id.trim()
      : generateRecordId('inq');
  if (!isValidRecordId(id) || !isValidRecordId(raw.aspirantId)) {
    return { ok: false, error: 'Invalid inquiry reference ID.' };
  }

  const inquiryType: 'Question' | 'Endorsement Note' =
    raw.inquiryType === 'Endorsement Note' ? 'Endorsement Note' : 'Question';
  const aspirantName = clampText(raw.aspirantName, VALIDATION_LIMITS.fullNameMax);
  const senderName = clampText(raw.senderName, VALIDATION_LIMITS.memberNameMax);
  const senderRole =
    inquiryType === 'Endorsement Note' && raw.senderRole
      ? clampText(raw.senderRole, VALIDATION_LIMITS.committeeRoleMax)
      : undefined;
  const senderWard = clampText(raw.senderWard, VALIDATION_LIMITS.wardMax);
  const question = clampText(raw.question, VALIDATION_LIMITS.questionMax);
  const rawPhone = clampText(raw.senderPhone, VALIDATION_LIMITS.inquiryPhoneMax);
  const senderEmail = raw.senderEmail
    ? clampText(raw.senderEmail, VALIDATION_LIMITS.emailMax)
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
  if (rawPhone.length < 4 && !senderEmail) {
    return { ok: false, error: 'Please include a phone number or email address.' };
  }
  if (senderEmail && !VALIDATION_LIMITS.emailPattern.test(senderEmail)) {
    return {
      ok: false,
      error: 'Please enter a valid email address or leave email blank.',
    };
  }

  const status: AspirantInquiry['status'] =
    options.allowStatusOverride && isValidInquiryStatus(raw.status)
      ? raw.status
      : 'New';

  const coSignCount =
    options.allowStatusOverride &&
    typeof raw.coSignCount === 'number' &&
    Number.isInteger(raw.coSignCount)
      ? Math.max(0, Math.min(VALIDATION_LIMITS.maxCoSignCount, raw.coSignCount))
      : inquiryType === 'Endorsement Note'
      ? 1
      : 0;

  return {
    ok: true,
    data: {
      id,
      aspirantId: raw.aspirantId,
      aspirantName: aspirantName.length >= 2 ? aspirantName : 'Candidate',
      inquiryType,
      senderName,
      senderPhone: rawPhone.length >= 4 ? rawPhone : 'Email provided',
      senderWard,
      question,
      coSignCount,
      status,
      ...(senderRole ? { senderRole } : {}),
      ...(senderEmail ? { senderEmail } : {}),
    },
  };
}

export function sanitizeVideoPayload(
  rawInput: unknown
): ValidationResult<CampaignVideo> | ValidationFailure {
  const raw = asRecord(rawInput);
  const id =
    typeof raw.id === 'string' && raw.id.trim()
      ? raw.id.trim()
      : generateRecordId('vid');
  if (!isValidRecordId(id)) {
    return { ok: false, error: 'Invalid video ID.' };
  }
  const title = clampText(raw.title, 180);
  const url = sanitizeSafeUrl(raw.url);
  if (title.length < 2) {
    return { ok: false, error: 'Video title is required.' };
  }
  if (!url) {
    return { ok: false, error: 'Please provide a valid video URL starting with https:// or /.' };
  }
  const publishedAt =
    clampText(raw.publishedAt, 32) || new Date().toISOString().slice(0, 10);
  const duration = clampText(raw.duration, 24) || undefined;
  const description = clampText(raw.description, 400) || undefined;
  const thumbnailUrl = sanitizeSafeUrl(raw.thumbnailUrl) || undefined;

  return {
    ok: true,
    data: {
      id,
      title,
      url,
      publishedAt,
      ...(duration ? { duration } : {}),
      ...(description ? { description } : {}),
      ...(thumbnailUrl ? { thumbnailUrl } : {}),
    },
  };
}

export function sanitizeAspirantPayload(
  rawInput: unknown
): ValidationResult<Omit<Aspirant, 'createdAt'>> | ValidationFailure {
  const raw = asRecord(rawInput);
  const id =
    typeof raw.id === 'string' && raw.id.trim()
      ? raw.id.trim()
      : generateRecordId('asp');
  if (!isValidRecordId(id)) {
    return { ok: false, error: 'Invalid candidate ID.' };
  }

  const fullName = clampText(raw.fullName, VALIDATION_LIMITS.fullNameMax);
  const slugSource = clampText(raw.slug, VALIDATION_LIMITS.slugMaxLength) || fullName;
  const slug = slugSource
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, VALIDATION_LIMITS.slugMaxLength);

  if (!isValidAspirantSlug(slug)) {
    return {
      ok: false,
      error: 'Candidate URL slug must contain lowercase letters or numbers.',
    };
  }

  const tagline = clampText(raw.tagline, VALIDATION_LIMITS.taglineMax);
  const bio = clampText(raw.bio, VALIDATION_LIMITS.bioMax);
  const messageToKilifi = clampText(raw.messageToKilifi, VALIDATION_LIMITS.messageMax);

  if (fullName.length < 2 || tagline.length < 2) {
    return { ok: false, error: 'Candidate name and tagline are required.' };
  }

  const seat = VALID_SEATS.includes(raw.seat as SeatType)
    ? (raw.seat as SeatType)
    : 'MP';
  const endorsedStatus = VALID_ENDORSED_STATUSES.includes(
    raw.endorsedStatus as Aspirant['endorsedStatus']
  )
    ? (raw.endorsedStatus as Aspirant['endorsedStatus'])
    : 'Community Candidate';

  const rawPillars = Array.isArray(raw.manifestoPillars)
    ? raw.manifestoPillars
    : [];
  const manifestoPillars = rawPillars
    .slice(0, VALIDATION_LIMITS.maxManifestoPillars)
    .map((item, idx) => {
      const p = asRecord(item);
      return {
        id: clampText(p.id, 64) || `pil-${idx}`,
        title: clampText(p.title, 140) || 'Community Priority',
        summary: clampText(p.summary, 400) || 'Key local priority.',
      };
    });

  const rawVideos = Array.isArray(raw.videos) ? raw.videos : [];
  const videos: CampaignVideo[] = [];
  for (const item of rawVideos.slice(0, VALIDATION_LIMITS.maxVideos)) {
    const res = sanitizeVideoPayload(item);
    if (res.ok) {
      videos.push(res.data);
    }
  }

  const rawGallery = Array.isArray(raw.galleryUrls) ? raw.galleryUrls : [];
  const galleryUrls = rawGallery
    .map((u) => sanitizeSafeUrl(u))
    .filter(Boolean)
    .slice(0, VALIDATION_LIMITS.maxGalleryUrls);

  const rawCredentials = Array.isArray(raw.credentials) ? raw.credentials : [];
  const credentials = rawCredentials
    .slice(0, VALIDATION_LIMITS.maxCredentials)
    .map((item) => {
      const c = asRecord(item);
      return {
        label: clampText(c.label, 80),
        value: clampText(c.value, 300),
      };
    })
    .filter((c) => c.label || c.value);

  const rawCommitments = Array.isArray(raw.policyCommitments)
    ? raw.policyCommitments
    : [];
  const policyCommitments = rawCommitments
    .slice(0, VALIDATION_LIMITS.maxPolicyCommitments)
    .map((item) => {
      const c = asRecord(item);
      const domainId = VALID_POLICY_DOMAINS.includes(c.domainId as PolicyDomainId)
        ? (c.domainId as PolicyDomainId)
        : null;
      const level = VALID_ALIGNMENT_LEVELS.includes(c.level as AlignmentLevel)
        ? (c.level as AlignmentLevel)
        : null;
      if (!domainId || !level) return null;
      return {
        domainId,
        level,
        pledge: clampText(c.pledge, 400),
        wardScope: clampText(c.wardScope, 160),
        deliveryMechanism: clampText(c.deliveryMechanism, 160),
      };
    })
    .filter((item): item is NonNullable<typeof item> => item !== null);

  const ward = clampText(raw.ward, VALIDATION_LIMITS.wardMax) || undefined;
  const homeRoots = clampText(raw.homeRoots, 160) || undefined;
  const phone = clampText(raw.phone, VALIDATION_LIMITS.phoneMax) || undefined;
  const whatsappNumber =
    clampText(raw.whatsappNumber, VALIDATION_LIMITS.phoneMax) || undefined;

  return {
    ok: true,
    data: {
      id,
      slug,
      fullName,
      seat,
      constituency:
        clampText(raw.constituency, VALIDATION_LIMITS.constituencyMax) ||
        'Countywide',
      partyOrCoalition:
        clampText(raw.partyOrCoalition, 140) || 'Ngwatano Unity Slate',
      endorsedStatus,
      featured: Boolean(raw.featured),
      tagline,
      bio: bio.length >= 2 ? bio : `${fullName} serves Kilifi County residents.`,
      messageToKilifi:
        messageToKilifi.length >= 2
          ? messageToKilifi
          : 'Working together for Kilifi County.',
      portraitUrl: sanitizeSafeUrl(raw.portraitUrl),
      manifestoPillars,
      videos,
      ...(ward ? { ward } : {}),
      ...(homeRoots ? { homeRoots } : {}),
      ...(phone ? { phone } : {}),
      ...(whatsappNumber ? { whatsappNumber } : {}),
      ...(galleryUrls.length > 0 ? { galleryUrls } : {}),
      ...(credentials.length > 0 ? { credentials } : {}),
      ...(policyCommitments.length > 0 ? { policyCommitments } : {}),
    },
  };
}

export function sanitizeEventPayload(
  rawInput: unknown
): ValidationResult<CommunityEvent> | ValidationFailure {
  const raw = asRecord(rawInput);
  const id =
    typeof raw.id === 'string' && raw.id.trim()
      ? raw.id.trim()
      : generateRecordId('evt');
  if (!isValidRecordId(id)) {
    return { ok: false, error: 'Invalid event ID.' };
  }
  const title = clampText(raw.title, VALIDATION_LIMITS.eventTitleMax);
  const venue = clampText(raw.venue, VALIDATION_LIMITS.eventVenueMax);
  const summary = clampText(raw.summary, VALIDATION_LIMITS.eventSummaryMax);
  const date = clampText(raw.date, 10);

  if (title.length < 2 || venue.length < 2 || summary.length < 2) {
    return {
      ok: false,
      error: 'Event title, venue, and description are required.',
    };
  }
  if (!VALIDATION_LIMITS.isoDatePattern.test(date)) {
    return { ok: false, error: 'Event date must follow YYYY-MM-DD format.' };
  }

  const endDateRaw = clampText(raw.endDate, 10);
  const endDate =
    endDateRaw &&
    VALIDATION_LIMITS.isoDatePattern.test(endDateRaw) &&
    endDateRaw >= date
      ? endDateRaw
      : undefined;

  const ward = clampText(raw.ward, VALIDATION_LIMITS.wardMax) || undefined;
  const chairpersonOrHost = clampText(raw.chairpersonOrHost, 140) || undefined;
  const posterUrl = sanitizeSafeUrl(raw.posterUrl) || undefined;

  return {
    ok: true,
    data: {
      id,
      title,
      category: VALID_EVENT_CATEGORIES.includes(
        raw.category as CommunityEvent['category']
      )
        ? (raw.category as CommunityEvent['category'])
        : 'Baraza',
      date,
      timeLabel: clampText(raw.timeLabel, 40) || '10:00 A.M.',
      venue,
      constituency:
        clampText(raw.constituency, VALIDATION_LIMITS.constituencyMax) ||
        'Countywide',
      summary,
      featured: Boolean(raw.featured),
      isMajorAnnouncement: Boolean(raw.isMajorAnnouncement),
      status: VALID_EVENT_STATUSES.includes(
        raw.status as CommunityEvent['status']
      )
        ? (raw.status as CommunityEvent['status'])
        : 'Upcoming',
      ...(endDate ? { endDate } : {}),
      ...(ward ? { ward } : {}),
      ...(chairpersonOrHost ? { chairpersonOrHost } : {}),
      ...(posterUrl ? { posterUrl } : {}),
    },
  };
}

export function sanitizeCommitteePayload(
  rawInput: unknown,
  order: number
): ValidationResult<CommitteeMember & { order: number }> | ValidationFailure {
  const raw = asRecord(rawInput);
  const id =
    typeof raw.id === 'string' && raw.id.trim()
      ? raw.id.trim()
      : generateRecordId('com');
  if (!isValidRecordId(id)) {
    return { ok: false, error: 'Invalid committee member ID.' };
  }
  const name = clampText(raw.name, VALIDATION_LIMITS.memberNameMax);
  const role = clampText(raw.role, VALIDATION_LIMITS.committeeRoleMax);
  const chapter = clampText(raw.chapter, VALIDATION_LIMITS.committeeChapterMax);
  const responsibility = clampText(
    raw.responsibility,
    VALIDATION_LIMITS.committeeRespMax
  );

  if (name.length < 2 || role.length < 2) {
    return { ok: false, error: 'Leader name and role are required.' };
  }

  const category: CommitteeMember['category'] =
    raw.category === 'Constituency & Ward Coordinators'
      ? 'Constituency & Ward Coordinators'
      : 'Executive';
  const contact = clampText(raw.contact, 40) || undefined;

  return {
    ok: true,
    data: {
      id,
      name,
      role,
      category,
      chapter: chapter.length >= 2 ? chapter : 'Kilifi Countywide',
      responsibility:
        responsibility.length >= 2
          ? responsibility
          : 'Supports Ngwatano community coordination across Kilifi County.',
      order: Math.max(0, Math.min(1000, Math.trunc(order))),
      ...(contact ? { contact } : {}),
    },
  };
}
