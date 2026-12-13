export type SeatType =
  | 'Governor'
  | 'Senator'
  | 'Women Representative'
  | 'MP'
  | 'MCA';

export const SEAT_TYPES: SeatType[] = [
  'Governor',
  'Senator',
  'Women Representative',
  'MP',
  'MCA',
];

export interface CampaignVideo {
  id: string;
  title: string;
  url: string;
  publishedAt: string;
  duration?: string;
  description?: string;
}

export interface ManifestoPillar {
  id: string;
  title: string;
  summary: string;
}

export interface Aspirant {
  id: string;
  slug: string;
  fullName: string;
  seat: SeatType;
  constituency: string; // "Countywide" for Governor/Senator/Women Rep, or specific Kilifi constituency
  ward?: string; // Specific ward for MCA
  partyOrCoalition: string;
  endorsedStatus:
    | 'Official Flagbearer'
    | 'Endorsed'
    | 'Community Candidate'
    | 'Archived';
  featured: boolean;
  tagline: string;
  bio: string;
  messageToKilifi: string;
  portraitUrl: string;
  phone?: string;
  whatsappNumber?: string;
  manifestoPillars: ManifestoPillar[];
  videos: CampaignVideo[];
  createdAt: string;
}

export interface CommunityEvent {
  id: string;
  title: string;
  category: 'Ceremony' | 'Town Hall' | 'Mobilization' | 'Announcement';
  date: string; // ISO YYYY-MM-DD
  timeLabel: string;
  venue: string;
  constituency: string;
  ward?: string;
  chairpersonOrHost?: string;
  summary: string;
  posterUrl?: string;
  featured: boolean;
}

export type MemberParticipationRole =
  | 'General Member'
  | 'Ward Volunteer'
  | 'Chama / Group Representative'
  | 'Event & Baraza Updates'
  | 'Volunteer Mobilizer'
  | 'Youth Wing'
  | 'Women League'
  | 'Elders Council';

export interface MemberRegistration {
  id: string;
  fullName: string;
  phone: string;
  email?: string;
  constituency: string;
  ward: string;
  interest: MemberParticipationRole;
  notes?: string;
  createdAt: string;
}

export interface AspirantInquiry {
  id: string;
  aspirantId: string;
  aspirantName: string;
  inquiryType?: 'Question' | 'Endorsement Note';
  senderName: string;
  senderPhone: string;
  senderEmail?: string;
  senderWard: string;
  question: string;
  status: 'New' | 'Reviewed' | 'Replied/Resolved';
  createdAt: string;
}

export interface CommitteeMember {
  id: string;
  name: string;
  role: string;
  category: 'Executive' | 'Constituency & Ward Coordinators';
  chapter: string;
  contact?: string;
  responsibility: string;
}

export interface CommunityAnnouncement {
  enabled: boolean;
  text: string;
  linkLabel: string;
  linkTo: string;
}

export interface NgwatanoDatabase {
  version: number;
  announcement: CommunityAnnouncement;
  aspirants: Aspirant[];
  events: CommunityEvent[];
  members: MemberRegistration[];
  inquiries: AspirantInquiry[];
  committee: CommitteeMember[];
}
