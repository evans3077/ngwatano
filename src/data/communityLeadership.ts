export interface OfficeHolder {
  id: string;
  role: string;
  name: string;
  initials: string;
  romanIndex: string;
  foreword: string;
  photoUrl?: string;
  photoWebpSrcSet?: string;
  isPlaceholderPortrait?: boolean;
  videoUrl?: string;
  videoLabel?: string;
}

export interface KeyPillarItem {
  id: 'social' | 'economic' | 'political';
  index: string;
  title: string;
  summary: string;
  actionLabel: string;
  actionTo: string;
}

export interface ObjectiveItem {
  index: string;
  text: string;
  pillar: KeyPillarItem['title'];
  actionLabel: string;
  actionTo: string;
}

export interface CharterStatementBlock {
  id: 'vision' | 'mission' | 'values' | 'objectives';
  index: string;
  title: string;
  content: string;
  items?: readonly string[];
}

export const OFFICIAL_TAGLINE = 'ONE COMMUNITY. ONE VOICE. ONE FUTURE';

export const COMMUNITY_HOME_STATEMENT =
  'The community home for all Kambas and their individual economic and social groups from across the entire Kilifi County.';

export const ABOUT_UNITY_STATEMENT =
  'Unity is the shared bond bringing together every Kamba household, women’s chama, youth network, and elder across Kilifi County—standing beside one another in times of need, strengthening economic self-reliance, and speaking with one steady, constructive voice from the ward to County Hall.';

export const OFFICIAL_VISION = 'To be the Pillar of hope to the Community.';
export const OFFICIAL_MISSION = 'To provide transformative leadership to our community.';
export const OFFICIAL_PURPOSE = 'Unity';

export const KEY_PILLARS: KeyPillarItem[] = [
  {
    id: 'social',
    index: '01',
    title: 'Social',
    summary:
      'Preserving Kamba culture, promoting education and mentorship, standing together in welfare solidarity, and guiding families across Kilifi County.',
    actionLabel: 'Explore cultural gallery & youth outreach',
    actionTo: '/gallery',
  },
  {
    id: 'economic',
    index: '02',
    title: 'Economic',
    summary:
      'Connecting individual women chamas, trader associations, youth groups, and bodaboda SACCOs across all 7 constituencies to grow shared networks.',
    actionLabel: 'Register your chama or economic group',
    actionTo: '/join?groupType=economic',
  },
  {
    id: 'political',
    index: '03',
    title: 'Political',
    summary:
      'Advancing accountable governance, equal opportunity in public service, and direct resident dialogue with leaders from County Hall to the ward.',
    actionLabel: 'Browse candidates & ask questions',
    actionTo: '/aspirants',
  },
];

export const CORE_VALUES: readonly string[] = [
  'Fear of God',
  'Unity',
  'Integrity',
  'Accountability',
  'Excellence',
  'Servant Leadership',
];

export const COMMUNITY_OBJECTIVES: readonly ObjectiveItem[] = [
  {
    index: '01',
    text: 'To promote education in our community',
    pillar: 'Social',
    actionLabel: 'Bursary & school clinics',
    actionTo: '/events',
  },
  {
    index: '02',
    text: 'To achieve governance, economic, and social advancement of the Kamba community',
    pillar: 'Political',
    actionLabel: 'See candidate records',
    actionTo: '/aspirants',
  },
  {
    index: '03',
    text: 'To preserve the Kamba community culture',
    pillar: 'Social',
    actionLabel: 'Watch cultural & ceremony videos',
    actionTo: '/gallery',
  },
  {
    index: '04',
    text: 'To enhance unity amongst the Kamba community',
    pillar: 'Social',
    actionLabel: 'Join your ward chapter',
    actionTo: '/join',
  },
  {
    index: '05',
    text: 'To grow the Kamba community networks',
    pillar: 'Economic',
    actionLabel: 'Link your group or chama',
    actionTo: '/join?groupType=economic',
  },
  {
    index: '06',
    text: 'To provide a platform for exchange of ideas, knowledge, and information',
    pillar: 'Economic',
    actionLabel: 'Upcoming baraza schedule',
    actionTo: '/events',
  },
  {
    index: '07',
    text: 'To provide guidance to the Kamba community',
    pillar: 'Political',
    actionLabel: 'Meet community leadership',
    actionTo: '/about#leadership',
  },
];

export const COMMUNITY_LEADERSHIP: OfficeHolder[] = [
  {
    id: 'lead-patron',
    role: 'Patron',
    name: 'Advocate Geoffrey Wambua Kilonzo',
    initials: 'GK',
    romanIndex: 'I',
    foreword:
      'True community strength endures when grounded in integrity, mutual respect, and steady elder counsel. As custodian of Ngwatano across Kilifi County, our commitment is to keep every household, group, and generation united in dignity and shared purpose.',
    photoUrl: '/assets/stewards/patron.jpg',
    photoWebpSrcSet:
      '/assets/stewards/patron-320.webp 320w, /assets/stewards/patron-640.webp 640w',
    isPlaceholderPortrait: false,
    videoUrl: 'https://www.youtube.com/watch?v=9YJAehbEs9k',
    videoLabel: 'Patron Address',
  },
  {
    id: 'lead-spokesperson',
    role: 'Spokesperson',
    name: 'Dr. Titus Mutua Kangangi, PhD',
    initials: 'TM',
    romanIndex: 'II',
    foreword:
      'Unity calls for one clear, informed voice rooted in listening to our people across every constituency and ward. Through honest dialogue and cultural pride, Ngwatano turns shared concerns into respected representation across Kilifi.',
    photoUrl: '/assets/stewards/spokesperson.jpg',
    photoWebpSrcSet:
      '/assets/stewards/spokesperson-320.webp 320w, /assets/stewards/spokesperson-640.webp 640w',
    isPlaceholderPortrait: false,
    videoUrl: 'https://www.youtube.com/watch?v=ZLe5YDO7Ssc',
    videoLabel: 'Spokesman Address',
  },
  {
    id: 'lead-chairman',
    role: 'Chairman',
    name: 'Mr. Augustus Munyoki Mulwa',
    initials: 'AM',
    romanIndex: 'III',
    foreword:
      'Ngwatano is our practical home—where women chamas, traders, youth networks, and ward elders coordinate welfare and progress together. From Mariakani to Malindi and Magarini, organized leadership builds lasting opportunity for all.',
    photoUrl: '/assets/stewards/chairman.jpg',
    photoWebpSrcSet:
      '/assets/stewards/chairman-320.webp 320w, /assets/stewards/chairman-640.webp 640w',
    isPlaceholderPortrait: false,
    videoUrl: 'https://www.youtube.com/watch?v=OdsMdoKColc',
    videoLabel: 'Chairman Remarks',
  },
];

export const VMVO_SECTIONS: CharterStatementBlock[] = [
  {
    id: 'vision',
    index: '01',
    title: 'Vision',
    content: OFFICIAL_VISION,
  },
  {
    id: 'mission',
    index: '02',
    title: 'Mission',
    content: OFFICIAL_MISSION,
  },
  {
    id: 'values',
    index: '03',
    title: 'Core Values',
    content: CORE_VALUES.join(' · '),
    items: CORE_VALUES,
  },
  {
    id: 'objectives',
    index: '04',
    title: 'Objectives',
    content: COMMUNITY_OBJECTIVES.map((o) => o.text).join(' · '),
    items: COMMUNITY_OBJECTIVES.map((o) => o.text),
  },
];
