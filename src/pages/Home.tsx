import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Calendar, MapPin, Users } from 'lucide-react';
import { AspirantCard } from '../components/AspirantCard';
import { VideoPlayer } from '../components/VideoPlayer';
import { KILIFI_CONSTITUENCIES } from '../data/kilifiGeography';
import { HERO_COMMUNITY_IMAGE } from '../data/seedData';
import { loadDatabase } from '../services/storageService';
import type { Aspirant, CommunityEvent, SeatType } from '../types/ngwatano';
import { formatShortDateRange, splitTimelineDateParts } from '../utils/calendarUtils';

interface SeatLedgerMeta {
  index: string;
  seat: SeatType;
  displayName: string;
  scope: string;
}

const SEAT_SHOWCASE: SeatLedgerMeta[] = [
  {
    index: '01',
    seat: 'Governor',
    displayName: 'Governor',
    scope: 'County hospitals, water supply, roads, and trade.',
  },
  {
    index: '02',
    seat: 'Senator',
    displayName: 'Senator',
    scope: 'County budget oversight, land titles, and legislation.',
  },
  {
    index: '03',
    seat: 'Women Representative',
    displayName: 'Women Representative',
    scope: 'NGAAF bursaries, women chamas, and youth groups.',
  },
  {
    index: '04',
    seat: 'MP',
    displayName: 'Member of National Assembly (MP)',
    scope: 'Constituency bursaries, public schools, and feeder roads.',
  },
  {
    index: '05',
    seat: 'MCA',
    displayName: 'Member of County Assembly (MCA)',
    scope: 'Ward markets, clean water kiosks, and local lighting.',
  },
];

interface MandatePillar {
  index: string;
  title: string;
  summary: string;
  residentFocus: string[];
  linkLabel: string;
  linkTo: string;
}

const CORE_PILLARS: MandatePillar[] = [
  {
    index: '01',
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
    index: '02',
    title: 'Water & Local Livelihoods',
    summary:
      'Elevating reliable water kiosks, borehole maintenance, fair market stall levies, and feeder road repairs so small traders and rural households thrive.',
    residentFocus: [
      'Ward-by-ward tracking of water supply, market shade, and bodaboda stage priorities',
      'Direct questions from residents routed to MCA, MP, and Governor desks',
    ],
    linkLabel: 'Browse MCA & MP candidates',
    linkTo: '/aspirants',
  },
  {
    index: '03',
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
    index: '04',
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
  const [aspirants, setAspirants] = useState<Aspirant[]>([]);
  const [events, setEvents] = useState<CommunityEvent[]>([]);
  const [activePillarIndex, setActivePillarIndex] = useState<string>('01');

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
  const activePillar =
    CORE_PILLARS.find((p) => p.index === activePillarIndex) ?? CORE_PILLARS[0];

  return (
    <div className="bg-[#F8F6F1]">
      {/* 1. Institutional Hero + Full-Width Credential Strip */}
      <section className="bg-gradient-to-b from-[#0B1220] to-[#10192D] text-white border-b border-white/10">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 pt-12 pb-10 lg:pt-16 lg:pb-12 space-y-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
            <div className="lg:col-span-6 flex flex-col justify-between space-y-6">
              <div className="space-y-5">
                <p className="text-xs font-semibold tracking-wide text-[#E3B84F]">
                  The Kilifi Kamba Community · Kilifi County
                </p>

                <h1 className="font-display text-3xl sm:text-5xl font-bold tracking-tight text-white leading-[1.06] [text-wrap:balance]">
                  One Community. One Voice. Accountable Leadership in{' '}
                  <em className="italic font-semibold text-[#E3B84F]">Kilifi.</em>
                </h1>

                <p className="text-base sm:text-lg text-slate-300 leading-relaxed max-w-xl">
                  Bringing together Akamba families, traders, elders, and youth across
                  Kilifi North, Kilifi South, Malindi, Magarini, Ganze, Kaloleni, and
                  Rabai under one shared civic forum.
                </p>
              </div>

              <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-3 pt-2">
                <Link
                  to="/aspirants"
                  className="inline-flex items-center justify-center gap-2 px-5 py-3 min-h-[44px] rounded-md bg-[#C69722] text-[#0B1220] text-sm font-bold hover:bg-[#AD8218] transition-colors whitespace-nowrap"
                >
                  <span>Meet the Unity Slate</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>

                <Link
                  to="/join"
                  className="inline-flex items-center justify-center px-5 py-3 min-h-[44px] rounded-md border border-white/25 text-white text-sm font-semibold hover:bg-white/10 transition-colors whitespace-nowrap"
                >
                  Join Your Ward Chapter
                </Link>
              </div>
            </div>

            <div className="lg:col-span-6 flex flex-col">
              <div className="relative rounded-lg overflow-hidden border border-white/15 bg-[#10192D] flex-1 min-h-[260px] lg:min-h-[380px]">
                <img
                  src={HERO_COMMUNITY_IMAGE}
                  alt="Kilifi County community baraza gathering"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0B1220]/90 via-[#0B1220]/25 to-transparent" />
                <div className="absolute bottom-0 inset-x-0 p-5 sm:p-6">
                  <p className="text-xs font-semibold text-[#E3B84F]">
                    Unity · Leadership · Community Welfare
                  </p>
                  <p className="font-display text-base font-semibold text-white mt-1">
                    Kilifi County Delegates &amp; Ward Chapters
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Full-Width Civic Reach Ledger */}
          <div className="grid grid-cols-2 lg:grid-cols-4 border-t border-white/15 pt-6 gap-y-5">
            <div className="pr-4 lg:border-r lg:border-white/10">
              <p className="font-mono tabular-nums text-2xl sm:text-3xl font-semibold text-[#E3B84F]">
                07
              </p>
              <p className="text-xs sm:text-sm text-slate-300 mt-1">
                Kilifi Constituencies Organized
              </p>
            </div>
            <div className="lg:px-6 lg:border-r lg:border-white/10">
              <p className="font-mono tabular-nums text-2xl sm:text-3xl font-semibold text-[#E3B84F]">
                35
              </p>
              <p className="text-xs sm:text-sm text-slate-300 mt-1">
                County Wards Represented
              </p>
            </div>
            <div className="pr-4 lg:px-6 lg:border-r lg:border-white/10">
              <p className="font-mono tabular-nums text-2xl sm:text-3xl font-semibold text-[#E3B84F]">
                {String(aspirants.length).padStart(2, '0')}
              </p>
              <p className="text-xs sm:text-sm text-slate-300 mt-1">
                On-Record Candidate Dossiers
              </p>
            </div>
            <div className="lg:pl-6">
              <p className="font-mono tabular-nums text-2xl sm:text-3xl font-semibold text-[#E3B84F]">
                05
              </p>
              <p className="text-xs sm:text-sm text-slate-300 mt-1">
                Electoral Seats Covered
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Kilifi Constituencies Index */}
      <section className="bg-white border-b border-[#E2DDD2]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 sm:py-12">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-6">
            <h2 className="font-display text-2xl font-bold text-[#0B1220]">
              Find Aspirants in Your Constituency
            </h2>
            <Link
              to="/aspirants"
              className="inline-flex items-center min-h-[44px] sm:min-h-0 text-xs sm:text-sm font-semibold text-[#1E3A5F] hover:text-[#0B1220] transition-colors duration-200 ease-out whitespace-nowrap"
            >
              View countywide &amp; all constituencies &rarr;
            </Link>
          </div>

          <nav
            aria-label="Kilifi constituencies directory index"
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-7 border-t border-[#E2DDD2]"
          >
            {KILIFI_CONSTITUENCIES.map((c, idx) => {
              const isLast = idx === KILIFI_CONSTITUENCIES.length - 1;
              const isLeftTabletCol = idx % 2 === 0 && !isLast;
              return (
                <Link
                  key={c.name}
                  to={`/aspirants?constituency=${encodeURIComponent(c.name)}`}
                  className={`group border-b border-[#E2DDD2] ${
                    isLeftTabletCol
                      ? 'sm:border-r lg:border-r'
                      : isLast
                      ? 'sm:col-span-2 lg:col-span-1 lg:border-r-0'
                      : 'lg:border-r'
                  } py-4 px-2 sm:px-3.5 hover:bg-[#F8F6F1] transition-colors duration-200 ease-out flex sm:flex-col items-baseline sm:items-start justify-between gap-2 min-h-[44px]`}
                >
                  <div className="flex items-baseline gap-2">
                    <span className="font-mono tabular-nums text-[11px] font-semibold text-[#8C660D]">
                      {String(idx + 1).padStart(2, '0')}
                    </span>
                    <span className="font-display text-sm sm:text-base font-bold text-[#0B1220] group-hover:text-[#1E3A5F] group-hover:underline underline-offset-4 decoration-[#C69722] transition-colors duration-200 ease-out">
                      {c.name}
                    </span>
                  </div>
                  <span className="font-mono tabular-nums text-xs text-slate-600">
                    {c.wards.length} wards
                  </span>
                </Link>
              );
            })}
          </nav>
        </div>
      </section>

      {/* 3. Featured County Leadership Slate */}
      {featuredAspirants.length > 0 && (
        <section className="max-w-6xl mx-auto px-4 sm:px-6 pt-12 sm:pt-14 pb-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 sm:gap-4 mb-7 sm:mb-8">
            <div className="space-y-1.5 max-w-2xl">
              <p className="text-xs font-semibold text-[#8C660D]">
                Featured Flagbearers &amp; Endorsed Leaders
              </p>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#0B1220]">
                The Ngwatano Unity Slate
              </h2>
            </div>
            <Link
              to="/aspirants"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#1E3A5F] hover:text-[#0B1220] transition-colors duration-200 ease-out whitespace-nowrap min-h-[44px]"
            >
              <span>Browse All Aspirants</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {featuredAspirants.map((aspirant) => (
              <AspirantCard key={aspirant.id} aspirant={aspirant} />
            ))}
          </div>
        </section>
      )}

      {/* 4. Electoral Seats Ledger */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 py-12 sm:py-14">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 sm:gap-4 mb-7">
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#0B1220]">
            Browse Candidates by Seat
          </h2>
          <Link
            to="/aspirants"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#1E3A5F] hover:text-[#0B1220] transition-colors duration-200 ease-out whitespace-nowrap min-h-[44px]"
          >
            <span>Open Full Directory</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="border-y border-[#E2DDD2] divide-y divide-[#E2DDD2]">
          {SEAT_SHOWCASE.map((item) => {
            const count = aspirants.filter((a) => a.seat === item.seat).length;
            return (
              <Link
                key={item.seat}
                to={`/aspirants?seat=${encodeURIComponent(item.seat)}`}
                className="group grid grid-cols-1 md:grid-cols-12 md:items-center gap-2 md:gap-6 py-5 px-2 sm:px-3 hover:bg-white transition-colors duration-200 ease-out"
              >
                <div className="md:col-span-5 flex items-baseline gap-3">
                  <span className="font-mono tabular-nums text-xs font-semibold text-[#8C660D] shrink-0">
                    {item.index}
                  </span>
                  <h3 className="font-display text-lg sm:text-xl font-bold text-[#0B1220] group-hover:text-[#1E3A5F] transition-colors duration-200 ease-out">
                    {item.displayName}
                  </h3>
                </div>

                <p className="md:col-span-4 text-sm text-slate-600 leading-relaxed pl-7 md:pl-0">
                  {item.scope}
                </p>

                <div className="md:col-span-3 flex items-center justify-between md:justify-end gap-5 pl-7 md:pl-0 pt-1 md:pt-0">
                  <span className="font-mono tabular-nums text-xs sm:text-sm text-slate-600 whitespace-nowrap">
                    {count} {count === 1 ? 'aspirant' : 'aspirants'}
                  </span>
                  <span className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-[#1E3A5F] group-hover:text-[#0B1220] whitespace-nowrap">
                    <span>Browse</span>
                    <ArrowRight className="w-3.5 h-3.5 transition-transform duration-200 ease-out group-hover:translate-x-0.5" />
                  </span>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* 5. Featured Remarks & Community Commitments */}
      <section className="bg-white border-y border-[#E2DDD2]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-14">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
            <div className="lg:col-span-6 space-y-5">
              <div className="space-y-2">
                <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#0B1220] [text-wrap:balance]">
                  Community Remarks &amp; Shared Commitments
                </h2>
                <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
                  Hear directly from Kilifi leaders and see the practical commitments
                  guiding Ngwatano across our wards.
                </p>
              </div>

              {featuredVideo && featuredVideoAspirant ? (
                <div className="space-y-3">
                  <VideoPlayer video={featuredVideo} />
                  <div className="flex flex-wrap items-center justify-between gap-2 sm:gap-4 text-xs text-slate-600 pt-1">
                    <span>
                      Speaker:{' '}
                      <strong className="text-[#0B1220]">
                        {featuredVideoAspirant.fullName}
                      </strong>{' '}
                      · {featuredVideoAspirant.seat}
                    </span>
                    <Link
                      to={`/aspirants/${featuredVideoAspirant.slug}`}
                      className="inline-flex items-center min-h-[44px] sm:min-h-0 font-semibold text-[#1E3A5F] hover:text-[#0B1220] whitespace-nowrap"
                    >
                      Read Full Dossier &rarr;
                    </Link>
                  </div>
                </div>
              ) : (
                <div className="rounded-lg border border-[#E2DDD2] bg-[#F8F6F1] p-6 text-sm text-slate-600">
                  Community address videos can be published from the Admin page.
                </div>
              )}
            </div>

            <div className="lg:col-span-6 space-y-5">
              <div className="space-y-1">
                <h2 className="font-display text-xl font-bold text-[#0B1220]">
                  Four Pillars Guiding Kilifi Chapters
                </h2>
                <p className="text-xs sm:text-sm text-slate-600">
                  Select a pillar to see what Ngwatano focuses on in your constituency.
                </p>
              </div>

              <div
                role="tablist"
                aria-label="Ngwatano mandate pillars"
                className="grid grid-cols-1 sm:grid-cols-2 gap-2.5"
              >
                {CORE_PILLARS.map((pillar) => {
                  const selected = pillar.index === activePillar.index;
                  return (
                    <button
                      key={pillar.index}
                      type="button"
                      role="tab"
                      id={`pillar-tab-${pillar.index}`}
                      aria-selected={selected}
                      aria-controls={`pillar-panel-${pillar.index}`}
                      onClick={() => setActivePillarIndex(pillar.index)}
                      className={`text-left px-4 py-3 min-h-[52px] rounded-md border transition-[background-color,border-color,color] duration-200 ease-out flex items-start gap-3 ${
                        selected
                          ? 'bg-[#0B1220] text-white border-[#0B1220]'
                          : 'bg-[#F8F6F1] text-[#0B1220] border-[#E2DDD2] hover:bg-[#F2EFE9] hover:border-[#C69722]/70'
                      }`}
                    >
                      <span
                        className={`font-mono tabular-nums text-xs font-bold pt-0.5 shrink-0 ${
                          selected ? 'text-[#E3B84F]' : 'text-[#8C660D]'
                        }`}
                      >
                        {pillar.index}
                      </span>
                      <span className="font-display text-sm font-bold leading-snug">
                        {pillar.title}
                      </span>
                    </button>
                  );
                })}
              </div>

              <div
                key={activePillar.index}
                role="tabpanel"
                id={`pillar-panel-${activePillar.index}`}
                aria-labelledby={`pillar-tab-${activePillar.index}`}
                className="ngwatano-panel-enter bg-[#F8F6F1] border border-[#E2DDD2] rounded-lg p-6 space-y-4"
              >
                <div className="flex items-baseline gap-2.5">
                  <span className="font-mono tabular-nums text-sm font-bold text-[#8C660D]">
                    {activePillar.index}
                  </span>
                  <h3 className="font-display text-lg sm:text-xl font-bold text-[#0B1220]">
                    {activePillar.title}
                  </h3>
                </div>

                <p className="text-sm text-slate-700 leading-relaxed">
                  {activePillar.summary}
                </p>

                <ul className="divide-y divide-[#E2DDD2] border-t border-[#E2DDD2] text-xs sm:text-sm text-slate-700">
                  {activePillar.residentFocus.map((point) => (
                    <li key={point} className="py-2.5 leading-relaxed">
                      {point}
                    </li>
                  ))}
                </ul>

                <div className="pt-1">
                  <Link
                    to={activePillar.linkTo}
                    className="inline-flex items-center gap-1.5 min-h-[44px] sm:min-h-0 text-sm font-semibold text-[#1E3A5F] hover:text-[#0B1220] transition-colors duration-200 ease-out"
                  >
                    <span>{activePillar.linkLabel}</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 6. Upcoming Kilifi Barazas & Official Notices (Editorial Dispatch Columns) */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 py-12 sm:py-14">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 sm:gap-4 mb-8">
          <div className="space-y-1">
            <p className="text-xs font-semibold text-[#8C660D]">
              Chronological Calendar Preview
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#0B1220]">
              Upcoming Barazas &amp; Notices
            </h2>
          </div>
          <Link
            to="/events"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#1E3A5F] hover:text-[#0B1220] whitespace-nowrap min-h-[44px]"
          >
            <span>Open Interactive Timeline</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {upcomingEvents.length === 0 ? (
          <div className="bg-white border border-[#E2DDD2] rounded-lg p-8 text-center text-sm text-slate-600">
            No upcoming meetings scheduled yet. Check back soon for Kilifi ward updates.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {upcomingEvents.map((evt) => {
              const dateParts = splitTimelineDateParts(evt.date, evt.endDate);
              return (
                <article
                  key={evt.id}
                  className="border-t-2 border-[#0B1220] pt-5 flex flex-col justify-between gap-5"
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
                          {evt.isMajorAnnouncement
                            ? `Major Notice · ${evt.category}`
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

                      <p className="text-sm text-slate-600 leading-relaxed line-clamp-3">
                        {evt.summary}
                      </p>
                    </div>
                  </div>

                  <div className="pt-3.5 border-t border-[#E2DDD2] space-y-1.5 text-xs text-slate-700">
                    <div className="flex items-center gap-2">
                      <MapPin className="w-3.5 h-3.5 text-[#1E3A5F] shrink-0" />
                      <span className="truncate">
                        {evt.venue} ·{' '}
                        {evt.ward ? `${evt.ward}, ${evt.constituency}` : evt.constituency}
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
        )}
      </section>

      {/* 7. Ward Membership Callout */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 pb-16">
        <div className="bg-[#0B1220] text-white rounded-lg p-6 sm:p-10 border border-[#C69722]/40 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2.5 max-w-2xl">
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-white [text-wrap:balance]">
              Register with Your Kilifi Ward Chapter
            </h2>
            <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
              Sign up under your constituency and ward to receive baraza dates,
              welfare notices, and local coordination updates.
            </p>
          </div>
          <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-3 shrink-0">
            <Link
              to="/join"
              className="inline-flex items-center justify-center gap-2 px-5 py-3 min-h-[44px] rounded-md bg-[#C69722] text-[#0B1220] text-sm font-bold hover:bg-[#AD8218] transition-colors whitespace-nowrap"
            >
              <span>Register as a Member</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              to="/events"
              className="inline-flex items-center justify-center px-5 py-3 min-h-[44px] rounded-md border border-white/25 text-white text-sm font-semibold hover:bg-white/10 transition-colors whitespace-nowrap"
            >
              View Timeline Dates
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
