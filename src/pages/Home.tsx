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
    description: 'County executive leadership, healthcare, trade & water.',
    icon: Landmark,
  },
  {
    seat: 'Senator',
    displayName: 'Senator',
    description: 'County revenue oversight, land security & legislation.',
    icon: Scale,
  },
  {
    seat: 'Women Representative',
    displayName: 'Women Representative',
    description: 'NGAAF bursaries, women chamas & youth empowerment.',
    icon: Award,
  },
  {
    seat: 'MP',
    displayName: 'Member of National Assembly (MP)',
    description: 'Constituency development funds, schools & roads.',
    icon: Building2,
  },
  {
    seat: 'MCA',
    displayName: 'Member of County Assembly (MCA)',
    description: 'Ward markets, sanitation, lighting & grassroots voice.',
    icon: Vote,
  },
];

const CORE_PILLARS = [
  {
    index: '01.',
    title: 'Community Welfare & Unity',
    description:
      'Supporting Akamba households, bodaboda associations, and market chamas across Kilifi with mutual solidarity.',
  },
  {
    index: '02.',
    title: 'Civic & Voter Empowerment',
    description:
      'Equipping residents with clear candidate manifestos, ward schedules, and direct Q&A channels.',
  },
  {
    index: '03.',
    title: 'Equitable Ward Representation',
    description:
      'Championing fair bursaries, clean water, and trader protections from Mariakani to Magarini.',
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
    <div className="bg-[#F8FAFC]">
      {/* 1. Flagship Hero Section */}
      <section className="bg-gradient-to-b from-[#070B14] via-[#070B14] to-black text-white border-b border-white/10">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-12 lg:py-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
            <div className="lg:col-span-6 flex flex-col justify-between space-y-6">
              <div className="space-y-5">
                <div className="inline-flex items-center gap-3">
                  <div className="h-11 px-2 py-1 rounded-lg bg-black border border-[#FACC15]/40 flex items-center">
                    <img
                      src="/images/logo.jpeg"
                      alt="Ngwatano Official Emblem"
                      referrerPolicy="no-referrer"
                      className="h-full w-auto object-contain"
                    />
                  </div>
                  <span className="text-xs font-semibold uppercase tracking-wider text-[#FACC15]">
                    The Kilifi Kamba Community
                  </span>
                </div>

                <h1 className="font-display text-3xl sm:text-5xl font-bold tracking-tight text-white leading-[1.08] [text-wrap:balance]">
                  One Community. One Voice. Accountable Leadership in Kilifi.
                </h1>

                <p className="text-base sm:text-lg text-slate-300 leading-relaxed max-w-xl">
                  Uniting the Akamba community across all seven Kilifi constituencies—from
                  Kilifi North and Malindi to Kaloleni, Rabai, Ganze, Kilifi South, and
                  Magarini—around transparent leadership and shared progress.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3.5 pt-2">
                <Link
                  to="/aspirants"
                  className="inline-flex items-center justify-center gap-2 px-5 py-3 min-h-[44px] rounded-lg bg-[#FACC15] text-[#070B14] text-sm font-bold hover:bg-[#EAB308] transition-colors whitespace-nowrap"
                >
                  <span>Explore Endorsed Aspirants</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>

                <Link
                  to="/join"
                  className="inline-flex items-center justify-center px-5 py-3 min-h-[44px] rounded-lg border border-white/30 text-white text-sm font-semibold hover:bg-white/10 transition-colors whitespace-nowrap"
                >
                  Join Ngwatano
                </Link>
              </div>
            </div>

            <div className="lg:col-span-6 flex flex-col">
              <div className="relative rounded-xl overflow-hidden border border-[#FACC15]/25 bg-black flex-1 min-h-[260px] lg:min-h-[380px]">
                <img
                  src={HERO_COMMUNITY_IMAGE}
                  alt="Kilifi County community baraza gathering"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/30 to-transparent" />
                <div className="absolute bottom-0 inset-x-0 p-5 sm:p-6">
                  <p className="text-xs font-semibold text-[#FACC15]">
                    Unity · Leadership · Community Empowerment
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
      <section className="bg-white border-b border-slate-200">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-6">
            <div className="space-y-1">
              <p className="text-xs font-semibold uppercase tracking-wider text-amber-700">
                Kilifi County Footprint
              </p>
              <h2 className="font-display text-xl sm:text-2xl font-bold text-[#070B14]">
                Explore Aspirants by Constituency
              </h2>
            </div>
            <Link
              to="/aspirants"
              className="text-xs sm:text-sm font-semibold text-[#070B14] hover:text-amber-700 whitespace-nowrap"
            >
              View countywide &amp; all constituencies &rarr;
            </Link>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3">
            {KILIFI_CONSTITUENCIES.map((c) => (
              <Link
                key={c.name}
                to={`/aspirants?constituency=${encodeURIComponent(c.name)}`}
                className="group bg-[#F8FAFC] hover:bg-white border border-slate-200 hover:border-amber-400 rounded-xl p-4 flex flex-col justify-between gap-2 transition-colors min-h-[84px]"
              >
                <div className="flex items-center justify-between gap-1">
                  <MapPin className="w-4 h-4 text-amber-700 shrink-0" />
                  <ArrowRight className="w-3.5 h-3.5 text-slate-400 group-hover:text-[#070B14] transition-colors shrink-0" />
                </div>
                <div>
                  <p className="font-display text-sm font-bold text-[#070B14] leading-snug">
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
            <p className="text-xs font-semibold uppercase tracking-wider text-amber-700">
              Electoral Representation
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#070B14]">
              Browse Leaders by Seat Category
            </h2>
          </div>
          <Link
            to="/aspirants"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#070B14] hover:text-amber-700 whitespace-nowrap min-h-[40px]"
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
                className="group bg-white border border-slate-200 hover:border-amber-400 rounded-xl p-5 flex flex-col justify-between gap-5 transition-colors"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="w-10 h-10 rounded-lg bg-[#070B14] text-[#FACC15] flex items-center justify-center shrink-0">
                      <Icon className="w-5 h-5" />
                    </span>
                    <span className="font-mono tabular-nums text-xs font-semibold text-slate-600">
                      {count} {count === 1 ? 'aspirant' : 'aspirants'}
                    </span>
                  </div>
                  <h3 className="font-display text-base font-bold text-[#070B14] leading-snug">
                    {item.displayName}
                  </h3>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    {item.description}
                  </p>
                </div>

                <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs font-semibold text-[#070B14] group-hover:text-amber-700">
                  <span>View Candidates</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* 4. Featured Leadership Spotlight (Video + 3 Core Pillars) */}
      <section className="bg-white border-y border-slate-200">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-14">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
            <div className="lg:col-span-6 space-y-5">
              <div className="space-y-2">
                <p className="text-xs font-semibold uppercase tracking-wider text-amber-700">
                  Featured Leadership Spotlight
                </p>
                <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#070B14] [text-wrap:balance]">
                  Keynote Address &amp; Community Mandate
                </h2>
                <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
                  Watch leadership remarks from our endorsed Kilifi slate and review the
                  three commitments guiding Ngwatano across every ward.
                </p>
              </div>

              {featuredVideo && featuredVideoAspirant ? (
                <div className="space-y-3">
                  <VideoPlayer video={featuredVideo} />
                  <div className="flex items-center justify-between gap-4 text-xs text-slate-600 pt-1">
                    <span>
                      Speaker:{' '}
                      <strong className="text-[#070B14]">
                        {featuredVideoAspirant.fullName}
                      </strong>{' '}
                      · {featuredVideoAspirant.seat}
                    </span>
                    <Link
                      to={`/aspirants/${featuredVideoAspirant.slug}`}
                      className="font-semibold text-[#070B14] hover:text-amber-700 whitespace-nowrap"
                    >
                      Read Full Profile &rarr;
                    </Link>
                  </div>
                </div>
              ) : (
                <div className="rounded-xl border border-slate-200 bg-[#F8FAFC] p-6 text-sm text-slate-600">
                  Featured campaign address videos can be published anytime from the
                  Handover Admin console.
                </div>
              )}
            </div>

            <div className="lg:col-span-6 space-y-4">
              {CORE_PILLARS.map((pillar) => (
                <div
                  key={pillar.index}
                  className="bg-[#F8FAFC] border border-slate-200 rounded-xl p-6 space-y-2"
                >
                  <div className="flex items-baseline gap-2.5">
                    <span className="font-mono text-sm font-bold text-amber-700">
                      {pillar.index}
                    </span>
                    <h3 className="font-display text-lg font-bold text-[#070B14]">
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
                  className="inline-flex items-center gap-2 text-sm font-semibold text-[#070B14] hover:text-amber-700 min-h-[40px]"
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
            <p className="text-xs font-semibold uppercase tracking-wider text-amber-700">
              Kilifi Civic Calendar
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#070B14]">
              Upcoming Kilifi Barazas &amp; Town Halls
            </h2>
          </div>
          <Link
            to="/events"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#070B14] hover:text-amber-700 whitespace-nowrap min-h-[40px]"
          >
            <span>View All Events</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {upcomingEvents.length === 0 ? (
          <div className="bg-white border border-slate-200 rounded-xl p-8 text-center text-sm text-slate-600">
            No upcoming events scheduled yet. Check back soon or add one in Admin.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {upcomingEvents.map((evt) => {
              const dateParts = formatEventDateParts(evt.date);
              return (
                <article
                  key={evt.id}
                  className="bg-white border border-slate-200 hover:border-amber-400 rounded-xl p-6 flex flex-col justify-between gap-5 transition-colors"
                >
                  <div className="space-y-4">
                    <div className="flex items-start justify-between gap-4">
                      {/* Crisp Date Block */}
                      <div className="bg-[#070B14] text-white rounded-lg px-3 py-2 text-center min-w-[60px] shrink-0">
                        <span className="block text-[11px] font-semibold tracking-wider text-[#FACC15]">
                          {dateParts.month}
                        </span>
                        <span className="block font-mono tabular-nums text-xl font-bold leading-tight">
                          {dateParts.day}
                        </span>
                      </div>

                      <div className="text-right text-xs text-slate-600 space-y-0.5">
                        <span className="block font-semibold text-amber-700">
                          {evt.category}
                        </span>
                        <span className="block font-mono tabular-nums">
                          {evt.timeLabel}
                        </span>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <h3 className="font-display text-lg font-bold text-[#070B14] leading-snug">
                        {evt.title}
                      </h3>
                      <p className="text-sm text-slate-600 leading-relaxed line-clamp-3">
                        {evt.summary}
                      </p>
                    </div>
                  </div>

                  <div className="pt-4 border-t border-slate-100 space-y-1.5 text-xs text-slate-700">
                    <div className="flex items-center gap-2">
                      <MapPin className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                      <span className="truncate">
                        {evt.venue} ·{' '}
                        {evt.ward ? `${evt.ward}, ${evt.constituency}` : evt.constituency}
                      </span>
                    </div>
                    {evt.chairpersonOrHost && (
                      <div className="flex items-center gap-2">
                        <Users className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                        <span className="truncate">{evt.chairpersonOrHost}</span>
                      </div>
                    )}
                    <div className="flex items-center gap-2">
                      <Calendar className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                      <span className="font-mono tabular-nums">{evt.date}</span>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* 6. Grassroots Call-to-Action Banner */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 pb-16">
        <div className="bg-gradient-to-r from-[#070B14] via-[#0A0F1C] to-black text-white rounded-2xl p-8 sm:p-10 border border-[#FACC15]/40 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2.5 max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#FACC15]">
              Grassroots Mobilization
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-white [text-wrap:balance]">
              Join Ngwatano or Volunteer as a Ward Coordinator in Kilifi
            </h2>
            <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
              Every Akamba household across Kilifi North, Kilifi South, Malindi,
              Magarini, Ganze, Kaloleni, and Rabai strengthens our collective voice.
              Register your ward chapter today.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <Link
              to="/join"
              className="inline-flex items-center justify-center gap-2 px-5 py-3 min-h-[44px] rounded-lg bg-[#FACC15] text-[#070B14] text-sm font-bold hover:bg-[#EAB308] transition-colors whitespace-nowrap"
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
