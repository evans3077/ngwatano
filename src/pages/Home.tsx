import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Calendar, MapPin, Users } from 'lucide-react';
import { AspirantCard } from '../components/AspirantCard';
import { VideoPlayer } from '../components/VideoPlayer';
import { HERO_COMMUNITY_IMAGE } from '../data/seedData';
import { loadDatabase } from '../services/storageService';
import { SEAT_TYPES, type Aspirant, type CommunityEvent } from '../types/ngwatano';

export function Home() {
  const [aspirants, setAspirants] = useState<Aspirant[]>([]);
  const [events, setEvents] = useState<CommunityEvent[]>([]);

  useEffect(() => {
    const db = loadDatabase();
    setAspirants(db.aspirants.filter((a) => a.endorsedStatus !== 'Archived'));
    setEvents(db.events);
  }, []);

  const featuredAspirants = aspirants.filter((a) => a.featured).slice(0, 3);
  const displayAspirants =
    featuredAspirants.length > 0 ? featuredAspirants : aspirants.slice(0, 3);

  const featuredVideoAspirant = aspirants.find((a) => a.videos.length > 0);
  const featuredVideo = featuredVideoAspirant?.videos[0];

  const featuredEvent = events.find((e) => e.featured) ?? events[0];
  const secondaryEvents = events
    .filter((e) => e.id !== featuredEvent?.id)
    .slice(0, 2);

  return (
    <div>
      {/* Hero Section */}
      <section className="bg-[#070B14] text-white border-b border-white/10">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-12 lg:py-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
            <div className="lg:col-span-6 flex flex-col justify-between space-y-6">
              <div className="space-y-5">
                <p className="text-xs font-semibold tracking-wider uppercase text-[#FACC15]">
                  The Kilifi Kamba Community · Ngwatano
                </p>

                <h1 className="font-display text-3xl sm:text-5xl font-bold tracking-tight text-white leading-[1.1] [text-wrap:balance]">
                  One Community. One Voice. One Future in Kilifi.
                </h1>

                <p className="text-base sm:text-lg text-slate-300 leading-relaxed max-w-xl">
                  Connecting Akamba families and voters across all seven constituencies
                  of Kilifi County with endorsed aspirants, ward agendas, and civic
                  barazas.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-4 pt-2">
                <Link
                  to="/aspirants"
                  className="inline-flex items-center justify-center gap-2 px-5 py-3 min-h-[44px] rounded-lg bg-[#FACC15] text-[#070B14] text-sm font-semibold hover:bg-[#EAB308] transition-colors whitespace-nowrap"
                >
                  <span>Explore Endorsed Aspirants</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>

                <Link
                  to="/join"
                  className="inline-flex items-center justify-center px-5 py-3 min-h-[44px] rounded-lg border border-white/25 text-white text-sm font-semibold hover:bg-white/10 transition-colors whitespace-nowrap"
                >
                  Register as a Member
                </Link>
              </div>
            </div>

            <div className="lg:col-span-6 flex flex-col">
              <div className="relative rounded-xl overflow-hidden border border-white/15 bg-black flex-1 min-h-[260px] lg:min-h-[360px]">
                <img
                  src={HERO_COMMUNITY_IMAGE}
                  alt="Kilifi County community baraza gathering"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#070B14]/90 via-[#070B14]/25 to-transparent" />
                <div className="absolute bottom-0 inset-x-0 p-5 sm:p-6 flex items-end justify-between gap-4">
                  <div className="space-y-1">
                    <p className="text-xs font-medium text-[#FACC15]">
                      Unity · Leadership · Empowerment
                    </p>
                    <p className="text-sm font-semibold text-white">
                      Serving residents from Mariakani to Malindi and Magarini
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Seat Quick Navigation Strip — Full-Width Below Hero */}
          <div className="mt-10 pt-8 border-t border-white/10">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
              <h2 className="text-sm font-semibold text-slate-200">
                Browse Aspirants by Electoral Seat
              </h2>
              <Link
                to="/aspirants"
                className="text-xs font-semibold text-[#FACC15] hover:underline whitespace-nowrap"
              >
                View all {aspirants.length} active profiles &rarr;
              </Link>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
              {SEAT_TYPES.map((seat) => {
                const count = aspirants.filter((a) => a.seat === seat).length;
                return (
                  <Link
                    key={seat}
                    to={`/aspirants?seat=${encodeURIComponent(seat)}`}
                    className="flex items-center justify-between gap-2 px-4 py-3 min-h-[44px] rounded-lg bg-[#0A0F1C] border border-white/10 hover:border-[#FACC15] transition-colors"
                  >
                    <span className="text-sm font-semibold text-white truncate">
                      {seat}
                    </span>
                    <span className="font-mono tabular-nums text-xs font-semibold text-[#FACC15] shrink-0">
                      {count}
                    </span>
                  </Link>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Featured Leadership Spotlight */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 py-14">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div className="space-y-2">
            <p className="text-xs font-semibold uppercase tracking-wider text-amber-700">
              Endorsed Leadership Slate
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-slate-950">
              Meet Our Featured Aspirants
            </h2>
          </div>
          <Link
            to="/aspirants"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-900 hover:text-amber-700 whitespace-nowrap min-h-[40px]"
          >
            <span>Open Full Directory</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {displayAspirants.map((aspirant) => (
            <AspirantCard key={aspirant.id} aspirant={aspirant} />
          ))}
        </div>
      </section>

      {/* Featured Leadership Video */}
      {featuredVideo && featuredVideoAspirant && (
        <section className="bg-white border-y border-slate-200">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 py-14">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              <div className="lg:col-span-5 space-y-4">
                <p className="text-xs font-semibold uppercase tracking-wider text-amber-700">
                  Featured Campaign Address
                </p>
                <h2 className="font-display text-2xl sm:text-3xl font-bold text-slate-950 [text-wrap:balance]">
                  Hear Directly from Kilifi Leadership
                </h2>
                <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
                  Watch town-hall speeches and ward development briefings optimized for
                  mobile connections across Kilifi County. Videos only load when you
                  tap play.
                </p>
                <div className="pt-2 space-y-1 text-sm">
                  <p className="font-semibold text-slate-950">
                    {featuredVideoAspirant.fullName}
                  </p>
                  <p className="text-slate-600">
                    {featuredVideoAspirant.seat} · {featuredVideoAspirant.constituency}
                  </p>
                </div>
                <div className="pt-2">
                  <Link
                    to={`/aspirants/${featuredVideoAspirant.slug}`}
                    className="inline-flex items-center gap-2 px-4 py-2.5 min-h-[44px] rounded-lg bg-[#070B14] text-white text-sm font-semibold hover:bg-slate-800 transition-colors"
                  >
                    <span>Read Full Manifesto</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>
              </div>

              <div className="lg:col-span-7">
                <VideoPlayer video={featuredVideo} />
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Upcoming Events & Barazas */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 py-14">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div className="space-y-2">
            <p className="text-xs font-semibold uppercase tracking-wider text-amber-700">
              Kilifi Civic Calendar
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-slate-950">
              Upcoming Ceremonies &amp; Barazas
            </h2>
          </div>
          <Link
            to="/events"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-900 hover:text-amber-700 whitespace-nowrap min-h-[40px]"
          >
            <span>View All Events</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {featuredEvent && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            <article className="lg:col-span-7 bg-white border border-slate-200 rounded-xl overflow-hidden grid grid-cols-1 sm:grid-cols-12">
              {featuredEvent.posterUrl && (
                <div className="sm:col-span-5 bg-[#070B14]">
                  <img
                    src={featuredEvent.posterUrl}
                    alt={featuredEvent.title}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover max-h-[340px] sm:max-h-none"
                  />
                </div>
              )}
              <div
                className={`${
                  featuredEvent.posterUrl ? 'sm:col-span-7' : 'sm:col-span-12'
                } p-6 flex flex-col justify-between space-y-4`}
              >
                <div className="space-y-3">
                  <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-slate-600">
                    <span className="text-amber-700 font-semibold">
                      {featuredEvent.category}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{featuredEvent.constituency}</span>
                  </div>
                  <h3 className="font-display text-xl font-bold text-slate-950">
                    {featuredEvent.title}
                  </h3>
                  <p className="text-sm text-slate-600 leading-relaxed">
                    {featuredEvent.summary}
                  </p>
                </div>

                <div className="space-y-2 pt-3 border-t border-slate-100 text-sm text-slate-700">
                  <div className="flex items-center gap-2">
                    <Calendar className="w-4 h-4 text-slate-500 shrink-0" />
                    <span className="font-mono tabular-nums text-xs sm:text-sm">
                      {featuredEvent.date} · {featuredEvent.timeLabel}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <MapPin className="w-4 h-4 text-slate-500 shrink-0" />
                    <span>{featuredEvent.venue}</span>
                  </div>
                  {featuredEvent.chairpersonOrHost && (
                    <div className="flex items-center gap-2">
                      <Users className="w-4 h-4 text-slate-500 shrink-0" />
                      <span>{featuredEvent.chairpersonOrHost}</span>
                    </div>
                  )}
                </div>
              </div>
            </article>

            <div className="lg:col-span-5 flex flex-col gap-4 justify-between">
              {secondaryEvents.map((evt) => (
                <article
                  key={evt.id}
                  className="bg-white border border-slate-200 rounded-xl p-5 flex-1 flex flex-col justify-between space-y-3"
                >
                  <div className="space-y-2">
                    <div className="flex items-center gap-2 text-xs font-medium text-slate-500">
                      <span className="text-amber-700 font-semibold">{evt.category}</span>
                      <span aria-hidden="true">·</span>
                      <span>{evt.constituency}</span>
                    </div>
                    <h3 className="font-display text-lg font-bold text-slate-950">
                      {evt.title}
                    </h3>
                    <p className="text-sm text-slate-600 line-clamp-2">{evt.summary}</p>
                  </div>
                  <div className="text-xs text-slate-700 flex flex-wrap items-center gap-x-3 gap-y-1 pt-2 border-t border-slate-100">
                    <span className="font-mono tabular-nums">
                      {evt.date} · {evt.timeLabel}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{evt.venue}</span>
                  </div>
                </article>
              ))}
            </div>
          </div>
        )}
      </section>

      {/* Community Join Callout */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 pb-16">
        <div className="bg-[#070B14] text-white rounded-2xl p-8 sm:p-10 border border-white/10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#FACC15]">
              Community Membership
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-white">
              Stand with Ngwatano in Your Kilifi Ward
            </h2>
            <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
              Register as a member or volunteer mobilizer in Kilifi North, Kilifi South,
              Malindi, Magarini, Ganze, Kaloleni, or Rabai to receive ward meeting notices
              and connect with community leaders.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <Link
              to="/join"
              className="inline-flex items-center justify-center gap-2 px-5 py-3 min-h-[44px] rounded-lg bg-[#FACC15] text-[#070B14] text-sm font-semibold hover:bg-[#EAB308] transition-colors whitespace-nowrap"
            >
              <span>Join Ngwatano Today</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
