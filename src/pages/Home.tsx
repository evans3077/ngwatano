import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Award,
  Building2,
  Calendar,
  Landmark,
  MapPin,
  Scale,
  Users,
  Vote,
} from 'lucide-react';
import { VideoPlayer } from '../components/VideoPlayer';
import { KILIFI_CONSTITUENCIES } from '../data/kilifiGeography';
import { HERO_COMMUNITY_IMAGE } from '../data/seedData';
import { loadDatabase } from '../services/storageService';
import type { Aspirant, CommunityEvent, SeatType } from '../types/ngwatano';

interface SeatCardMeta {
  seat: SeatType;
  displayName: string;
  description: string;
  icon: typeof Landmark;
}

const SEAT_SHOWCASE: SeatCardMeta[] = [
  {
    seat: 'Governor',
    displayName: 'Governor',
    description: 'County hospitals, water supply, roads, and trade.',
    icon: Landmark,
  },
  {
    seat: 'Senator',
    displayName: 'Senator',
    description: 'County budget oversight, land titles, and legislation.',
    icon: Scale,
  },
  {
    seat: 'Women Representative',
    displayName: 'Women Representative',
    description: 'NGAAF bursaries, women chamas, and youth groups.',
    icon: Award,
  },
  {
    seat: 'MP',
    displayName: 'Member of National Assembly (MP)',
    description: 'Constituency bursaries, public schools, and feeder roads.',
    icon: Building2,
  },
  {
    seat: 'MCA',
    displayName: 'Member of County Assembly (MCA)',
    description: 'Ward markets, clean water kiosks, and local lighting.',
    icon: Vote,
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

function formatEventDateParts(isoDate: string): { month: string; day: string; year: string } {
  const parsed = new Date(`${isoDate}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) {
    return { month: 'TBD', day: '--', year: '' };
  }
  return {
    month: parsed.toLocaleString('en-US', { month: 'short' }).toUpperCase(),
    day: String(parsed.getDate()).padStart(2, '0'),
    year: String(parsed.getFullYear()),
  };
}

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

  const featuredVideoAspirant = aspirants.find((a) => a.videos.length > 0);
  const featuredVideo = featuredVideoAspirant?.videos[0];
  const upcomingEvents = events.slice(0, 3);
  const activePillar =
    CORE_PILLARS.find((p) => p.index === activePillarIndex) ?? CORE_PILLARS[0];

  return (
    <div className="bg-[#F8F6F1]">
      {/* 1. Hero */}
      <section className="bg-gradient-to-b from-[#0B1220] to-[#10192D] text-white border-b border-white/10">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-12 lg:py-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
            <div className="lg:col-span-6 flex flex-col justify-between space-y-6">
              <div className="space-y-5">
                <p className="text-xs font-semibold tracking-wide text-[#E3B84F]">
                  The Kilifi Kamba Community · Kilifi County
                </p>

                <h1 className="font-display text-3xl sm:text-5xl font-bold tracking-tight text-white leading-[1.08] [text-wrap:balance]">
                  One Community. One Voice. Accountable Leadership in Kilifi.
                </h1>

                <p className="text-base sm:text-lg text-slate-300 leading-relaxed max-w-xl">
                  Bringing together Akamba families, traders, elders, and youth across
                  Kilifi North, Kilifi South, Malindi, Magarini, Ganze, Kaloleni, and
                  Rabai.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3.5 pt-2">
                <Link
                  to="/aspirants"
                  className="inline-flex items-center justify-center gap-2 px-5 py-3 min-h-[44px] rounded-lg bg-[#C69722] text-[#0B1220] text-sm font-bold hover:bg-[#AD8218] transition-colors whitespace-nowrap"
                >
                  <span>Meet the Aspirants</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>

                <Link
                  to="/join"
                  className="inline-flex items-center justify-center px-5 py-3 min-h-[44px] rounded-lg border border-white/25 text-white text-sm font-semibold hover:bg-white/10 transition-colors whitespace-nowrap"
                >
                  Join Your Ward Chapter
                </Link>
              </div>
            </div>

            <div className="lg:col-span-6 flex flex-col">
              <div className="relative rounded-xl overflow-hidden border border-white/15 bg-[#10192D] flex-1 min-h-[260px] lg:min-h-[380px]">
                <img
                  src={HERO_COMMUNITY_IMAGE}
                  alt="Kilifi County community baraza gathering"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0B1220]/90 via-[#0B1220]/30 to-transparent" />
                <div className="absolute bottom-0 inset-x-0 p-5 sm:p-6">
                  <p className="text-xs font-semibold text-[#E3B84F]">
                    Unity · Leadership · Community Welfare
                  </p>
                  <p className="text-sm font-semibold text-white mt-1">
                    7 Constituencies · 35 Wards across Kilifi County
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Kilifi Constituencies Strip */}
      <section className="bg-white border-b border-[#E2DDD2]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-6">
            <h2 className="font-display text-xl sm:text-2xl font-bold text-[#0B1220]">
              Find Aspirants in Your Constituency
            </h2>
            <Link
              to="/aspirants"
              className="text-xs sm:text-sm font-semibold text-[#1E3A5F] hover:text-[#0B1220] whitespace-nowrap"
            >
              View countywide &amp; all constituencies &rarr;
            </Link>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3">
            {KILIFI_CONSTITUENCIES.map((c) => (
              <Link
                key={c.name}
                to={`/aspirants?constituency=${encodeURIComponent(c.name)}`}
                className="group bg-[#F8F6F1] hover:bg-white border border-[#E2DDD2] hover:border-[#C69722] rounded-xl p-4 flex flex-col justify-between gap-2 transition-colors min-h-[84px]"
              >
                <div className="flex items-center justify-between gap-1">
                  <MapPin className="w-4 h-4 text-[#1E3A5F] shrink-0" />
                  <ArrowRight className="w-3.5 h-3.5 text-slate-400 group-hover:text-[#0B1220] transition-colors shrink-0" />
                </div>
                <div>
                  <p className="font-display text-sm font-bold text-[#0B1220] leading-snug">
                    {c.name}
                  </p>
                  <p className="font-mono tabular-nums text-xs text-slate-600 mt-0.5">
                    {c.wards.length} wards
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 3. Electoral Seats */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 py-14">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#0B1220]">
            Browse Candidates by Seat
          </h2>
          <Link
            to="/aspirants"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#1E3A5F] hover:text-[#0B1220] whitespace-nowrap min-h-[40px]"
          >
            <span>Open Full Directory</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          {SEAT_SHOWCASE.map((item) => {
            const Icon = item.icon;
            const count = aspirants.filter((a) => a.seat === item.seat).length;
            return (
              <Link
                key={item.seat}
                to={`/aspirants?seat=${encodeURIComponent(item.seat)}`}
                className="group bg-white border border-[#E2DDD2] hover:border-[#C69722] rounded-xl p-5 flex flex-col justify-between gap-5 transition-colors"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="w-9 h-9 rounded-lg bg-[#10192D] text-[#E3B84F] flex items-center justify-center shrink-0">
                      <Icon className="w-4 h-4" />
                    </span>
                    <span className="font-mono tabular-nums text-xs font-semibold text-slate-600">
                      {count} {count === 1 ? 'aspirant' : 'aspirants'}
                    </span>
                  </div>
                  <h3 className="font-display text-base font-bold text-[#0B1220] leading-snug">
                    {item.displayName}
                  </h3>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    {item.description}
                  </p>
                </div>

                <div className="pt-3 border-t border-[#F2EFE9] flex items-center justify-between text-xs font-semibold text-[#1E3A5F] group-hover:text-[#0B1220]">
                  <span>View Candidates</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* 4. Featured Remarks & Community Commitments (Editorial Flow) */}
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
                  <div className="flex items-center justify-between gap-4 text-xs text-slate-600 pt-1">
                    <span>
                      Speaker:{' '}
                      <strong className="text-[#0B1220]">
                        {featuredVideoAspirant.fullName}
                      </strong>{' '}
                      · {featuredVideoAspirant.seat}
                    </span>
                    <Link
                      to={`/aspirants/${featuredVideoAspirant.slug}`}
                      className="font-semibold text-[#1E3A5F] hover:text-[#0B1220] whitespace-nowrap"
                    >
                      Read Full Profile &rarr;
                    </Link>
                  </div>
                </div>
              ) : (
                <div className="rounded-xl border border-[#E2DDD2] bg-[#F8F6F1] p-6 text-sm text-slate-600">
                  Community address videos can be published from the Admin page.
                </div>
              )}
            </div>

            <div className="lg:col-span-6 space-y-5">
              <div className="space-y-1">
                <h2 className="font-display text-lg sm:text-xl font-bold text-[#0B1220]">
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
                      className={`text-left px-4 py-3 min-h-[52px] rounded-xl border transition-[background-color,border-color,color] duration-200 ease-out flex items-start gap-3 ${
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
                className="ngwatano-panel-enter bg-[#F8F6F1] border border-[#E2DDD2] rounded-xl p-6 space-y-4"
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
                    className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#1E3A5F] hover:text-[#0B1220] transition-colors duration-200 ease-out"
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

      {/* 5. Upcoming Kilifi Barazas & Town Halls (Next 3 Events) */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 py-14">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#0B1220]">
            Upcoming Barazas &amp; Meetings
          </h2>
          <Link
            to="/events"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#1E3A5F] hover:text-[#0B1220] whitespace-nowrap min-h-[40px]"
          >
            <span>See All Events</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {upcomingEvents.length === 0 ? (
          <div className="bg-white border border-[#E2DDD2] rounded-xl p-8 text-center text-sm text-slate-600">
            No upcoming meetings scheduled yet. Check back soon for Kilifi ward updates.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {upcomingEvents.map((evt) => {
              const dateParts = formatEventDateParts(evt.date);
              return (
                <article
                  key={evt.id}
                  className="bg-white border border-[#E2DDD2] hover:border-[#C69722] rounded-xl p-6 flex flex-col justify-between gap-5 transition-colors"
                >
                  <div className="space-y-4">
                    <div className="flex items-start justify-between gap-4">
                      <div className="bg-[#0B1220] text-white rounded-lg px-3 py-2 text-center min-w-[60px] shrink-0">
                        <span className="block text-[11px] font-semibold tracking-wider text-[#E3B84F]">
                          {dateParts.month}
                        </span>
                        <span className="block font-mono tabular-nums text-xl font-bold leading-tight">
                          {dateParts.day}
                        </span>
                      </div>

                      <div className="text-right text-xs text-slate-600 space-y-0.5">
                        <span className="block font-semibold text-[#1E3A5F]">
                          {evt.category}
                        </span>
                        <span className="block font-mono tabular-nums">
                          {evt.timeLabel}
                        </span>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <h3 className="font-display text-lg font-bold text-[#0B1220] leading-snug">
                        {evt.title}
                      </h3>
                      <p className="text-sm text-slate-600 leading-relaxed line-clamp-3">
                        {evt.summary}
                      </p>
                    </div>
                  </div>

                  <div className="pt-4 border-t border-[#F2EFE9] space-y-1.5 text-xs text-slate-700">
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
                      <span className="font-mono tabular-nums">{evt.date}</span>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* 6. Ward Membership Callout */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 pb-16">
        <div className="bg-[#0B1220] text-white rounded-2xl p-8 sm:p-10 border border-[#C69722]/40 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2.5 max-w-2xl">
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-white [text-wrap:balance]">
              Register with Your Kilifi Ward Chapter
            </h2>
            <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
              Sign up under your constituency and ward to receive baraza dates,
              welfare notices, and local coordination updates.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <Link
              to="/join"
              className="inline-flex items-center justify-center gap-2 px-5 py-3 min-h-[44px] rounded-lg bg-[#C69722] text-[#0B1220] text-sm font-bold hover:bg-[#AD8218] transition-colors whitespace-nowrap"
            >
              <span>Register as a Member</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              to="/events"
              className="inline-flex items-center justify-center px-5 py-3 min-h-[44px] rounded-lg border border-white/25 text-white text-sm font-semibold hover:bg-white/10 transition-colors whitespace-nowrap"
            >
              View Baraza Dates
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
