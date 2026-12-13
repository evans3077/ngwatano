import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Calendar,
  ChevronLeft,
  ChevronRight,
  MapPin,
  MessageCircle,
  User,
  Users,
} from 'lucide-react';
import { AspirantCard, buildWhatsAppShareUrl } from '../components/AspirantCard';
import { MobileSectionSubmenu } from '../components/MobileSectionSubmenu';
import { VideoPlayer } from '../components/VideoPlayer';
import { KILIFI_CONSTITUENCIES } from '../data/kilifiGeography';
import { HERO_COMMUNITY_IMAGE } from '../data/seedData';
import {
  useRevealOnce,
  useSplitScrollProgress,
  useStickySafe,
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
    linkLabel: 'Read our charter & committee roles',
    linkTo: '/about',
  },
];

export function Home() {
  const navigate = useNavigate();
  const [aspirants, setAspirants] = useState<Aspirant[]>([]);
  const [events, setEvents] = useState<CommunityEvent[]>([]);
  const [quickConstituency, setQuickConstituency] = useState<string>('');
  const [leadImageError, setLeadImageError] = useState(false);
  const [mobileSeatIdx, setMobileSeatIdx] = useState(0);
  const [mobilePillarIdx, setMobilePillarIdx] = useState(0);

  const heroMediaRef = useRef<HTMLDivElement | null>(null);
  const heroMediaVisible = useRevealOnce(heroMediaRef, 0.1);

  const leadSectionRef = useRef<HTMLElement | null>(null);
  const leadVisible = useRevealOnce(leadSectionRef, 0.1);

  const barazaSectionRef = useRef<HTMLElement | null>(null);
  const barazaVisible = useRevealOnce(barazaSectionRef, 0.12);

  const seatStickyRef = useRef<HTMLDivElement | null>(null);
  const canSeatStick = useStickySafe(seatStickyRef, 92);
  const seatScroll = useSplitScrollProgress(SEAT_SHOWCASE.length);

  const videoStickyRef = useRef<HTMLDivElement | null>(null);
  const canVideoStick = useStickySafe(videoStickyRef, 88);
  const pillarScroll = useSplitScrollProgress(CORE_PILLARS.length);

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
  const featuredVideoAspirant = aspirants.find((a) => a.videos.length > 0);
  const featuredVideo = featuredVideoAspirant?.videos[0];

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

  const activeMobileSeat = SEAT_SHOWCASE[mobileSeatIdx] ?? SEAT_SHOWCASE[0];
  const activeMobileSeatCount = aspirants.filter(
    (a) => a.seat === activeMobileSeat.seat
  ).length;
  const activeMobilePillar = CORE_PILLARS[mobilePillarIdx] ?? CORE_PILLARS[0];

  return (
    <div className="bg-[#F8F6F1]">
      {/* 1. Institutional Hero + Civic Reach Ledger */}
      <section className="bg-gradient-to-b from-[#0B1220] to-[#10192D] text-white border-b border-white/10">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 pt-7 pb-6 lg:pt-16 lg:pb-12 space-y-6 lg:space-y-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-8 lg:gap-10 items-stretch">
            <div className="lg:col-span-6 flex flex-col justify-between space-y-4 sm:space-y-6">
              <div className="space-y-3 sm:space-y-5">
                <p className="text-xs font-semibold tracking-wide text-[#E3B84F]">
                  The Kilifi Kamba Community · Kilifi County
                </p>

                <h1 className="font-display text-[1.75rem] sm:text-5xl font-bold tracking-tight text-white leading-[1.08] sm:leading-[1.06] [text-wrap:balance]">
                  One Community. One Voice. Accountable Leadership in Kilifi.
                </h1>

                <p className="text-sm sm:text-lg text-slate-300 leading-relaxed max-w-xl">
                  Bringing together Akamba families, traders, elders, and youth across
                  Kilifi North, Kilifi South, Malindi, Magarini, Ganze, Kaloleni, and
                  Rabai under one shared civic forum.
                </p>
              </div>

              <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-stretch sm:items-center gap-2.5 sm:gap-3 pt-1 sm:pt-2">
                <Link
                  to="/aspirants"
                  className="inline-flex items-center justify-center gap-1.5 sm:gap-2 px-3 sm:px-5 py-2.5 sm:py-3 min-h-[44px] rounded-md bg-[#C69722] text-[#0B1220] text-xs sm:text-sm font-bold hover:bg-[#AD8218] transition-colors whitespace-nowrap"
                >
                  <span className="sm:hidden">Unity Slate</span>
                  <span className="hidden sm:inline">Meet the Unity Slate</span>
                  <ArrowRight className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
                </Link>

                <Link
                  to="/join"
                  className="inline-flex items-center justify-center px-3 sm:px-5 py-2.5 sm:py-3 min-h-[44px] rounded-md border border-white/25 text-white text-xs sm:text-sm font-semibold hover:bg-white/10 transition-colors whitespace-nowrap"
                >
                  <span className="sm:hidden">Join Chapter</span>
                  <span className="hidden sm:inline">Join Your Ward Chapter</span>
                </Link>
              </div>
            </div>

            <div className="lg:col-span-6 flex flex-col gap-2 sm:gap-3">
              <div
                ref={heroMediaRef}
                className="rounded-lg overflow-hidden border border-white/15 bg-[#10192D] flex-1 h-44 sm:h-auto sm:min-h-[260px] lg:min-h-[340px]"
              >
                <img
                  src={HERO_COMMUNITY_IMAGE}
                  alt="Kilifi County community baraza gathering"
                  referrerPolicy="no-referrer"
                  data-visible={heroMediaVisible}
                  className="ngwatano-media-settle w-full h-full object-cover"
                />
              </div>
              <p className="text-[11px] sm:text-xs text-slate-300 flex flex-wrap items-center justify-between gap-2">
                <span>Kilifi County Delegates &amp; Ward Chapters</span>
                <span className="text-[#E3B84F] font-medium">
                  Unity · Leadership · Community Welfare
                </span>
              </p>
            </div>
          </div>

          {/* Civic Reach Ledger */}
          <div className="grid grid-cols-4 border-t border-white/15 pt-4 sm:pt-6 gap-x-2 sm:gap-x-6 lg:gap-x-0">
            <div className="pr-2 sm:pr-4 border-r border-white/10">
              <p className="font-mono tabular-nums text-lg sm:text-3xl font-semibold text-[#E3B84F]">
                7
              </p>
              <p className="text-[11px] sm:text-sm text-slate-300 mt-0.5 sm:mt-1 leading-snug">
                <span className="sm:hidden">Constituencies</span>
                <span className="hidden sm:inline">Kilifi constituencies organized</span>
              </p>
            </div>
            <div className="px-2 sm:px-6 border-r border-white/10">
              <p className="font-mono tabular-nums text-lg sm:text-3xl font-semibold text-[#E3B84F]">
                35
              </p>
              <p className="text-[11px] sm:text-sm text-slate-300 mt-0.5 sm:mt-1 leading-snug">
                <span className="sm:hidden">Wards</span>
                <span className="hidden sm:inline">County wards represented</span>
              </p>
            </div>
            <div className="px-2 sm:px-6 border-r border-white/10">
              <p className="font-mono tabular-nums text-lg sm:text-3xl font-semibold text-[#E3B84F]">
                {aspirants.length}
              </p>
              <p className="text-[11px] sm:text-sm text-slate-300 mt-0.5 sm:mt-1 leading-snug">
                <span className="sm:hidden">Profiles</span>
                <span className="hidden sm:inline">Candidate profiles</span>
              </p>
            </div>
            <div className="pl-2 sm:pl-6">
              <p className="font-mono tabular-nums text-lg sm:text-3xl font-semibold text-[#E3B84F]">
                5
              </p>
              <p className="text-[11px] sm:text-sm text-slate-300 mt-0.5 sm:mt-1 leading-snug">
                <span className="sm:hidden">Seats</span>
                <span className="hidden sm:inline">Electoral seats covered</span>
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Constituency & Ward Quick Finder (Asymmetric Warm Stone Surface) */}
      <section className="bg-[#F2EFE9] border-b border-[#E2DDD2]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 lg:py-14 grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-8 items-start">
          <div className="lg:col-span-4 space-y-2.5 sm:space-y-4">
            <div className="flex items-center justify-between gap-3">
              <p className="text-xs font-semibold text-[#8C660D]">
                All 7 Kilifi Constituencies
              </p>
              <Link
                to="/aspirants"
                className="sm:hidden inline-flex items-center gap-1 text-xs font-semibold text-[#1E3A5F]"
              >
                <span>All profiles</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#0B1220] [text-wrap:balance]">
              Find aspirants where you live
            </h2>
            <p className="text-sm text-slate-700 leading-relaxed">
              Choose your constituency to see MPs, MCAs, and countywide candidates
              standing in your area.
            </p>

            {/* Quick Jump Select (Tablet/Desktop) */}
            <div className="hidden sm:block pt-1">
              <label
                htmlFor="home-quick-constituency"
                className="block text-xs font-semibold text-[#0B1220] mb-1.5"
              >
                Quick jump by constituency
              </label>
              <select
                id="home-quick-constituency"
                value={quickConstituency}
                onChange={(e) => handleQuickConstituencySelect(e.target.value)}
                className="w-full px-3.5 py-2.5 min-h-[44px] rounded-md border border-[#D5CFC2] bg-white text-sm text-[#0B1220] focus:outline-none focus:ring-2 focus:ring-[#C69722]"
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
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#1E3A5F] hover:text-[#0B1220] transition-colors"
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
                className="group bg-white border border-[#E2DDD2] hover:border-[#C69722] rounded-md px-3 sm:px-4 py-2.5 sm:py-3.5 min-h-[52px] sm:min-h-[56px] flex items-center justify-between gap-2 transition-colors duration-200 ease-out"
              >
                <div className="min-w-0">
                  <span className="font-display text-sm sm:text-base font-bold text-[#0B1220] group-hover:text-[#1E3A5F] block truncate">
                    {c.name}
                  </span>
                  <span className="font-mono tabular-nums text-[11px] sm:text-xs text-slate-600">
                    {c.wards.length} wards
                  </span>
                </div>
                <ArrowRight className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-slate-400 group-hover:text-[#8C660D] group-hover:translate-x-0.5 transition-transform duration-200 shrink-0" />
              </Link>
            ))}

            <Link
              to="/aspirants?constituency=Countywide"
              className="group bg-white border border-[#E2DDD2] hover:border-[#C69722] rounded-md px-3 sm:px-4 py-2.5 sm:py-3.5 min-h-[52px] sm:min-h-[56px] flex items-center justify-between gap-2 transition-colors duration-200 ease-out col-span-2 lg:col-span-2"
            >
              <div className="min-w-0">
                <span className="font-display text-sm sm:text-base font-bold text-[#0B1220] group-hover:text-[#1E3A5F] block truncate">
                  Countywide Slate
                </span>
                <span className="text-[11px] sm:text-xs text-slate-600 block truncate">
                  Governor, Senator &amp; Women Representative
                </span>
              </div>
              <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-[#8C660D] group-hover:translate-x-0.5 transition-transform duration-200 shrink-0" />
            </Link>
          </nav>
        </div>
      </section>

      {/* 3. Meet the People We Are Backing (Compact 2-Tier Editorial Showcase) */}
      {leadAspirant && (
        <section
          ref={leadSectionRef}
          className="max-w-6xl mx-auto px-4 sm:px-6 py-8 sm:py-12 space-y-5 sm:space-y-6"
        >
          <div
            data-visible={leadVisible}
            className="ngwatano-reveal flex flex-col sm:flex-row sm:items-end justify-between gap-2 sm:gap-3"
          >
            <div className="max-w-2xl space-y-1">
              <p className="text-xs font-semibold text-[#8C660D]">
                Ngwatano Unity Slate
              </p>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#0B1220] [text-wrap:balance]">
                Meet the people we are backing
              </h2>
              <p className="hidden sm:block text-sm text-slate-600 leading-relaxed max-w-prose">
                Read candidate records, watch remarks, or share profiles with family
                and neighbors in Kilifi.
              </p>
            </div>

            <Link
              to="/aspirants"
              className="inline-flex items-center gap-1.5 min-h-[40px] sm:min-h-0 text-xs sm:text-sm font-semibold text-[#1E3A5F] hover:text-[#0B1220] transition-colors whitespace-nowrap shrink-0"
            >
              <span>See all {aspirants.length} profiles</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          {/* Tier 1: Lead Flagbearer Broadsheet Feature */}
          <article
            data-visible={leadVisible}
            className="ngwatano-reveal bg-white border border-[#E2DDD2] hover:border-[#C69722] rounded-lg overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-stretch transition-colors duration-200"
          >
            <Link
              to={`/aspirants/${leadAspirant.slug}`}
              viewTransition
              style={{ viewTransitionName: `aspirant-portrait-${leadAspirant.id}` }}
              className="lg:col-span-4 relative h-44 sm:h-60 lg:h-auto lg:min-h-[240px] bg-[#F2EFE9] overflow-hidden block"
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
                  className="ngwatano-media-settle w-full h-full object-cover object-top"
                />
              ) : (
                <div className="w-full h-full min-h-[176px] bg-[#10192D] flex flex-col items-center justify-center text-slate-300 p-6 text-center">
                  <User className="w-10 h-10 text-[#C69722] mb-2" />
                  <span className="text-sm font-medium text-white">
                    {leadAspirant.fullName}
                  </span>
                </div>
              )}
            </Link>

            <div className="lg:col-span-8 p-4 sm:p-6 flex flex-col justify-between gap-3.5 sm:gap-4">
              <div className="space-y-2 sm:space-y-2.5">
                <div className="flex flex-wrap items-center gap-1.5 sm:gap-2 text-xs">
                  {(leadAspirant.endorsedStatus === 'Official Flagbearer' ||
                    leadAspirant.endorsedStatus === 'Endorsed') && (
                    <>
                      <span className="font-semibold text-[#8C660D]">
                        {leadAspirant.endorsedStatus}
                      </span>
                      <span aria-hidden="true" className="text-slate-300">
                        ·
                      </span>
                    </>
                  )}
                  <span className="font-semibold text-[#0B1220]">
                    {leadAspirant.seat}
                  </span>
                  <span aria-hidden="true" className="text-slate-300">
                    ·
                  </span>
                  <span className="text-slate-600">{leadAspirant.constituency}</span>
                </div>

                <h3 className="font-display text-xl sm:text-2xl font-bold text-[#0B1220] leading-tight">
                  <Link
                    to={`/aspirants/${leadAspirant.slug}`}
                    viewTransition
                    className="hover:text-[#1E3A5F] transition-colors"
                  >
                    {leadAspirant.fullName}
                  </Link>
                </h3>

                <p className="text-sm sm:text-base text-slate-700 leading-relaxed max-w-prose">
                  {leadAspirant.tagline}
                </p>

                <blockquote className="pt-2 border-t border-[#E2DDD2] font-display italic text-sm sm:text-base text-slate-700 leading-relaxed max-w-prose line-clamp-3 sm:line-clamp-none">
                  &ldquo;{leadAspirant.messageToKilifi}&rdquo;
                </blockquote>
              </div>

              <div className="flex flex-wrap items-center gap-2 sm:gap-2.5 pt-0.5">
                <Link
                  to={`/aspirants/${leadAspirant.slug}`}
                  viewTransition
                  className="inline-flex items-center justify-center gap-2 px-4 py-2 min-h-[42px] sm:min-h-[40px] rounded-md bg-[#0B1220] text-white text-xs sm:text-sm font-semibold hover:bg-[#10192D] transition-[background-color,transform] duration-150 active:scale-[0.98] whitespace-nowrap"
                >
                  <span>Read Profile</span>
                  <ArrowRight className="w-4 h-4 text-[#E3B84F]" />
                </Link>

                <a
                  href={buildWhatsAppShareUrl(leadAspirant)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 min-h-[42px] sm:min-h-[40px] rounded-md border border-[#E2DDD2] text-xs sm:text-sm font-semibold text-[#0B1220] hover:bg-[#F2EFE9] transition-colors whitespace-nowrap"
                >
                  <MessageCircle className="w-4 h-4 text-emerald-800" />
                  <span className="sm:hidden">Share</span>
                  <span className="hidden sm:inline">Share on WhatsApp</span>
                </a>
              </div>
            </div>
          </article>

          {/* Tier 2: Supporting Featured Leaders */}
          {secondaryFeatured.length > 0 && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 sm:gap-5">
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

      {/* 4. Electoral Seats Split Ledger (Sticky on Desktop, Eased Submenu on Mobile) */}
      <section className="bg-white border-y border-[#E2DDD2]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 sm:py-16">
          {/* Mobile / Tablet Interactive Seat Submenu + Single Focused Card */}
          <div className="lg:hidden space-y-4">
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="font-semibold text-[#8C660D]">Electoral Seats</span>
                <span className="font-mono tabular-nums text-slate-500">
                  {String(mobileSeatIdx + 1).padStart(2, '0')} /{' '}
                  {String(SEAT_SHOWCASE.length).padStart(2, '0')}
                </span>
              </div>
              <h2 className="font-display text-2xl font-bold text-[#0B1220] [text-wrap:balance]">
                From County Hall to your ward
              </h2>
            </div>

            <MobileSectionSubmenu
              surface="white"
              ariaLabel="Select electoral seat"
              items={SEAT_SHOWCASE.map((item, idx) => ({
                id: item.seat,
                indexLabel: String(idx + 1).padStart(2, '0'),
                label:
                  item.seat === 'Women Representative'
                    ? 'Women Rep'
                    : item.seat,
              }))}
              activeIndex={mobileSeatIdx}
              onSelect={setMobileSeatIdx}
            />

            <article
              key={activeMobileSeat.seat}
              className="ngwatano-mobile-ease bg-[#F8F6F1] border border-[#E2DDD2] rounded-lg p-4 space-y-3.5"
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span aria-hidden="true" className="h-[2px] w-5 bg-[#C69722]" />
                  <span className="font-mono tabular-nums text-[11px] font-semibold text-[#8C660D]">
                    {String(mobileSeatIdx + 1).padStart(2, '0')}
                  </span>
                </div>
                <span className="font-mono tabular-nums text-xs font-medium text-slate-600">
                  {activeMobileSeatCount}{' '}
                  {activeMobileSeatCount === 1 ? 'profile' : 'profiles'}
                </span>
              </div>

              <div className="space-y-1">
                <h3 className="font-display text-xl font-bold text-[#0B1220]">
                  {activeMobileSeat.displayName}
                </h3>
                <p className="text-sm text-slate-600 leading-relaxed">
                  {activeMobileSeat.scope}
                </p>
              </div>

              <div className="pt-2 border-t border-[#E2DDD2] flex items-center justify-between gap-2">
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    aria-label="Previous seat"
                    onClick={() =>
                      setMobileSeatIdx((prev) =>
                        prev === 0 ? SEAT_SHOWCASE.length - 1 : prev - 1
                      )
                    }
                    className="w-10 h-10 rounded-md border border-[#D5CFC2] bg-white inline-flex items-center justify-center text-[#0B1220] active:scale-95 transition-transform"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    aria-label="Next seat"
                    onClick={() =>
                      setMobileSeatIdx((prev) => (prev + 1) % SEAT_SHOWCASE.length)
                    }
                    className="w-10 h-10 rounded-md border border-[#D5CFC2] bg-white inline-flex items-center justify-center text-[#0B1220] active:scale-95 transition-transform"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>

                <Link
                  to={`/aspirants?seat=${encodeURIComponent(activeMobileSeat.seat)}`}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[40px] rounded-md bg-[#0B1220] text-[#E3B84F] text-xs font-semibold whitespace-nowrap"
                >
                  <span>Browse {activeMobileSeat.seat === 'Women Representative' ? 'Women Rep' : activeMobileSeat.seat}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </article>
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
                  <span className="font-semibold text-[#8C660D]">
                    Electoral Seats
                  </span>
                  <span className="font-mono tabular-nums text-slate-500">
                    {String(seatScroll.activeIndex + 1).padStart(2, '0')} /{' '}
                    {String(SEAT_SHOWCASE.length).padStart(2, '0')}
                  </span>
                </div>
                <h2 className="font-display text-3xl font-bold text-[#0B1220] [text-wrap:balance]">
                  From County Hall to your ward
                </h2>
                <p className="text-sm text-slate-600 leading-relaxed">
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
                  className="absolute left-[5px] top-2 bottom-2 w-[1.5px] bg-[#E2DDD2]"
                />
                <div
                  ref={seatScroll.filamentRef}
                  data-axis="y"
                  aria-hidden="true"
                  className="absolute left-[5px] top-2 bottom-2 w-[1.5px] bg-[#C69722] origin-top will-change-transform"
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
                              ? 'text-[#0B1220] font-semibold'
                              : 'text-slate-500 hover:text-[#1E3A5F]'
                          }`}
                        >
                          <span
                            className={`font-mono tabular-nums text-[11px] ${
                              isActive ? 'text-[#8C660D]' : 'text-slate-400'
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
                  className="inline-flex items-center justify-center gap-2 px-4 py-2.5 min-h-[44px] rounded-md border border-[#D5CFC2] text-sm font-semibold text-[#0B1220] hover:bg-[#F8F6F1] transition-colors"
                >
                  <span>Open full directory</span>
                  <ArrowRight className="w-4 h-4 text-[#1E3A5F]" />
                </Link>
              </div>
            </div>

            <div
              ref={seatScroll.containerRef}
              className="lg:col-span-8 border-t border-[#E2DDD2] divide-y divide-[#E2DDD2]"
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
                          ? 'bg-[#F8F6F1] opacity-100'
                          : 'bg-transparent opacity-75 hover:opacity-100 hover:bg-[#F8F6F1]/70'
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
                              isFocal ? 'bg-[#C69722]' : 'bg-[#D5CFC2]'
                            }`}
                          />
                          <span className="font-mono tabular-nums text-[11px] font-semibold text-[#8C660D]">
                            {String(idx + 1).padStart(2, '0')}
                          </span>
                        </div>
                        <h3 className="font-display text-xl font-bold text-[#0B1220] group-hover:text-[#1E3A5F] transition-colors">
                          {item.displayName}
                        </h3>
                        <p className="text-sm text-slate-600 leading-relaxed">
                          {item.scope}
                        </p>
                      </div>

                      <div className="flex items-center justify-end gap-4 shrink-0">
                        <span className="font-mono tabular-nums text-sm text-slate-600 whitespace-nowrap">
                          {count} {count === 1 ? 'profile' : 'profiles'}
                        </span>
                        <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#1E3A5F] group-hover:text-[#0B1220] whitespace-nowrap">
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

      {/* 5. Community Remarks (Sticky Static Left) & Chapter Focus (Scrolling Right on Desktop / Submenu on Mobile) */}
      <section className="bg-[#F2EFE9] border-b border-[#E2DDD2]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 sm:py-16">
          <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,360px)_minmax(0,1fr)] gap-6 lg:gap-12 items-start">
            {/* Static Left Column: Video & Desktop Progress */}
            <div
              ref={videoStickyRef}
              className={`space-y-2.5 ${
                canVideoStick ? 'lg:sticky lg:top-20' : ''
              }`}
            >
              <div className="space-y-1">
                <h2 className="font-display text-xl sm:text-2xl font-bold text-[#0B1220] leading-tight [text-wrap:balance]">
                  Hear directly from Kilifi leaders
                </h2>
                <p className="text-xs text-slate-700 leading-snug">
                  Remarks from Kilifi town halls and ward tours.
                </p>
              </div>

              {featuredVideo && featuredVideoAspirant ? (
                <div className="space-y-1.5 max-w-md lg:max-w-none">
                  <VideoPlayer video={featuredVideo} compact />
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-700">
                    <span>
                      Speaker:{' '}
                      <strong className="text-[#0B1220]">
                        {featuredVideoAspirant.fullName}
                      </strong>{' '}
                      · {featuredVideoAspirant.seat}
                    </span>
                    <Link
                      to={`/aspirants/${featuredVideoAspirant.slug}`}
                      className="inline-flex items-center min-h-[36px] sm:min-h-0 font-semibold text-[#1E3A5F] hover:text-[#0B1220] whitespace-nowrap"
                    >
                      Read full profile &rarr;
                    </Link>
                  </div>
                </div>
              ) : (
                <div className="rounded-lg border border-[#E2DDD2] bg-white p-5 text-sm text-slate-600 max-w-md lg:max-w-none">
                  Community address videos can be published from the Admin page.
                </div>
              )}

              {/* Live Chapter Reading Progress synced with scrolling right column (Desktop) */}
              <div className="hidden lg:block pt-2 border-t border-[#D8D2C5] space-y-2">
                <div className="flex items-center justify-between gap-3 text-xs">
                  <span className="font-medium text-[#0B1220] truncate">
                    {CORE_PILLARS[pillarScroll.activeIndex]?.title}
                  </span>
                  <span className="font-mono tabular-nums font-semibold text-[#8C660D] shrink-0">
                    {String(pillarScroll.activeIndex + 1).padStart(2, '0')} /{' '}
                    {String(CORE_PILLARS.length).padStart(2, '0')}
                  </span>
                </div>

                <div className="relative h-[2px] w-full bg-[#D8D2C5] overflow-hidden rounded-full">
                  <div
                    ref={pillarScroll.filamentRef}
                    data-axis="x"
                    className="h-full w-full bg-[#C69722] origin-left will-change-transform"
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
                        className={`text-left py-1 px-2 min-h-[30px] rounded text-[11px] font-mono tabular-nums transition-colors duration-200 ${
                          isCurrent
                            ? 'bg-[#0B1220] text-[#E3B84F] font-semibold'
                            : isVisited
                            ? 'bg-white/80 text-[#0B1220] hover:bg-white'
                            : 'text-slate-600 hover:bg-white/60'
                        }`}
                      >
                        {String(idx + 1).padStart(2, '0')}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Right Column: Eased-out Mobile Submenu + Card on <lg, Full Open Sequence on lg+ */}
            <div className="min-w-0 space-y-4 lg:space-y-6">
              <div className="space-y-1">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#0B1220]">
                    What Kilifi chapters focus on
                  </h2>
                  <span className="lg:hidden font-mono tabular-nums text-xs text-slate-500 shrink-0">
                    {String(mobilePillarIdx + 1).padStart(2, '0')} /{' '}
                    {String(CORE_PILLARS.length).padStart(2, '0')}
                  </span>
                </div>
                <p className="text-sm text-slate-700 leading-relaxed max-w-prose">
                  How local chapters support households, traders, and students across
                  Kilifi County.
                </p>
              </div>

              {/* Mobile Eased Submenu & Single Focused Card */}
              <div className="lg:hidden space-y-3">
                <MobileSectionSubmenu
                  surface="stone"
                  ariaLabel="Select chapter focus area"
                  items={CORE_PILLARS.map((p, idx) => ({
                    id: p.id,
                    indexLabel: String(idx + 1).padStart(2, '0'),
                    label:
                      p.id === 'welfare'
                        ? 'Welfare'
                        : p.id === 'water'
                        ? 'Water & Trade'
                        : p.id === 'enterprise'
                        ? 'Chamas & Youth'
                        : 'Accountability',
                  }))}
                  activeIndex={mobilePillarIdx}
                  onSelect={setMobilePillarIdx}
                />

                <article
                  key={activeMobilePillar.id}
                  className="ngwatano-mobile-ease bg-white border border-[#E2DDD2] rounded-lg p-4 space-y-3"
                >
                  <div className="flex items-center gap-2.5">
                    <span aria-hidden="true" className="h-[2px] w-6 bg-[#C69722]" />
                    <span className="font-mono tabular-nums text-xs font-semibold text-[#8C660D]">
                      {String(mobilePillarIdx + 1).padStart(2, '0')}
                    </span>
                  </div>

                  <h3 className="font-display text-xl font-bold text-[#0B1220]">
                    {activeMobilePillar.title}
                  </h3>

                  <p className="text-sm text-slate-700 leading-relaxed">
                    {activeMobilePillar.summary}
                  </p>

                  <ul className="divide-y divide-[#E2DDD2] border-t border-[#E2DDD2] text-xs text-slate-700">
                    {activeMobilePillar.residentFocus.map((point) => (
                      <li key={point} className="py-2 leading-relaxed">
                        {point}
                      </li>
                    ))}
                  </ul>

                  <div className="pt-2 border-t border-[#E2DDD2] flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        aria-label="Previous focus area"
                        onClick={() =>
                          setMobilePillarIdx((prev) =>
                            prev === 0 ? CORE_PILLARS.length - 1 : prev - 1
                          )
                        }
                        className="w-10 h-10 rounded-md border border-[#D5CFC2] bg-[#F8F6F1] inline-flex items-center justify-center text-[#0B1220] active:scale-95 transition-transform"
                      >
                        <ChevronLeft className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        aria-label="Next focus area"
                        onClick={() =>
                          setMobilePillarIdx((prev) => (prev + 1) % CORE_PILLARS.length)
                        }
                        className="w-10 h-10 rounded-md border border-[#D5CFC2] bg-[#F8F6F1] inline-flex items-center justify-center text-[#0B1220] active:scale-95 transition-transform"
                      >
                        <ChevronRight className="w-4 h-4" />
                      </button>
                    </div>

                    <Link
                      to={activeMobilePillar.linkTo}
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1E3A5F] hover:text-[#0B1220] min-h-[40px]"
                    >
                      <span>{activeMobilePillar.linkLabel}</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </article>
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
                          ? 'bg-white border-[#C69722]/65 opacity-100'
                          : 'bg-white/60 border-[#E2DDD2] opacity-80 hover:opacity-100'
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
                              isFocal ? 'bg-[#C69722]' : 'bg-[#D5CFC2]'
                            }`}
                          />
                          <span className="font-mono tabular-nums text-xs font-semibold text-[#8C660D]">
                            {String(idx + 1).padStart(2, '0')}
                          </span>
                        </div>

                        <h3 className="font-display text-2xl font-bold text-[#0B1220]">
                          {pillar.title}
                        </h3>
                      </div>

                      <p className="text-base text-slate-700 leading-relaxed max-w-prose">
                        {pillar.summary}
                      </p>

                      <ul className="divide-y divide-[#E2DDD2] border-t border-[#E2DDD2] text-sm text-slate-700">
                        {pillar.residentFocus.map((point) => (
                          <li key={point} className="py-2.5 leading-relaxed">
                            {point}
                          </li>
                        ))}
                      </ul>

                      <div className="pt-1">
                        <Link
                          to={pillar.linkTo}
                          className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#1E3A5F] hover:text-[#0B1220] transition-colors duration-200 ease-out"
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
        className="max-w-6xl mx-auto px-4 sm:px-6 py-8 sm:py-16"
      >
        <div
          data-visible={barazaVisible}
          className="ngwatano-reveal flex flex-col sm:flex-row sm:items-end justify-between gap-2 sm:gap-4 mb-5 sm:mb-8"
        >
          <div className="space-y-1">
            <p className="text-xs font-semibold text-[#8C660D]">
              From the Kilifi calendar
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#0B1220]">
              Upcoming Barazas &amp; Notices
            </h2>
          </div>
          <Link
            to="/events"
            className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-[#1E3A5F] hover:text-[#0B1220] whitespace-nowrap min-h-[40px] sm:min-h-0"
          >
            <span>Full baraza calendar</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {upcomingEvents.length === 0 ? (
          <div className="bg-white border border-[#E2DDD2] rounded-lg p-6 sm:p-8 text-center text-sm text-slate-600">
            No upcoming meetings scheduled yet. Check back soon for Kilifi ward updates.
          </div>
        ) : (
          <>
            {/* Mobile Compact Agenda List */}
            <div className="md:hidden border-y border-[#E2DDD2] divide-y divide-[#E2DDD2] bg-white rounded-lg border-x px-3.5">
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
                    className="py-3.5 flex items-start gap-3.5 group"
                  >
                    <div className="w-11 shrink-0 pt-0.5 text-center border-r border-[#E2DDD2] pr-3">
                      <span className="font-display text-xl font-bold tabular-nums text-[#0B1220] block leading-none">
                        {dateParts.dayDisplay}
                      </span>
                      <span className="font-mono text-[10px] font-semibold text-[#8C660D] uppercase mt-1 block">
                        {dateParts.monthShort}
                      </span>
                    </div>

                    <div className="min-w-0 flex-1 space-y-1">
                      <div className="flex items-center justify-between gap-2 text-[11px]">
                        <span className="font-semibold text-[#1E3A5F] truncate">
                          {evt.isMajorAnnouncement && evt.status !== 'Recap'
                            ? 'Major Notice'
                            : evt.category}
                        </span>
                        <span className="font-mono tabular-nums text-slate-500 shrink-0">
                          {evt.timeLabel}
                        </span>
                      </div>
                      <h3 className="font-display text-base font-bold text-[#0B1220] leading-snug group-hover:text-[#1E3A5F] line-clamp-2">
                        {evt.title}
                      </h3>
                      <p className="text-xs text-slate-600 truncate">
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
                    className="ngwatano-reveal border-t-2 border-[#0B1220] pt-5 flex flex-col justify-between gap-5"
                  >
                    <div className="space-y-3.5">
                      <div className="flex items-baseline justify-between gap-4">
                        <div className="flex items-baseline gap-2">
                          <span className="font-display text-3xl font-bold tabular-nums text-[#0B1220] leading-none">
                            {dateParts.dayDisplay}
                          </span>
                          <span className="font-mono text-xs font-semibold text-[#8C660D]">
                            {dateParts.monthShort}
                          </span>
                        </div>

                        <span className="font-mono tabular-nums text-xs text-slate-600">
                          {evt.timeLabel}
                        </span>
                      </div>

                      <div className="space-y-1.5">
                        <div className="flex flex-wrap items-center gap-2 text-xs">
                          <span className="font-semibold text-[#1E3A5F]">
                            {evt.isMajorAnnouncement && evt.status !== 'Recap'
                              ? 'Major Notice'
                              : evt.category}
                          </span>
                          {evt.status !== 'Upcoming' && (
                            <>
                              <span aria-hidden="true" className="text-slate-300">
                                ·
                              </span>
                              <span className="font-semibold text-[#8C660D]">
                                {evt.status}
                              </span>
                            </>
                          )}
                        </div>

                        <h3 className="font-display text-xl font-bold text-[#0B1220] leading-snug">
                          <Link
                            to="/events"
                            className="hover:text-[#1E3A5F] transition-colors"
                          >
                            {evt.title}
                          </Link>
                        </h3>

                        <p className="text-sm text-slate-600 leading-relaxed">
                          {evt.summary}
                        </p>
                      </div>
                    </div>

                    <div className="pt-3.5 border-t border-[#E2DDD2] space-y-1.5 text-xs text-slate-700">
                      <div className="flex items-center gap-2">
                        <MapPin className="w-3.5 h-3.5 text-[#1E3A5F] shrink-0" />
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
                          <Users className="w-3.5 h-3.5 text-[#1E3A5F] shrink-0" />
                          <span className="truncate">{evt.chairpersonOrHost}</span>
                        </div>
                      )}
                      <div className="flex items-center gap-2">
                        <Calendar className="w-3.5 h-3.5 text-[#1E3A5F] shrink-0" />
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
      <section className="max-w-6xl mx-auto px-4 sm:px-6 pb-10 sm:pb-16">
        <div className="bg-[#0B1220] text-white rounded-lg p-5 sm:p-10 border border-[#C69722]/40 flex flex-col lg:flex-row lg:items-center justify-between gap-4 sm:gap-6">
          <div className="space-y-2 max-w-2xl">
            <h2 className="font-display text-xl sm:text-3xl font-bold text-white [text-wrap:balance]">
              Register with your Kilifi ward chapter
            </h2>
            <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
              Sign up under your constituency and ward to receive baraza dates,
              welfare notices, and local coordination updates.
            </p>
          </div>
          <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-stretch sm:items-center gap-2.5 sm:gap-3 shrink-0">
            <Link
              to="/join"
              className="inline-flex items-center justify-center gap-1.5 sm:gap-2 px-3 sm:px-5 py-2.5 sm:py-3 min-h-[44px] rounded-md bg-[#C69722] text-[#0B1220] text-xs sm:text-sm font-bold hover:bg-[#AD8218] transition-colors whitespace-nowrap"
            >
              <span className="sm:hidden">Register</span>
              <span className="hidden sm:inline">Register as a Member</span>
              <ArrowRight className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
            </Link>
            <Link
              to="/events"
              className="inline-flex items-center justify-center px-3 sm:px-5 py-2.5 sm:py-3 min-h-[44px] rounded-md border border-white/25 text-white text-xs sm:text-sm font-semibold hover:bg-white/10 transition-colors whitespace-nowrap"
            >
              Baraza dates
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
