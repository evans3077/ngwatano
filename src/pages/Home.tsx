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
    description: 'County administration, hospitals, trade, and water supply.',
    icon: Landmark,
  },
  {
    seat: 'Senator',
    displayName: 'Senator',
    description: 'County revenue oversight, land rights, and legislation.',
    icon: Scale,
  },
  {
    seat: 'Women Representative',
    displayName: 'Women Representative',
    description: 'Bursaries, women chamas, and youth enterprise support.',
    icon: Award,
  },
  {
    seat: 'MP',
    displayName: 'Member of National Assembly (MP)',
    description: 'Constituency bursaries, schools, and local road networks.',
    icon: Building2,
  },
  {
    seat: 'MCA',
    displayName: 'Member of County Assembly (MCA)',
    description: 'Ward markets, sanitation, street lighting, and local voice.',
    icon: Vote,
  },
];

const CORE_PILLARS = [
  {
    index: '01.',
    title: 'Community Welfare & Solidarity',
    description:
      'Supporting Akamba households, bodaboda associations, and market chamas across Kilifi during times of need and shared enterprise.',
  },
  {
    index: '02.',
    title: 'Informed Civic Participation',
    description:
      'Giving residents clear candidate profiles, Kilifi baraza notices, and direct question channels without noise or guesswork.',
  },
  {
    index: '03.',
    title: 'Fair Representation Across Wards',
    description:
      'Championing equitable bursaries, reliable water, and fair market conditions from Mariakani to Malindi and Magarini.',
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

  return (
    <div className="bg-[#F8F6F1]">
      {/* 1. Hero Section */}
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
                  Uniting Akamba families, traders, elders, and youth across all seven
                  Kilifi constituencies—from Kilifi North and Malindi to Kaloleni, Rabai,
                  Ganze, Kilifi South, and Magarini.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3.5 pt-2">
                <Link
                  to="/aspirants"
                  className="inline-flex items-center justify-center gap-2 px-5 py-3 min-h-[44px] rounded-lg bg-[#C69722] text-[#0B1220] text-sm font-bold hover:bg-[#AD8218] transition-colors whitespace-nowrap"
                >
                  <span>Browse Aspirants</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>

                <Link
                  to="/join"
                  className="inline-flex items-center justify-center px-5 py-3 min-h-[44px] rounded-lg border border-white/25 text-white text-sm font-semibold hover:bg-white/10 transition-colors whitespace-nowrap"
                >
                  Join Ngwatano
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

      {/* 2. Kilifi County Footprint Strip (7 Constituencies) */}
      <section className="bg-white border-b border-[#E2DDD2]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-6">
            <div className="space-y-1">
              <p className="text-xs font-semibold tracking-wide text-[#1E3A5F]">
                Kilifi County Chapters
              </p>
              <h2 className="font-display text-xl sm:text-2xl font-bold text-[#0B1220]">
                Browse Aspirants by Constituency
              </h2>
            </div>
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

      {/* 3. Seat Category Showcase (5-Card Grid) */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 py-14">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div className="space-y-1.5">
            <p className="text-xs font-semibold tracking-wide text-[#1E3A5F]">
              Electoral Seats
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#0B1220]">
              Browse Candidates by Seat
            </h2>
          </div>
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
                    <span className="w-10 h-10 rounded-lg bg-[#10192D] text-[#E3B84F] flex items-center justify-center shrink-0">
                      <Icon className="w-5 h-5" />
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

      {/* 4. Featured Leadership Spotlight (Video + 3 Core Pillars) */}
      <section className="bg-white border-y border-[#E2DDD2]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-14">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
            <div className="lg:col-span-6 space-y-5">
              <div className="space-y-2">
                <p className="text-xs font-semibold tracking-wide text-[#1E3A5F]">
                  Leadership Address
                </p>
                <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#0B1220] [text-wrap:balance]">
                  Community Mandate &amp; Priorities
                </h2>
                <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
                  Watch campaign remarks from Kilifi leaders and review the three
                  priorities guiding Ngwatano across every ward.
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
                  Campaign address videos can be published from the Handover Admin page.
                </div>
              )}
            </div>

            <div className="lg:col-span-6 space-y-4">
              {CORE_PILLARS.map((pillar) => (
                <div
                  key={pillar.index}
                  className="bg-[#F8F6F1] border border-[#E2DDD2] rounded-xl p-6 space-y-2"
                >
                  <div className="flex items-baseline gap-2.5">
                    <span className="font-mono text-sm font-bold text-[#8C660D]">
                      {pillar.index}
                    </span>
                    <h3 className="font-display text-lg font-bold text-[#0B1220]">
                      {pillar.title}
                    </h3>
                  </div>
                  <p className="text-sm text-slate-600 leading-relaxed pl-7">
                    {pillar.description}
                  </p>
                </div>
              ))}

              <div className="pt-2 flex items-center justify-between gap-4">
                <Link
                  to="/about"
                  className="inline-flex items-center gap-2 text-sm font-semibold text-[#1E3A5F] hover:text-[#0B1220] min-h-[40px]"
                >
                  <span>Meet the Ngwatano Leadership Committee</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 5. Upcoming Kilifi Barazas & Town Halls (Next 3 Events) */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 py-14">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div className="space-y-1.5">
            <p className="text-xs font-semibold tracking-wide text-[#1E3A5F]">
              Kilifi Community Calendar
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#0B1220]">
              Upcoming Barazas &amp; Meetings
            </h2>
          </div>
          <Link
            to="/events"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#1E3A5F] hover:text-[#0B1220] whitespace-nowrap min-h-[40px]"
          >
            <span>View All Events</span>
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
                      {/* Crisp Date Block */}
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

      {/* 6. Community Membership Call-to-Action */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 pb-16">
        <div className="bg-[#0B1220] text-white rounded-2xl p-8 sm:p-10 border border-[#C69722]/40 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2.5 max-w-2xl">
            <p className="text-xs font-semibold tracking-wide text-[#E3B84F]">
              Ward Membership
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-white [text-wrap:balance]">
              Register with Your Kilifi Ward Chapter
            </h2>
            <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
              Every Akamba household across Kilifi North, Kilifi South, Malindi,
              Magarini, Ganze, Kaloleni, and Rabai strengthens our collective voice.
              Sign up to receive ward notices and baraza dates.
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
