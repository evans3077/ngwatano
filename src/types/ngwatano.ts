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
  thumbnailUrl?: string;
}

export interface ManifestoPillar {
  id: string;
  title: string;
  summary: string;
}

export type PolicyDomainId =
  | 'water'
  | 'bursaries'
  | 'enterprise'
  | 'health_land'
  | 'accountability';

export type AlignmentLevel =
  | 'Primary Mandate'
  | 'Active Backing'
  | 'Oversight & Advocacy';

export interface PolicyCommitment {
  domainId: PolicyDomainId;
  level: AlignmentLevel;
  pledge: string;
  wardScope: string;
  deliveryMechanism: string;
}

export interface AspirantCredential {
  label: string;
  value: string;
}

export interface Aspirant {
  id: string;
  slug: string;
  fullName: string;
  seat: SeatType;
  constituency: string; // "Countywide" for Governor/Senator/Women Rep, or specific Kilifi constituency
  ward?: string; // Specific ward for MCA
  homeRoots?: string; // Sub-county or ward origin (especially for countywide candidates)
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
  galleryUrls?: string[];
  credentials?: AspirantCredential[];
  phone?: string;
  whatsappNumber?: string;
  manifestoPillars: ManifestoPillar[];
  policyCommitments?: PolicyCommitment[];
  videos: CampaignVideo[];
  createdAt: string;
}

export type EventCategory =
  | 'Baraza'
  | 'Ceremony'
  | 'Mobilization'
  | 'Welfare'
  | 'Announcement';

export const EVENT_CATEGORIES: EventCategory[] = [
  'Baraza',
  'Ceremony',
  'Mobilization',
  'Welfare',
  'Announcement',
];

export type EventStatus = 'Upcoming' | 'Postponed / Updated' | 'Recap';

export const EVENT_STATUSES: EventStatus[] = [
  'Upcoming',
  'Postponed / Updated',
  'Recap',
];

export interface CommunityEvent {
  id: string;
  title: string;
  category: EventCategory;
  date: string; // ISO YYYY-MM-DD
  endDate?: string; // Optional ISO YYYY-MM-DD for multi-day notices/drives
  timeLabel: string;
  venue: string;
  constituency: string; // "Countywide" or one of Kilifi's 7 constituencies
  ward?: string; // Optional Kilifi ward
  chairpersonOrHost?: string;
  summary: string;
  posterUrl?: string;
  featured: boolean;
  isMajorAnnouncement: boolean;
  status: EventStatus;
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
  senderRole?: string;
  senderPhone: string;
  senderEmail?: string;
  senderWard: string;
  question: string;
  coSignCount?: number;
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
