import { SEED_DATABASE } from '../data/seedData';
import type {
  Aspirant,
  AspirantInquiry,
  CampaignVideo,
  CommitteeMember,
  CommunityAnnouncement,
  CommunityEvent,
  MemberRegistration,
  NgwatanoDatabase,
} from '../types/ngwatano';

const STORAGE_KEY = 'ngwatano_kilifi_db_v1';

function cloneSeed(): NgwatanoDatabase {
  return JSON.parse(JSON.stringify(SEED_DATABASE)) as NgwatanoDatabase;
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

    return {
      version: parsed.version ?? 1,
      announcement:
        parsed.announcement && typeof parsed.announcement.text === 'string'
          ? parsed.announcement
          : SEED_DATABASE.announcement,
      aspirants: parsed.aspirants,
      events: parsed.events,
      members: Array.isArray(parsed.members) ? parsed.members : [],
      inquiries: Array.isArray(parsed.inquiries) ? parsed.inquiries : [],
      committee: normalizedCommittee,
    };
  } catch {
    return cloneSeed();
  }
}

export function saveDatabase(db: NgwatanoDatabase): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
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
    status: 'New',
    createdAt: new Date().toISOString(),
  };
  db.inquiries.unshift(entry);
  saveDatabase(db);
  return entry;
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
    events: parsed.events,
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
