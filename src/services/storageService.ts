import type { AspirantInquiry, MemberRegistration } from '../types/ngwatano';

const COSIGNED_KEY = 'ngwatano_cosigned_inquiries_v1';

export function slugifyName(name: string): string {
  return name
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-');
}

export function getCoSignedInquiryIds(): string[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(COSIGNED_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed)
      ? parsed.filter((x): x is string => typeof x === 'string')
      : [];
  } catch {
    return [];
  }
}

export function toggleLocalCoSignList(inquiryId: string): {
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
  if (typeof window !== 'undefined') {
    try {
      localStorage.setItem(COSIGNED_KEY, JSON.stringify(nextIds));
    } catch {
      // Ignore storage quota errors in private browsing mode
    }
  }

  return { coSigned: willCoSign, coSignedIds: nextIds };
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
  const header = [
    'ID',
    'Full Name',
    'Phone',
    'Email',
    'Constituency',
    'Ward',
    'Interest',
    'Notes',
    'Registered At',
  ];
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
