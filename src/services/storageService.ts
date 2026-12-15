import { SEED_DATABASE } from '../data/seedData';
import {
  EVENT_CATEGORIES,
  EVENT_STATUSES,
  type Aspirant,
  type AspirantInquiry,
  type CampaignVideo,
  type CommitteeMember,
  type CommunityAnnouncement,
  type CommunityEvent,
  type EventCategory,
  type EventStatus,
  type MemberRegistration,
  type NgwatanoDatabase,
} from '../types/ngwatano';

const STORAGE_KEY = 'ngwatano_kilifi_db_v1';
const COSIGNED_KEY = 'ngwatano_cosigned_inquiries_v1';
const ADMIN_PASSCODE_KEY = 'ngwatano_admin_passcode_v1';
const ADMIN_GATE_ENABLED_KEY = 'ngwatano_admin_gate_enabled_v1';
const ADMIN_UNLOCKED_KEY = 'ngwatano_admin_unlocked_v1';
export const DEFAULT_ADMIN_PASSCODE = 'NGWATANO2026';

export function getAdminPasscode(): string {
  return localStorage.getItem(ADMIN_PASSCODE_KEY) || DEFAULT_ADMIN_PASSCODE;
}

export function setAdminPasscode(code: string): void {
  localStorage.setItem(ADMIN_PASSCODE_KEY, code.trim() || DEFAULT_ADMIN_PASSCODE);
}

export function isAdminGateEnabled(): boolean {
  const raw = localStorage.getItem(ADMIN_GATE_ENABLED_KEY);
  return raw === null ? true : raw === 'true';
}

export function setAdminGateEnabled(enabled: boolean): void {
  localStorage.setItem(ADMIN_GATE_ENABLED_KEY, String(enabled));
}

export function isAdminUnlocked(): boolean {
  if (!isAdminGateEnabled()) return true;
  return sessionStorage.getItem(ADMIN_UNLOCKED_KEY) === 'true';
}

export function setAdminUnlocked(unlocked: boolean): void {
  if (unlocked) {
    sessionStorage.setItem(ADMIN_UNLOCKED_KEY, 'true');
  } else {
    sessionStorage.removeItem(ADMIN_UNLOCKED_KEY);
  }
}

function cloneSeed(): NgwatanoDatabase {
  return JSON.parse(JSON.stringify(SEED_DATABASE)) as NgwatanoDatabase;
}

function normalizeEventCategory(raw: string | undefined): EventCategory {
  if (raw === 'Town Hall') return 'Baraza';
  if (raw && (EVENT_CATEGORIES as string[]).includes(raw)) {
    return raw as EventCategory;
  }
  return 'Baraza';
}

function normalizeEventStatus(raw: string | undefined): EventStatus {
  if (raw && (EVENT_STATUSES as string[]).includes(raw)) {
    return raw as EventStatus;
  }
  return 'Upcoming';
}

function normalizeEvents(rawEvents: Partial<CommunityEvent>[]): CommunityEvent[] {
  return rawEvents.map((e, idx) => ({
    id: e.id ?? `evt-legacy-${idx}`,
    title: e.title ?? 'Community Notice',
    category: normalizeEventCategory(e.category as string | undefined),
    date: e.date ?? '2026-12-19',
    endDate: e.endDate || undefined,
    timeLabel: e.timeLabel ?? '10:00 A.M.',
    venue: e.venue ?? 'Kilifi County',
    constituency: e.constituency ?? 'Countywide',
    ward: e.ward || undefined,
    chairpersonOrHost: e.chairpersonOrHost || undefined,
    summary: e.summary ?? '',
    posterUrl: e.posterUrl || undefined,
    featured: Boolean(e.featured),
    isMajorAnnouncement: Boolean(e.isMajorAnnouncement),
    status: normalizeEventStatus(e.status as string | undefined),
  }));
}

export function loadDatabase(): NgwatanoDatabase {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const initial = cloneSeed();
      localStorage.setItem(STORAGE_KEY, JSON.stringify(initial));
      return initial;
    }
    const parsed = JSON.parse(raw) as Partial<NgwatanoDatabase>;
    if (!parsed || !Array.isArray(parsed.aspirants) || !Array.isArray(parsed.events)) {
      const fallback = cloneSeed();
      localStorage.setItem(STORAGE_KEY, JSON.stringify(fallback));
      return fallback;
    }
    const rawCommittee = Array.isArray(parsed.committee)
      ? parsed.committee
      : SEED_DATABASE.committee;
    const normalizedCommittee: CommitteeMember[] = rawCommittee.map((c) => ({
      ...c,
      category:
        c.category === 'Constituency & Ward Coordinators' ||
        c.category === 'Executive'
          ? c.category
          : c.role.toLowerCase().includes('coordinator')
          ? 'Constituency & Ward Coordinators'
          : 'Executive',
    }));

    const normalizedEvents = normalizeEvents(parsed.events);
    const parsedVersion = parsed.version ?? 1;
    let finalEvents = normalizedEvents;
    let finalAspirants = parsed.aspirants;
    let finalInquiries = Array.isArray(parsed.inquiries) ? parsed.inquiries : [];

    const legacyDemoMarkers = [
      'aqz-KE-bpKQ',
      'LXb3EKWsInQ',
      'bigbuckbunny',
      'blender.org',
      'commondatastorage.googleapis.com',
    ];
    let didStripLegacyVideos = false;
    const cleanLegacyVideos = (videos: CampaignVideo[] | undefined) => {
      if (!Array.isArray(videos)) return [];
      const filtered = videos.filter((v) => {
        const lower = (v.url || '').toLowerCase();
        return !legacyDemoMarkers.some((marker) =>
          lower.includes(marker.toLowerCase())
        );
      });
      if (filtered.length !== videos.length) {
        didStripLegacyVideos = true;
      }
      return filtered;
    };

    if (parsedVersion < SEED_DATABASE.version) {
      const existingEventIds = new Set(normalizedEvents.map((e) => e.id));
      const newSeedEvents = SEED_DATABASE.events.filter((e) => !existingEventIds.has(e.id));
      finalEvents = [...normalizedEvents, ...newSeedEvents];

      const seedAspirantMap = new Map(
        SEED_DATABASE.aspirants.map((a) => [a.id, a])
      );
      const realSenator = seedAspirantMap.get('asp-sen-1');

      finalAspirants = parsed.aspirants.map((asp) => {
        if (parsedVersion < 5 && asp.id === 'asp-sen-1' && realSenator) {
          const cleanedSenVideos = cleanLegacyVideos(asp.videos);
          return {
            ...realSenator,
            videos: cleanedSenVideos.length > 0 ? cleanedSenVideos : realSenator.videos,
          };
        }
        const seedMatch = seedAspirantMap.get(asp.id);
        const cleanedVideos = cleanLegacyVideos(asp.videos);
        const policyCommitments =
          seedMatch && (!asp.policyCommitments || asp.policyCommitments.length === 0)
            ? seedMatch.policyCommitments
            : asp.policyCommitments;
        return {
          ...asp,
          videos: cleanedVideos,
          policyCommitments,
        };
      });

      if (parsedVersion < 5) {
        const senIndex = finalAspirants.findIndex((a) => a.id === 'asp-sen-1');
        if (senIndex > 0) {
          const [senRecord] = finalAspirants.splice(senIndex, 1);
          finalAspirants.unshift(senRecord);
        }
      }

      const seedEndSen = SEED_DATABASE.inquiries.find((i) => i.id === 'end-sen-1');
      if (parsedVersion < 5 && seedEndSen) {
        finalInquiries = finalInquiries.map((inq) =>
          inq.id === 'end-sen-1' ? seedEndSen : inq
        );
      }

      const existingInquiryIds = new Set(finalInquiries.map((i) => i.id));
      const newSeedInquiries = SEED_DATABASE.inquiries.filter(
        (i) => !existingInquiryIds.has(i.id)
      );
      finalInquiries = [...finalInquiries, ...newSeedInquiries];
    }

    finalAspirants = finalAspirants.map((asp) => ({
      ...asp,
      videos: cleanLegacyVideos(asp.videos),
    }));

    const migrated: NgwatanoDatabase = {
      version: SEED_DATABASE.version,
      announcement:
        parsed.announcement && typeof parsed.announcement.text === 'string'
          ? parsed.announcement
          : SEED_DATABASE.announcement,
      aspirants: finalAspirants,
      events: finalEvents,
      members: Array.isArray(parsed.members) ? parsed.members : [],
      inquiries: finalInquiries,
      committee: normalizedCommittee,
    };

    if (parsedVersion < SEED_DATABASE.version || didStripLegacyVideos) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(migrated));
    }

    return migrated;
  } catch {
    return cloneSeed();
  }
}

export function saveDatabase(db: NgwatanoDatabase): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
  window.dispatchEvent(new Event('ngwatano-db-updated'));
}

export function resetDatabaseToSeed(): NgwatanoDatabase {
  const fresh = cloneSeed();
  saveDatabase(fresh);
  return fresh;
}

export function slugifyName(name: string): string {
  return name
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-');
}

export function getAspirants(): Aspirant[] {
  return loadDatabase().aspirants;
}

export function getAspirantBySlug(slug: string): Aspirant | undefined {
  return loadDatabase().aspirants.find((a) => a.slug === slug);
}

export function upsertAspirant(aspirant: Aspirant): NgwatanoDatabase {
  const db = loadDatabase();
  const idx = db.aspirants.findIndex((a) => a.id === aspirant.id);
  if (idx >= 0) {
    db.aspirants[idx] = aspirant;
  } else {
    db.aspirants.unshift(aspirant);
  }
  saveDatabase(db);
  return db;
}

export function deleteAspirant(aspirantId: string): NgwatanoDatabase {
  const db = loadDatabase();
  db.aspirants = db.aspirants.filter((a) => a.id !== aspirantId);
  saveDatabase(db);
  return db;
}

export function addVideoToAspirant(
  aspirantId: string,
  video: CampaignVideo
): NgwatanoDatabase {
  const db = loadDatabase();
  db.aspirants = db.aspirants.map((a) =>
    a.id === aspirantId ? { ...a, videos: [video, ...a.videos] } : a
  );
  saveDatabase(db);
  window.dispatchEvent(new Event('ngwatano-db-updated'));
  return db;
}

export function updateVideoOnAspirant(
  aspirantId: string,
  video: CampaignVideo
): NgwatanoDatabase {
  const db = loadDatabase();
  db.aspirants = db.aspirants.map((a) =>
    a.id === aspirantId
      ? {
          ...a,
          videos: a.videos.map((v) => (v.id === video.id ? video : v)),
        }
      : a
  );
  saveDatabase(db);
  window.dispatchEvent(new Event('ngwatano-db-updated'));
  return db;
}

export function removeVideoFromAspirant(
  aspirantId: string,
  videoId: string
): NgwatanoDatabase {
  const db = loadDatabase();
  db.aspirants = db.aspirants.map((a) =>
    a.id === aspirantId
      ? { ...a, videos: a.videos.filter((v) => v.id !== videoId) }
      : a
  );
  saveDatabase(db);
  window.dispatchEvent(new Event('ngwatano-db-updated'));
  return db;
}

export function getEvents(): CommunityEvent[] {
  return loadDatabase().events;
}

export function upsertEvent(event: CommunityEvent): NgwatanoDatabase {
  const db = loadDatabase();
  const idx = db.events.findIndex((e) => e.id === event.id);
  if (idx >= 0) {
    db.events[idx] = event;
  } else {
    db.events.unshift(event);
  }
  saveDatabase(db);
  return db;
}

export function deleteEvent(eventId: string): NgwatanoDatabase {
  const db = loadDatabase();
  db.events = db.events.filter((e) => e.id !== eventId);
  saveDatabase(db);
  return db;
}

export function toggleEventMajorAnnouncement(eventId: string): NgwatanoDatabase {
  const db = loadDatabase();
  db.events = db.events.map((e) =>
    e.id === eventId
      ? { ...e, isMajorAnnouncement: !e.isMajorAnnouncement }
      : e
  );
  saveDatabase(db);
  return db;
}

export function setEventStatus(
  eventId: string,
  status: EventStatus
): NgwatanoDatabase {
  const db = loadDatabase();
  db.events = db.events.map((e) =>
    e.id === eventId ? { ...e, status } : e
  );
  saveDatabase(db);
  return db;
}

export function addMemberRegistration(
  member: Omit<MemberRegistration, 'id' | 'createdAt'>
): MemberRegistration {
  const db = loadDatabase();
  const entry: MemberRegistration = {
    ...member,
    id: `mem-${Date.now()}`,
    createdAt: new Date().toISOString(),
  };
  db.members.unshift(entry);
  saveDatabase(db);
  return entry;
}

export function addAspirantInquiry(
  inquiry: Omit<AspirantInquiry, 'id' | 'status' | 'createdAt'>
): AspirantInquiry {
  const db = loadDatabase();
  const entry: AspirantInquiry = {
    ...inquiry,
    id: `inq-${Date.now()}`,
    coSignCount: inquiry.inquiryType === 'Endorsement Note' ? 1 : undefined,
    status: 'New',
    createdAt: new Date().toISOString(),
  };
  db.inquiries.unshift(entry);
  saveDatabase(db);
  return entry;
}

export function getCoSignedInquiryIds(): string[] {
  try {
    const raw = localStorage.getItem(COSIGNED_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((x) => typeof x === 'string') : [];
  } catch {
    return [];
  }
}

export function toggleCoSignInquiry(inquiryId: string): {
  coSigned: boolean;
  coSignedIds: string[];
} {
  const currentIds = new Set(getCoSignedInquiryIds());
  const willCoSign = !currentIds.has(inquiryId);
  if (willCoSign) {
    currentIds.add(inquiryId);
  } else {
    currentIds.delete(inquiryId);
  }

  const nextIds = Array.from(currentIds);
  localStorage.setItem(COSIGNED_KEY, JSON.stringify(nextIds));

  const db = loadDatabase();
  db.inquiries = db.inquiries.map((inq) => {
    if (inq.id !== inquiryId) return inq;
    const base = inq.coSignCount ?? 0;
    return {
      ...inq,
      coSignCount: Math.max(0, base + (willCoSign ? 1 : -1)),
    };
  });
  saveDatabase(db);

  return { coSigned: willCoSign, coSignedIds: nextIds };
}

export function toggleInquiryStatus(inquiryId: string): NgwatanoDatabase {
  const db = loadDatabase();
  db.inquiries = db.inquiries.map((inq) =>
    inq.id === inquiryId
      ? { ...inq, status: inq.status === 'New' ? 'Reviewed' : 'New' }
      : inq
  );
  saveDatabase(db);
  return db;
}

export function updateAnnouncement(
  announcement: CommunityAnnouncement
): NgwatanoDatabase {
  const db = loadDatabase();
  db.announcement = announcement;
  saveDatabase(db);
  window.dispatchEvent(new Event('ngwatano-db-updated'));
  return db;
}

export function upsertCommitteeMember(
  member: CommitteeMember
): NgwatanoDatabase {
  const db = loadDatabase();
  const idx = db.committee.findIndex((c) => c.id === member.id);
  if (idx >= 0) {
    db.committee[idx] = member;
  } else {
    db.committee.push(member);
  }
  saveDatabase(db);
  window.dispatchEvent(new Event('ngwatano-db-updated'));
  return db;
}

export function deleteCommitteeMember(memberId: string): NgwatanoDatabase {
  const db = loadDatabase();
  db.committee = db.committee.filter((c) => c.id !== memberId);
  saveDatabase(db);
  window.dispatchEvent(new Event('ngwatano-db-updated'));
  return db;
}

export function moveCommitteeMember(
  memberId: string,
  direction: 'up' | 'down'
): NgwatanoDatabase {
  const db = loadDatabase();
  const idx = db.committee.findIndex((c) => c.id === memberId);
  if (idx < 0) return db;
  const targetIdx = direction === 'up' ? idx - 1 : idx + 1;
  if (targetIdx < 0 || targetIdx >= db.committee.length) return db;
  const nextList = [...db.committee];
  const [moved] = nextList.splice(idx, 1);
  nextList.splice(targetIdx, 0, moved);
  db.committee = nextList;
  saveDatabase(db);
  window.dispatchEvent(new Event('ngwatano-db-updated'));
  return db;
}

export function setInquiryStatus(
  inquiryId: string,
  status: AspirantInquiry['status']
): NgwatanoDatabase {
  const db = loadDatabase();
  db.inquiries = db.inquiries.map((inq) =>
    inq.id === inquiryId ? { ...inq, status } : inq
  );
  saveDatabase(db);
  window.dispatchEvent(new Event('ngwatano-db-updated'));
  return db;
}

export function importFullDatabaseJson(jsonText: string): NgwatanoDatabase {
  const parsed = JSON.parse(jsonText) as Partial<NgwatanoDatabase>;
  if (!parsed || !Array.isArray(parsed.aspirants) || !Array.isArray(parsed.events)) {
    throw new Error('Invalid Ngwatano backup JSON: missing aspirants or events array.');
  }
  const normalized: NgwatanoDatabase = {
    version: parsed.version ?? 1,
    announcement:
      parsed.announcement && typeof parsed.announcement.text === 'string'
        ? parsed.announcement
        : SEED_DATABASE.announcement,
    aspirants: parsed.aspirants,
    events: normalizeEvents(parsed.events),
    members: Array.isArray(parsed.members) ? parsed.members : [],
    inquiries: Array.isArray(parsed.inquiries) ? parsed.inquiries : [],
    committee: Array.isArray(parsed.committee) ? parsed.committee : SEED_DATABASE.committee,
  };
  saveDatabase(normalized);
  window.dispatchEvent(new Event('ngwatano-db-updated'));
  return normalized;
}

export function exportDatabaseJson(): string {
  return JSON.stringify(loadDatabase(), null, 2);
}

export function downloadTextFile(
  filename: string,
  content: string,
  mimeType = 'text/plain;charset=utf-8'
): void {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

function escapeCsvCell(value: string | undefined): string {
  const raw = value ?? '';
  if (raw.includes(',') || raw.includes('"') || raw.includes('\n')) {
    return `"${raw.replace(/"/g, '""')}"`;
  }
  return raw;
}

export function exportMembersCsv(members: MemberRegistration[]): void {
  const header = ['ID', 'Full Name', 'Phone', 'Email', 'Constituency', 'Ward', 'Interest', 'Notes', 'Registered At'];
  const rows = members.map((m) => [
    m.id,
    m.fullName,
    m.phone,
    m.email ?? '',
    m.constituency,
    m.ward,
    m.interest,
    m.notes ?? '',
    m.createdAt,
  ]);
  const csv = [header, ...rows]
    .map((row) => row.map(escapeCsvCell).join(','))
    .join('\n');
  downloadTextFile('ngwatano-members.csv', csv, 'text/csv;charset=utf-8');
}

export function exportInquiriesCsv(inquiries: AspirantInquiry[]): void {
  const header = [
    'ID',
    'Type',
    'Aspirant',
    'Sender Name',
    'Phone',
    'Email',
    'Ward',
    'Message',
    'Status',
    'Submitted At',
  ];
  const rows = inquiries.map((inq) => [
    inq.id,
    inq.inquiryType ?? 'Question',
    inq.aspirantName,
    inq.senderName,
    inq.senderPhone,
    inq.senderEmail ?? '',
    inq.senderWard,
    inq.question,
    inq.status,
    inq.createdAt,
  ]);
  const csv = [header, ...rows]
    .map((row) => row.map(escapeCsvCell).join(','))
    .join('\n');
  downloadTextFile('ngwatano-inquiries.csv', csv, 'text/csv;charset=utf-8');
}
