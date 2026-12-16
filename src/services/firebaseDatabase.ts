import {
  collection,
  deleteDoc,
  deleteField,
  doc,
  getDoc,
  getDocs,
  increment,
  limit,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  writeBatch,
  type WriteBatch,
} from 'firebase/firestore';
import { SEED_DATABASE } from '../data/seedData';
import {
  ALLOWED_ADMIN_EMAIL,
  auth,
  db,
  handleFirestoreError,
  isAllowedAdminUser,
  OperationType,
} from '../firebase';
import type {
  Aspirant,
  AspirantInquiry,
  CommitteeMember,
  CommunityAnnouncement,
  CommunityEvent,
  MemberRegistration,
  NgwatanoDatabase,
} from '../types/ngwatano';
import {
  generateFirestoreId,
  isValidFirestoreId,
  sanitizeAnnouncement,
  sanitizeAspirantPayload,
  sanitizeCommitteePayload,
  sanitizeEventPayload,
  sanitizeInquiryPair,
  sanitizeMemberRegistration,
  type SanitizedInquiryContact,
} from './firestoreValidation';
import { getCoSignedInquiryIds, toggleLocalCoSignList } from './storageService';

export interface CommitteeWithOrder extends CommitteeMember {
  order?: number;
}

export interface PublicDatabaseSnapshot {
  database: NgwatanoDatabase;
  isCatalogSeeded: boolean;
  firestoreInquiryIds: Set<string>;
}

export interface AdminDatabaseSnapshot {
  members: MemberRegistration[];
  contactsMap: Map<string, SanitizedInquiryContact>;
  hasSeedMeta: boolean;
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

const LEGACY_DEMO_ASPIRANT_IDS = new Set([
  'asp-gov-1',
  'asp-wrep-1',
  'asp-mp-1',
  'asp-mp-2',
  'asp-mp-3',
  'asp-mca-1',
  'asp-mca-2',
  'asp-mca-3',
]);

const LEGACY_DEMO_INQUIRY_IDS = new Set([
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

const LEGACY_DEMO_COMMITTEE_IDS = new Set([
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

function toIsoString(value: unknown, fallback?: string): string {
  if (
    value &&
    typeof value === 'object' &&
    typeof (value as { toDate?: () => Date }).toDate === 'function'
  ) {
    return (value as { toDate: () => Date }).toDate().toISOString();
  }
  if (typeof value === 'string' && value.trim()) {
    return value;
  }
  return fallback ?? new Date().toISOString();
}

function normalizeAspirantDoc(raw: Record<string, unknown>, id: string): Aspirant {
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

function normalizeEventDoc(raw: Record<string, unknown>, id: string): CommunityEvent {
  return {
    id: String(raw.id ?? id),
    title: String(raw.title ?? ''),
    category: (raw.category as CommunityEvent['category']) ?? 'Baraza',
    date: String(raw.date ?? '2026-12-19'),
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

function normalizeCommitteeDoc(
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

function normalizePublicInquiryDoc(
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

function sortAspirants(list: Aspirant[]): Aspirant[] {
  return [...list].sort((a, b) => {
    const aSeed = SEED_ASPIRANT_ORDER.get(a.id);
    const bSeed = SEED_ASPIRANT_ORDER.get(b.id);
    if (aSeed !== undefined && bSeed !== undefined) return aSeed - bSeed;
    if (aSeed === undefined && bSeed !== undefined) return -1;
    if (aSeed !== undefined && bSeed === undefined) return 1;
    return b.createdAt.localeCompare(a.createdAt);
  });
}

function sortCommittee(list: CommitteeWithOrder[]): CommitteeMember[] {
  return [...list]
    .sort((a, b) => {
      const aOrd = a.order ?? SEED_COMMITTEE_ORDER.get(a.id) ?? 999;
      const bOrd = b.order ?? SEED_COMMITTEE_ORDER.get(b.id) ?? 999;
      return aOrd - bOrd;
    })
    .map(({ order: _order, ...member }) => member);
}

export function buildAspirantUpdateFields(clean: Omit<Aspirant, 'createdAt'>) {
  return {
    slug: clean.slug,
    fullName: clean.fullName,
    seat: clean.seat,
    constituency: clean.constituency,
    ward: clean.ward ?? deleteField(),
    homeRoots: clean.homeRoots ?? deleteField(),
    partyOrCoalition: clean.partyOrCoalition,
    endorsedStatus: clean.endorsedStatus,
    featured: clean.featured,
    tagline: clean.tagline,
    bio: clean.bio,
    messageToKilifi: clean.messageToKilifi,
    portraitUrl: clean.portraitUrl,
    galleryUrls:
      clean.galleryUrls && clean.galleryUrls.length > 0
        ? clean.galleryUrls
        : deleteField(),
    credentials:
      clean.credentials && clean.credentials.length > 0
        ? clean.credentials
        : deleteField(),
    whatsappNumber: clean.whatsappNumber ?? deleteField(),
    manifestoPillars: clean.manifestoPillars,
    policyCommitments:
      clean.policyCommitments && clean.policyCommitments.length > 0
        ? clean.policyCommitments
        : deleteField(),
    videos: clean.videos,
    updatedAt: serverTimestamp(),
  };
}

export function buildEventUpdateFields(clean: CommunityEvent) {
  return {
    title: clean.title,
    category: clean.category,
    date: clean.date,
    endDate: clean.endDate ?? deleteField(),
    timeLabel: clean.timeLabel,
    venue: clean.venue,
    constituency: clean.constituency,
    ward: clean.ward ?? deleteField(),
    chairpersonOrHost: clean.chairpersonOrHost ?? deleteField(),
    summary: clean.summary,
    posterUrl: clean.posterUrl ?? deleteField(),
    featured: clean.featured,
    isMajorAnnouncement: clean.isMajorAnnouncement,
    status: clean.status,
    updatedAt: serverTimestamp(),
  };
}

export function buildCommitteeUpdateFields(
  clean: CommitteeMember & { order: number }
) {
  return {
    name: clean.name,
    role: clean.role,
    category: clean.category,
    chapter: clean.chapter,
    contact: clean.contact ?? deleteField(),
    responsibility: clean.responsibility,
    order: clean.order,
    updatedAt: serverTimestamp(),
  };
}

export async function fetchPublicDatabase(): Promise<PublicDatabaseSnapshot> {
  const announcementPromise = getDoc(doc(db, 'settings', 'announcement')).catch(
    (err) => handleFirestoreError(err, OperationType.GET, 'settings/announcement')
  );
  const aspirantsPromise = getDocs(
    query(collection(db, 'aspirants'), limit(200))
  ).catch((err) => handleFirestoreError(err, OperationType.LIST, 'aspirants'));
  const eventsPromise = getDocs(
    query(collection(db, 'events'), limit(200))
  ).catch((err) => handleFirestoreError(err, OperationType.LIST, 'events'));
  const committeePromise = getDocs(
    query(collection(db, 'committee'), limit(200))
  ).catch((err) => handleFirestoreError(err, OperationType.LIST, 'committee'));
  const inquiriesPromise = getDocs(
    query(collection(db, 'inquiries'), limit(250))
  ).catch((err) => handleFirestoreError(err, OperationType.LIST, 'inquiries'));

  const [annSnap, aspSnap, evtSnap, comSnap, inqSnap] = await Promise.all([
    announcementPromise,
    aspirantsPromise,
    eventsPromise,
    committeePromise,
    inquiriesPromise,
  ]);

  const announcement: CommunityAnnouncement = annSnap.exists()
    ? {
        enabled: Boolean(annSnap.data().enabled),
        text: String(annSnap.data().text ?? ''),
        linkLabel: String(annSnap.data().linkLabel ?? 'View Schedule'),
        linkTo: String(annSnap.data().linkTo ?? '/events'),
      }
    : { ...SEED_DATABASE.announcement };

  const hasCloudCatalog =
    !aspSnap.empty || !evtSnap.empty || !comSnap.empty;

  const firestoreInquiryIds = new Set<string>();
  const cloudInquiries = inqSnap.docs.map((d) => {
    firestoreInquiryIds.add(d.id);
    return normalizePublicInquiryDoc(d.data(), d.id);
  });

  if (!hasCloudCatalog) {
    const mergedInquiries = [
      ...cloudInquiries,
      ...SEED_DATABASE.inquiries.filter((s) => !firestoreInquiryIds.has(s.id)),
    ].sort((a, b) => b.createdAt.localeCompare(a.createdAt));

    return {
      isCatalogSeeded: false,
      firestoreInquiryIds,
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

  const rawCloudAspirants = aspSnap.docs
    .filter((d) => !LEGACY_DEMO_ASPIRANT_IDS.has(d.id))
    .map((d) => normalizeAspirantDoc(d.data(), d.id));
  const cloudAspirantIds = new Set(rawCloudAspirants.map((a) => a.id));
  const cloudAspirantSlugs = new Set(rawCloudAspirants.map((a) => a.slug));
  const missingSeedAspirants = SEED_DATABASE.aspirants.filter(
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
  const cloudEvents = evtSnap.docs
    .map((d) => normalizeEventDoc(d.data(), d.id))
    .sort((a, b) => {
      const aSeed = SEED_EVENT_ORDER.get(a.id);
      const bSeed = SEED_EVENT_ORDER.get(b.id);
      if (aSeed !== undefined && bSeed !== undefined) return aSeed - bSeed;
      return a.date.localeCompare(b.date);
    });
  const cloudCommittee = sortCommittee(
    comSnap.docs
      .filter((d) => !LEGACY_DEMO_COMMITTEE_IDS.has(d.id))
      .map((d) => normalizeCommitteeDoc(d.data(), d.id))
  );

  filteredCloudInquiries.sort((a, b) => b.createdAt.localeCompare(a.createdAt));

  return {
    isCatalogSeeded: true,
    firestoreInquiryIds,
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

export async function fetchAdminDatabase(): Promise<AdminDatabaseSnapshot> {
  const membersPromise = getDocs(
    query(collection(db, 'members'), limit(250))
  ).catch((err) => handleFirestoreError(err, OperationType.LIST, 'members'));
  const contactsPromise = getDocs(
    query(collection(db, 'inquiryContacts'), limit(250))
  ).catch((err) =>
    handleFirestoreError(err, OperationType.LIST, 'inquiryContacts')
  );
  const seedMetaPromise = getDoc(doc(db, 'settings', 'seedMeta')).catch((err) =>
    handleFirestoreError(err, OperationType.GET, 'settings/seedMeta')
  );

  const [memSnap, conSnap, metaSnap] = await Promise.all([
    membersPromise,
    contactsPromise,
    seedMetaPromise,
  ]);

  const members: MemberRegistration[] = memSnap.docs
    .map((d) => {
      const data = d.data();
      return {
        id: String(data.id ?? d.id),
        fullName: String(data.fullName ?? ''),
        phone: String(data.phone ?? ''),
        email:
          typeof data.email === 'string' && data.email ? data.email : undefined,
        constituency: String(data.constituency ?? ''),
        ward: String(data.ward ?? ''),
        interest: data.interest as MemberRegistration['interest'],
        notes:
          typeof data.notes === 'string' && data.notes ? data.notes : undefined,
        createdAt: toIsoString(data.createdAt),
      };
    })
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));

  const contactsMap = new Map<string, SanitizedInquiryContact>();
  conSnap.docs.forEach((d) => {
    const data = d.data();
    contactsMap.set(d.id, {
      inquiryId: String(data.inquiryId ?? d.id),
      aspirantId: String(data.aspirantId ?? ''),
      senderName: String(data.senderName ?? ''),
      senderPhone: String(data.senderPhone ?? ''),
      senderEmail:
        typeof data.senderEmail === 'string' && data.senderEmail
          ? data.senderEmail
          : undefined,
    });
  });

  return {
    members,
    contactsMap,
    hasSeedMeta: metaSnap.exists(),
  };
}

export async function registerMemberInFirestore(
  raw: Omit<MemberRegistration, 'id' | 'createdAt'>
): Promise<MemberRegistration> {
  const validated = sanitizeMemberRegistration(raw);
  if (!validated.ok) {
    throw new Error(validated.error);
  }
  const payload = validated.data;
  try {
    await setDoc(doc(db, 'members', payload.id), {
      ...payload,
      createdAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, `members/${payload.id}`);
  }
  return {
    ...payload,
    createdAt: new Date().toISOString(),
  };
}

export async function submitPublicInquiryInFirestore(
  raw: Omit<AspirantInquiry, 'id' | 'status' | 'createdAt'>
): Promise<AspirantInquiry> {
  const validated = sanitizeInquiryPair(raw);
  if (!validated.ok) {
    throw new Error(validated.error);
  }
  const { publicInquiry, contact } = validated.data;
  const batch = writeBatch(db);
  batch.set(doc(db, 'inquiries', publicInquiry.id), {
    ...publicInquiry,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
  batch.set(doc(db, 'inquiryContacts', publicInquiry.id), {
    ...contact,
    createdAt: serverTimestamp(),
  });

  try {
    await batch.commit();
  } catch (err) {
    handleFirestoreError(
      err,
      OperationType.WRITE,
      `inquiries/${publicInquiry.id}`
    );
  }

  return {
    ...publicInquiry,
    senderPhone: contact.senderPhone,
    senderEmail: contact.senderEmail,
    createdAt: new Date().toISOString(),
  };
}

export async function toggleCoSignInFirestore(
  inquiryId: string,
  existsInFirestore: boolean
): Promise<{ coSigned: boolean; coSignedIds: string[] }> {
  const result = toggleLocalCoSignList(inquiryId);
  if (!existsInFirestore || !isValidFirestoreId(inquiryId)) {
    return result;
  }

  try {
    await updateDoc(doc(db, 'inquiries', inquiryId), {
      coSignCount: increment(result.coSigned ? 1 : -1),
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    // Revert local toggle if Firestore write failed so UI stays honest.
    toggleLocalCoSignList(inquiryId);
    handleFirestoreError(err, OperationType.UPDATE, `inquiries/${inquiryId}`);
  }

  return result;
}

export async function saveAnnouncementInFirestore(
  raw: CommunityAnnouncement
): Promise<CommunityAnnouncement> {
  const validated = sanitizeAnnouncement(raw);
  if (!validated.ok) {
    throw new Error(validated.error);
  }
  try {
    await setDoc(doc(db, 'settings', 'announcement'), {
      ...validated.data,
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, 'settings/announcement');
  }
  return validated.data;
}

export async function upsertAspirantInFirestore(
  aspirant: Aspirant
): Promise<Aspirant> {
  const validated = sanitizeAspirantPayload(aspirant);
  if (!validated.ok) {
    throw new Error(validated.error);
  }
  const clean = validated.data;
  const ref = doc(db, 'aspirants', clean.id);

  try {
    const existingSnap = await getDoc(ref);
    if (existingSnap.exists()) {
      await updateDoc(ref, buildAspirantUpdateFields(clean));
    } else {
      await setDoc(ref, {
        ...clean,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, `aspirants/${clean.id}`);
  }

  return {
    ...clean,
    createdAt: aspirant.createdAt || new Date().toISOString(),
  };
}

export async function deleteAspirantInFirestore(
  aspirantId: string
): Promise<void> {
  if (!isValidFirestoreId(aspirantId)) return;
  try {
    await deleteDoc(doc(db, 'aspirants', aspirantId));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, `aspirants/${aspirantId}`);
  }
}

export async function upsertEventInFirestore(
  event: CommunityEvent
): Promise<CommunityEvent> {
  const validated = sanitizeEventPayload(event);
  if (!validated.ok) {
    throw new Error(validated.error);
  }
  const clean = validated.data;
  const ref = doc(db, 'events', clean.id);

  try {
    const existingSnap = await getDoc(ref);
    if (existingSnap.exists()) {
      await updateDoc(ref, buildEventUpdateFields(clean));
    } else {
      await setDoc(ref, {
        ...clean,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, `events/${clean.id}`);
  }

  return clean;
}

export async function deleteEventInFirestore(eventId: string): Promise<void> {
  if (!isValidFirestoreId(eventId)) return;
  try {
    await deleteDoc(doc(db, 'events', eventId));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, `events/${eventId}`);
  }
}

export async function upsertCommitteeMemberInFirestore(
  member: CommitteeMember,
  order: number
): Promise<CommitteeMember> {
  const validated = sanitizeCommitteePayload(member, order);
  if (!validated.ok) {
    throw new Error(validated.error);
  }
  const clean = validated.data;
  const ref = doc(db, 'committee', clean.id);

  try {
    const existingSnap = await getDoc(ref);
    if (existingSnap.exists()) {
      await updateDoc(ref, buildCommitteeUpdateFields(clean));
    } else {
      await setDoc(ref, {
        ...clean,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, `committee/${clean.id}`);
  }

  const { order: _order, ...plain } = clean;
  return plain;
}

export async function deleteCommitteeMemberInFirestore(
  memberId: string
): Promise<void> {
  if (!isValidFirestoreId(memberId)) return;
  try {
    await deleteDoc(doc(db, 'committee', memberId));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, `committee/${memberId}`);
  }
}

export async function reorderCommitteeInFirestore(
  orderedMembers: CommitteeMember[]
): Promise<void> {
  try {
    const existingSnap = await getDocs(collection(db, 'committee'));
    const existingIds = new Set(existingSnap.docs.map((d) => d.id));
    const batch = writeBatch(db);
    orderedMembers.forEach((member, idx) => {
      const validated = sanitizeCommitteePayload(member, idx);
      if (!validated.ok) return;
      const ref = doc(db, 'committee', validated.data.id);
      if (existingIds.has(validated.data.id)) {
        batch.update(ref, buildCommitteeUpdateFields(validated.data));
      } else {
        batch.set(ref, {
          ...validated.data,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
    });
    await batch.commit();
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, 'committee');
  }
}

export async function setInquiryStatusInFirestore(
  inquiryId: string,
  status: AspirantInquiry['status'],
  fallbackInquiry?: AspirantInquiry
): Promise<void> {
  if (!isValidFirestoreId(inquiryId)) return;
  const ref = doc(db, 'inquiries', inquiryId);
  try {
    const snap = await getDoc(ref);
    if (snap.exists()) {
      await updateDoc(ref, {
        status,
        updatedAt: serverTimestamp(),
      });
    } else if (fallbackInquiry) {
      const validated = sanitizeInquiryPair({
        ...fallbackInquiry,
        status,
      });
      if (!validated.ok) {
        throw new Error(validated.error);
      }
      const batch = writeBatch(db);
      batch.set(ref, {
        ...validated.data.publicInquiry,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      batch.set(doc(db, 'inquiryContacts', validated.data.publicInquiry.id), {
        ...validated.data.contact,
        createdAt: serverTimestamp(),
      });
      await batch.commit();
    }
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, `inquiries/${inquiryId}`);
  }
}

async function commitBatchOperations(
  ops: Array<(batch: WriteBatch) => void>
): Promise<void> {
  const CHUNK = 350;
  for (let i = 0; i < ops.length; i += CHUNK) {
    const batch = writeBatch(db);
    const slice = ops.slice(i, i + CHUNK);
    slice.forEach((fn) => fn(batch));
    await batch.commit();
  }
}

export async function syncDatabaseSnapshotToFirestore(
  source: NgwatanoDatabase,
  options: { replaceMissingOnly?: boolean; pruneRemovedCatalogDocs?: boolean } = {}
): Promise<void> {
  const currentUid = auth.currentUser?.uid;
  if (!currentUid || !isAllowedAdminUser(auth.currentUser)) {
    throw new Error(
      `Please sign in with ${ALLOWED_ADMIN_EMAIL} first.`
    );
  }

  try {
    const [aspSnap, evtSnap, comSnap, inqSnap, conSnap, memSnap] =
      await Promise.all([
        getDocs(collection(db, 'aspirants')),
        getDocs(collection(db, 'events')),
        getDocs(collection(db, 'committee')),
        getDocs(collection(db, 'inquiries')),
        getDocs(collection(db, 'inquiryContacts')),
        getDocs(collection(db, 'members')),
      ]);

    const existingAspIds = new Set(aspSnap.docs.map((d) => d.id));
    const existingEvtIds = new Set(evtSnap.docs.map((d) => d.id));
    const existingComIds = new Set(comSnap.docs.map((d) => d.id));
    const existingInqIds = new Set(inqSnap.docs.map((d) => d.id));
    const existingConIds = new Set(conSnap.docs.map((d) => d.id));
    const existingMemIds = new Set(memSnap.docs.map((d) => d.id));

    const ops: Array<(batch: WriteBatch) => void> = [];

    const cleanAnn = sanitizeAnnouncement(source.announcement);
    if (cleanAnn.ok) {
      ops.push((batch) =>
        batch.set(doc(db, 'settings', 'announcement'), {
          ...cleanAnn.data,
          updatedAt: serverTimestamp(),
        })
      );
    }

    source.aspirants.forEach((a) => {
      const res = sanitizeAspirantPayload(a);
      if (!res.ok) return;
      const ref = doc(db, 'aspirants', res.data.id);
      if (existingAspIds.has(res.data.id)) {
        if (!options.replaceMissingOnly) {
          ops.push((batch) =>
            batch.update(ref, buildAspirantUpdateFields(res.data))
          );
        }
      } else {
        ops.push((batch) =>
          batch.set(ref, {
            ...res.data,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          })
        );
      }
    });

    source.events.forEach((evt) => {
      const res = sanitizeEventPayload(evt);
      if (!res.ok) return;
      const ref = doc(db, 'events', res.data.id);
      if (existingEvtIds.has(res.data.id)) {
        if (!options.replaceMissingOnly) {
          ops.push((batch) =>
            batch.update(ref, buildEventUpdateFields(res.data))
          );
        }
      } else {
        ops.push((batch) =>
          batch.set(ref, {
            ...res.data,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          })
        );
      }
    });

    source.committee.forEach((com, idx) => {
      const res = sanitizeCommitteePayload(com, idx);
      if (!res.ok) return;
      const ref = doc(db, 'committee', res.data.id);
      if (existingComIds.has(res.data.id)) {
        if (!options.replaceMissingOnly) {
          ops.push((batch) =>
            batch.update(ref, buildCommitteeUpdateFields(res.data))
          );
        }
      } else {
        ops.push((batch) =>
          batch.set(ref, {
            ...res.data,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          })
        );
      }
    });

    source.inquiries.forEach((inq) => {
      const res = sanitizeInquiryPair(inq);
      if (!res.ok) return;
      const { publicInquiry, contact } = res.data;
      if (!existingInqIds.has(publicInquiry.id)) {
        ops.push((batch) =>
          batch.set(doc(db, 'inquiries', publicInquiry.id), {
            ...publicInquiry,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          })
        );
      } else if (!options.replaceMissingOnly) {
        ops.push((batch) =>
          batch.update(doc(db, 'inquiries', publicInquiry.id), {
            status: publicInquiry.status,
            updatedAt: serverTimestamp(),
          })
        );
      }
      if (!existingConIds.has(publicInquiry.id)) {
        ops.push((batch) =>
          batch.set(doc(db, 'inquiryContacts', publicInquiry.id), {
            ...contact,
            createdAt: serverTimestamp(),
          })
        );
      }
    });

    source.members.forEach((mem) => {
      const res = sanitizeMemberRegistration(mem);
      if (!res.ok) return;
      if (!existingMemIds.has(res.data.id)) {
        ops.push((batch) =>
          batch.set(doc(db, 'members', res.data.id), {
            ...res.data,
            createdAt: serverTimestamp(),
          })
        );
      }
    });

    if (options.pruneRemovedCatalogDocs) {
      const targetAspIds = new Set(source.aspirants.map((a) => a.id));
      const targetEvtIds = new Set(source.events.map((e) => e.id));
      const targetComIds = new Set(source.committee.map((c) => c.id));
      const targetInqIds = new Set(source.inquiries.map((i) => i.id));

      existingAspIds.forEach((id) => {
        if (!targetAspIds.has(id) && isValidFirestoreId(id)) {
          ops.push((batch) => batch.delete(doc(db, 'aspirants', id)));
        }
      });

      existingEvtIds.forEach((id) => {
        if (!targetEvtIds.has(id) && isValidFirestoreId(id)) {
          ops.push((batch) => batch.delete(doc(db, 'events', id)));
        }
      });

      existingComIds.forEach((id) => {
        if (!targetComIds.has(id) && isValidFirestoreId(id)) {
          ops.push((batch) => batch.delete(doc(db, 'committee', id)));
        }
      });

      inqSnap.docs.forEach((d) => {
        const aspId = String(d.data().aspirantId ?? '');
        const shouldRemove = !targetAspIds.has(aspId) && !targetInqIds.has(d.id);
        if (shouldRemove && isValidFirestoreId(d.id)) {
          ops.push((batch) => batch.delete(doc(db, 'inquiries', d.id)));
        }
      });

      conSnap.docs.forEach((d) => {
        const aspId = String(d.data().aspirantId ?? '');
        const shouldRemove = !targetAspIds.has(aspId) && !targetInqIds.has(d.id);
        if (shouldRemove && isValidFirestoreId(d.id)) {
          ops.push((batch) => batch.delete(doc(db, 'inquiryContacts', d.id)));
        }
      });
    }

    ops.push((batch) =>
      batch.set(doc(db, 'settings', 'seedMeta'), {
        version: SEED_DATABASE.version,
        seededBy: currentUid,
        seededAt: serverTimestamp(),
      })
    );

    await commitBatchOperations(ops);
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, 'settings/seedMeta');
  }
}

export async function seedInitialCatalogToFirestore(): Promise<void> {
  const seedClone = JSON.parse(JSON.stringify(SEED_DATABASE)) as NgwatanoDatabase;
  await syncDatabaseSnapshotToFirestore(seedClone, {
    replaceMissingOnly: true,
  });
}

export async function resetFirestoreCatalogToSeed(): Promise<void> {
  const seedClone = JSON.parse(JSON.stringify(SEED_DATABASE)) as NgwatanoDatabase;
  await syncDatabaseSnapshotToFirestore(seedClone, {
    replaceMissingOnly: false,
    pruneRemovedCatalogDocs: true,
  });
}

export function buildNewId(prefix: string): string {
  return generateFirestoreId(prefix);
}

export { getCoSignedInquiryIds };
