import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Calendar,
  ExternalLink,
  MapPin,
  User,
  Users,
} from 'lucide-react';
import { AspirantCard, buildWhatsAppShareUrl } from '../components/AspirantCard';
import { WhatsAppIcon, YouTubeIcon } from '../components/BrandIcons';
import { MobileSectionSubmenu } from '../components/MobileSectionSubmenu';
import { VideoPlayer } from '../components/VideoPlayer';
import { OFFICIAL_TAGLINE } from '../data/communityLeadership';
import {
  FEATURED_COMMUNITY_VIDEO,
  NGWATANO_YOUTUBE_CHANNEL,
  resolveAspirantVideos,
} from '../data/communityMedia';
import { KILIFI_CONSTITUENCIES } from '../data/kilifiGeography';
import { HERO_COMMUNITY_IMAGE } from '../data/seedData';
import {
  useRevealOnce,
  useSplitScrollProgress,
  useStickySafe,
  useStickySectionSpy,
} from '../hooks/useScrollEditorial';
import { loadDatabase } from '../services/storageService';
import type { Aspirant, CommunityEvent, SeatType } from '../types/ngwatano';
import { formatShortDateRange, splitTimelineDateParts } from '../utils/calendarUtils';

interface SeatLedgerMeta {
  seat: SeatType;
  displayName: string;
  scope: string;
}

const SEAT_SHOWCASE: SeatLedgerMeta[] = [
  {
    seat: 'Governor',
    displayName: 'Governor',
    scope: 'County hospitals, water supply, roads, and trade.',
  },
  {
    seat: 'Senator',
    displayName: 'Senator',
    scope: 'County budget oversight, land titles, and legislation.',
  },
  {
    seat: 'Women Representative',
    displayName: 'Women Representative',
    scope: 'NGAAF bursaries, women chamas, and youth groups.',
  },
  {
    seat: 'MP',
    displayName: 'Member of National Assembly (MP)',
    scope: 'Constituency bursaries, public schools, and feeder roads.',
  },
  {
    seat: 'MCA',
    displayName: 'Member of County Assembly (MCA)',
    scope: 'Ward markets, clean water kiosks, and local lighting.',
  },
];

interface MandatePillar {
  id: string;
  title: string;
  summary: string;
  residentFocus: string[];
  linkLabel: string;
  linkTo: string;
}

const CORE_PILLARS: MandatePillar[] = [
  {
    id: 'welfare',
    title: 'Community Welfare & Solidarity',
    summary:
      'Standing alongside Akamba households across Kilifi during bereavement, hospital stays, and sudden family emergencies through coordinated ward benevolence.',
    residentFocus: [
      'Rapid ward-level mobilization and hospital visitation across all 7 constituencies',
      'Shared welfare fund transparency handled by elected chapter treasurers',
    ],
    linkLabel: 'Join your ward chapter',
    linkTo: '/join',
  },
  {
    id: 'water',
    title: 'Water & Local Livelihoods',
    summary:
      'Backing reliable water kiosks, borehole maintenance, fair market stall levies, and feeder road repairs so small traders and rural households thrive.',
    residentFocus: [
      'Ward-by-ward tracking of water supply, market shade, and bodaboda stage priorities',
      'Direct questions from residents routed to MCA, MP, and Governor desks',
    ],
    linkLabel: 'Browse MCA & MP candidates',
    linkTo: '/aspirants',
  },
  {
    id: 'enterprise',
    title: 'Youth & Women Enterprise',
    summary:
      'Connecting table-banking chamas, market women cooperatives, and technical college youth with county trade funds, bursary dates, and mentorship.',
    residentFocus: [
      'Early sharing of Kilifi County, NGAAF, and NG-CDF bursary application windows',
      'Chama and SACCO representation inside local Ngwatano chapters',
    ],
    linkLabel: 'Register a chama or youth role',
    linkTo: '/join',
  },
  {
    id: 'accountability',
    title: 'Ward & County Accountability',
    summary:
      'Putting every endorsed and community aspirant on record with clear profiles, open town-hall barazas, and follow-through after elections.',
    residentFocus: [
      'Equal profile space and video remarks across multi-candidate races',
      'Documented baraza schedules and voter inquiries open to chapter review',
    ],
    linkLabel: 'Read our charter & leadership roles',
    linkTo: '/about#leadership',
  },
];

export function Home() {
  const navigate = useNavigate();
  const [aspirants, setAspirants] = useState<Aspirant[]>([]);
  const [events, setEvents] = useState<CommunityEvent[]>([]);
  const [quickConstituency, setQuickConstituency] = useState<string>('');
  const [leadImageError, setLeadImageError] = useState(false);

  const heroMediaRef = useRef<HTMLDivElement | null>(null);
  const heroMediaVisible = useRevealOnce(heroMediaRef, 0.1);

  const leadSectionRef = useRef<HTMLElement | null>(null);
  const leadVisible = useRevealOnce(leadSectionRef, 0.1);

  const barazaSectionRef = useRef<HTMLElement | null>(null);
  const barazaVisible = useRevealOnce(barazaSectionRef, 0.12);

  useEffect(() => {
    const syncData = () => {
      const db = loadDatabase();
      setAspirants(db.aspirants.filter((a) => a.endorsedStatus !== 'Archived'));
      setEvents(db.events);
    };
    syncData();
    window.addEventListener('ngwatano-db-updated', syncData);
    return () => window.removeEventListener('ngwatano-db-updated', syncData);
  }, []);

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

  const handleQuickConstituencySelect = (value: string) => {
    setQuickConstituency(value);
    if (!value) return;
    navigate(`/aspirants?constituency=${encodeURIComponent(value)}`);
  };

  return (
    <div className="bg-[#FBF8F1]">
      {/* 1. Daylight Broadsheet Hero + Civic Reach Ledger */}
      <section className="bg-white border-b border-[#B5AA94]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 pt-4 pb-4 lg:pt-14 lg:pb-12 space-y-4 lg:space-y-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-3.5 sm:gap-8 lg:gap-10 items-stretch">
            <div className="lg:col-span-6 flex flex-col justify-between space-y-3 sm:space-y-6">
              <div className="space-y-2 sm:space-y-5">
                <p className="inline-flex items-center gap-2 text-xs font-semibold tracking-wide text-[#5B3D00]">
                  <span aria-hidden="true" className="h-[2px] w-5 bg-[#8E6300] shrink-0" />
                  <span>The Kilifi Kamba Community · Kilifi County</span>
                </p>

                <h1 className="font-display text-[1.7rem] sm:text-5xl font-bold tracking-tight text-[#0B111C] leading-[1.08] sm:leading-[1.06] [text-wrap:balance]">
                  One Community. One Voice. Accountable Leadership in Kilifi.
                </h1>

                <p className="text-[13px] sm:text-lg text-[#1F2735] leading-relaxed max-w-xl">
                  Bringing together Akamba families, traders, elders, and youth across
                  Kilifi North, Kilifi South, Malindi, Magarini, Ganze, Kaloleni, and
                  Rabai under one shared civic forum.
                </p>
              </div>

              <div className="space-y-2 pt-0.5 sm:pt-2">
                <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-stretch sm:items-center gap-2 sm:gap-3">
                  <Link
                    to="/aspirants"
                    className="inline-flex items-center justify-center gap-1.5 sm:gap-2 px-3 sm:px-5 py-2 sm:py-3 min-h-[42px] sm:min-h-[44px] rounded-md bg-[#E2AD24] text-[#0B111C] border border-[#8E6300] text-xs sm:text-sm font-bold hover:bg-[#F0C042] transition-colors whitespace-nowrap"
                  >
                    <span className="sm:hidden">Unity Slate</span>
                    <span className="hidden sm:inline">Meet the Unity Slate</span>
                    <ArrowRight className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
                  </Link>

                  <Link
                    to="/join"
                    className="inline-flex items-center justify-center px-3 sm:px-5 py-2 sm:py-3 min-h-[42px] sm:min-h-[44px] rounded-md border border-[#0D1524] bg-[#FBF8F1] text-[#0B111C] text-xs sm:text-sm font-semibold hover:bg-[#F1EAD9] transition-colors whitespace-nowrap"
                  >
                    <span className="sm:hidden">Join Chapter</span>
                    <span className="hidden sm:inline">Join Your Ward Chapter</span>
                  </Link>
                </div>

                <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
                  <Link
                    to="/about#leadership"
                    className="inline-flex items-center gap-1.5 py-1 text-xs font-semibold text-[#0D3456] hover:text-[#0B111C] transition-colors"
                  >
                    <span>Community Leadership &amp; Charter</span>
                    <ArrowRight className="w-3.5 h-3.5 text-[#5B3D00]" />
                  </Link>
                </div>
              </div>
            </div>

            <div className="lg:col-span-6 flex flex-col gap-1.5 sm:gap-3">
              <div
                ref={heroMediaRef}
                className="rounded-lg overflow-hidden border border-[#B5AA94] bg-[#F1EAD9] aspect-[16/9] lg:aspect-auto lg:flex-1 lg:min-h-[340px]"
              >
                <img
                  src={HERO_COMMUNITY_IMAGE}
                  alt="Kilifi County community baraza gathering"
                  referrerPolicy="no-referrer"
                  data-visible={heroMediaVisible}
                  className="ngwatano-media-settle w-full h-full object-cover object-center"
                />
              </div>
              <p className="text-xs text-[#1F2735] flex flex-wrap items-center justify-between gap-2">
                <span>Kilifi County Delegates &amp; Ward Chapters</span>
                <span className="text-[#5B3D00] font-semibold tracking-[0.04em]">
                  {OFFICIAL_TAGLINE}
                </span>
              </p>
            </div>
          </div>

          {/* Civic Reach Ledger */}
          <div className="grid grid-cols-[1.45fr_0.8fr_0.95fr_0.8fr] sm:grid-cols-4 border-t border-[#B5AA94] pt-3 sm:pt-6 gap-x-2 sm:gap-x-6 lg:gap-x-0">
            <div className="pr-2 sm:pr-4 border-r border-[#B5AA94]">
              <p className="font-mono tabular-nums text-lg sm:text-3xl font-bold text-[#0B111C]">
                7
              </p>
              <p className="text-xs sm:text-sm text-[#1F2735] mt-0.5 sm:mt-1 leading-snug">
                <span className="sm:hidden">Constituencies</span>
                <span className="hidden sm:inline">Kilifi constituencies organized</span>
              </p>
            </div>
            <div className="px-2 sm:px-6 border-r border-[#B5AA94]">
              <p className="font-mono tabular-nums text-lg sm:text-3xl font-bold text-[#0B111C]">
                35
              </p>
              <p className="text-xs sm:text-sm text-[#1F2735] mt-0.5 sm:mt-1 leading-snug">
                <span className="sm:hidden">Wards</span>
                <span className="hidden sm:inline">County wards represented</span>
              </p>
            </div>
            <div className="px-2 sm:px-6 border-r border-[#B5AA94]">
              <p className="font-mono tabular-nums text-lg sm:text-3xl font-bold text-[#0B111C]">
                {aspirants.length}
              </p>
              <p className="text-xs sm:text-sm text-[#1F2735] mt-0.5 sm:mt-1 leading-snug">
                <span className="sm:hidden">Profiles</span>
                <span className="hidden sm:inline">Candidate profiles</span>
              </p>
            </div>
            <div className="pl-2 sm:pl-6">
              <p className="font-mono tabular-nums text-lg sm:text-3xl font-bold text-[#0B111C]">
                5
              </p>
              <p className="text-xs sm:text-sm text-[#1F2735] mt-0.5 sm:mt-1 leading-snug">
                <span className="sm:hidden">Seats</span>
                <span className="hidden sm:inline">Electoral seats covered</span>
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Constituency & Ward Quick Finder (Asymmetric Warm Sandstone Surface) */}
      <section className="bg-[#F1EAD9] border-b border-[#B5AA94]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-5 lg:py-14 grid grid-cols-1 lg:grid-cols-12 gap-3.5 lg:gap-8 items-start">
          <div className="lg:col-span-4 space-y-1.5 sm:space-y-4">
            <div className="flex items-center justify-between gap-3">
              <p className="text-xs font-semibold text-[#5B3D00]">
                All 7 Kilifi Constituencies
              </p>
              <Link
                to="/aspirants"
                className="sm:hidden inline-flex items-center gap-1 text-xs font-semibold text-[#0D3456]"
              >
                <span>All profiles</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
            <h2 className="font-display text-xl sm:text-3xl font-bold text-[#0B111C] [text-wrap:balance]">
              Find aspirants where you live
            </h2>
            <p className="text-xs sm:text-sm text-[#1F2735] leading-relaxed">
              Choose your constituency to see MPs, MCAs, and countywide candidates
              standing in your area.
            </p>

            {/* Quick Jump Select (Tablet/Desktop) */}
            <div className="hidden sm:block pt-1">
              <label
                htmlFor="home-quick-constituency"
                className="block text-xs font-semibold text-[#0B111C] mb-1.5"
              >
                Quick jump by constituency
              </label>
              <select
                id="home-quick-constituency"
                value={quickConstituency}
                onChange={(e) => handleQuickConstituencySelect(e.target.value)}
                className="w-full px-3.5 py-2.5 min-h-[44px] rounded-md border border-[#6B6252] bg-white text-sm text-[#0B111C] focus:border-[#0B111C]"
              >
                <option value="">Select a Kilifi constituency...</option>
                <option value="Countywide">Countywide seats (Governor, Senator, Women Rep)</option>
                {KILIFI_CONSTITUENCIES.map((c) => (
                  <option key={c.name} value={c.name}>
                    {c.name} ({c.wards.length} wards)
                  </option>
                ))}
              </select>
            </div>

            <div className="hidden sm:block pt-1">
              <Link
                to="/aspirants"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0D3456] hover:text-[#0B111C] transition-colors"
              >
                <span>Open full candidate directory</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>

          <nav
            aria-label="Kilifi constituencies directory"
            className="lg:col-span-8 grid grid-cols-2 lg:grid-cols-3 gap-2 sm:gap-3"
          >
            {KILIFI_CONSTITUENCIES.map((c) => (
              <Link
                key={c.name}
                to={`/aspirants?constituency=${encodeURIComponent(c.name)}`}
                className="group bg-white border border-[#B5AA94] hover:border-[#8E6300] rounded-md px-2.5 sm:px-4 py-2 sm:py-3.5 min-h-[46px] sm:min-h-[56px] flex items-center justify-between gap-2 transition-colors duration-200 ease-out"
              >
                <div className="min-w-0">
                  <span className="font-display text-sm sm:text-base font-bold text-[#0B111C] group-hover:text-[#0D3456] block truncate">
                    {c.name}
                  </span>
                  <span className="font-mono tabular-nums text-xs sm:text-xs text-[#1F2735]">
                    {c.wards.length} wards
                  </span>
                </div>
                <ArrowRight className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#363F4F] group-hover:text-[#5B3D00] group-hover:translate-x-0.5 transition-transform duration-200 shrink-0" />
              </Link>
            ))}

            <Link
              to="/aspirants?constituency=Countywide"
              className="group bg-white border border-[#B5AA94] hover:border-[#8E6300] rounded-md px-2.5 sm:px-4 py-2 sm:py-3.5 min-h-[46px] sm:min-h-[56px] flex items-center justify-between gap-2 transition-colors duration-200 ease-out col-span-2 lg:col-span-2"
            >
              <div className="min-w-0">
                <span className="font-display text-sm sm:text-base font-bold text-[#0B111C] group-hover:text-[#0D3456] block truncate">
                  Countywide Slate
                </span>
                <span className="text-xs sm:text-xs text-[#1F2735] block truncate">
                  Governor, Senator &amp; Women Representative
                </span>
              </div>
              <ArrowRight className="w-4 h-4 text-[#363F4F] group-hover:text-[#5B3D00] group-hover:translate-x-0.5 transition-transform duration-200 shrink-0" />
            </Link>
          </nav>
        </div>
      </section>

      {/* 3. Meet the People We Are Backing (Compact 2-Tier Editorial Showcase) */}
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
                Meet the people we are backing
              </h2>
              <p className="hidden sm:block text-sm text-[#1F2735] leading-relaxed max-w-prose">
                Read candidate records, watch remarks, or share profiles with family
                and neighbors in Kilifi.
              </p>
            </div>

            <Link
              to="/aspirants"
              className="inline-flex items-center gap-1.5 min-h-[36px] sm:min-h-0 text-xs sm:text-sm font-semibold text-[#0D3456] hover:text-[#0B111C] transition-colors whitespace-nowrap shrink-0"
            >
              <span>See all {aspirants.length} profiles</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          {/* Tier 1: Lead Flagbearer Broadsheet Feature */}
          <article
            data-visible={leadVisible}
            className="ngwatano-reveal bg-white border border-[#B5AA94] hover:border-[#8E6300] rounded-lg overflow-hidden grid grid-cols-1 md:grid-cols-12 items-stretch transition-colors duration-200"
          >
            <Link
              to={`/aspirants/${leadAspirant.slug}`}
              viewTransition
              style={{ viewTransitionName: `aspirant-portrait-${leadAspirant.id}` }}
              className="md:col-span-5 lg:col-span-4 relative aspect-[10/9] max-h-[340px] md:aspect-auto md:max-h-none md:h-auto md:min-h-[280px] bg-[#F1EAD9] overflow-hidden block"
            >
              {!leadImageError && leadAspirant.portraitUrl ? (
                <img
                  src={leadAspirant.portraitUrl}
                  alt={`${leadAspirant.fullName} — ${leadAspirant.seat}`}
                  referrerPolicy="no-referrer"
                  loading="lazy"
                  decoding="async"
                  data-visible={leadVisible}
                  onError={() => setLeadImageError(true)}
                  className="ngwatano-media-settle w-full h-full object-cover object-[50%_14%]"
                />
              ) : (
                <div className="w-full h-full min-h-[220px] bg-[#152033] flex flex-col items-center justify-center text-[#F4EFE4] p-6 text-center">
                  <User className="w-10 h-10 text-[#F7D154] mb-2" />
                  <span className="text-sm font-medium text-white">
                    {leadAspirant.fullName}
                  </span>
                </div>
              )}
            </Link>

            <div className="md:col-span-7 lg:col-span-8 p-3.5 sm:p-6 flex flex-col justify-between gap-2.5 sm:gap-4">
              <div className="space-y-2 sm:space-y-2.5">
                <div className="flex flex-wrap items-center gap-1.5 sm:gap-2 text-xs">
                  {(leadAspirant.endorsedStatus === 'Official Flagbearer' ||
                    leadAspirant.endorsedStatus === 'Endorsed') && (
                    <>
                      <span className="font-semibold text-[#5B3D00]">
                        {leadAspirant.endorsedStatus}
                      </span>
                      <span aria-hidden="true" className="text-[#6B6252]">
                        ·
                      </span>
                    </>
                  )}
                  <span className="font-semibold text-[#0B111C]">
                    {leadAspirant.seat}
                  </span>
                  <span aria-hidden="true" className="text-[#6B6252]">
                    ·
                  </span>
                  <span className="text-[#1F2735]">
                    {leadAspirant.homeRoots
                      ? `${leadAspirant.constituency} (${leadAspirant.homeRoots})`
                      : leadAspirant.constituency}
                  </span>
                  {leadAspirant.partyOrCoalition && (
                    <>
                      <span aria-hidden="true" className="text-[#6B6252]">
                        ·
                      </span>
                      <span className="font-medium text-[#363F4F]">
                        {leadAspirant.partyOrCoalition}
                      </span>
                    </>
                  )}
                </div>

                <h3 className="font-display text-xl sm:text-2xl font-bold text-[#0B111C] leading-tight">
                  <Link
                    to={`/aspirants/${leadAspirant.slug}`}
                    viewTransition
                    className="hover:text-[#0D3456] transition-colors"
                  >
                    {leadAspirant.fullName}
                  </Link>
                </h3>

                <p className="text-sm sm:text-base text-[#1F2735] leading-relaxed max-w-prose">
                  {leadAspirant.tagline}
                </p>

                <blockquote className="pt-2 border-t border-[#B5AA94] font-display italic text-sm sm:text-base text-[#1F2735] leading-relaxed max-w-prose line-clamp-3 sm:line-clamp-none">
                  &ldquo;{leadAspirant.messageToKilifi}&rdquo;
                </blockquote>
              </div>

              <div className="flex flex-wrap items-center gap-2 sm:gap-2.5 pt-0.5">
                <Link
                  to={`/aspirants/${leadAspirant.slug}`}
                  viewTransition
                  className="inline-flex items-center justify-center gap-2 px-4 py-2 min-h-[42px] sm:min-h-[40px] rounded-md bg-[#0D1524] text-white text-xs sm:text-sm font-semibold hover:bg-[#152033] transition-[background-color,transform] duration-150 active:scale-[0.98] whitespace-nowrap"
                >
                  <span>Read Profile</span>
                  <ArrowRight className="w-4 h-4 text-[#F7D154]" />
                </Link>

                <a
                  href={buildWhatsAppShareUrl(leadAspirant)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 min-h-[42px] sm:min-h-[40px] rounded-md border border-[#6B6252] text-xs sm:text-sm font-semibold text-[#0B111C] hover:bg-[#F1EAD9] transition-colors whitespace-nowrap"
                >
                  <WhatsAppIcon className="w-4 h-4" />
                  <span className="sm:hidden">Share</span>
                  <span className="hidden sm:inline">Share on WhatsApp</span>
                </a>
              </div>
            </div>
          </article>

          {/* Tier 2: Supporting Featured Leaders */}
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

      {/* 4. Electoral Seats Split Ledger (Semi-Fixed Hover/Scroll Submenu on Mobile, Sticky Split on Desktop) */}
      <section className="bg-white border-y border-[#B5AA94]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-5 sm:py-16">
          {/* Mobile / Tablet Continuous Downward Seat Flow + Semi-Fixed Sliding Submenu */}
          <div ref={seatMobileSpy.groupRef} className="lg:hidden">
            <div className="space-y-1 mb-2.5">
              <p className="text-xs font-semibold text-[#5B3D00]">Electoral Seats</p>
              <h2 className="font-display text-xl sm:text-2xl font-bold text-[#0B111C] [text-wrap:balance]">
                From County Hall to your ward
              </h2>
            </div>

            <MobileSectionSubmenu
              sticky
              surface="white"
              ariaLabel="Select electoral seat"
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

            <div className="mt-2.5 space-y-2.5">
              {SEAT_SHOWCASE.map((item, idx) => {
                const count = aspirants.filter((a) => a.seat === item.seat).length;
                const isActive = seatMobileSpy.activeIndex === idx;
                return (
                  <div
                    key={item.seat}
                    ref={seatMobileSpy.getItemRef(idx)}
                  >
                    <Link
                      to={`/aspirants?seat=${encodeURIComponent(item.seat)}`}
                      className={`group rounded-lg border p-4 sm:p-5 min-h-[118px] sm:min-h-[128px] flex flex-col justify-between gap-2.5 transition-colors duration-150 ${
                        isActive
                          ? 'bg-[#FBF8F1] border-[#8E6300] ring-1 ring-[#8E6300]'
                          : 'bg-white border-[#B5AA94] hover:bg-[#F1EAD9]'
                      }`}
                    >
                      <div className="space-y-1">
                        <div className="flex items-center justify-between gap-2 text-xs">
                          <div className="flex items-center gap-2">
                            <span
                              aria-hidden="true"
                              className={`h-[2px] w-5 transition-colors duration-200 ${
                                isActive ? 'bg-[#8E6300]' : 'bg-[#6B6252]'
                              }`}
                            />
                            <span className="font-mono tabular-nums font-semibold text-[#5B3D00]">
                              {String(idx + 1).padStart(2, '0')}
                            </span>
                          </div>
                          <span className="font-mono tabular-nums text-[#1F2735]">
                            {count} {count === 1 ? 'profile' : 'profiles'}
                          </span>
                        </div>
                        <h3 className="font-display text-lg font-bold text-[#0B111C] group-hover:text-[#0D3456] leading-snug">
                          {item.displayName}
                        </h3>
                        <p className="text-xs sm:text-sm text-[#1F2735] leading-relaxed">
                          {item.scope}
                        </p>
                      </div>

                      <div className="pt-2 border-t border-[#B5AA94] flex items-center justify-between text-xs font-semibold text-[#0D3456] group-hover:text-[#0B111C]">
                        <span>Browse {item.seat === 'Women Representative' ? 'Women Rep' : item.seat} slate</span>
                        <ArrowRight
                          className={`w-4 h-4 shrink-0 transition-transform duration-150 ${
                            isActive
                              ? 'text-[#5B3D00] translate-x-0.5'
                              : 'text-[#363F4F] group-hover:text-[#0B111C]'
                          }`}
                        />
                      </div>
                    </Link>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Desktop Sticky Split Layout */}
          <div className="hidden lg:grid lg:grid-cols-12 gap-12 items-start">
            <div
              ref={seatStickyRef}
              className={`lg:col-span-4 space-y-5 ${
                canSeatStick ? 'lg:sticky lg:top-20' : ''
              }`}
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="font-semibold text-[#5B3D00]">
                    Electoral Seats
                  </span>
                  <span className="font-mono tabular-nums text-[#363F4F]">
                    {String(seatScroll.activeIndex + 1).padStart(2, '0')} /{' '}
                    {String(SEAT_SHOWCASE.length).padStart(2, '0')}
                  </span>
                </div>
                <h2 className="font-display text-3xl font-bold text-[#0B111C] [text-wrap:balance]">
                  From County Hall to your ward
                </h2>
                <p className="text-sm text-[#1F2735] leading-relaxed">
                  Pick a seat to compare candidates, read their priorities, and send a
                  direct question from your ward.
                </p>
              </div>

              {/* Vertical Brass Chapter Progress Rail */}
              <nav
                aria-label="Jump to electoral seat"
                className="relative pl-5 py-1"
              >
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
                  <span>Open full directory</span>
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
                      className={`group py-6 px-4 transition-[opacity,background-color] duration-200 ease-out flex items-center justify-between gap-3 ${
                        isFocal
                          ? 'bg-[#FBF8F1] opacity-100'
                          : 'bg-transparent opacity-100 hover:bg-[#F1EAD9]'
                      }`}
                    >
                      <div
                        className={`space-y-1.5 max-w-lg transition-transform duration-200 ease-out ${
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
                          {count} {count === 1 ? 'profile' : 'profiles'}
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

      {/* 5. Community Remarks (Sticky Static Left) & Chapter Focus (Scrolling Right on Desktop / Continuous Flow + Submenu on Mobile) */}
      <section className="bg-[#F1EAD9] border-b border-[#B5AA94]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-5 sm:py-16">
          <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,360px)_minmax(0,1fr)] gap-4 lg:gap-12 items-start">
            {/* Static Left Column: Low-data YouTube Card & Desktop Progress */}
            <div
              ref={videoStickyRef}
              className={`space-y-2.5 ${
                canVideoStick ? 'lg:sticky lg:top-20' : ''
              }`}
            >
              <div className="space-y-1">
                <h2 className="font-display text-xl sm:text-2xl font-bold text-[#0B111C] leading-tight [text-wrap:balance]">
                  Hear directly from Kilifi leaders
                </h2>
                <p className="text-xs text-[#1F2735] leading-snug">
                  Official Kilifi Kamba Unity recordings and town-hall addresses.
                </p>
              </div>

              <div className="space-y-2 max-w-md lg:max-w-none">
                <VideoPlayer video={featuredVideo} compact />

                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#1F2735]">
                  {featuredVideoAspirant ? (
                    <>
                      <span>
                        Speaker:{' '}
                        <strong className="text-[#0B111C]">
                          {featuredVideoAspirant.fullName}
                        </strong>{' '}
                        · {featuredVideoAspirant.seat}
                      </span>
                      <Link
                        to={`/aspirants/${featuredVideoAspirant.slug}`}
                        className="inline-flex items-center min-h-[36px] sm:min-h-0 font-semibold text-[#0D3456] hover:text-[#0B111C] whitespace-nowrap"
                      >
                        Read full profile &rarr;
                      </Link>
                    </>
                  ) : (
                    <>
                      <span>
                        Channel:{' '}
                        <strong className="text-[#0B111C]">
                          {NGWATANO_YOUTUBE_CHANNEL.name}
                        </strong>
                      </span>
                      <Link
                        to="/aspirants"
                        className="inline-flex items-center min-h-[36px] sm:min-h-0 font-semibold text-[#0D3456] hover:text-[#0B111C] whitespace-nowrap"
                      >
                        Browse aspirants &rarr;
                      </Link>
                    </>
                  )}
                </div>

                <a
                  href={NGWATANO_YOUTUBE_CHANNEL.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-3 py-2 min-h-[40px] rounded-md bg-white border border-[#B5AA94] hover:border-[#8E6300] text-xs font-semibold text-[#0B111C] transition-colors w-full sm:w-auto justify-center sm:justify-start"
                >
                  <YouTubeIcon className="w-4 h-4 shrink-0" />
                  <span>Open {NGWATANO_YOUTUBE_CHANNEL.name} on YouTube</span>
                  <ExternalLink className="w-3.5 h-3.5 text-[#363F4F] shrink-0" />
                </a>
              </div>

              {/* Live Chapter Reading Progress synced with scrolling right column (Desktop) */}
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

                <div
                  role="navigation"
                  aria-label="Chapter focus progress"
                  className="grid grid-cols-4 gap-1.5"
                >
                  {CORE_PILLARS.map((pillar, idx) => {
                    const isCurrent = pillarScroll.activeIndex === idx;
                    const isVisited = idx <= pillarScroll.activeIndex;
                    return (
                      <button
                        key={pillar.id}
                        type="button"
                        onClick={() => pillarScroll.scrollToStep(idx)}
                        aria-label={`Jump to ${pillar.title}`}
                        aria-current={isCurrent ? 'step' : undefined}
                        className={`text-left py-1 px-2 min-h-[30px] rounded text-xs font-mono tabular-nums transition-colors duration-200 ${
                          isCurrent
                            ? 'bg-[#0D1524] text-[#F7D154] font-semibold'
                            : isVisited
                            ? 'bg-white text-[#0B111C] hover:bg-white'
                            : 'text-[#363F4F] hover:bg-white'
                        }`}
                      >
                        {String(idx + 1).padStart(2, '0')}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Right Column: Continuous Mobile Chapter Flow + Semi-Fixed Sliding Submenu on <lg, Full Open Sequence on lg+ */}
            <div className="min-w-0 space-y-2.5 lg:space-y-6">
              <div className="space-y-0.5 sm:space-y-1">
                <h2 className="font-display text-xl sm:text-3xl font-bold text-[#0B111C]">
                  What Kilifi chapters focus on
                </h2>
                <p className="text-xs sm:text-sm text-[#1F2735] leading-relaxed max-w-prose">
                  How local chapters support households, traders, and students across
                  Kilifi County.
                </p>
              </div>

              {/* Mobile Continuous Downward Chapter Flow + Filling-Tube Submenu */}
              <div ref={pillarMobileSpy.groupRef} className="lg:hidden">
                <MobileSectionSubmenu
                  sticky
                  surface="stone"
                  ariaLabel="Select chapter focus area"
                  items={CORE_PILLARS.map((p) => ({
                    id: p.id,
                    label:
                      p.id === 'welfare'
                        ? 'Welfare'
                        : p.id === 'water'
                        ? 'Water & Jobs'
                        : p.id === 'enterprise'
                        ? 'Chamas'
                        : 'Charter',
                  }))}
                  activeIndex={pillarMobileSpy.activeIndex}
                  subscribeProgress={pillarMobileSpy.subscribeProgress}
                  onMeasureTabs={pillarMobileSpy.setTabRanges}
                  onSelect={pillarMobileSpy.jumpToSection}
                />

                <div className="mt-2.5 space-y-2.5">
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
                          <div className="flex items-center gap-2">
                            <span
                              aria-hidden="true"
                              className={`h-[2px] w-5 transition-colors duration-200 ${
                                isActive ? 'bg-[#8E6300]' : 'bg-[#6B6252]'
                              }`}
                            />
                            <span className="font-mono tabular-nums text-xs font-semibold text-[#5B3D00]">
                              {String(idx + 1).padStart(2, '0')}
                            </span>
                          </div>
                          <Link
                            to={pillar.linkTo}
                            className="inline-flex items-center gap-1 text-xs font-semibold text-[#0D3456] hover:text-[#0B111C]"
                          >
                            <span>{pillar.linkLabel}</span>
                            <ArrowRight className="w-3.5 h-3.5" />
                          </Link>
                        </div>

                        <h3 className="font-display text-lg font-bold text-[#0B111C] leading-snug">
                          {pillar.title}
                        </h3>

                        <p className="text-xs text-[#1F2735] leading-relaxed">
                          {pillar.summary}
                        </p>

                        <ul className="divide-y divide-[#B5AA94] border-t border-[#B5AA94] text-xs text-[#1F2735]">
                          {pillar.residentFocus.map((point) => (
                            <li key={point} className="py-1.5 leading-snug">
                              {point}
                            </li>
                          ))}
                        </ul>
                      </article>
                    );
                  })}
                </div>
              </div>

              {/* Desktop Full Open Sequence */}
              <div ref={pillarScroll.containerRef} className="hidden lg:block space-y-5">
                {CORE_PILLARS.map((pillar, idx) => {
                  const isFocal = pillarScroll.activeIndex === idx;
                  return (
                    <article
                      key={pillar.id}
                      ref={(el) => {
                        pillarScroll.itemRefs.current[idx] = el;
                      }}
                      className={`rounded-lg border p-7 space-y-4 transition-[background-color,border-color,opacity] duration-300 ease-out ${
                        isFocal
                          ? 'bg-white border-[#8E6300] ring-1 ring-[#8E6300] opacity-100'
                          : 'bg-white border-[#B5AA94] opacity-100'
                      }`}
                    >
                      <div
                        className={`space-y-2 transition-transform duration-300 ease-out ${
                          isFocal ? 'translate-x-0.5' : ''
                        }`}
                      >
                        <div className="flex items-center gap-3">
                          <span
                            aria-hidden="true"
                            className={`h-[2px] w-7 transition-colors duration-300 ${
                              isFocal ? 'bg-[#8E6300]' : 'bg-[#6B6252]'
                            }`}
                          />
                          <span className="font-mono tabular-nums text-xs font-semibold text-[#5B3D00]">
                            {String(idx + 1).padStart(2, '0')}
                          </span>
                        </div>

                        <h3 className="font-display text-2xl font-bold text-[#0B111C]">
                          {pillar.title}
                        </h3>
                      </div>

                      <p className="text-base text-[#1F2735] leading-relaxed max-w-prose">
                        {pillar.summary}
                      </p>

                      <ul className="divide-y divide-[#B5AA94] border-t border-[#B5AA94] text-sm text-[#1F2735]">
                        {pillar.residentFocus.map((point) => (
                          <li key={point} className="py-2.5 leading-relaxed">
                            {point}
                          </li>
                        ))}
                      </ul>

                      <div className="pt-1">
                        <Link
                          to={pillar.linkTo}
                          className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0D3456] hover:text-[#0B111C] transition-colors duration-200 ease-out"
                        >
                          <span>{pillar.linkLabel}</span>
                          <ArrowRight className="w-4 h-4" />
                        </Link>
                      </div>
                    </article>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 6. Upcoming Barazas & Notices */}
      <section
        ref={barazaSectionRef}
        className="max-w-6xl mx-auto px-4 sm:px-6 py-5 sm:py-16"
      >
        <div
          data-visible={barazaVisible}
          className="ngwatano-reveal flex flex-col sm:flex-row sm:items-end justify-between gap-1.5 sm:gap-4 mb-3 sm:mb-8"
        >
          <div className="space-y-0.5 sm:space-y-1">
            <p className="text-xs font-semibold text-[#5B3D00]">
              From the Kilifi calendar
            </p>
            <h2 className="font-display text-xl sm:text-3xl font-bold text-[#0B111C]">
              Upcoming Barazas &amp; Notices
            </h2>
          </div>
          <Link
            to="/events"
            className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-[#0D3456] hover:text-[#0B111C] whitespace-nowrap min-h-[36px] sm:min-h-0"
          >
            <span>Full baraza calendar</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {upcomingEvents.length === 0 ? (
          <div className="bg-white border border-[#B5AA94] rounded-lg p-6 sm:p-8 text-center text-sm text-[#1F2735]">
            No upcoming meetings scheduled yet. Check back soon for Kilifi ward updates.
          </div>
        ) : (
          <>
            {/* Mobile Compact Agenda List */}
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
                            ? 'Major Notice'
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

            {/* Tablet & Desktop Broadsheet Grid */}
            <div className="hidden md:grid md:grid-cols-2 lg:grid-cols-3 gap-8">
              {upcomingEvents.map((evt, idx) => {
                const dateParts = splitTimelineDateParts(evt.date, evt.endDate);
                return (
                  <article
                    key={evt.id}
                    data-visible={barazaVisible}
                    style={{ transitionDelay: `${idx * 70}ms` }}
                    className="ngwatano-reveal border-t-2 border-[#0D1524] pt-5 flex flex-col justify-between gap-5"
                  >
                    <div className="space-y-3.5">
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

                      <div className="space-y-1.5">
                        <div className="flex flex-wrap items-center gap-2 text-xs">
                          <span className="font-semibold text-[#0D3456]">
                            {evt.isMajorAnnouncement && evt.status !== 'Recap'
                              ? 'Major Notice'
                              : evt.category}
                          </span>
                          {evt.status !== 'Upcoming' && (
                            <>
                              <span aria-hidden="true" className="text-[#6B6252]">
                                ·
                              </span>
                              <span className="font-semibold text-[#5B3D00]">
                                {evt.status}
                              </span>
                            </>
                          )}
                        </div>

                        <h3 className="font-display text-xl font-bold text-[#0B111C] leading-snug">
                          <Link
                            to="/events"
                            className="hover:text-[#0D3456] transition-colors"
                          >
                            {evt.title}
                          </Link>
                        </h3>

                        <p className="text-sm text-[#1F2735] leading-relaxed">
                          {evt.summary}
                        </p>
                      </div>
                    </div>

                    <div className="pt-3.5 border-t border-[#B5AA94] space-y-1.5 text-xs text-[#1F2735]">
                      <div className="flex items-center gap-2">
                        <MapPin className="w-3.5 h-3.5 text-[#0D3456] shrink-0" />
                        <span className="truncate">
                          {(() => {
                            const wardIncluded =
                              evt.ward &&
                              evt.venue.toLowerCase().includes(evt.ward.toLowerCase());
                            const area =
                              evt.ward && !wardIncluded
                                ? `${evt.ward}, ${evt.constituency}`
                                : evt.constituency;
                            return `${evt.venue} · ${area}`;
                          })()}
                        </span>
                      </div>
                      {evt.chairpersonOrHost && (
                        <div className="flex items-center gap-2">
                          <Users className="w-3.5 h-3.5 text-[#0D3456] shrink-0" />
                          <span className="truncate">{evt.chairpersonOrHost}</span>
                        </div>
                      )}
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

      {/* 7. Ward Membership Callout */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 pb-6 sm:pb-16">
        <div className="bg-[#0D1524] text-white rounded-lg p-4 sm:p-10 border border-[#F7D154]/70 flex flex-col lg:flex-row lg:items-center justify-between gap-3.5 sm:gap-6">
          <div className="space-y-1.5 sm:space-y-2 max-w-2xl">
            <h2 className="font-display text-xl sm:text-3xl font-bold text-white [text-wrap:balance]">
              Register with your Kilifi ward chapter
            </h2>
            <p className="text-xs sm:text-base text-[#F4EFE4] leading-relaxed">
              Sign up under your constituency and ward to receive baraza dates,
              welfare notices, and local coordination updates.
            </p>
          </div>
          <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-stretch sm:items-center gap-2.5 sm:gap-3 shrink-0">
            <Link
              to="/join"
              className="inline-flex items-center justify-center gap-1.5 sm:gap-2 px-3 sm:px-5 py-2.5 sm:py-3 min-h-[44px] rounded-md bg-[#E2AD24] text-[#0B111C] text-xs sm:text-sm font-bold hover:bg-[#F0C042] transition-colors whitespace-nowrap"
            >
              <span className="sm:hidden">Register</span>
              <span className="hidden sm:inline">Register as a Member</span>
              <ArrowRight className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
            </Link>
            <Link
              to="/events"
              className="inline-flex items-center justify-center px-3 sm:px-5 py-2.5 sm:py-3 min-h-[44px] rounded-md border border-white/55 text-[#FBF8F1] text-xs sm:text-sm font-semibold hover:bg-white/10 transition-colors whitespace-nowrap"
            >
              Baraza dates
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
