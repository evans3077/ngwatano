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

const CSV_FORMULA_PREFIX_RE = /^[\s\u00A0]*[=+\-@]|^[\t\r]/;

export function escapeCsvCell(value: string | undefined): string {
  const raw = value ?? '';
  const neutralized = CSV_FORMULA_PREFIX_RE.test(raw) ? `'${raw}` : raw;
  if (
    neutralized !== raw ||
    neutralized.includes(',') ||
    neutralized.includes('"') ||
    neutralized.includes('\n') ||
    neutralized.includes('\r')
  ) {
    return `"${neutralized.replace(/"/g, '""')}"`;
  }
  return neutralized;
}

export function buildMembersCsv(members: MemberRegistration[]): string {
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
  return [header, ...rows]
    .map((row) => row.map(escapeCsvCell).join(','))
    .join('\n');
}

export function exportMembersCsv(members: MemberRegistration[]): void {
  downloadTextFile(
    'ngwatano-members.csv',
    buildMembersCsv(members),
    'text/csv;charset=utf-8'
  );
}

export function buildInquiriesCsv(inquiries: AspirantInquiry[]): string {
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
  return [header, ...rows]
    .map((row) => row.map(escapeCsvCell).join(','))
    .join('\n');
}

export function exportInquiriesCsv(inquiries: AspirantInquiry[]): void {
  downloadTextFile(
    'ngwatano-inquiries.csv',
    buildInquiriesCsv(inquiries),
    'text/csv;charset=utf-8'
  );
}
