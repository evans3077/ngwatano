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
  title: 'Ngwatano Full Group Portrait — Coastal Delegation',
  caption:
    'Nineteen Ngwatano chapter leaders, women representatives, and elders in official white handshake polo shirts and caps at a coastal garden gathering.',
  category: 'Group Photos',
  src: '/assets/aistudio/ngwatano_group_official_portrait.webp',
  webpSrcSet:
    '/assets/aistudio/ngwatano_group_official_portrait-480.webp 480w, /assets/aistudio/ngwatano_group_official_portrait-640.webp 640w, /assets/aistudio/ngwatano_group_official_portrait-768.webp 768w, /assets/aistudio/ngwatano_group_official_portrait.webp 1280w',
  fallbackSrc: '/assets/aistudio/WhatsApp_Image_2026-12-15_at_21.35.43_0c1a4c17.jpeg',
  alt: 'Nineteen Ngwatano Kilifi Kamba Community chapter leaders, women representatives, and elders gathered in official white Ngwatano polo shirts and caps',
  width: 1280,
  height: 960,
  objectFit: 'cover',
  objectPosition: '50% 30%',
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

export const COMMUNITY_PHOTOS: CommunityPhotoEntry[] = [
  HERO_GROUP_PHOTO,
  {
    id: 'photo-group-courtyard-closeup',
    title: 'Officials & Women Representatives — Courtyard Lineup',
    caption:
      'Closer view of seated women leaders and standing committee members displaying the embroidered Ngwatano unity crest.',
    category: 'Group Photos',
    src: '/assets/aistudio/ngwatano_group_courtyard_closeup.webp',
    webpSrcSet:
      '/assets/aistudio/ngwatano_group_courtyard_closeup-480.webp 480w, /assets/aistudio/ngwatano_group_courtyard_closeup-640.webp 640w, /assets/aistudio/ngwatano_group_courtyard_closeup-768.webp 768w, /assets/aistudio/ngwatano_group_courtyard_closeup.webp 1280w',
    fallbackSrc: '/assets/aistudio/WhatsApp_Image_2026-12-15_at_22.39.08_d9e42438.jpeg',
    alt: 'Closer group photograph of Ngwatano women representatives seated in front of committee officials in branded white polo shirts and caps',
    width: 1280,
    height: 960,
    objectFit: 'cover',
    objectPosition: '50% 35%',
  },
  {
    id: 'photo-group-golden-hour',
    title: 'Ngwatano Community Gathering — Golden Hour Portrait',
    caption:
      'Full community delegation photographed together in warm coastal late-afternoon light following consultative deliberations.',
    category: 'Group Photos',
    src: '/assets/aistudio/ngwatano_group_golden_hour.webp',
    webpSrcSet:
      '/assets/aistudio/ngwatano_group_golden_hour-480.webp 480w, /assets/aistudio/ngwatano_group_golden_hour-640.webp 640w, /assets/aistudio/ngwatano_group_golden_hour-768.webp 768w, /assets/aistudio/ngwatano_group_golden_hour.webp 1280w',
    fallbackSrc: '/assets/aistudio/WhatsApp_Image_2026-12-15_at_23.05.52_f6333ab1.jpeg',
    alt: 'Full Ngwatano community group standing and seated together in golden afternoon light on the stone courtyard',
    width: 1280,
    height: 960,
    objectFit: 'cover',
    objectPosition: '50% 30%',
  },
  {
    id: 'photo-group-candid-garden',
    title: 'Delegates & Elders — Garden Courtyard Session',
    caption:
      'Candid moment among Kilifi Kamba elders, women leaders, and chapter coordinators under the outdoor garden canopy.',
    category: 'Group Photos',
    src: '/assets/aistudio/ngwatano_group_candid_garden.webp',
    webpSrcSet:
      '/assets/aistudio/ngwatano_group_candid_garden-480.webp 480w, /assets/aistudio/ngwatano_group_candid_garden-640.webp 640w, /assets/aistudio/ngwatano_group_candid_garden-768.webp 768w, /assets/aistudio/ngwatano_group_candid_garden.webp 1280w',
    fallbackSrc: '/assets/aistudio/WhatsApp_Image_2026-12-15_at_21.35.50_98367a6f.jpeg',
    alt: 'Ngwatano delegates and elders gathered outdoors under coastal garden trees during a chapter coordination session',
    width: 1280,
    height: 960,
    objectFit: 'cover',
    objectPosition: '50% 30%',
  },
  {
    id: 'photo-installation-poster',
    title: 'Installation of the Kamba Spokesperson — Barani, Malindi',
    caption:
      'Official community poster from the inaugural ceremony and Spokesperson installation at Barani Secondary School, Malindi.',
    category: 'Ceremony & Identity',
    src: '/images/installation.webp',
    webpSrcSet:
      '/images/installation-480.webp 480w, /images/installation.webp 760w',
    fallbackSrc: '/images/installation.jpeg',
    alt: 'Official poster for the installation of the Kilifi Kamba Community Spokesperson at Barani Secondary School in Malindi',
    width: 760,
    height: 1140,
    objectFit: 'contain',
    objectPosition: 'center',
  },
  {
    id: 'photo-cap-crest',
    title: 'Ngwatano Unity Cap — Handshake Crest',
    caption:
      'Official Ngwatano community cap featuring the golden handshake emblem worn at Kilifi ward barazas.',
    category: 'Ceremony & Identity',
    src: '/images/cap.webp',
    webpSrcSet: '/images/cap-480.webp 480w, /images/cap.webp 900w',
    fallbackSrc: '/images/cap.jpeg',
    alt: 'Official Ngwatano cap with golden handshake community emblem',
    width: 900,
    height: 1200,
    objectFit: 'cover',
    objectPosition: 'center',
  },
  {
    id: 'photo-cap-outreach',
    title: 'Kilifi Ward Outreach Apparel',
    caption:
      'Close-up photograph of Ngwatano embroidered community caps prepared for constituency and ward gatherings.',
    category: 'Ceremony & Identity',
    src: '/images/cap-2.webp',
    webpSrcSet: '/images/cap-2-480.webp 480w, /images/cap-2.webp 900w',
    fallbackSrc: '/images/cap-2.jpeg',
    alt: 'Close-up photograph of embroidered Ngwatano Kilifi Kamba community cap',
    width: 900,
    height: 1200,
    objectFit: 'cover',
    objectPosition: 'center',
  },
];

export const HERO_MEMBER_SLIDES: CommunityPhotoEntry[] = COMMUNITY_PHOTOS.filter(
  (photo) => photo.category === 'Group Photos'
);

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
      '/assets/aistudio/joseph11_96a0adc7-320.webp 320w, /assets/aistudio/joseph11_96a0adc7-640.webp 640w, /assets/aistudio/joseph11_96a0adc7.webp 1024w',
    fallbackSrc: '/assets/aistudio/joseph11_96a0adc7.jpeg',
    width: 1024,
    height: 1280,
    objectPosition: '50% 10%',
  },
  '/assets/aistudio/joseph11_96a0adc7.webp': {
    webpSrc: '/assets/aistudio/joseph11_96a0adc7.webp',
    webpSrcSet:
      '/assets/aistudio/joseph11_96a0adc7-320.webp 320w, /assets/aistudio/joseph11_96a0adc7-640.webp 640w, /assets/aistudio/joseph11_96a0adc7.webp 1024w',
    fallbackSrc: '/assets/aistudio/joseph11_96a0adc7.jpeg',
    width: 1024,
    height: 1280,
    objectPosition: '50% 10%',
  },
  '/assets/aistudio/joseph111_feb3af32.jpeg': {
    webpSrc: '/assets/aistudio/joseph111_feb3af32.webp',
    webpSrcSet:
      '/assets/aistudio/joseph111_feb3af32-320.webp 320w, /assets/aistudio/joseph111_feb3af32-640.webp 640w, /assets/aistudio/joseph111_feb3af32.webp 852w',
    fallbackSrc: '/assets/aistudio/joseph111_feb3af32.jpeg',
    width: 852,
    height: 1280,
    objectPosition: '50% 10%',
  },
  '/assets/aistudio/joseph111_feb3af32.webp': {
    webpSrc: '/assets/aistudio/joseph111_feb3af32.webp',
    webpSrcSet:
      '/assets/aistudio/joseph111_feb3af32-320.webp 320w, /assets/aistudio/joseph111_feb3af32-640.webp 640w, /assets/aistudio/joseph111_feb3af32.webp 852w',
    fallbackSrc: '/assets/aistudio/joseph111_feb3af32.jpeg',
    width: 852,
    height: 1280,
    objectPosition: '50% 10%',
  },
  '/assets/aistudio/joseph1_b778e2ce.jpeg': {
    webpSrc: '/assets/aistudio/joseph1_b778e2ce.webp',
    webpSrcSet:
      '/assets/aistudio/joseph1_b778e2ce-320.webp 320w, /assets/aistudio/joseph1_b778e2ce-640.webp 640w, /assets/aistudio/joseph1_b778e2ce.webp 1012w',
    fallbackSrc: '/assets/aistudio/joseph1_b778e2ce.jpeg',
    width: 1012,
    height: 1280,
    objectPosition: '50% 10%',
  },
  '/assets/aistudio/joseph1_b778e2ce.webp': {
    webpSrc: '/assets/aistudio/joseph1_b778e2ce.webp',
    webpSrcSet:
      '/assets/aistudio/joseph1_b778e2ce-320.webp 320w, /assets/aistudio/joseph1_b778e2ce-640.webp 640w, /assets/aistudio/joseph1_b778e2ce.webp 1012w',
    fallbackSrc: '/assets/aistudio/joseph1_b778e2ce.jpeg',
    width: 1012,
    height: 1280,
    objectPosition: '50% 10%',
  },
  '/assets/aistudio/WhatsApp_Image_2026-12-15_at_12.17.07_10746158.jpeg': {
    webpSrc: '/assets/aistudio/priscillah_kissangi_sokoni.webp',
    webpSrcSet:
      '/assets/aistudio/priscillah_kissangi_sokoni-320.webp 320w, /assets/aistudio/priscillah_kissangi_sokoni-640.webp 640w, /assets/aistudio/priscillah_kissangi_sokoni.webp 1086w',
    fallbackSrc: '/assets/aistudio/WhatsApp_Image_2026-12-15_at_12.17.07_10746158.jpeg',
    width: 1086,
    height: 1448,
    objectPosition: '50% 4%',
  },
  '/assets/aistudio/priscillah_kissangi_sokoni.webp': {
    webpSrc: '/assets/aistudio/priscillah_kissangi_sokoni.webp',
    webpSrcSet:
      '/assets/aistudio/priscillah_kissangi_sokoni-320.webp 320w, /assets/aistudio/priscillah_kissangi_sokoni-640.webp 640w, /assets/aistudio/priscillah_kissangi_sokoni.webp 1086w',
    fallbackSrc: '/assets/aistudio/WhatsApp_Image_2026-12-15_at_12.17.07_10746158.jpeg',
    width: 1086,
    height: 1448,
    objectPosition: '50% 4%',
  },
  '/assets/aistudio/irene_221c663e.jpeg': {
    webpSrc: '/assets/aistudio/irene_221c663e.webp',
    webpSrcSet:
      '/assets/aistudio/irene_221c663e-320.webp 320w, /assets/aistudio/irene_221c663e-640.webp 640w, /assets/aistudio/irene_221c663e.webp 1600w',
    fallbackSrc: '/assets/aistudio/irene_221c663e.jpeg',
    width: 1600,
    height: 1066,
    objectPosition: '60% 5%',
  },
  '/assets/aistudio/irene_221c663e.webp': {
    webpSrc: '/assets/aistudio/irene_221c663e.webp',
    webpSrcSet:
      '/assets/aistudio/irene_221c663e-320.webp 320w, /assets/aistudio/irene_221c663e-640.webp 640w, /assets/aistudio/irene_221c663e.webp 1600w',
    fallbackSrc: '/assets/aistudio/irene_221c663e.jpeg',
    width: 1600,
    height: 1066,
    objectPosition: '60% 5%',
  },
  '/assets/aistudio/WhatsApp_Image_2026-12-16_at_12.10.02_9771586d.jpeg': {
    webpSrc: '/assets/aistudio/stephen_kimanthi_musyoka_adu.webp',
    webpSrcSet:
      '/assets/aistudio/stephen_kimanthi_musyoka_adu-320.webp 320w, /assets/aistudio/stephen_kimanthi_musyoka_adu-640.webp 640w, /assets/aistudio/stephen_kimanthi_musyoka_adu.webp 990w',
    fallbackSrc: '/assets/aistudio/WhatsApp_Image_2026-12-16_at_12.10.02_9771586d.jpeg',
    width: 990,
    height: 1026,
    objectPosition: '50% 0%',
  },
  '/assets/aistudio/stephen_kimanthi_musyoka_adu.webp': {
    webpSrc: '/assets/aistudio/stephen_kimanthi_musyoka_adu.webp',
    webpSrcSet:
      '/assets/aistudio/stephen_kimanthi_musyoka_adu-320.webp 320w, /assets/aistudio/stephen_kimanthi_musyoka_adu-640.webp 640w, /assets/aistudio/stephen_kimanthi_musyoka_adu.webp 990w',
    fallbackSrc: '/assets/aistudio/WhatsApp_Image_2026-12-16_at_12.10.02_9771586d.jpeg',
    width: 990,
    height: 1026,
    objectPosition: '50% 0%',
  },
  '/assets/aistudio/WhatsApp_Image_2026-12-16_at_12.10.02__1__8da5dabd.jpeg': {
    webpSrc: '/assets/aistudio/stephen_kimanthi_musyoka_adu_2.webp',
    webpSrcSet:
      '/assets/aistudio/stephen_kimanthi_musyoka_adu_2-320.webp 320w, /assets/aistudio/stephen_kimanthi_musyoka_adu_2-640.webp 640w, /assets/aistudio/stephen_kimanthi_musyoka_adu_2.webp 954w',
    fallbackSrc: '/assets/aistudio/WhatsApp_Image_2026-12-16_at_12.10.02__1__8da5dabd.jpeg',
    width: 954,
    height: 1328,
    objectPosition: '50% 0%',
  },
  '/assets/aistudio/stephen_kimanthi_musyoka_adu_2.webp': {
    webpSrc: '/assets/aistudio/stephen_kimanthi_musyoka_adu_2.webp',
    webpSrcSet:
      '/assets/aistudio/stephen_kimanthi_musyoka_adu_2-320.webp 320w, /assets/aistudio/stephen_kimanthi_musyoka_adu_2-640.webp 640w, /assets/aistudio/stephen_kimanthi_musyoka_adu_2.webp 954w',
    fallbackSrc: '/assets/aistudio/WhatsApp_Image_2026-12-16_at_12.10.02__1__8da5dabd.jpeg',
    width: 954,
    height: 1328,
    objectPosition: '50% 0%',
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
              ? `${aspirant.fullName} — Photo ${idx + 1} of ${total}`
              : `${aspirant.fullName} — Official Portrait`,
          caption: `${aspirant.fullName} (${aspirant.seat}, ${areaLabel}) — ${aspirant.tagline}`,
          category: 'Aspirants',
          src: asset.webpSrc ?? asset.fallbackSrc,
          webpSrcSet: asset.webpSrcSet,
          fallbackSrc: asset.fallbackSrc,
          alt: `${aspirant.fullName}, ${aspirant.seat} aspirant (${areaLabel}), photograph ${idx + 1}`,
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
