import type { Aspirant, CampaignVideo, SeatType } from '../types/ngwatano';

/**
 * Central YouTube & real community photo configuration for NGWATANO.
 * Every video entry maps strictly to verified recordings on @kilifikambaunity,
 * and every gallery photo maps strictly to real local assets in /public/.
 */
export const NGWATANO_YOUTUBE_CHANNEL = {
  name: 'Kilifi Kamba Unity',
  handle: '@kilifikambaunity',
  url: 'https://www.youtube.com/@kilifikambaunity',
} as const;

export type CommunityVideoCategory = 'Ceremony' | 'Leadership' | 'Culture';

export interface CommunityVideoEntry extends CampaignVideo {
  category: CommunityVideoCategory;
  speakerOrGroup: string;
}

export type CommunityPhotoCategory =
  | 'Aspirants'
  | 'Group Photos'
  | 'Ceremony & Identity';

export interface CommunityPhotoEntry {
  id: string;
  title: string;
  caption: string;
  category: CommunityPhotoCategory;
  ceremonyMoment?: string;
  locationName?: string;
  datePublished?: string;
  depicts?: string[];
  src: string;
  webpSrcSet?: string;
  fallbackSrc: string;
  alt: string;
  width: number;
  height: number;
  objectFit?: 'cover' | 'contain';
  objectPosition?: string;
  aspirantId?: string;
  aspirantSlug?: string;
  aspirantName?: string;
  aspirantSeat?: string;
  aspirantArea?: string;
}

export const HERO_GROUP_PHOTO: CommunityPhotoEntry = {
  id: 'photo-group-official-portrait',
  title: 'Ngwatano Community Group Photo',
  caption: 'Ngwatano members in matching white polo shirts and caps gathered outdoors.',
  category: 'Group Photos',
  locationName: 'Kilifi County, Kenya',
  depicts: ['NGWATANO — The Kilifi Kamba Community'],
  src: '/assets/aistudio/ngwatano_group_official_portrait.webp',
  webpSrcSet:
    '/assets/aistudio/ngwatano_group_official_portrait-480.webp 480w, /assets/aistudio/ngwatano_group_official_portrait-640.webp 640w, /assets/aistudio/ngwatano_group_official_portrait-768.webp 768w, /assets/aistudio/ngwatano_group_official_portrait.webp 1280w',
  fallbackSrc: '/assets/aistudio/WhatsApp_Image_2026-12-15_at_21.35.43_0c1a4c17.jpeg',
  alt: 'Ngwatano community members wearing white branded polo shirts and caps gathered outdoors',
  width: 1280,
  height: 960,
  objectFit: 'cover',
  objectPosition: '50% 34%',
};

export const FEATURED_COMMUNITY_VIDEO: CommunityVideoEntry = {
  id: 'yt-kilifi-installation-ceremony',
  title: 'Kilifi Kamba Community — Installation & First Inaugural Ceremony',
  url: 'https://youtu.be/KpIQFfWNcaQ?si=6oTC-YuDmwIknpiB',
  publishedAt: 'Ceremony Highlight',
  thumbnailUrl: 'https://i.ytimg.com/vi/KpIQFfWNcaQ/hqdefault.jpg',
  category: 'Ceremony',
  speakerOrGroup: 'Kilifi Kamba Unity — Inaugural Ceremony',
  description:
    'Highlights from the Kamba community installation and first inaugural ceremony in Kilifi.',
};

export const COMMUNITY_VIDEOS: CommunityVideoEntry[] = [
  FEATURED_COMMUNITY_VIDEO,
  {
    id: 'yt-spokesperson-kangangi',
    title: 'Dr. Titus M. Kangangi, PhD — Community Spokesman Address',
    url: 'https://www.youtube.com/watch?v=ZLe5YDO7Ssc',
    publishedAt: 'Spokesperson',
    thumbnailUrl: 'https://i.ytimg.com/vi/ZLe5YDO7Ssc/hqdefault.jpg',
    category: 'Ceremony',
    speakerOrGroup: 'Dr. Titus M. Kangangi, PhD · Spokesperson',
    description:
      'Address by the Kilifi Kamba Community Spokesperson Dr. Titus M. Kangangi during the installation gathering.',
  },
  {
    id: 'yt-patron-wambua-kilonzo',
    title: 'Advocate Geoffrey Wambua Kilonzo — Patron Address',
    url: 'https://www.youtube.com/watch?v=9YJAehbEs9k',
    publishedAt: 'Patron',
    thumbnailUrl: 'https://i.ytimg.com/vi/9YJAehbEs9k/hqdefault.jpg',
    category: 'Leadership',
    speakerOrGroup: 'Adv. Geoffrey Wambua Kilonzo · Patron',
    description:
      'Unity message and guidance for Kamba households across Kilifi County from Patron Advocate Geoffrey Wambua Kilonzo.',
  },
  {
    id: 'yt-chairman-ndambuki',
    title: 'Mr. Emmanuel Ndambuki — Chairman Remarks',
    url: 'https://www.youtube.com/watch?v=dPFFt0GHQpg',
    publishedAt: 'Leadership',
    thumbnailUrl: 'https://i.ytimg.com/vi/dPFFt0GHQpg/hqdefault.jpg',
    category: 'Leadership',
    speakerOrGroup: 'Mr. Emmanuel Ndambuki · Chairman',
    description:
      'Remarks by Chairman Mr. Emmanuel Ndambuki on ward coordination and community solidarity.',
  },
  {
    id: 'yt-chairman-mulwa',
    title: 'Mr. Augustus Munyoki Mulwa — Chairman Remarks',
    url: 'https://www.youtube.com/watch?v=OdsMdoKColc',
    publishedAt: 'Leadership',
    thumbnailUrl: 'https://i.ytimg.com/vi/OdsMdoKColc/hqdefault.jpg',
    category: 'Leadership',
    speakerOrGroup: 'Mr. Augustus Munyoki Mulwa · Chairman',
    description:
      'Community organizing remarks and unity call from Chairman Mr. Augustus Munyoki Mulwa.',
  },
  {
    id: 'yt-muthangya-address',
    title: 'Dr. Augustus Muthangya, PhD — Community Address',
    url: 'https://www.youtube.com/watch?v=08IaNBQVTpU',
    publishedAt: 'Leadership',
    thumbnailUrl: 'https://i.ytimg.com/vi/08IaNBQVTpU/hqdefault.jpg',
    category: 'Leadership',
    speakerOrGroup: 'Dr. Augustus Muthangya, PhD',
    description:
      'Community leadership remarks shared with Kilifi County residents by Dr. Augustus Muthangya, PhD.',
  },
  {
    id: 'yt-sammy-musyoka',
    title: 'Mr. Sammy M. Musyoka — Community Remarks',
    url: 'https://www.youtube.com/watch?v=DEGnVm4ltgY',
    publishedAt: 'Leadership',
    thumbnailUrl: 'https://i.ytimg.com/vi/DEGnVm4ltgY/hqdefault.jpg',
    category: 'Leadership',
    speakerOrGroup: 'Mr. Sammy M. Musyoka',
    description:
      'Speech by Mr. Sammy M. Musyoka encouraging family unity and local participation across Kilifi.',
  },
  {
    id: 'yt-community-dance-1',
    title: 'Kilifi Kamba Community Dance Group — Ceremony Celebration',
    url: 'https://www.youtube.com/watch?v=QRbrNvXHSpU',
    publishedAt: 'Culture',
    thumbnailUrl: 'https://i.ytimg.com/vi/QRbrNvXHSpU/hqdefault.jpg',
    category: 'Culture',
    speakerOrGroup: 'Community Dance Group',
    description:
      'Traditional Kamba music and dance celebrating unity during the Kilifi community gathering.',
  },
  {
    id: 'yt-community-dance-2',
    title: 'Community Dance Group — Kilifi Gathering Performance',
    url: 'https://www.youtube.com/watch?v=tp0fbVFMH1o',
    publishedAt: 'Culture',
    thumbnailUrl: 'https://i.ytimg.com/vi/tp0fbVFMH1o/hqdefault.jpg',
    category: 'Culture',
    speakerOrGroup: 'Community Dance Group',
    description:
      'Cultural dance performance recorded at the Kilifi Kamba Unity gathering.',
  },
];

function buildCeremonyPhotoEntry(params: {
  id: string;
  slug: string;
  ceremonyMoment: string;
  title: string;
  caption: string;
  alt: string;
  depicts?: string[];
  objectPosition?: string;
}): CommunityPhotoEntry {
  const base = `/assets/ceremony/${params.slug}`;
  return {
    id: params.id,
    title: params.title,
    caption: params.caption,
    category: 'Ceremony & Identity',
    ceremonyMoment: params.ceremonyMoment,
    locationName: 'Barani Secondary School, Malindi, Kilifi County, Kenya',
    datePublished: '2026-12-05',
    depicts: params.depicts ?? ['NGWATANO — The Kilifi Kamba Community'],
    src: `${base}-1200.webp`,
    webpSrcSet: `${base}-480.webp 480w, ${base}-768.webp 768w, ${base}-1200.webp 1200w`,
    fallbackSrc: `${base}.jpg`,
    alt: params.alt,
    width: 1200,
    height: 800,
    objectFit: 'cover',
    objectPosition: params.objectPosition ?? '50% 24%',
  };
}

export const CEREMONY_INSTALLATION_PHOTOS: CommunityPhotoEntry[] = [
  buildCeremonyPhotoEntry({
    id: 'photo-ceremony-01-patron-prayers',
    slug: '01-patron-prayers-blessing',
    ceremonyMoment: '01 · Gathering',
    title: 'Patron Advocate Geoffrey Wambua Kilonzo with Elders',
    caption:
      'Advocate Geoffrey Wambua Kilonzo (center) gathered with elders in red fezzes and black shukas on the red carpet.',
    alt: 'Patron Advocate Geoffrey Wambua Kilonzo standing with elders in red fezzes and black shukas on a red carpet',
    depicts: ['Advocate Geoffrey Wambua Kilonzo'],
    objectPosition: '50% 24%',
  }),
  buildCeremonyPhotoEntry({
    id: 'photo-ceremony-02-robing-shuka',
    slug: '02-traditional-robing-shuka',
    ceremonyMoment: '02 · Robing',
    title: 'Draping the Traditional Shuka',
    caption:
      'Elders draping a black striped shuka onto Dr. Titus Mutua Kangangi on stage.',
    alt: 'Elders draping a black striped shuka onto Dr. Titus Mutua Kangangi on stage',
    depicts: ['Dr. Titus Mutua Kangangi, PhD'],
    objectPosition: '50% 24%',
  }),
  buildCeremonyPhotoEntry({
    id: 'photo-ceremony-03-red-fez',
    slug: '03-coronation-red-fez',
    ceremonyMoment: '03 · Headwear',
    title: 'Placing the Red Fez',
    caption:
      'Elders placing a red fez on Dr. Titus Mutua Kangangi on stage.',
    alt: 'Elders placing a red fez on Dr. Titus Mutua Kangangi on stage',
    depicts: ['Dr. Titus Mutua Kangangi, PhD'],
    objectPosition: '50% 20%',
  }),
  buildCeremonyPhotoEntry({
    id: 'photo-ceremony-04-sacred-calabash',
    slug: '04-sacred-calabash-conferment',
    ceremonyMoment: '04 · Presentation',
    title: 'Handing Over the Wooden Staff',
    caption:
      'An elder presenting a wooden staff to Dr. Titus Mutua Kangangi on stage while another elder holds traditional gourds nearby.',
    alt: 'Elder handing a wooden staff to Dr. Titus Mutua Kangangi on stage beside elders holding traditional gourds',
    depicts: ['Dr. Titus Mutua Kangangi, PhD'],
    objectPosition: '50% 22%',
  }),
  buildCeremonyPhotoEntry({
    id: 'photo-ceremony-05-bow-quiver',
    slug: '05-bow-and-quiver-presentation',
    ceremonyMoment: '05 · Regalia',
    title: 'Presentation of the Bow and Quiver',
    caption:
      'Elders handing a traditional bow and quiver to Dr. Titus Mutua Kangangi on stage.',
    alt: 'Elders presenting a traditional bow and quiver to Dr. Titus Mutua Kangangi on stage',
    depicts: ['Dr. Titus Mutua Kangangi, PhD'],
    objectPosition: '50% 20%',
  }),
  buildCeremonyPhotoEntry({
    id: 'photo-ceremony-06-oath-of-office',
    slug: '06-oath-of-office',
    ceremonyMoment: '06 · Swearing-In',
    title: 'Swearing-In at the Podium',
    caption:
      'Dr. Titus Mutua Kangangi holding a Bible at the podium beside an advocate in legal robes and elders.',
    alt: 'Dr. Titus Mutua Kangangi holding a Bible and microphone at the podium beside a woman in legal robes and elders',
    depicts: ['Dr. Titus Mutua Kangangi, PhD'],
    objectPosition: '50% 22%',
  }),
  buildCeremonyPhotoEntry({
    id: 'photo-ceremony-07-elder-staff',
    slug: '07-raising-elder-staff',
    ceremonyMoment: '07 · Stage Presentation',
    title: 'Dr. Titus Mutua Kangangi Raising the Wooden Staff',
    caption:
      'Dr. Titus Mutua Kangangi holding up the wooden staff on stage alongside elders and speakers.',
    alt: 'Dr. Titus Mutua Kangangi raising a forked wooden staff on stage surrounded by elders',
    depicts: ['Dr. Titus Mutua Kangangi, PhD'],
    objectPosition: '50% 20%',
  }),
  buildCeremonyPhotoEntry({
    id: 'photo-ceremony-08-seated-regalia',
    slug: '08-seated-full-regalia',
    ceremonyMoment: '08 · Seated Regalia',
    title: 'Dr. Titus Mutua Kangangi Seated on Stage',
    caption:
      'Dr. Titus Mutua Kangangi seated on stage in the red fez and black shuka while holding the bow and quiver.',
    alt: 'Dr. Titus Mutua Kangangi seated on stage in a red fez and black shuka holding a bow and quiver',
    depicts: ['Dr. Titus Mutua Kangangi, PhD'],
    objectPosition: '50% 28%',
  }),
  buildCeremonyPhotoEntry({
    id: 'photo-ceremony-09-flywhisk-salute',
    slug: '09-flywhisk-salute',
    ceremonyMoment: '09 · Flywhisk Salute',
    title: 'Dr. Titus Mutua Kangangi Raising the Flywhisk',
    caption:
      'Dr. Titus Mutua Kangangi holding up a flywhisk and wooden staff on stage beside elders.',
    alt: 'Dr. Titus Mutua Kangangi raising a flywhisk and holding a wooden staff on stage with elders',
    depicts: ['Dr. Titus Mutua Kangangi, PhD'],
    objectPosition: '50% 18%',
  }),
  buildCeremonyPhotoEntry({
    id: 'photo-ceremony-10-spokesperson-address',
    slug: '10-spokesperson-address',
    ceremonyMoment: '10 · Address',
    title: 'Dr. Titus Mutua Kangangi Addressing Attendees',
    caption:
      'Spokesperson Dr. Titus Mutua Kangangi speaking into a microphone on stage before seated guests.',
    alt: 'Spokesperson Dr. Titus Mutua Kangangi speaking into a microphone on stage in ceremonial attire',
    depicts: ['Dr. Titus Mutua Kangangi, PhD'],
    objectPosition: '50% 16%',
  }),
  buildCeremonyPhotoEntry({
    id: 'photo-ceremony-11-leaders-camaraderie',
    slug: '11-stage-leaders-camaraderie',
    ceremonyMoment: '11 · On Stage',
    title: 'Spokesperson and Patron on Stage',
    caption:
      'Dr. Titus Mutua Kangangi (left), two guests, and Patron Advocate Geoffrey Wambua Kilonzo (right) on stage.',
    alt: 'Dr. Titus Mutua Kangangi, two guests, and Patron Advocate Geoffrey Wambua Kilonzo standing on stage',
    depicts: ['Advocate Geoffrey Wambua Kilonzo', 'Dr. Titus Mutua Kangangi, PhD'],
    objectPosition: '50% 22%',
  }),
  buildCeremonyPhotoEntry({
    id: 'photo-ceremony-12-red-carpet-unity',
    slug: '12-red-carpet-elders-unity',
    ceremonyMoment: '12 · Group Lineup',
    title: 'Patron, Spokesperson, Elders and Guests',
    caption:
      'Advocate Geoffrey Wambua Kilonzo, Dr. Titus Mutua Kangangi, elders in red fezzes, and guests lined up by the red carpet.',
    alt: 'Patron Advocate Geoffrey Wambua Kilonzo, Dr. Titus Mutua Kangangi, elders, and guests lined up along the red carpet',
    depicts: ['Advocate Geoffrey Wambua Kilonzo', 'Dr. Titus Mutua Kangangi, PhD'],
    objectPosition: '50% 26%',
  }),
  buildCeremonyPhotoEntry({
    id: 'photo-ceremony-13-cultural-dance',
    slug: '13-cultural-dance-celebration',
    ceremonyMoment: '13 · Music & Dance',
    title: 'Drummer and Community Dance',
    caption:
      'A drummer performing in front of community members and leaders clapping and dancing beside the red carpet.',
    alt: 'Drummer playing in front of a line of clapping and dancing community members and leaders',
    depicts: ['NGWATANO — The Kilifi Kamba Community'],
    objectPosition: '50% 34%',
  }),
  buildCeremonyPhotoEntry({
    id: 'photo-ceremony-14-womens-troupe',
    slug: '14-womens-cultural-troupe',
    ceremonyMoment: '14 · Choir & Dance',
    title: 'Cultural Singers in Matching Yellow Wraps',
    caption:
      'Performers in matching yellow wraps singing and dancing on the grounds with a lead vocalist on microphone.',
    alt: 'Performers in yellow wraps and headbands gathered in a semicircle on the grass with a lead singer on microphone',
    depicts: ['NGWATANO — The Kilifi Kamba Community'],
    objectPosition: '50% 36%',
  }),
];

export const COMMUNITY_PHOTOS: CommunityPhotoEntry[] = [
  HERO_GROUP_PHOTO,
  {
    id: 'photo-group-courtyard-closeup',
    title: 'Ngwatano Members Courtyard Portrait',
    caption: 'Ngwatano members seated and standing together in an outdoor courtyard.',
    category: 'Group Photos',
    locationName: 'Kilifi County, Kenya',
    depicts: ['NGWATANO — The Kilifi Kamba Community'],
    src: '/assets/aistudio/ngwatano_group_courtyard_closeup.webp',
    webpSrcSet:
      '/assets/aistudio/ngwatano_group_courtyard_closeup-480.webp 480w, /assets/aistudio/ngwatano_group_courtyard_closeup-640.webp 640w, /assets/aistudio/ngwatano_group_courtyard_closeup-768.webp 768w, /assets/aistudio/ngwatano_group_courtyard_closeup.webp 1280w',
    fallbackSrc: '/assets/aistudio/WhatsApp_Image_2026-12-15_at_22.39.08_d9e42438.jpeg',
    alt: 'Ngwatano members in white polo shirts and caps seated and standing in an outdoor courtyard',
    width: 1280,
    height: 960,
    objectFit: 'cover',
    objectPosition: '50% 56%',
  },
  {
    id: 'photo-group-golden-hour',
    title: 'Ngwatano Outdoor Group Portrait',
    caption: 'Ngwatano members gathered on a stone-paved patio under trees.',
    category: 'Group Photos',
    locationName: 'Kilifi County, Kenya',
    depicts: ['NGWATANO — The Kilifi Kamba Community'],
    src: '/assets/aistudio/ngwatano_group_golden_hour.webp',
    webpSrcSet:
      '/assets/aistudio/ngwatano_group_golden_hour-480.webp 480w, /assets/aistudio/ngwatano_group_golden_hour-640.webp 640w, /assets/aistudio/ngwatano_group_golden_hour-768.webp 768w, /assets/aistudio/ngwatano_group_golden_hour.webp 1280w',
    fallbackSrc: '/assets/aistudio/WhatsApp_Image_2026-12-15_at_23.05.52_f6333ab1.jpeg',
    alt: 'Ngwatano community members posing together on a stone-paved patio under trees',
    width: 1280,
    height: 960,
    objectFit: 'cover',
    objectPosition: '50% 42%',
  },
  {
    id: 'photo-group-candid-garden',
    title: 'Ngwatano Patio Group Photo',
    caption: 'Ngwatano community members posing together outdoors in branded shirts and caps.',
    category: 'Group Photos',
    locationName: 'Kilifi County, Kenya',
    depicts: ['NGWATANO — The Kilifi Kamba Community'],
    src: '/assets/aistudio/ngwatano_group_candid_garden.webp',
    webpSrcSet:
      '/assets/aistudio/ngwatano_group_candid_garden-480.webp 480w, /assets/aistudio/ngwatano_group_candid_garden-640.webp 640w, /assets/aistudio/ngwatano_group_candid_garden-768.webp 768w, /assets/aistudio/ngwatano_group_candid_garden.webp 1280w',
    fallbackSrc: '/assets/aistudio/WhatsApp_Image_2026-12-15_at_21.35.50_98367a6f.jpeg',
    alt: 'Ngwatano community members standing and seated together outdoors',
    width: 1280,
    height: 960,
    objectFit: 'cover',
    objectPosition: '50% 38%',
  },
  ...CEREMONY_INSTALLATION_PHOTOS,
  {
    id: 'photo-installation-poster',
    title: 'Installation of the Kamba Spokesperson Notice',
    caption: 'Event poster for the Barani Secondary School, Malindi installation ceremony.',
    category: 'Ceremony & Identity',
    locationName: 'Barani Secondary School, Malindi, Kilifi County, Kenya',
    datePublished: '2026-12-05',
    src: '/images/installation.webp',
    webpSrcSet:
      '/images/installation-480.webp 480w, /images/installation.webp 760w',
    fallbackSrc: '/images/installation.jpeg',
    alt: 'Poster for the Installation of the Kilifi Kamba Community Spokesperson at Barani Secondary School, Malindi',
    width: 760,
    height: 1140,
    objectFit: 'contain',
    objectPosition: 'center',
  },
  {
    id: 'photo-cap-crest',
    title: 'Ngwatano Unity Cap',
    caption: 'White cap printed with the NGWATANO wordmark and handshake emblem.',
    category: 'Ceremony & Identity',
    locationName: 'Kilifi County, Kenya',
    src: '/images/cap.webp',
    webpSrcSet: '/images/cap-480.webp 480w, /images/cap.webp 900w',
    fallbackSrc: '/images/cap.jpeg',
    alt: 'White cap featuring the NGWATANO wordmark and handshake emblem',
    width: 900,
    height: 1200,
    objectFit: 'cover',
    objectPosition: 'center',
  },
  {
    id: 'photo-cap-outreach',
    title: 'Ngwatano Cap — Close-Up',
    caption: 'Close-up view of the NGWATANO wordmark and handshake emblem on a white cap.',
    category: 'Ceremony & Identity',
    locationName: 'Kilifi County, Kenya',
    src: '/images/cap-2.webp',
    webpSrcSet: '/images/cap-2-480.webp 480w, /images/cap-2.webp 900w',
    fallbackSrc: '/images/cap-2.jpeg',
    alt: 'Close-up of a white cap printed with NGWATANO and the handshake emblem',
    width: 900,
    height: 1200,
    objectFit: 'cover',
    objectPosition: 'center',
  },
];

const HERO_CEREMONY_IDS = new Set([
  'photo-ceremony-06-oath-of-office',
  'photo-ceremony-07-elder-staff',
  'photo-ceremony-12-red-carpet-unity',
]);

export const HERO_MEMBER_SLIDES: CommunityPhotoEntry[] = [
  ...COMMUNITY_PHOTOS.filter((photo) => photo.category === 'Group Photos').slice(0, 2),
  ...COMMUNITY_PHOTOS.filter((photo) => HERO_CEREMONY_IDS.has(photo.id)),
];

export interface OptimizedMediaAsset {
  webpSrc?: string;
  webpSrcSet?: string;
  fallbackSrc: string;
  width: number;
  height: number;
  objectPosition?: string;
}

const KNOWN_LOCAL_MEDIA_ASSETS: Record<string, OptimizedMediaAsset> = {
  '/assets/aistudio/joseph11_96a0adc7.jpeg': {
    webpSrc: '/assets/aistudio/joseph11_96a0adc7.webp',
    webpSrcSet:
      '/assets/aistudio/joseph11_96a0adc7-320.webp 320w, /assets/aistudio/joseph11_96a0adc7-480.webp 480w, /assets/aistudio/joseph11_96a0adc7-640.webp 640w, /assets/aistudio/joseph11_96a0adc7.webp 1024w',
    fallbackSrc: '/assets/aistudio/joseph11_96a0adc7.jpeg',
    width: 1024,
    height: 1280,
    objectPosition: '50% 18%',
  },
  '/assets/aistudio/joseph11_96a0adc7.webp': {
    webpSrc: '/assets/aistudio/joseph11_96a0adc7.webp',
    webpSrcSet:
      '/assets/aistudio/joseph11_96a0adc7-320.webp 320w, /assets/aistudio/joseph11_96a0adc7-480.webp 480w, /assets/aistudio/joseph11_96a0adc7-640.webp 640w, /assets/aistudio/joseph11_96a0adc7.webp 1024w',
    fallbackSrc: '/assets/aistudio/joseph11_96a0adc7.jpeg',
    width: 1024,
    height: 1280,
    objectPosition: '50% 18%',
  },
  '/assets/aistudio/joseph111_feb3af32.jpeg': {
    webpSrc: '/assets/aistudio/joseph111_feb3af32.webp',
    webpSrcSet:
      '/assets/aistudio/joseph111_feb3af32-320.webp 320w, /assets/aistudio/joseph111_feb3af32-640.webp 640w, /assets/aistudio/joseph111_feb3af32.webp 852w',
    fallbackSrc: '/assets/aistudio/joseph111_feb3af32.jpeg',
    width: 852,
    height: 1280,
    objectPosition: '50% 22%',
  },
  '/assets/aistudio/joseph111_feb3af32.webp': {
    webpSrc: '/assets/aistudio/joseph111_feb3af32.webp',
    webpSrcSet:
      '/assets/aistudio/joseph111_feb3af32-320.webp 320w, /assets/aistudio/joseph111_feb3af32-640.webp 640w, /assets/aistudio/joseph111_feb3af32.webp 852w',
    fallbackSrc: '/assets/aistudio/joseph111_feb3af32.jpeg',
    width: 852,
    height: 1280,
    objectPosition: '50% 22%',
  },
  '/assets/aistudio/joseph1_b778e2ce.jpeg': {
    webpSrc: '/assets/aistudio/joseph1_b778e2ce.webp',
    webpSrcSet:
      '/assets/aistudio/joseph1_b778e2ce-320.webp 320w, /assets/aistudio/joseph1_b778e2ce-640.webp 640w, /assets/aistudio/joseph1_b778e2ce.webp 1012w',
    fallbackSrc: '/assets/aistudio/joseph1_b778e2ce.jpeg',
    width: 1012,
    height: 1280,
    objectPosition: '50% 18%',
  },
  '/assets/aistudio/joseph1_b778e2ce.webp': {
    webpSrc: '/assets/aistudio/joseph1_b778e2ce.webp',
    webpSrcSet:
      '/assets/aistudio/joseph1_b778e2ce-320.webp 320w, /assets/aistudio/joseph1_b778e2ce-640.webp 640w, /assets/aistudio/joseph1_b778e2ce.webp 1012w',
    fallbackSrc: '/assets/aistudio/joseph1_b778e2ce.jpeg',
    width: 1012,
    height: 1280,
    objectPosition: '50% 18%',
  },
  '/assets/aistudio/WhatsApp_Image_2026-12-15_at_12.17.07_10746158.jpeg': {
    webpSrc: '/assets/aistudio/priscillah_kissangi_sokoni.webp',
    webpSrcSet:
      '/assets/aistudio/priscillah_kissangi_sokoni-320.webp 320w, /assets/aistudio/priscillah_kissangi_sokoni-640.webp 640w, /assets/aistudio/priscillah_kissangi_sokoni.webp 1086w',
    fallbackSrc: '/assets/aistudio/WhatsApp_Image_2026-12-15_at_12.17.07_10746158.jpeg',
    width: 1086,
    height: 1448,
    objectPosition: '50% 16%',
  },
  '/assets/aistudio/priscillah_kissangi_sokoni.webp': {
    webpSrc: '/assets/aistudio/priscillah_kissangi_sokoni.webp',
    webpSrcSet:
      '/assets/aistudio/priscillah_kissangi_sokoni-320.webp 320w, /assets/aistudio/priscillah_kissangi_sokoni-640.webp 640w, /assets/aistudio/priscillah_kissangi_sokoni.webp 1086w',
    fallbackSrc: '/assets/aistudio/WhatsApp_Image_2026-12-15_at_12.17.07_10746158.jpeg',
    width: 1086,
    height: 1448,
    objectPosition: '50% 16%',
  },
  '/assets/aistudio/irene_221c663e.jpeg': {
    webpSrc: '/assets/aistudio/irene_221c663e.webp',
    webpSrcSet:
      '/assets/aistudio/irene_221c663e-320.webp 320w, /assets/aistudio/irene_221c663e-640.webp 640w, /assets/aistudio/irene_221c663e.webp 1600w',
    fallbackSrc: '/assets/aistudio/irene_221c663e.jpeg',
    width: 1600,
    height: 1066,
    objectPosition: '56% 18%',
  },
  '/assets/aistudio/irene_221c663e.webp': {
    webpSrc: '/assets/aistudio/irene_221c663e.webp',
    webpSrcSet:
      '/assets/aistudio/irene_221c663e-320.webp 320w, /assets/aistudio/irene_221c663e-640.webp 640w, /assets/aistudio/irene_221c663e.webp 1600w',
    fallbackSrc: '/assets/aistudio/irene_221c663e.jpeg',
    width: 1600,
    height: 1066,
    objectPosition: '56% 18%',
  },
  '/assets/aistudio/WhatsApp_Image_2026-12-16_at_12.10.02_9771586d.jpeg': {
    webpSrc: '/assets/aistudio/stephen_kimanthi_musyoka_adu.webp',
    webpSrcSet:
      '/assets/aistudio/stephen_kimanthi_musyoka_adu-320.webp 320w, /assets/aistudio/stephen_kimanthi_musyoka_adu-640.webp 640w, /assets/aistudio/stephen_kimanthi_musyoka_adu.webp 990w',
    fallbackSrc: '/assets/aistudio/WhatsApp_Image_2026-12-16_at_12.10.02_9771586d.jpeg',
    width: 990,
    height: 1026,
    objectPosition: '50% 12%',
  },
  '/assets/aistudio/stephen_kimanthi_musyoka_adu.webp': {
    webpSrc: '/assets/aistudio/stephen_kimanthi_musyoka_adu.webp',
    webpSrcSet:
      '/assets/aistudio/stephen_kimanthi_musyoka_adu-320.webp 320w, /assets/aistudio/stephen_kimanthi_musyoka_adu-640.webp 640w, /assets/aistudio/stephen_kimanthi_musyoka_adu.webp 990w',
    fallbackSrc: '/assets/aistudio/WhatsApp_Image_2026-12-16_at_12.10.02_9771586d.jpeg',
    width: 990,
    height: 1026,
    objectPosition: '50% 12%',
  },
  '/assets/aistudio/WhatsApp_Image_2026-12-16_at_12.10.02__1__8da5dabd.jpeg': {
    webpSrc: '/assets/aistudio/stephen_kimanthi_musyoka_adu_2.webp',
    webpSrcSet:
      '/assets/aistudio/stephen_kimanthi_musyoka_adu_2-320.webp 320w, /assets/aistudio/stephen_kimanthi_musyoka_adu_2-640.webp 640w, /assets/aistudio/stephen_kimanthi_musyoka_adu_2.webp 954w',
    fallbackSrc: '/assets/aistudio/WhatsApp_Image_2026-12-16_at_12.10.02__1__8da5dabd.jpeg',
    width: 954,
    height: 1328,
    objectPosition: '50% 14%',
  },
  '/assets/aistudio/stephen_kimanthi_musyoka_adu_2.webp': {
    webpSrc: '/assets/aistudio/stephen_kimanthi_musyoka_adu_2.webp',
    webpSrcSet:
      '/assets/aistudio/stephen_kimanthi_musyoka_adu_2-320.webp 320w, /assets/aistudio/stephen_kimanthi_musyoka_adu_2-640.webp 640w, /assets/aistudio/stephen_kimanthi_musyoka_adu_2.webp 954w',
    fallbackSrc: '/assets/aistudio/WhatsApp_Image_2026-12-16_at_12.10.02__1__8da5dabd.jpeg',
    width: 954,
    height: 1328,
    objectPosition: '50% 14%',
  },
  '/images/cap.jpeg': {
    webpSrc: '/images/cap.webp',
    webpSrcSet: '/images/cap-480.webp 480w, /images/cap.webp 900w',
    fallbackSrc: '/images/cap.jpeg',
    width: 900,
    height: 1200,
    objectPosition: 'center',
  },
  '/images/cap-2.jpeg': {
    webpSrc: '/images/cap-2.webp',
    webpSrcSet: '/images/cap-2-480.webp 480w, /images/cap-2.webp 900w',
    fallbackSrc: '/images/cap-2.jpeg',
    width: 900,
    height: 1200,
    objectPosition: 'center',
  },
  '/images/installation.jpeg': {
    webpSrc: '/images/installation.webp',
    webpSrcSet:
      '/images/installation-480.webp 480w, /images/installation.webp 760w',
    fallbackSrc: '/images/installation.jpeg',
    width: 760,
    height: 1140,
    objectPosition: 'center',
  },
};

export function resolveOptimizedMediaSrc(url: string): OptimizedMediaAsset {
  const trimmed = url.trim();
  const known = KNOWN_LOCAL_MEDIA_ASSETS[trimmed];
  if (known) return known;
  return {
    fallbackSrc: trimmed,
    width: 960,
    height: 1200,
    objectPosition: '50% 10%',
  };
}

/**
 * Returns every unique image URL owned exclusively by a given aspirant.
 * Never borrows or falls back to another candidate's portrait.
 */
export function getAspirantImages(aspirant: Aspirant): string[] {
  const seen = new Set<string>();
  const ordered: string[] = [];
  const candidates = [
    aspirant.portraitUrl,
    ...(aspirant.galleryUrls ?? []),
  ];
  for (const raw of candidates) {
    const trimmed = (raw ?? '').trim();
    if (!trimmed || seen.has(trimmed)) continue;
    seen.add(trimmed);
    ordered.push(trimmed);
  }
  return ordered;
}

export interface AspirantPhotoGroup {
  aspirant: Aspirant;
  areaLabel: string;
  photos: CommunityPhotoEntry[];
}

export function buildAspirantPhotoGroups(
  aspirants: Aspirant[]
): AspirantPhotoGroup[] {
  return aspirants
    .filter((a) => a.endorsedStatus !== 'Archived')
    .map((aspirant) => {
      const areaLabel = aspirant.ward
        ? `${aspirant.ward} Ward, ${aspirant.constituency}`
        : aspirant.constituency;
      const urls = getAspirantImages(aspirant);
      const photos: CommunityPhotoEntry[] = urls.map((url, idx) => {
        const asset = resolveOptimizedMediaSrc(url);
        const total = urls.length;
        return {
          id: `photo-asp-${aspirant.id}-${idx + 1}`,
          title:
            total > 1
              ? `${aspirant.fullName} (${idx + 1}/${total})`
              : aspirant.fullName,
          caption: `${aspirant.seat} · ${areaLabel}${
            aspirant.partyOrCoalition ? ` · ${aspirant.partyOrCoalition}` : ''
          }`,
          category: 'Aspirants',
          locationName: `${areaLabel}, Kilifi County, Kenya`,
          depicts: [aspirant.fullName],
          src: asset.webpSrc ?? asset.fallbackSrc,
          webpSrcSet: asset.webpSrcSet,
          fallbackSrc: asset.fallbackSrc,
          alt: `${aspirant.fullName}, ${aspirant.seat} aspirant for ${areaLabel}`,
          width: asset.width,
          height: asset.height,
          objectFit: 'cover',
          objectPosition: asset.objectPosition ?? '50% 10%',
          aspirantId: aspirant.id,
          aspirantSlug: aspirant.slug,
          aspirantName: aspirant.fullName,
          aspirantSeat: aspirant.seat,
          aspirantArea: areaLabel,
        };
      });

      return {
        aspirant,
        areaLabel,
        photos,
      };
    });
}

export function flattenAspirantPhotoGroups(
  groups: AspirantPhotoGroup[]
): CommunityPhotoEntry[] {
  return groups.flatMap((group) => group.photos);
}

/**
 * Optional per-aspirant YouTube links keyed by aspirant slug.
 * Replace or extend entries as individual aspirant videos go live.
 */
export const ASPIRANT_YOUTUBE_LINKS: Partial<Record<string, CampaignVideo[]>> = {};

/**
 * Optional seat-level YouTube playlist/video fallback keyed by SeatType.
 */
export const SEAT_YOUTUBE_LINKS: Partial<Record<SeatType, CampaignVideo[]>> = {};

export function resolveAspirantVideos(
  slug: string,
  seat: SeatType,
  savedVideos: CampaignVideo[]
): CampaignVideo[] {
  if (savedVideos.length > 0) return savedVideos;
  const bySlug = ASPIRANT_YOUTUBE_LINKS[slug];
  if (bySlug && bySlug.length > 0) return bySlug;
  const bySeat = SEAT_YOUTUBE_LINKS[seat];
  if (bySeat && bySeat.length > 0) return bySeat;
  return [];
}
