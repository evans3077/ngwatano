import { useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Calendar,
  ExternalLink,
  MapPin,
  User,
} from 'lucide-react';
import { AreaWardFinder } from '../components/AreaWardFinder';
import { AspirantCard } from '../components/AspirantCard';
import { YouTubeIcon } from '../components/BrandIcons';
import { MobileSectionSubmenu } from '../components/MobileSectionSubmenu';
import { VideoPlayer } from '../components/VideoPlayer';
import { useNgwatanoData } from '../context/NgwatanoDataContext';
import {
  COMMUNITY_HOME_STATEMENT,
  CORE_VALUES,
  OFFICIAL_MISSION,
  OFFICIAL_PURPOSE,
  OFFICIAL_TAGLINE,
  OFFICIAL_VISION,
} from '../data/communityLeadership';
import {
  COMMUNITY_VIDEOS,
  FEATURED_COMMUNITY_VIDEO,
  HERO_GROUP_PHOTO,
  NGWATANO_YOUTUBE_CHANNEL,
  getAspirantImages,
  resolveAspirantVideos,
  resolveOptimizedMediaSrc,
} from '../data/communityMedia';
import {
  useRevealOnce,
  useSplitScrollProgress,
  useStickySafe,
  useStickySectionSpy,
} from '../hooks/useScrollEditorial';
import type { SeatType } from '../types/ngwatano';
import { formatShortDateRange, splitTimelineDateParts } from '../utils/calendarUtils';
import { usePageSeo } from '../utils/seo';

interface SeatLedgerMeta {
  seat: SeatType;
  displayName: string;
  scope: string;
}

const SEAT_SHOWCASE: SeatLedgerMeta[] = [
  {
    seat: 'Governor',
    displayName: 'Governor',
    scope: 'County hospitals, clean water, roads, and trade.',
  },
  {
    seat: 'Senator',
    displayName: 'Senator',
    scope: 'County budget checks, land titles, and county laws.',
  },
  {
    seat: 'Women Representative',
    displayName: 'Women Representative',
    scope: 'School bursaries, women chamas, and youth groups.',
  },
  {
    seat: 'MP',
    displayName: 'Member of Parliament (MP)',
    scope: 'Constituency school bursaries, classrooms, and feeder roads.',
  },
  {
    seat: 'MCA',
    displayName: 'Ward Representative (MCA)',
    scope: 'Local markets, water kiosks, and street lighting.',
  },
];

interface FocusAreaItem {
  id: string;
  shortLabel: string;
  title: string;
  summary: string;
  linkLabel: string;
  linkTo: string;
}

const CORE_PILLARS: FocusAreaItem[] = [
  {
    id: 'social',
    shortLabel: 'Social',
    title: 'Social Pillar — Culture, Education & Family Solidarity',
    summary:
      'Preserving Kamba community culture, promoting education and mentorship, and standing beside households during welfare needs across Kilifi.',
    linkLabel: 'Explore gallery & cultural recordings',
    linkTo: '/gallery',
  },
  {
    id: 'economic',
    shortLabel: 'Economic',
    title: 'Economic Pillar — Chamas, Traders & Community Networks',
    summary:
      'Serving as the home for individual economic groups, women chamas, bodaboda SACCOs, and traders to grow networks and share knowledge.',
    linkLabel: 'Register your economic or social group',
    linkTo: '/join?groupType=economic',
  },
  {
    id: 'political',
    shortLabel: 'Political',
    title: 'Political Pillar — Governance & Accountable Leadership',
    summary:
      'Achieving governance advancement and transformative leadership by putting every Kilifi candidate on record for direct resident Q&A.',
    linkLabel: 'See candidates & ask questions',
    linkTo: '/aspirants',
  },
  {
    id: 'knowledge',
    shortLabel: 'Guidance',
    title: 'Knowledge Exchange, Guidance & Unity',
    summary:
      'Providing a shared countywide platform for ideas, bursary guidance, and community coordination across all 7 constituencies and 35 wards.',
    linkLabel: 'Read full Charter & 7 Objectives',
    linkTo: '/about#vmvo',
  },
];

export function Home() {
  usePageSeo({
    title: 'NGWATANO — The Kilifi Kamba Community',
    description:
      'The community home for all Kambas and their individual economic and social groups from across the entire Kilifi County. Purpose: Unity.',
    path: '/',
  });

  const { database } = useNgwatanoData();
  const aspirants = useMemo(
    () => database.aspirants.filter((a) => a.endorsedStatus !== 'Archived'),
    [database.aspirants]
  );
  const events = database.events;
  const [leadImageError, setLeadImageError] = useState(false);

  const leadSectionRef = useRef<HTMLElement | null>(null);
  const leadVisible = useRevealOnce(leadSectionRef, 0.1);

  const barazaSectionRef = useRef<HTMLElement | null>(null);
  const barazaVisible = useRevealOnce(barazaSectionRef, 0.12);

  const featuredAspirants = aspirants.filter((a) => a.featured).slice(0, 3);
  const leadAspirant = featuredAspirants[0];
  const secondaryFeatured = featuredAspirants.slice(1);

  const resolvedVideoEntry = aspirants
    .map((a) => ({
      aspirant: a,
      videos: resolveAspirantVideos(a.slug, a.seat, a.videos),
    }))
    .find((entry) => entry.videos.length > 0);

  const featuredVideoAspirant = resolvedVideoEntry?.aspirant;
  const featuredVideo =
    resolvedVideoEntry?.videos[0] ?? FEATURED_COMMUNITY_VIDEO;

  const homeLeadId = leadAspirant?.id ?? '';
  const homeVideoId = featuredVideo.id;
  const homeLayoutKey = `${aspirants.length}-${events.length}-${homeLeadId}-${homeVideoId}`;

  const seatStickyRef = useRef<HTMLDivElement | null>(null);
  const canSeatStick = useStickySafe(seatStickyRef, 92, homeLayoutKey);
  const seatScroll = useSplitScrollProgress(SEAT_SHOWCASE.length, homeLayoutKey);
  const seatMobileSpy = useStickySectionSpy(
    SEAT_SHOWCASE.length,
    106,
    homeLayoutKey
  );

  const videoStickyRef = useRef<HTMLDivElement | null>(null);
  const canVideoStick = useStickySafe(videoStickyRef, 88, homeLayoutKey);
  const pillarScroll = useSplitScrollProgress(CORE_PILLARS.length, homeLayoutKey);
  const pillarMobileSpy = useStickySectionSpy(
    CORE_PILLARS.length,
    106,
    homeLayoutKey
  );

  const upcomingEvents = [...events]
    .sort((a, b) => {
      const aActive = a.status !== 'Recap' ? 0 : 1;
      const bActive = b.status !== 'Recap' ? 0 : 1;
      if (aActive !== bActive) return aActive - bActive;
      if (a.isMajorAnnouncement !== b.isMajorAnnouncement) {
        return a.isMajorAnnouncement ? -1 : 1;
      }
      return a.date.localeCompare(b.date);
    })
    .slice(0, 3);

  const leadAreaLabel = leadAspirant
    ? leadAspirant.ward
      ? `${leadAspirant.ward}, ${leadAspirant.constituency}`
      : leadAspirant.constituency
    : '';
  const leadPrimaryUrl = leadAspirant ? getAspirantImages(leadAspirant)[0] ?? '' : '';
  const leadMediaAsset = leadPrimaryUrl
    ? resolveOptimizedMediaSrc(leadPrimaryUrl)
    : null;

  return (
    <div className="bg-[#FBF8F1]">
      {/* 1. Clean Daylight Hero */}
      <section className="bg-white border-b border-[#B5AA94]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 pt-5 pb-6 lg:pt-12 lg:pb-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-8 lg:gap-10 items-center">
            <div className="lg:col-span-6 space-y-3 sm:space-y-5">
              <p className="inline-flex items-center gap-2 text-xs font-semibold tracking-wide text-[#5B3D00]">
                <span aria-hidden="true" className="h-[2px] w-5 bg-[#8E6300] shrink-0" />
                <span>The Kilifi Kamba Community</span>
              </p>

              <h1 className="font-display text-[1.75rem] sm:text-5xl font-bold tracking-tight text-[#0B111C] leading-[1.1] [text-wrap:balance]">
                One Community. One Voice. Accountable Leadership in Kilifi.
              </h1>

              <p className="text-sm sm:text-lg text-[#1F2735] leading-relaxed max-w-xl">
                {COMMUNITY_HOME_STATEMENT}
              </p>

              <div className="space-y-2.5 pt-1">
                <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-stretch sm:items-center gap-2.5 sm:gap-3">
                  <Link
                    to="/aspirants"
                    className="inline-flex items-center justify-center gap-1.5 sm:gap-2 px-3 sm:px-5 py-2.5 sm:py-3 min-h-[44px] rounded-md bg-[#E2AD24] text-[#0B111C] border border-[#8E6300] text-xs sm:text-sm font-bold hover:bg-[#F0C042] transition-colors whitespace-nowrap"
                  >
                    <span className="sm:hidden">Candidates</span>
                    <span className="hidden sm:inline">Meet the Candidates</span>
                    <ArrowRight className="w-4 h-4 shrink-0" />
                  </Link>

                  <Link
                    to="/join"
                    className="inline-flex items-center justify-center px-3 sm:px-5 py-2.5 sm:py-3 min-h-[44px] rounded-md border border-[#0D1524] bg-[#FBF8F1] text-[#0B111C] text-xs sm:text-sm font-semibold hover:bg-[#F1EAD9] transition-colors whitespace-nowrap"
                  >
                    <span className="sm:hidden">Join / Link Group</span>
                    <span className="hidden sm:inline">Join / Link Group</span>
                  </Link>
                </div>

                <Link
                  to="/about#vmvo"
                  className="inline-flex items-center gap-1.5 py-1 text-xs font-semibold text-[#0D3456] hover:text-[#0B111C] transition-colors"
                >
                  <span>Vision, Mission, Pillars &amp; 7 Objectives</span>
                  <ArrowRight className="w-3.5 h-3.5 text-[#5B3D00]" />
                </Link>
              </div>
            </div>

            <div className="lg:col-span-6 flex flex-col gap-2">
              <div className="rounded-lg overflow-hidden border border-[#B5AA94] bg-[#F1EAD9] aspect-[4/3] lg:min-h-[340px]">
                <picture className="block w-full h-full">
                  <source
                    srcSet={HERO_GROUP_PHOTO.webpSrcSet ?? HERO_GROUP_PHOTO.src}
                    sizes="(max-width: 639px) calc(100vw - 2rem), (max-width: 1023px) calc(100vw - 3rem), 540px"
                    type="image/webp"
                  />
                  <img
                    src={HERO_GROUP_PHOTO.fallbackSrc}
                    alt={HERO_GROUP_PHOTO.alt}
                    width={HERO_GROUP_PHOTO.width}
                    height={HERO_GROUP_PHOTO.height}
                    fetchPriority="high"
                    decoding="sync"
                    referrerPolicy="no-referrer"
                    style={{ objectPosition: HERO_GROUP_PHOTO.objectPosition }}
                    className="w-full h-full object-cover"
                  />
                </picture>
              </div>
              <p className="text-xs text-[#1F2735] flex flex-wrap items-center justify-between gap-2">
                <span>Ngwatano Chapter Leaders &amp; Members</span>
                <span className="text-[#5B3D00] font-semibold tracking-[0.04em]">
                  {OFFICIAL_TAGLINE}
                </span>
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Effortless 2-Step Area & Ward Finder (Zero Cards, Zero 35-Ward Dropdown) */}
      <section className="bg-[#F1EAD9] border-b border-[#B5AA94]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-5 lg:py-12 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
            <div className="space-y-1 max-w-xl">
              <h2 className="font-display text-xl sm:text-3xl font-bold text-[#0B111C] [text-wrap:balance]">
                Find leaders in your area
              </h2>
              <p className="text-xs sm:text-sm text-[#1F2735] leading-relaxed">
                Tap your constituency to see your ward, or type your ward or a leader&apos;s name.
              </p>
            </div>

            <Link
              to="/aspirants"
              className="inline-flex items-center gap-1.5 min-h-[36px] text-xs sm:text-sm font-semibold text-[#0D3456] hover:text-[#0B111C] whitespace-nowrap shrink-0"
            >
              <span>See all candidates</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <AreaWardFinder mode="home" />
        </div>
      </section>

      {/* 3. Ngwatano Unity Slate (Strict 5-Element Candidate Showcase) */}
      {leadAspirant && (
        <section
          ref={leadSectionRef}
          className="max-w-6xl mx-auto px-4 sm:px-6 py-5 sm:py-12 space-y-3.5 sm:space-y-6"
        >
          <div
            data-visible={leadVisible}
            className="ngwatano-reveal flex flex-col sm:flex-row sm:items-end justify-between gap-1.5 sm:gap-3"
          >
            <div className="max-w-2xl space-y-0.5 sm:space-y-1">
              <p className="text-xs font-semibold text-[#5B3D00]">
                Ngwatano Unity Slate
              </p>
              <h2 className="font-display text-xl sm:text-3xl font-bold text-[#0B111C] [text-wrap:balance]">
                Meet our community candidates
              </h2>
            </div>

            <Link
              to="/aspirants"
              className="inline-flex items-center gap-1.5 min-h-[36px] sm:min-h-0 text-xs sm:text-sm font-semibold text-[#0D3456] hover:text-[#0B111C] transition-colors whitespace-nowrap shrink-0"
            >
              <span>
                See all {aspirants.length} {aspirants.length === 1 ? 'profile' : 'profiles'}
              </span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          {/* Tier 1 Lead Profile: Photo, Seat & Area, Name, 1 Short Line */}
          <article
            data-visible={leadVisible}
            className="ngwatano-reveal bg-white border border-[#B5AA94] hover:border-[#8E6300] rounded-lg overflow-hidden transition-colors duration-200"
          >
            <Link
              to={`/aspirants/${leadAspirant.slug}`}
              viewTransition
              className="grid grid-cols-1 md:grid-cols-12 items-stretch group"
            >
              <div
                style={{ viewTransitionName: `aspirant-portrait-${leadAspirant.id}` }}
                className="md:col-span-5 lg:col-span-4 relative aspect-[10/9] max-h-[300px] md:aspect-auto md:max-h-none md:min-h-[250px] bg-[#F1EAD9] overflow-hidden"
              >
                {!leadImageError && leadMediaAsset ? (
                  <picture className="block w-full h-full">
                    {leadMediaAsset.webpSrc && (
                      <source
                        srcSet={leadMediaAsset.webpSrcSet ?? leadMediaAsset.webpSrc}
                        sizes="(max-width: 767px) calc(100vw - 2rem), 380px"
                        type="image/webp"
                      />
                    )}
                    <img
                      src={leadMediaAsset.fallbackSrc}
                      alt={`${leadAspirant.fullName} — ${leadAspirant.seat}`}
                      width={leadMediaAsset.width}
                      height={leadMediaAsset.height}
                      referrerPolicy="no-referrer"
                      loading="lazy"
                      decoding="async"
                      data-visible={leadVisible}
                      onError={() => setLeadImageError(true)}
                      className="ngwatano-media-settle w-full h-full object-cover object-[50%_14%] transition-transform duration-300 ease-out group-hover:scale-[1.02]"
                    />
                  </picture>
                ) : (
                  <div className="w-full h-full min-h-[200px] bg-[#152033] flex flex-col items-center justify-center text-[#F4EFE4] p-6 text-center">
                    <User className="w-10 h-10 text-[#F7D154] mb-2" />
                    <span className="text-sm font-medium text-white">
                      {leadAspirant.fullName}
                    </span>
                  </div>
                )}
              </div>

              <div className="md:col-span-7 lg:col-span-8 p-4 sm:p-6 flex flex-col justify-between gap-3">
                <div className="space-y-1.5 sm:space-y-2">
                  <div className="flex flex-wrap items-center gap-1.5 text-xs text-[#1F2735]">
                    <span className="font-semibold text-[#5B3D00]">
                      {leadAspirant.seat}
                    </span>
                    <span aria-hidden="true" className="text-[#6B6252]">
                      ·
                    </span>
                    <span>{leadAreaLabel}</span>
                  </div>

                  <h3 className="font-display text-xl sm:text-2xl font-bold text-[#0B111C] group-hover:text-[#0D3456] leading-tight transition-colors">
                    {leadAspirant.fullName}
                  </h3>

                  <p className="text-sm sm:text-base text-[#1F2735] leading-relaxed max-w-prose">
                    {leadAspirant.tagline}
                  </p>
                </div>

                <div>
                  <span className="inline-flex items-center gap-2 px-4 py-2 min-h-[42px] rounded-md bg-[#0D1524] text-white text-xs sm:text-sm font-semibold group-hover:bg-[#152033] transition-colors">
                    <span>Read Profile</span>
                    <ArrowRight className="w-4 h-4 text-[#F7D154]" />
                  </span>
                </div>
              </div>
            </Link>
          </article>

          {/* Tier 2 Supporting Leaders (Strict 5-Element Cards) */}
          {secondaryFeatured.length > 0 && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-2.5 sm:gap-5">
              {secondaryFeatured.map((aspirant) => (
                <AspirantCard
                  key={aspirant.id}
                  aspirant={aspirant}
                  layout="horizontal"
                />
              ))}
            </div>
          )}
        </section>
      )}

      {/* 4. 5 Kilifi Electoral Seats */}
      <section className="bg-white border-y border-[#B5AA94]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-5 sm:py-14">
          <div ref={seatMobileSpy.groupRef} className="lg:hidden">
            <div className="space-y-1 mb-2.5">
              <p className="text-xs font-semibold text-[#5B3D00]">5 Ballot Seats</p>
              <h2 className="font-display text-xl sm:text-2xl font-bold text-[#0B111C] [text-wrap:balance]">
                From County Hall to your ward
              </h2>
            </div>

            <MobileSectionSubmenu
              sticky
              surface="white"
              ariaLabel="Pick seat"
              items={SEAT_SHOWCASE.map((item) => ({
                id: item.seat,
                label:
                  item.seat === 'Women Representative'
                    ? 'Women Rep'
                    : item.seat,
              }))}
              activeIndex={seatMobileSpy.activeIndex}
              subscribeProgress={seatMobileSpy.subscribeProgress}
              onMeasureTabs={seatMobileSpy.setTabRanges}
              onSelect={seatMobileSpy.jumpToSection}
            />

            <div className="mt-2.5 space-y-2">
              {SEAT_SHOWCASE.map((item, idx) => {
                const count = aspirants.filter((a) => a.seat === item.seat).length;
                const isActive = seatMobileSpy.activeIndex === idx;
                return (
                  <div key={item.seat} ref={seatMobileSpy.getItemRef(idx)}>
                    <Link
                      to={`/aspirants?seat=${encodeURIComponent(item.seat)}`}
                      className={`group rounded-lg border p-3.5 sm:p-5 flex items-center justify-between gap-3 transition-colors duration-150 ${
                        isActive
                          ? 'bg-[#FBF8F1] border-[#8E6300] ring-1 ring-[#8E6300]'
                          : 'bg-white border-[#B5AA94] hover:bg-[#F1EAD9]'
                      }`}
                    >
                      <div className="space-y-0.5 min-w-0">
                        <div className="flex items-center gap-2 text-xs">
                          <span className="font-mono tabular-nums font-semibold text-[#5B3D00]">
                            {String(idx + 1).padStart(2, '0')}
                          </span>
                          <span aria-hidden="true" className="text-[#6B6252]">
                            ·
                          </span>
                          <span className="font-mono tabular-nums text-[#363F4F]">
                            {count} {count === 1 ? 'person' : 'people'}
                          </span>
                        </div>
                        <h3 className="font-display text-base sm:text-lg font-bold text-[#0B111C] group-hover:text-[#0D3456]">
                          {item.displayName}
                        </h3>
                        <p className="text-xs text-[#1F2735] leading-relaxed">
                          {item.scope}
                        </p>
                      </div>

                      <ArrowRight className="w-4 h-4 text-[#0D3456] shrink-0" />
                    </Link>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="hidden lg:grid lg:grid-cols-12 gap-12 items-start">
            <div
              ref={seatStickyRef}
              className={`lg:col-span-4 space-y-5 ${
                canSeatStick ? 'lg:sticky lg:top-20' : ''
              }`}
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="font-semibold text-[#5B3D00]">5 Ballot Seats</span>
                  <span className="font-mono tabular-nums text-[#363F4F]">
                    {String(seatScroll.activeIndex + 1).padStart(2, '0')} /{' '}
                    {String(SEAT_SHOWCASE.length).padStart(2, '0')}
                  </span>
                </div>
                <h2 className="font-display text-3xl font-bold text-[#0B111C] [text-wrap:balance]">
                  From County Hall to your ward
                </h2>
                <p className="text-sm text-[#1F2735] leading-relaxed">
                  Pick a seat to view candidates and ask questions from your ward.
                </p>
              </div>

              <nav aria-label="Jump to electoral seat" className="relative pl-5 py-1">
                <span
                  aria-hidden="true"
                  className="absolute left-[5px] top-2 bottom-2 w-[2px] bg-[#C7BCA7]"
                />
                <div
                  ref={seatScroll.filamentRef}
                  data-axis="y"
                  aria-hidden="true"
                  className="absolute left-[5px] top-2 bottom-2 w-[2px] bg-[#8E6300] origin-top will-change-transform"
                  style={{ transform: 'scaleY(0.2)' }}
                />
                <ol className="space-y-2.5">
                  {SEAT_SHOWCASE.map((item, idx) => {
                    const isActive = seatScroll.activeIndex === idx;
                    return (
                      <li key={item.seat}>
                        <button
                          type="button"
                          onClick={() => seatScroll.scrollToStep(idx)}
                          aria-current={isActive ? 'step' : undefined}
                          className={`w-full text-left flex items-baseline gap-2.5 text-xs py-1 transition-colors duration-200 ${
                            isActive
                              ? 'text-[#0B111C] font-semibold'
                              : 'text-[#363F4F] hover:text-[#0D3456]'
                          }`}
                        >
                          <span
                            className={`font-mono tabular-nums text-xs ${
                              isActive ? 'text-[#5B3D00]' : 'text-[#363F4F]'
                            }`}
                          >
                            {String(idx + 1).padStart(2, '0')}
                          </span>
                          <span className="truncate">{item.seat}</span>
                        </button>
                      </li>
                    );
                  })}
                </ol>
              </nav>

              <div className="pt-1">
                <Link
                  to="/aspirants"
                  className="inline-flex items-center justify-center gap-2 px-4 py-2.5 min-h-[44px] rounded-md border border-[#6B6252] text-sm font-semibold text-[#0B111C] hover:bg-[#FBF8F1] transition-colors"
                >
                  <span>See all candidates</span>
                  <ArrowRight className="w-4 h-4 text-[#0D3456]" />
                </Link>
              </div>
            </div>

            <div
              ref={seatScroll.containerRef}
              className="lg:col-span-8 border-t border-[#B5AA94] divide-y divide-[#B5AA94]"
            >
              {SEAT_SHOWCASE.map((item, idx) => {
                const count = aspirants.filter((a) => a.seat === item.seat).length;
                const isFocal = seatScroll.activeIndex === idx;
                return (
                  <div
                    key={item.seat}
                    ref={(el) => {
                      seatScroll.itemRefs.current[idx] = el;
                    }}
                  >
                    <Link
                      to={`/aspirants?seat=${encodeURIComponent(item.seat)}`}
                      className={`group py-5 px-4 transition-[opacity,background-color] duration-200 ease-out flex items-center justify-between gap-3 ${
                        isFocal
                          ? 'bg-[#FBF8F1] opacity-100'
                          : 'bg-transparent opacity-100 hover:bg-[#F1EAD9]'
                      }`}
                    >
                      <div
                        className={`space-y-1 max-w-lg transition-transform duration-200 ease-out ${
                          isFocal ? 'translate-x-1' : ''
                        }`}
                      >
                        <div className="flex items-center gap-2.5">
                          <span
                            aria-hidden="true"
                            className={`h-[2px] w-5 transition-colors duration-200 ${
                              isFocal ? 'bg-[#8E6300]' : 'bg-[#6B6252]'
                            }`}
                          />
                          <span className="font-mono tabular-nums text-xs font-semibold text-[#5B3D00]">
                            {String(idx + 1).padStart(2, '0')}
                          </span>
                        </div>
                        <h3 className="font-display text-xl font-bold text-[#0B111C] group-hover:text-[#0D3456] transition-colors">
                          {item.displayName}
                        </h3>
                        <p className="text-sm text-[#1F2735] leading-relaxed">
                          {item.scope}
                        </p>
                      </div>

                      <div className="flex items-center justify-end gap-4 shrink-0">
                        <span className="font-mono tabular-nums text-sm text-[#1F2735] whitespace-nowrap">
                          {count} {count === 1 ? 'person' : 'people'}
                        </span>
                        <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0D3456] group-hover:text-[#0B111C] whitespace-nowrap">
                          <span>View</span>
                          <ArrowRight className="w-3.5 h-3.5 transition-transform duration-200 ease-out group-hover:translate-x-0.5" />
                        </span>
                      </div>
                    </Link>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* 5. Leaders Video + What Chapters Focus On (Trimmed & Plain) */}
      <section className="bg-[#F1EAD9] border-b border-[#B5AA94]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-5 sm:py-14">
          <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,360px)_minmax(0,1fr)] gap-5 lg:gap-12 items-start">
            <div
              ref={videoStickyRef}
              className={`space-y-2.5 ${
                canVideoStick ? 'lg:sticky lg:top-20' : ''
              }`}
            >
              <div className="space-y-1">
                <h2 className="font-display text-xl sm:text-2xl font-bold text-[#0B111C] leading-tight [text-wrap:balance]">
                  Hear from Kilifi leaders
                </h2>
                <p className="text-xs text-[#1F2735] leading-snug">
                  {featuredVideoAspirant
                    ? 'Short community talks and meeting updates.'
                    : 'Community installation and first inaugural ceremony in Kilifi.'}
                </p>
              </div>

              <div className="space-y-2 max-w-md lg:max-w-none">
                <VideoPlayer video={featuredVideo} compact />

                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#1F2735]">
                  {featuredVideoAspirant ? (
                    <>
                      <span>
                        <strong className="text-[#0B111C]">
                          {featuredVideoAspirant.fullName}
                        </strong>{' '}
                        · {featuredVideoAspirant.seat}
                      </span>
                      <Link
                        to={`/aspirants/${featuredVideoAspirant.slug}`}
                        className="inline-flex items-center min-h-[36px] sm:min-h-0 font-semibold text-[#0D3456] hover:text-[#0B111C] whitespace-nowrap"
                      >
                        Read profile &rarr;
                      </Link>
                    </>
                  ) : (
                    <>
                      <span>
                        <strong className="text-[#0B111C]">
                          {NGWATANO_YOUTUBE_CHANNEL.name}
                        </strong>
                      </span>
                      <Link
                        to="/aspirants"
                        className="inline-flex items-center min-h-[36px] sm:min-h-0 font-semibold text-[#0D3456] hover:text-[#0B111C] whitespace-nowrap"
                      >
                        See candidates &rarr;
                      </Link>
                    </>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-2 pt-1">
                  <Link
                    to="/gallery"
                    className="inline-flex items-center justify-center gap-1.5 px-3 py-2 min-h-[40px] rounded-md bg-[#0D1524] text-[#F7D154] hover:bg-[#152033] text-xs font-semibold transition-colors w-full sm:w-auto"
                  >
                    <span>See all {COMMUNITY_VIDEOS.length} videos &amp; photos</span>
                    <ArrowRight className="w-3.5 h-3.5 shrink-0" />
                  </Link>
                  <a
                    href={NGWATANO_YOUTUBE_CHANNEL.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center sm:justify-start gap-2 px-3 py-2 min-h-[40px] rounded-md bg-white border border-[#B5AA94] hover:border-[#8E6300] text-xs font-semibold text-[#0B111C] transition-colors w-full sm:w-auto"
                  >
                    <YouTubeIcon className="w-4 h-4 shrink-0" />
                    <span>YouTube Channel</span>
                    <ExternalLink className="w-3.5 h-3.5 text-[#363F4F] shrink-0" />
                  </a>
                </div>
              </div>

              <div className="hidden lg:block pt-2 border-t border-[#6B6252] space-y-2">
                <div className="flex items-center justify-between gap-3 text-xs">
                  <span className="font-medium text-[#0B111C] truncate">
                    {CORE_PILLARS[pillarScroll.activeIndex]?.title}
                  </span>
                  <span className="font-mono tabular-nums font-semibold text-[#5B3D00] shrink-0">
                    {String(pillarScroll.activeIndex + 1).padStart(2, '0')} /{' '}
                    {String(CORE_PILLARS.length).padStart(2, '0')}
                  </span>
                </div>

                <div className="relative h-[3px] w-full bg-[#C7BCA7] overflow-hidden rounded-full">
                  <div
                    ref={pillarScroll.filamentRef}
                    data-axis="x"
                    className="h-full w-full bg-[#8E6300] origin-left will-change-transform"
                    style={{ transform: 'scaleX(0.25)' }}
                  />
                </div>
              </div>
            </div>

            <div className="min-w-0 space-y-2.5 lg:space-y-5">
              <div className="space-y-1.5 sm:space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-xs font-semibold text-[#5B3D00]">
                    Purpose: {OFFICIAL_PURPOSE} · Social · Economic · Political
                  </p>
                  <Link
                    to="/about#vmvo"
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[#0D3456] hover:text-[#0B111C]"
                  >
                    <span>Read full Charter &amp; 7 Objectives</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
                <h2 className="font-display text-xl sm:text-3xl font-bold text-[#0B111C]">
                  Our Vision, Pillars &amp; Core Values
                </h2>
                <p className="text-xs sm:text-sm text-[#1F2735] leading-relaxed max-w-prose">
                  <strong className="text-[#0B111C]">Vision:</strong> {OFFICIAL_VISION}{' '}
                  <strong className="text-[#0B111C]">Mission:</strong> {OFFICIAL_MISSION}
                </p>
                <p className="text-xs text-[#363F4F] leading-relaxed">
                  <strong className="text-[#0B111C]">Core Values:</strong>{' '}
                  {CORE_VALUES.join(' · ')}
                </p>
              </div>

              <div ref={pillarMobileSpy.groupRef} className="lg:hidden">
                <MobileSectionSubmenu
                  sticky
                  surface="stone"
                  ariaLabel="Focus areas"
                  items={CORE_PILLARS.map((p) => ({
                    id: p.id,
                    label: p.shortLabel,
                  }))}
                  activeIndex={pillarMobileSpy.activeIndex}
                  subscribeProgress={pillarMobileSpy.subscribeProgress}
                  onMeasureTabs={pillarMobileSpy.setTabRanges}
                  onSelect={pillarMobileSpy.jumpToSection}
                />

                <div className="mt-2.5 space-y-2">
                  {CORE_PILLARS.map((pillar, idx) => {
                    const isActive = pillarMobileSpy.activeIndex === idx;
                    return (
                      <article
                        key={pillar.id}
                        ref={pillarMobileSpy.getItemRef(idx)}
                        className={`bg-white border rounded-lg p-3.5 sm:p-5 space-y-2 transition-colors duration-200 ${
                          isActive ? 'border-[#8E6300] ring-1 ring-[#8E6300]' : 'border-[#B5AA94]'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-mono tabular-nums text-xs font-semibold text-[#5B3D00]">
                            {String(idx + 1).padStart(2, '0')}
                          </span>
                          <Link
                            to={pillar.linkTo}
                            className="inline-flex items-center gap-1 text-xs font-semibold text-[#0D3456] hover:text-[#0B111C]"
                          >
                            <span>{pillar.linkLabel}</span>
                            <ArrowRight className="w-3.5 h-3.5" />
                          </Link>
                        </div>

                        <h3 className="font-display text-base sm:text-lg font-bold text-[#0B111C] leading-snug">
                          {pillar.title}
                        </h3>

                        <p className="text-xs sm:text-sm text-[#1F2735] leading-relaxed">
                          {pillar.summary}
                        </p>
                      </article>
                    );
                  })}
                </div>
              </div>

              <div ref={pillarScroll.containerRef} className="hidden lg:block space-y-4">
                {CORE_PILLARS.map((pillar, idx) => {
                  const isFocal = pillarScroll.activeIndex === idx;
                  return (
                    <article
                      key={pillar.id}
                      ref={(el) => {
                        pillarScroll.itemRefs.current[idx] = el;
                      }}
                      className={`rounded-lg border p-6 space-y-3 transition-[background-color,border-color] duration-200 ${
                        isFocal
                          ? 'bg-white border-[#8E6300] ring-1 ring-[#8E6300]'
                          : 'bg-white border-[#B5AA94]'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-3">
                        <div className="flex items-center gap-2.5">
                          <span
                            aria-hidden="true"
                            className={`h-[2px] w-6 transition-colors duration-200 ${
                              isFocal ? 'bg-[#8E6300]' : 'bg-[#6B6252]'
                            }`}
                          />
                          <span className="font-mono tabular-nums text-xs font-semibold text-[#5B3D00]">
                            {String(idx + 1).padStart(2, '0')}
                          </span>
                        </div>

                        <Link
                          to={pillar.linkTo}
                          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0D3456] hover:text-[#0B111C]"
                        >
                          <span>{pillar.linkLabel}</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </Link>
                      </div>

                      <h3 className="font-display text-xl font-bold text-[#0B111C]">
                        {pillar.title}
                      </h3>

                      <p className="text-sm text-[#1F2735] leading-relaxed max-w-prose">
                        {pillar.summary}
                      </p>
                    </article>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 6. Upcoming Meetings & Notices */}
      <section
        ref={barazaSectionRef}
        className="max-w-6xl mx-auto px-4 sm:px-6 py-5 sm:py-14"
      >
        <div
          data-visible={barazaVisible}
          className="ngwatano-reveal flex flex-col sm:flex-row sm:items-end justify-between gap-1.5 sm:gap-4 mb-3 sm:mb-7"
        >
          <div className="space-y-0.5 sm:space-y-1">
            <p className="text-xs font-semibold text-[#5B3D00]">Kilifi Calendar</p>
            <h2 className="font-display text-xl sm:text-3xl font-bold text-[#0B111C]">
              Upcoming Meetings &amp; Notices
            </h2>
          </div>
          <Link
            to="/events"
            className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-[#0D3456] hover:text-[#0B111C] whitespace-nowrap min-h-[36px] sm:min-h-0"
          >
            <span>See all meetings</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {upcomingEvents.length === 0 ? (
          <div className="bg-white border border-[#B5AA94] rounded-lg p-6 text-center text-sm text-[#1F2735]">
            No upcoming meetings listed yet. Check back soon for ward updates.
          </div>
        ) : (
          <>
            <div className="md:hidden border-y border-[#B5AA94] divide-y divide-[#B5AA94] bg-white rounded-lg border-x px-3">
              {upcomingEvents.map((evt) => {
                const dateParts = splitTimelineDateParts(evt.date, evt.endDate);
                const area =
                  evt.ward && !evt.venue.toLowerCase().includes(evt.ward.toLowerCase())
                    ? `${evt.ward}, ${evt.constituency}`
                    : evt.constituency;
                return (
                  <Link
                    key={evt.id}
                    to="/events"
                    className="py-2.5 flex items-start gap-3 group"
                  >
                    <div className="w-11 shrink-0 pt-0.5 text-center border-r border-[#B5AA94] pr-3">
                      <span className="font-display text-xl font-bold tabular-nums text-[#0B111C] block leading-none">
                        {dateParts.dayDisplay}
                      </span>
                      <span className="font-mono text-xs font-semibold text-[#5B3D00] uppercase mt-1 block">
                        {dateParts.monthShort}
                      </span>
                    </div>

                    <div className="min-w-0 flex-1 space-y-1">
                      <div className="flex items-center justify-between gap-2 text-xs">
                        <span className="font-semibold text-[#0D3456] truncate">
                          {evt.isMajorAnnouncement && evt.status !== 'Recap'
                            ? 'Important Notice'
                            : evt.category}
                        </span>
                        <span className="font-mono tabular-nums text-[#363F4F] shrink-0">
                          {evt.timeLabel}
                        </span>
                      </div>
                      <h3 className="font-display text-base font-bold text-[#0B111C] leading-snug group-hover:text-[#0D3456] line-clamp-2">
                        {evt.title}
                      </h3>
                      <p className="text-xs text-[#1F2735] truncate">
                        {evt.venue} · {area}
                      </p>
                    </div>
                  </Link>
                );
              })}
            </div>

            <div className="hidden md:grid md:grid-cols-2 lg:grid-cols-3 gap-7">
              {upcomingEvents.map((evt, idx) => {
                const dateParts = splitTimelineDateParts(evt.date, evt.endDate);
                return (
                  <article
                    key={evt.id}
                    data-visible={barazaVisible}
                    style={{ transitionDelay: `${idx * 70}ms` }}
                    className="ngwatano-reveal border-t-2 border-[#0D1524] pt-4 flex flex-col justify-between gap-4"
                  >
                    <div className="space-y-2.5">
                      <div className="flex items-baseline justify-between gap-4">
                        <div className="flex items-baseline gap-2">
                          <span className="font-display text-3xl font-bold tabular-nums text-[#0B111C] leading-none">
                            {dateParts.dayDisplay}
                          </span>
                          <span className="font-mono text-xs font-semibold text-[#5B3D00]">
                            {dateParts.monthShort}
                          </span>
                        </div>

                        <span className="font-mono tabular-nums text-xs text-[#1F2735]">
                          {evt.timeLabel}
                        </span>
                      </div>

                      <h3 className="font-display text-xl font-bold text-[#0B111C] leading-snug">
                        <Link to="/events" className="hover:text-[#0D3456] transition-colors">
                          {evt.title}
                        </Link>
                      </h3>

                      <p className="text-sm text-[#1F2735] leading-relaxed line-clamp-2">
                        {evt.summary}
                      </p>
                    </div>

                    <div className="pt-3 border-t border-[#B5AA94] space-y-1 text-xs text-[#1F2735]">
                      <div className="flex items-center gap-2">
                        <MapPin className="w-3.5 h-3.5 text-[#0D3456] shrink-0" />
                        <span className="truncate">
                          {evt.venue} · {evt.ward ? `${evt.ward}, ${evt.constituency}` : evt.constituency}
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Calendar className="w-3.5 h-3.5 text-[#0D3456] shrink-0" />
                        <span className="font-mono tabular-nums">
                          {formatShortDateRange(evt.date, evt.endDate)}
                        </span>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          </>
        )}
      </section>

      {/* 7. Simple Ward Registration Callout */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 pb-6 sm:pb-14">
        <div className="bg-[#0D1524] text-white rounded-lg p-5 sm:p-9 border border-[#F7D154]/70 flex flex-col lg:flex-row lg:items-center justify-between gap-4 sm:gap-6">
          <div className="space-y-1.5 max-w-xl">
            <h2 className="font-display text-xl sm:text-3xl font-bold text-white [text-wrap:balance]">
              Join your Kilifi ward group
            </h2>
            <p className="text-xs sm:text-base text-[#F4EFE4] leading-relaxed">
              Add your name under your ward to get meeting dates and community notices.
            </p>
          </div>
          <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-stretch sm:items-center gap-2.5 sm:gap-3 shrink-0">
            <Link
              to="/join"
              className="inline-flex items-center justify-center gap-1.5 sm:gap-2 px-4 sm:px-5 py-2.5 sm:py-3 min-h-[44px] rounded-md bg-[#E2AD24] text-[#0B111C] text-xs sm:text-sm font-bold hover:bg-[#F0C042] transition-colors whitespace-nowrap"
            >
              <span>Join Now</span>
              <ArrowRight className="w-4 h-4 shrink-0" />
            </Link>
            <Link
              to="/events"
              className="inline-flex items-center justify-center px-4 sm:px-5 py-2.5 sm:py-3 min-h-[44px] rounded-md border border-white/55 text-[#FBF8F1] text-xs sm:text-sm font-semibold hover:bg-white/10 transition-colors whitespace-nowrap"
            >
              Meeting Dates
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
