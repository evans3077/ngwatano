import { downloadTextFile, slugifyName } from '../services/storageService';
import type { CommunityEvent } from '../types/ngwatano';

export interface CalendarCell {
  isoDate: string;
  dayNumber: number;
  inCurrentMonth: boolean;
}

export function pad2(num: number): string {
  return String(num).padStart(2, '0');
}

export function toIsoDate(year: number, monthIndex: number, day: number): string {
  return `${year}-${pad2(monthIndex + 1)}-${pad2(day)}`;
}

export function getTodayIsoDate(): string {
  const now = new Date();
  return toIsoDate(now.getFullYear(), now.getMonth(), now.getDate());
}

export function parseIsoParts(isoDate: string): {
  year: number;
  monthIndex: number;
  day: number;
} {
  const parts = isoDate.split('-').map((n) => Number.parseInt(n, 10));
  if (parts.length !== 3 || parts.some((n) => Number.isNaN(n))) {
    const now = new Date();
    return {
      year: now.getFullYear(),
      monthIndex: now.getMonth(),
      day: now.getDate(),
    };
  }
  return {
    year: parts[0],
    monthIndex: parts[1] - 1,
    day: parts[2],
  };
}

export function formatLongDate(isoDate: string): string {
  const { year, monthIndex, day } = parseIsoParts(isoDate);
  const d = new Date(year, monthIndex, day, 12, 0, 0);
  return d.toLocaleDateString('en-KE', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

export function formatShortDateRange(startIso: string, endIso?: string): string {
  const startParts = parseIsoParts(startIso);
  const startDate = new Date(
    startParts.year,
    startParts.monthIndex,
    startParts.day,
    12,
    0,
    0
  );
  const startFmt = startDate.toLocaleDateString('en-KE', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });

  if (!endIso || endIso <= startIso) {
    return startFmt;
  }

  const endParts = parseIsoParts(endIso);
  const endDate = new Date(
    endParts.year,
    endParts.monthIndex,
    endParts.day,
    12,
    0,
    0
  );
  if (
    startParts.year === endParts.year &&
    startParts.monthIndex === endParts.monthIndex
  ) {
    return `${startParts.day}–${endParts.day} ${endDate.toLocaleDateString('en-KE', {
      month: 'short',
      year: 'numeric',
    })}`;
  }

  const endFmt = endDate.toLocaleDateString('en-KE', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
  return `${startFmt} – ${endFmt}`;
}

export function formatMonthHeading(year: number, monthIndex: number): string {
  const d = new Date(year, monthIndex, 1, 12, 0, 0);
  return d.toLocaleDateString('en-KE', {
    month: 'long',
    year: 'numeric',
  });
}

export function getMonthKey(isoDate: string): string {
  return isoDate.slice(0, 7);
}

export function formatMonthKeyHeading(monthKey: string): string {
  const [y, m] = monthKey.split('-').map((n) => Number.parseInt(n, 10));
  if (Number.isNaN(y) || Number.isNaN(m)) return monthKey;
  return formatMonthHeading(y, m - 1);
}

export function formatShortMonthChip(monthKey: string): string {
  const [y, m] = monthKey.split('-').map((n) => Number.parseInt(n, 10));
  if (Number.isNaN(y) || Number.isNaN(m)) return monthKey;
  const d = new Date(y, m - 1, 1, 12, 0, 0);
  return d.toLocaleDateString('en-KE', {
    month: 'short',
    year: 'numeric',
  });
}

export function formatTimelineDayLabel(startIso: string, endIso?: string): string {
  const startParts = parseIsoParts(startIso);
  const startDate = new Date(
    startParts.year,
    startParts.monthIndex,
    startParts.day,
    12,
    0,
    0
  );

  if (!endIso || endIso <= startIso) {
    return startDate.toLocaleDateString('en-KE', {
      weekday: 'short',
      day: 'numeric',
      month: 'short',
    });
  }

  const endParts = parseIsoParts(endIso);
  const endDate = new Date(
    endParts.year,
    endParts.monthIndex,
    endParts.day,
    12,
    0,
    0
  );
  if (
    startParts.year === endParts.year &&
    startParts.monthIndex === endParts.monthIndex
  ) {
    const mon = endDate.toLocaleDateString('en-KE', { month: 'short' });
    return `${startParts.day}–${endParts.day} ${mon}`;
  }

  const s = startDate.toLocaleDateString('en-KE', {
    day: 'numeric',
    month: 'short',
  });
  const e = endDate.toLocaleDateString('en-KE', {
    day: 'numeric',
    month: 'short',
  });
  return `${s} – ${e}`;
}

export interface TimelineDateParts {
  dayDisplay: string;
  monthShort: string;
  weekdayShort: string;
  isRange: boolean;
}

export function splitTimelineDateParts(
  startIso: string,
  endIso?: string
): TimelineDateParts {
  const startParts = parseIsoParts(startIso);
  const startDate = new Date(
    startParts.year,
    startParts.monthIndex,
    startParts.day,
    12,
    0,
    0
  );
  const monthShort = startDate
    .toLocaleDateString('en-KE', { month: 'short' })
    .toUpperCase();
  const weekdayShort = startDate.toLocaleDateString('en-KE', {
    weekday: 'short',
  });

  if (endIso && endIso > startIso) {
    const endParts = parseIsoParts(endIso);
    if (
      startParts.year === endParts.year &&
      startParts.monthIndex === endParts.monthIndex
    ) {
      return {
        dayDisplay: `${pad2(startParts.day)}–${pad2(endParts.day)}`,
        monthShort,
        weekdayShort: `${endParts.day - startParts.day + 1}-day window`,
        isRange: true,
      };
    }
    const endDate = new Date(
      endParts.year,
      endParts.monthIndex,
      endParts.day,
      12,
      0,
      0
    );
    const endMon = endDate
      .toLocaleDateString('en-KE', { month: 'short' })
      .toUpperCase();
    return {
      dayDisplay: `${pad2(startParts.day)} ${monthShort}`,
      monthShort: `→ ${pad2(endParts.day)} ${endMon}`,
      weekdayShort: 'Multi-day',
      isRange: true,
    };
  }

  return {
    dayDisplay: pad2(startParts.day),
    monthShort,
    weekdayShort,
    isRange: false,
  };
}

export function getRelativeDayLabel(
  startIso: string,
  todayIso: string,
  endIso?: string
): string {
  const effectiveEnd = endIso && endIso >= startIso ? endIso : startIso;
  if (todayIso >= startIso && todayIso <= effectiveEnd) {
    return 'Happening Today';
  }

  const startParts = parseIsoParts(startIso);
  const todayParts = parseIsoParts(todayIso);
  const startUtc = Date.UTC(
    startParts.year,
    startParts.monthIndex,
    startParts.day
  );
  const todayUtc = Date.UTC(
    todayParts.year,
    todayParts.monthIndex,
    todayParts.day
  );
  const diffDays = Math.round((startUtc - todayUtc) / (1000 * 60 * 60 * 24));

  if (diffDays === 1) return 'Tomorrow';
  if (diffDays > 1 && diffDays <= 45) return `In ${diffDays} days`;
  if (diffDays > 45) {
    const months = Math.round(diffDays / 30);
    return `In ~${months} months`;
  }
  if (diffDays === -1) return 'Yesterday';
  return `${Math.abs(diffDays)} days ago`;
}

export function getMonthGridCells(year: number, monthIndex: number): CalendarCell[] {
  const firstDayOfMonth = new Date(year, monthIndex, 1, 12, 0, 0);
  const startWeekday = firstDayOfMonth.getDay(); // 0 = Sun
  const daysInMonth = new Date(year, monthIndex + 1, 0, 12, 0, 0).getDate();

  const totalCells = startWeekday + daysInMonth > 35 ? 42 : 35;
  const cells: CalendarCell[] = [];

  for (let i = 0; i < totalCells; i++) {
    const offsetDay = i - startWeekday + 1;
    const cellDate = new Date(year, monthIndex, offsetDay, 12, 0, 0);
    cells.push({
      isoDate: toIsoDate(
        cellDate.getFullYear(),
        cellDate.getMonth(),
        cellDate.getDate()
      ),
      dayNumber: cellDate.getDate(),
      inCurrentMonth: cellDate.getMonth() === monthIndex,
    });
  }

  return cells;
}

export function eventOccursOnDate(evt: CommunityEvent, isoDate: string): boolean {
  if (evt.endDate && evt.endDate >= evt.date) {
    return isoDate >= evt.date && isoDate <= evt.endDate;
  }
  return evt.date === isoDate;
}

export function formatLocationLabel(evt: CommunityEvent): string {
  return evt.ward ? `${evt.ward} Ward, ${evt.constituency}` : evt.constituency;
}

export function findNearestEventForDate(
  events: CommunityEvent[],
  targetIso: string
): CommunityEvent | undefined {
  if (events.length === 0) return undefined;

  const sortedAsc = [...events].sort((a, b) => a.date.localeCompare(b.date));
  const upcoming = sortedAsc.find(
    (evt) => evt.date >= targetIso || (evt.endDate ? evt.endDate >= targetIso : false)
  );
  if (upcoming) return upcoming;

  return sortedAsc[sortedAsc.length - 1];
}

export function isEventPast(
  evt: CommunityEvent,
  todayIso: string = getTodayIsoDate()
): boolean {
  if (evt.status === 'Recap') return true;
  const effectiveEnd =
    evt.endDate && evt.endDate >= evt.date ? evt.endDate : evt.date;
  return effectiveEnd < todayIso;
}

export function sortEventsForAgenda(
  events: CommunityEvent[],
  todayIso: string = getTodayIsoDate()
): {
  active: CommunityEvent[];
  recaps: CommunityEvent[];
} {
  const active = events
    .filter((e) => !isEventPast(e, todayIso))
    .sort((a, b) => {
      if (a.isMajorAnnouncement !== b.isMajorAnnouncement) {
        return a.isMajorAnnouncement ? -1 : 1;
      }
      return a.date.localeCompare(b.date);
    });

  const recaps = events
    .filter((e) => isEventPast(e, todayIso))
    .sort((a, b) => b.date.localeCompare(a.date));

  return { active, recaps };
}

export function buildEventWhatsAppUrl(evt: CommunityEvent): string {
  const pageUrl =
    typeof window !== 'undefined'
      ? `${window.location.origin}/events`
      : 'https://ngwatano.ke/events';

  const statusNote =
    evt.status !== 'Upcoming' ? ` [${evt.status}]` : '';
  const area = formatLocationLabel(evt);
  const dateLabel = formatShortDateRange(evt.date, evt.endDate);

  const lines = [
    `*NGWATANO — Kilifi Kamba Community*`,
    `${evt.isMajorAnnouncement ? 'Major Announcement: ' : ''}${evt.title}${statusNote}`,
    `Date: ${dateLabel} · ${evt.timeLabel}`,
    `Venue: ${evt.venue} (${area})`,
    evt.chairpersonOrHost ? `Host: ${evt.chairpersonOrHost}` : '',
    '',
    evt.summary,
    '',
    `Calendar & details: ${pageUrl}`,
  ].filter(Boolean);

  return `https://wa.me/?text=${encodeURIComponent(lines.join('\n'))}`;
}

function parseStartTime24h(timeLabel: string): { hour: number; minute: number } | null {
  const match = timeLabel.match(/(\d{1,2})(?::(\d{2}))?\s*(a\.?m\.?|p\.?m\.?)?/i);
  if (!match) return null;
  let hour = Number.parseInt(match[1], 10);
  const minute = match[2] ? Number.parseInt(match[2], 10) : 0;
  const meridiem = match[3]?.toLowerCase().replace(/\./g, '') ?? '';

  if (meridiem === 'pm' && hour < 12) hour += 12;
  if (meridiem === 'am' && hour === 12) hour = 0;
  if (hour > 23 || minute > 59) return null;

  return { hour, minute };
}

function escapeIcsText(value: string): string {
  return value
    .replace(/\\/g, '\\\\')
    .replace(/;/g, '\\;')
    .replace(/,/g, '\\,')
    .replace(/\r?\n/g, '\\n');
}

function formatIcsUtcTimestamp(d: Date): string {
  return (
    `${d.getUTCFullYear()}${pad2(d.getUTCMonth() + 1)}${pad2(d.getUTCDate())}` +
    `T${pad2(d.getUTCHours())}${pad2(d.getUTCMinutes())}${pad2(d.getUTCSeconds())}Z`
  );
}

export function buildEventIcsContent(evt: CommunityEvent): string {
  const startParts = parseIsoParts(evt.date);
  const parsedTime = parseStartTime24h(evt.timeLabel);
  const isMultiDay = Boolean(evt.endDate && evt.endDate > evt.date);

  let dtStartLine: string;
  let dtEndLine: string;

  if (isMultiDay || !parsedTime) {
    const startCompact = `${startParts.year}${pad2(startParts.monthIndex + 1)}${pad2(startParts.day)}`;
    const endParts = evt.endDate ? parseIsoParts(evt.endDate) : startParts;
    const exclusiveEnd = new Date(
      endParts.year,
      endParts.monthIndex,
      endParts.day + 1,
      12,
      0,
      0
    );
    const endCompact = `${exclusiveEnd.getFullYear()}${pad2(
      exclusiveEnd.getMonth() + 1
    )}${pad2(exclusiveEnd.getDate())}`;
    dtStartLine = `DTSTART;VALUE=DATE:${startCompact}`;
    dtEndLine = `DTEND;VALUE=DATE:${endCompact}`;
  } else {
    // Convert East Africa Time (UTC+3) to UTC Z timestamp for broad calendar app compatibility
    const startUtc = new Date(
      Date.UTC(
        startParts.year,
        startParts.monthIndex,
        startParts.day,
        parsedTime.hour - 3,
        parsedTime.minute,
        0
      )
    );
    const endUtc = new Date(startUtc.getTime() + 2 * 60 * 60 * 1000);
    dtStartLine = `DTSTART:${formatIcsUtcTimestamp(startUtc)}`;
    dtEndLine = `DTEND:${formatIcsUtcTimestamp(endUtc)}`;
  }

  const area = formatLocationLabel(evt);
  const location = `${evt.venue}, ${area}, Kilifi County`;
  const descriptionParts = [
    evt.summary,
    evt.chairpersonOrHost ? `Host: ${evt.chairpersonOrHost}` : '',
    `Category: ${evt.category} (${evt.status})`,
    'The Kilifi Kamba Community — NGWATANO',
  ].filter(Boolean);

  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//NGWATANO//Kilifi Community Calendar//EN',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'BEGIN:VEVENT',
    `UID:${evt.id}@ngwatano.kilifi`,
    `DTSTAMP:${formatIcsUtcTimestamp(new Date())}`,
    dtStartLine,
    dtEndLine,
    `SUMMARY:${escapeIcsText(evt.title)}`,
    `LOCATION:${escapeIcsText(location)}`,
    `DESCRIPTION:${escapeIcsText(descriptionParts.join('\n'))}`,
    'END:VEVENT',
    'END:VCALENDAR',
  ];

  return lines.join('\r\n');
}

export function downloadEventIcs(evt: CommunityEvent): void {
  const content = buildEventIcsContent(evt);
  const filename = `${slugifyName(evt.title) || 'ngwatano-event'}.ics`;
  downloadTextFile(filename, content, 'text/calendar;charset=utf-8');
}
