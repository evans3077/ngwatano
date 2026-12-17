import { SEED_DATABASE } from '../data/seedData';
import type {
  Aspirant,
  AspirantInquiry,
  CommitteeMember,
  CommunityAnnouncement,
  CommunityEvent,
  NgwatanoDatabase,
} from '../types/ngwatano';

export interface CommitteeWithOrder extends CommitteeMember {
  order?: number;
}

export interface PublicDatabaseSnapshot {
  database: NgwatanoDatabase;
  isCatalogSeeded: boolean;
  persistedInquiryIds: Set<string>;
}

export interface RawDocumentRecord {
  id: string;
  data: Record<string, unknown>;
}

const SEED_ASPIRANT_ORDER = new Map(
  SEED_DATABASE.aspirants.map((a, idx) => [a.id, idx])
);
const SEED_EVENT_ORDER = new Map(
  SEED_DATABASE.events.map((e, idx) => [e.id, idx])
);
const SEED_COMMITTEE_ORDER = new Map(
  SEED_DATABASE.committee.map((c, idx) => [c.id, idx])
);

export const LEGACY_DEMO_ASPIRANT_IDS = new Set([
  'asp-gov-1',
  'asp-wrep-1',
  'asp-mp-1',
  'asp-mp-2',
  'asp-mp-3',
  'asp-mca-1',
  'asp-mca-2',
  'asp-mca-3',
]);

export const LEGACY_DEMO_INQUIRY_IDS = new Set([
  'inq-1',
  'inq-2',
  'end-gov-1',
  'end-gov-2',
  'end-gov-3',
  'end-wrep-1',
  'end-mp-1',
  'end-mp-2',
  'end-mp3-1',
  'end-mca1-1',
  'end-mca2-1',
  'end-mca3-1',
]);

export const LEGACY_DEMO_COMMITTEE_IDS = new Set([
  'com-exec-1',
  'com-exec-2',
  'com-exec-3',
  'com-exec-4',
  'com-exec-5',
  'com-exec-6',
  'com-coord-1',
  'com-coord-2',
  'com-coord-3',
  'com-coord-4',
]);

export function toIsoString(value: unknown, fallback?: string): string {
  if (value instanceof Date && !Number.isNaN(value.getTime())) {
    return value.toISOString();
  }
  if (typeof value === 'string' && value.trim()) {
    return value;
  }
  return fallback ?? new Date().toISOString();
}

export function normalizeAspirantDoc(
  raw: Record<string, unknown>,
  id: string
): Aspirant {
  return {
    id: String(raw.id ?? id),
    slug: String(raw.slug ?? id),
    fullName: String(raw.fullName ?? ''),
    seat: (raw.seat as Aspirant['seat']) ?? 'MP',
    constituency: String(raw.constituency ?? 'Countywide'),
    ward: typeof raw.ward === 'string' && raw.ward ? raw.ward : undefined,
    homeRoots:
      typeof raw.homeRoots === 'string' && raw.homeRoots
        ? raw.homeRoots
        : undefined,
    partyOrCoalition: String(raw.partyOrCoalition ?? 'Ngwatano Unity Slate'),
    endorsedStatus:
      (raw.endorsedStatus as Aspirant['endorsedStatus']) ?? 'Community Candidate',
    featured: Boolean(raw.featured),
    tagline: String(raw.tagline ?? ''),
    bio: String(raw.bio ?? ''),
    messageToKilifi: String(raw.messageToKilifi ?? ''),
    portraitUrl: String(raw.portraitUrl ?? ''),
    galleryUrls: Array.isArray(raw.galleryUrls)
      ? (raw.galleryUrls as string[])
      : undefined,
    credentials: Array.isArray(raw.credentials)
      ? (raw.credentials as Aspirant['credentials'])
      : undefined,
    whatsappNumber:
      typeof raw.whatsappNumber === 'string' && raw.whatsappNumber
        ? raw.whatsappNumber
        : undefined,
    manifestoPillars: Array.isArray(raw.manifestoPillars)
      ? (raw.manifestoPillars as Aspirant['manifestoPillars'])
      : [],
    policyCommitments: Array.isArray(raw.policyCommitments)
      ? (raw.policyCommitments as Aspirant['policyCommitments'])
      : undefined,
    videos: Array.isArray(raw.videos)
      ? (raw.videos as Aspirant['videos'])
      : [],
    createdAt: toIsoString(raw.createdAt),
  };
}

export function normalizeEventDoc(
  raw: Record<string, unknown>,
  id: string
): CommunityEvent {
  return {
    id: String(raw.id ?? id),
    title: String(raw.title ?? ''),
    category: (raw.category as CommunityEvent['category']) ?? 'Baraza',
    date:
      typeof raw.date === 'string' && raw.date.trim()
        ? raw.date.trim()
        : new Date().toISOString().slice(0, 10),
    endDate:
      typeof raw.endDate === 'string' && raw.endDate ? raw.endDate : undefined,
    timeLabel: String(raw.timeLabel ?? '10:00 A.M.'),
    venue: String(raw.venue ?? ''),
    constituency: String(raw.constituency ?? 'Countywide'),
    ward: typeof raw.ward === 'string' && raw.ward ? raw.ward : undefined,
    chairpersonOrHost:
      typeof raw.chairpersonOrHost === 'string' && raw.chairpersonOrHost
        ? raw.chairpersonOrHost
        : undefined,
    summary: String(raw.summary ?? ''),
    posterUrl:
      typeof raw.posterUrl === 'string' && raw.posterUrl
        ? raw.posterUrl
        : undefined,
    featured: Boolean(raw.featured),
    isMajorAnnouncement: Boolean(raw.isMajorAnnouncement),
    status: (raw.status as CommunityEvent['status']) ?? 'Upcoming',
  };
}

export function normalizeCommitteeDoc(
  raw: Record<string, unknown>,
  id: string
): CommitteeWithOrder {
  return {
    id: String(raw.id ?? id),
    name: String(raw.name ?? ''),
    role: String(raw.role ?? ''),
    category:
      raw.category === 'Constituency & Ward Coordinators'
        ? 'Constituency & Ward Coordinators'
        : 'Executive',
    chapter: String(raw.chapter ?? 'Kilifi Countywide'),
    contact:
      typeof raw.contact === 'string' && raw.contact ? raw.contact : undefined,
    responsibility: String(raw.responsibility ?? ''),
    order: typeof raw.order === 'number' ? raw.order : undefined,
  };
}

export function normalizePublicInquiryDoc(
  raw: Record<string, unknown>,
  id: string
): AspirantInquiry {
  return {
    id: String(raw.id ?? id),
    aspirantId: String(raw.aspirantId ?? ''),
    aspirantName: String(raw.aspirantName ?? ''),
    inquiryType:
      raw.inquiryType === 'Endorsement Note' ? 'Endorsement Note' : 'Question',
    senderName: String(raw.senderName ?? ''),
    senderRole:
      typeof raw.senderRole === 'string' && raw.senderRole
        ? raw.senderRole
        : undefined,
    senderPhone: '',
    senderEmail: undefined,
    senderWard: String(raw.senderWard ?? ''),
    question: String(raw.question ?? ''),
    coSignCount:
      typeof raw.coSignCount === 'number' ? raw.coSignCount : undefined,
    status: (raw.status as AspirantInquiry['status']) ?? 'New',
    createdAt: toIsoString(raw.createdAt),
  };
}

export function sortAspirants(list: Aspirant[]): Aspirant[] {
  return [...list].sort((a, b) => {
    const aSeed = SEED_ASPIRANT_ORDER.get(a.id);
    const bSeed = SEED_ASPIRANT_ORDER.get(b.id);
    if (aSeed !== undefined && bSeed !== undefined) return aSeed - bSeed;
    if (aSeed === undefined && bSeed !== undefined) return -1;
    if (aSeed !== undefined && bSeed === undefined) return 1;
    return b.createdAt.localeCompare(a.createdAt);
  });
}

export function sortCommittee(list: CommitteeWithOrder[]): CommitteeMember[] {
  return [...list]
    .sort((a, b) => {
      const aOrd = a.order ?? SEED_COMMITTEE_ORDER.get(a.id) ?? 999;
      const bOrd = b.order ?? SEED_COMMITTEE_ORDER.get(b.id) ?? 999;
      return aOrd - bOrd;
    })
    .map(({ order: _order, ...member }) => member);
}

export function normalizeAnnouncementDoc(
  raw: Record<string, unknown> | null | undefined
): CommunityAnnouncement {
  if (!raw) {
    return { ...SEED_DATABASE.announcement };
  }
  return {
    enabled: Boolean(raw.enabled),
    text: String(raw.text ?? ''),
    linkLabel: String(raw.linkLabel ?? 'View Schedule'),
    linkTo: String(raw.linkTo ?? '/events'),
  };
}

export function buildPublicDatabaseSnapshot(params: {
  announcementData: Record<string, unknown> | null;
  aspirantsDocs: RawDocumentRecord[];
  eventsDocs: RawDocumentRecord[];
  committeeDocs: RawDocumentRecord[];
  inquiriesDocs: RawDocumentRecord[];
  hasSeedMeta?: boolean;
}): PublicDatabaseSnapshot {
  const announcement = normalizeAnnouncementDoc(params.announcementData);
  const isAuthoritativeCatalog = Boolean(params.hasSeedMeta);

  const hasCloudCatalog =
    isAuthoritativeCatalog ||
    params.aspirantsDocs.length > 0 ||
    params.eventsDocs.length > 0 ||
    params.committeeDocs.length > 0;

  const persistedInquiryIds = new Set<string>();
  const cloudInquiries = params.inquiriesDocs.map((d) => {
    persistedInquiryIds.add(d.id);
    return normalizePublicInquiryDoc(d.data, d.id);
  });

  if (!hasCloudCatalog) {
    const mergedInquiries = [
      ...cloudInquiries,
      ...SEED_DATABASE.inquiries.filter((s) => !persistedInquiryIds.has(s.id)),
    ].sort((a, b) => b.createdAt.localeCompare(a.createdAt));

    return {
      isCatalogSeeded: false,
      persistedInquiryIds,
      database: {
        version: SEED_DATABASE.version,
        announcement,
        aspirants: JSON.parse(JSON.stringify(SEED_DATABASE.aspirants)) as Aspirant[],
        events: JSON.parse(JSON.stringify(SEED_DATABASE.events)) as CommunityEvent[],
        committee: JSON.parse(
          JSON.stringify(SEED_DATABASE.committee)
        ) as CommitteeMember[],
        members: [],
        inquiries: mergedInquiries,
      },
    };
  }

  const rawCloudAspirants = params.aspirantsDocs
    .filter((d) => !LEGACY_DEMO_ASPIRANT_IDS.has(d.id))
    .map((d) => normalizeAspirantDoc(d.data, d.id));
  const cloudAspirantIds = new Set(rawCloudAspirants.map((a) => a.id));
  const cloudAspirantSlugs = new Set(rawCloudAspirants.map((a) => a.slug));
  const missingSeedAspirants = isAuthoritativeCatalog
    ? []
    : SEED_DATABASE.aspirants.filter(
        (seedAsp) =>
          !cloudAspirantIds.has(seedAsp.id) &&
          !cloudAspirantSlugs.has(seedAsp.slug)
      );
  const cloudAspirants = sortAspirants([
    ...rawCloudAspirants,
    ...(JSON.parse(JSON.stringify(missingSeedAspirants)) as Aspirant[]),
  ]);

  const filteredCloudInquiries = cloudInquiries.filter(
    (inq) =>
      !LEGACY_DEMO_INQUIRY_IDS.has(inq.id) &&
      !LEGACY_DEMO_ASPIRANT_IDS.has(inq.aspirantId)
  );

  const cloudEvents =
    params.eventsDocs.length === 0 && !isAuthoritativeCatalog
      ? (JSON.parse(JSON.stringify(SEED_DATABASE.events)) as CommunityEvent[])
      : params.eventsDocs
          .map((d) => normalizeEventDoc(d.data, d.id))
          .sort((a, b) => {
            const aSeed = SEED_EVENT_ORDER.get(a.id);
            const bSeed = SEED_EVENT_ORDER.get(b.id);
            if (aSeed !== undefined && bSeed !== undefined) return aSeed - bSeed;
            return a.date.localeCompare(b.date);
          });

  const cloudCommittee = sortCommittee(
    params.committeeDocs
      .filter((d) => !LEGACY_DEMO_COMMITTEE_IDS.has(d.id))
      .map((d) => normalizeCommitteeDoc(d.data, d.id))
  );

  filteredCloudInquiries.sort((a, b) => b.createdAt.localeCompare(a.createdAt));

  return {
    isCatalogSeeded: true,
    persistedInquiryIds,
    database: {
      version: SEED_DATABASE.version,
      announcement,
      aspirants: cloudAspirants,
      events: cloudEvents,
      committee: cloudCommittee,
      members: [],
      inquiries: filteredCloudInquiries,
    },
  };
}
