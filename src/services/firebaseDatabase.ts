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
import {
  buildPublicDatabaseSnapshot,
  type PublicDatabaseSnapshot,
} from './publicSnapshotNormalizer';
import { getCoSignedInquiryIds, toggleLocalCoSignList } from './storageService';

export type { PublicDatabaseSnapshot };

export interface AdminDatabaseSnapshot {
  members: MemberRegistration[];
  contactsMap: Map<string, SanitizedInquiryContact>;
  hasSeedMeta: boolean;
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

  return buildPublicDatabaseSnapshot({
    announcementData: annSnap.exists() ? annSnap.data() : null,
    aspirantsDocs: aspSnap.docs.map((d) => ({ id: d.id, data: d.data() })),
    eventsDocs: evtSnap.docs.map((d) => ({ id: d.id, data: d.data() })),
    committeeDocs: comSnap.docs.map((d) => ({ id: d.id, data: d.data() })),
    inquiriesDocs: inqSnap.docs.map((d) => ({ id: d.id, data: d.data() })),
  });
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
        createdAt:
          data.createdAt &&
          typeof data.createdAt === 'object' &&
          typeof (data.createdAt as { toDate?: () => Date }).toDate === 'function'
            ? (data.createdAt as { toDate: () => Date }).toDate().toISOString()
            : typeof data.createdAt === 'string' && data.createdAt.trim()
            ? data.createdAt
            : new Date().toISOString(),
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
