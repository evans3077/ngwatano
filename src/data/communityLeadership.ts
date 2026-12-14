export interface OfficeHolder {
  id: string;
  role: string;
  name: string;
  initials: string;
  photoUrl?: string;
}

export interface CharterStatementBlock {
  id: 'vision' | 'mission' | 'values' | 'objectives';
  index: string;
  title: string;
  content: string;
}

export const OFFICIAL_TAGLINE = 'ONE COMMUNITY. ONE VOICE. ONE FUTURE';

export const COMMUNITY_LEADERSHIP: OfficeHolder[] = [
  {
    id: 'lead-patron',
    role: 'Patron',
    name: 'Advocate Geoffrey Wambua Kilonzo',
    initials: 'GK',
  },
  {
    id: 'lead-spokesperson',
    role: 'Spokesperson',
    name: 'Dr. Titus Mutua Kangangi, PhD',
    initials: 'TM',
  },
  {
    id: 'lead-chairman',
    role: 'Chairman',
    name: 'Mr. Augustus Munyoki Mulwa',
    initials: 'AM',
  },
];

export const VMVO_SECTIONS: CharterStatementBlock[] = [
  {
    id: 'vision',
    index: '01',
    title: 'Vision',
    content: 'Content coming from leadership.',
  },
  {
    id: 'mission',
    index: '02',
    title: 'Mission',
    content: 'Content coming from leadership.',
  },
  {
    id: 'values',
    index: '03',
    title: 'Values',
    content: 'Content coming from leadership.',
  },
  {
    id: 'objectives',
    index: '04',
    title: 'Objectives',
    content: 'Content coming from leadership.',
  },
];
