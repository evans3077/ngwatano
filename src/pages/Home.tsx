import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Calendar, ExternalLink, MapPin } from 'lucide-react';
import { AreaWardFinder } from '../components/AreaWardFinder';
import { YouTubeIcon } from '../components/BrandIcons';
import { HeroMemberShowcase } from '../components/HeroMemberShowcase';
import { LeadershipTriangle } from '../components/LeadershipTriangle';
import { VideoPlayer } from '../components/VideoPlayer';
import { useNgwatanoData } from '../context/NgwatanoDataContext';
import {
  ABOUT_UNITY_STATEMENT,
  COMMUNITY_HOME_STATEMENT,
  COMMUNITY_OBJECTIVES,
  CORE_VALUES,
  OFFICIAL_MISSION,
  OFFICIAL_PURPOSE,
  OFFICIAL_VISION,
} from '../data/communityLeadership';
import {
  COMMUNITY_VIDEOS,
  FEATURED_COMMUNITY_VIDEO,
  HERO_MEMBER_SLIDES,
  NGWATANO_YOUTUBE_CHANNEL,
} from '../data/communityMedia';
import {
  formatShortDateRange,
  getTodayIsoDate,
  isEventPast,
  splitTimelineDateParts,
} from '../utils/calendarUtils';
import { buildHomeJsonLd, getSiteOrigin, usePageSeo } from '../utils/seo';

interface MovementPillarCard {
  id: string;
  eyebrow: string;
  title: string;
  summary: string;
  linkLabel: string;
  linkTo: string;
}

const MOVEMENT_PILLARS: MovementPillarCard[] = [
  {
    id: 'social',
    eyebrow: 'Social Pillar',
    title: 'Culture, Education & Family Solidarity',
    summary:
      'Preserving Kamba heritage, promoting bursaries and mentorship, and standing beside households during welfare needs across Kilifi.',
    linkLabel: 'Explore gallery & cultural recordings',
    linkTo: '/gallery',
  },
  {
    id: 'economic',
    eyebrow: 'Economic Pillar',
    title: 'Chamas, Traders & Community Networks',
    summary:
      'Uniting women chamas, bodaboda SACCOs, and local traders across all seven constituencies to share knowledge and grow enterprise.',
    linkLabel: 'Link your economic or social group',
    linkTo: '/join?groupType=economic',
  },
  {
    id: 'political',
    eyebrow: 'Political Pillar',
    title: 'Accountable Representation & Civic Voice',
    summary:
      'Advancing transformative governance by tracking ward priorities and connecting residents with leaders on record.',
    linkLabel: 'Explore candidates directory',
    linkTo: '/aspirants',
  },
  {
    id: 'knowledge',
    eyebrow: 'Guidance & Unity',
    title: 'Knowledge Exchange & Baraza Coordination',
    summary:
      'Providing one countywide platform for bursary guidance, sub-county barazas, and shared community coordination across 35 wards.',
    linkLabel: 'Read Charter & Objectives',
    linkTo: '/about#vmvo',
  },
];

export function Home() {
  const origin = getSiteOrigin();
  const homeJsonLd = useMemo(
    () =>
      buildHomeJsonLd(origin, HERO_MEMBER_SLIDES, [
        {
          question: 'What is NGWATANO in Kilifi County?',
          answer:
            'NGWATANO is The Kilifi Kamba Community—the umbrella civic, cultural, and welfare community home uniting Akamba families, chamas, economic groups, and ward networks across all 7 constituencies and 35 wards of Kilifi County.',
        },
        {
          question: 'Which Kilifi County constituencies does Ngwatano represent?',
          answer:
            'Ngwatano coordinates chapters across all seven constituencies of Kilifi County: Kilifi North, Kilifi South, Malindi, Magarini, Ganze, Kaloleni, and Rabai.',
        },
        {
          question: 'Who leads NGWATANO — The Kilifi Kamba Community?',
          answer:
            'The community stewardship comprises Patron Advocate Geoffrey Wambua Kilonzo, Community Spokesperson Dr. Titus Mutua Kangangi, PhD, and Chairman Mr. Augustus Munyoki Mulwa alongside ward coordinators.',
        },
        {
          question: 'How can Kamba residents or chamas join Ngwatano in Kilifi?',
          answer:
            'Individuals and registered women chamas, trader associations, or welfare groups can register online under their constituency and ward on the Join Ngwatano page.',
        },
      ]),
    [origin]
  );

  usePageSeo({
    title: 'NGWATANO — The Kilifi Kamba Community',
    description:
      'The community home for all Kambas and their individual economic and social groups from across the entire Kilifi County. Purpose: Unity.',
    path: '/',
    image: '/images/og-default.jpg',
    imageAlt:
      'NGWATANO — The Kilifi Kamba Community members gathered outdoors in light-blue shirts and white caps',
    jsonLd: homeJsonLd,
  });

  const { database } = useNgwatanoData();
  const events = database.events;

  const todayIso = getTodayIsoDate();
  const upcomingEvents = useMemo(
    () =>
      [...events]
        .sort((a, b) => {
          const aActive = !isEventPast(a, todayIso) ? 0 : 1;
          const bActive = !isEventPast(b, todayIso) ? 0 : 1;
          if (aActive !== bActive) return aActive - bActive;
          if (a.isMajorAnnouncement !== b.isMajorAnnouncement) {
            return a.isMajorAnnouncement ? -1 : 1;
          }
          return a.date.localeCompare(b.date);
        })
        .slice(0, 3),
    [events, todayIso]
  );

  return (
    <div className="bg-[#F8FAFC]">
      {/* 1. Community-First Hero Showcase */}
      <HeroMemberShowcase
        slides={HERO_MEMBER_SLIDES}
        renderLeadOverlay={(isInteractive) => {
          const linkTabIndex = isInteractive ? 0 : -1;
          return (
            <div className="space-y-4 sm:space-y-5">
              <p className="inline-flex items-center gap-2.5 text-xs font-semibold tracking-[0.06em] uppercase text-[#F7D154]">
                <span aria-hidden="true" className="h-[2px] w-6 bg-[#F7D154] shrink-0" />
                <span>The Kilifi Kamba Community</span>
              </p>

              <h1 className="font-display text-[1.75rem] sm:text-4xl lg:text-[2.75rem] font-bold tracking-[-0.02em] text-white uppercase leading-[1.05] [text-wrap:balance]">
                <span className="lg:block">ONE COMMUNITY.</span>{' '}
                <span className="lg:block">ONE VOICE.</span>{' '}
                <span className="lg:block text-[#F7D154]">ONE FUTURE.</span>
              </h1>

              <p className="text-sm sm:text-base text-[#E2E8F0] leading-relaxed max-w-lg">
                {COMMUNITY_HOME_STATEMENT}
              </p>

              <div className="space-y-3 pt-1">
                <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-stretch sm:items-center gap-2.5 sm:gap-3">
                  <Link
                    to="/join"
                    tabIndex={linkTabIndex}
                    className="inline-flex items-center justify-center gap-1.5 sm:gap-2 px-3.5 sm:px-5 py-2.5 min-h-[44px] rounded-md bg-[#F7D154] text-[#0B111C] text-xs sm:text-sm font-bold hover:bg-[#FFE066] transition-colors whitespace-nowrap"
                  >
                    <span>Join / Link Group</span>
                    <ArrowRight className="w-4 h-4 shrink-0" />
                  </Link>

                  <Link
                    to="/about#vmvo"
                    tabIndex={linkTabIndex}
                    className="inline-flex items-center justify-center px-3.5 sm:px-5 py-2.5 min-h-[44px] rounded-md border border-white/65 text-white text-xs sm:text-sm font-semibold hover:bg-white/10 hover:border-white transition-colors whitespace-nowrap"
                  >
                    <span>Charter &amp; Objectives</span>
                  </Link>
                </div>

                <Link
                  to="/events"
                  tabIndex={linkTabIndex}
                  className="inline-flex items-center gap-1.5 py-0.5 text-xs font-semibold text-[#F7D154] hover:text-white transition-colors"
                >
                  <span>Upcoming Barazas &amp; Meetings</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>

              <p className="border-t border-white/15 pt-3.5 text-xs text-[#E2E8F0]">
                <span className="font-semibold text-white">
                  7 Kilifi Constituencies · 35 Wards
                </span>{' '}
                · Social, Economic &amp; Political Unity
              </p>
            </div>
          );
        }}
      />

      {/* 2. Secondary Band: Accountable Leadership in Kilifi + Area & Ward Directory */}
      <section className="bg-[#EEF2F6] border-b border-[#CBD5E1]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 sm:py-12 grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-start">
          <div className="lg:col-span-5 space-y-3">
            <p className="inline-flex items-center gap-2 text-xs font-semibold tracking-wide text-[#5B3D00]">
              <span aria-hidden="true" className="h-[2px] w-4 bg-[#8E6300] shrink-0" />
              <span>Accountable Leadership in Kilifi</span>
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#0B111C] leading-[1.15] [text-wrap:balance]">
              Organizing Households &amp; Holding Leaders to Ward Priorities
            </h2>
            <p className="text-xs sm:text-sm text-[#1F2735] leading-relaxed">
              Tap your constituency to open its wards, or search by ward or leader name to view verified civic records and community chapters.
            </p>

            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 pt-1">
              <Link
                to="/about#leadership"
                className="inline-flex items-center gap-1.5 min-h-[36px] text-xs sm:text-sm font-semibold text-[#0D3456] hover:text-[#0B111C] whitespace-nowrap"
              >
                <span>Governance &amp; Charter</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/aspirants"
                className="inline-flex items-center gap-1.5 min-h-[36px] text-xs sm:text-sm font-semibold text-[#5B3D00] hover:text-[#0B111C] whitespace-nowrap"
              >
                <span>Explore Aspirants Directory</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>

          <div className="lg:col-span-7">
            <AreaWardFinder mode="home" />
          </div>
        </div>
      </section>

      {/* 3. Community Leadership (Equal 3-Up Editorial Grid) */}
      <LeadershipTriangle />

      {/* 4. Official Ngwatano Charter */}
      <section className="bg-[#EEF2F6] border-b border-[#CBD5E1]">
        <div
          id="home-charter"
          className="max-w-6xl mx-auto px-4 sm:px-6 py-8 sm:py-12 space-y-7 sm:space-y-9 scroll-mt-20"
        >
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 sm:gap-4">
            <div className="max-w-2xl space-y-1.5">
              <p className="inline-flex items-center gap-2 text-xs font-semibold text-[#5B3D00]">
                <span aria-hidden="true" className="h-[2px] w-4 bg-[#8E6300] shrink-0" />
                <span>Official Ngwatano Charter</span>
              </p>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#0B111C] [text-wrap:balance]">
                Purpose, Vision, Mission &amp; Objectives
              </h2>
              <p className="text-xs sm:text-sm text-[#1F2735] leading-relaxed">
                The founding commitments uniting every family, chama, and ward
                chapter across Kilifi County.
              </p>
            </div>
            <Link
              to="/about#vmvo"
              className="inline-flex items-center gap-1.5 min-h-[36px] sm:min-h-0 text-xs sm:text-sm font-semibold text-[#0D3456] hover:text-[#0B111C] whitespace-nowrap shrink-0"
            >
              <span>Read full Charter &amp; Objectives</span>
              <ArrowRight className="w-4 h-4 shrink-0" />
            </Link>
          </div>

          {/* Purpose, Vision & Mission Broadsheet Spread */}
          <div className="border-t-2 border-[#0D1524] pt-6 sm:pt-8 grid grid-cols-1 lg:grid-cols-12 gap-7 lg:gap-10 items-start">
            <article className="lg:col-span-5 space-y-2.5">
              <span className="font-mono text-xs font-semibold uppercase tracking-[0.06em] text-[#5B3D00] block">
                Founding Purpose
              </span>
              <h3 className="font-display text-3xl sm:text-4xl font-bold text-[#0B111C] leading-none">
                {OFFICIAL_PURPOSE}
              </h3>
              <p className="text-xs sm:text-sm text-[#1F2735] leading-[1.65]">
                {ABOUT_UNITY_STATEMENT}
              </p>
            </article>

            <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-6 sm:gap-8 border-t border-[#CBD5E1] pt-6 lg:border-t-0 lg:pt-0 lg:border-l lg:border-[#CBD5E1] lg:pl-9">
              <article className="space-y-2">
                <div className="flex items-center gap-2">
                  <span aria-hidden="true" className="h-[2px] w-4 bg-[#8E6300] shrink-0" />
                  <span className="font-mono tabular-nums text-xs font-semibold uppercase tracking-[0.06em] text-[#5B3D00]">
                    01 · Vision
                  </span>
                </div>
                <h3 className="font-display text-lg sm:text-xl font-bold text-[#0B111C] leading-snug">
                  {OFFICIAL_VISION}
                </h3>
                <p className="text-xs sm:text-sm text-[#363F4F] leading-relaxed">
                  A dependable community home offering stability, mentorship, and
                  shared hope across Kilifi.
                </p>
              </article>

              <article className="border-t border-[#CBD5E1] pt-5 sm:border-t-0 sm:pt-0 space-y-2">
                <div className="flex items-center gap-2">
                  <span aria-hidden="true" className="h-[2px] w-4 bg-[#8E6300] shrink-0" />
                  <span className="font-mono tabular-nums text-xs font-semibold uppercase tracking-[0.06em] text-[#5B3D00]">
                    02 · Mission
                  </span>
                </div>
                <h3 className="font-display text-lg sm:text-xl font-bold text-[#0B111C] leading-snug">
                  {OFFICIAL_MISSION}
                </h3>
                <p className="text-xs sm:text-sm text-[#363F4F] leading-relaxed">
                  Raising servant-hearted, accountable leaders connected to ward
                  priorities from County Hall down.
                </p>
              </article>
            </div>
          </div>

          {/* Core Values Clean Hairline Grid */}
          <div className="space-y-3.5 pt-2">
            <div className="flex items-baseline justify-between gap-2 border-b border-[#CBD5E1] pb-2">
              <h3 className="font-display text-base sm:text-lg font-bold text-[#0B111C]">
                Core Values
              </h3>
              <span className="text-xs font-medium text-[#5B3D00]">
                Guiding Principles
              </span>
            </div>

            <ol className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-x-6 gap-y-3.5 pt-1">
              {CORE_VALUES.map((value, idx) => (
                <li
                  key={value}
                  className="flex items-baseline gap-2 border-t border-[#CBD5E1] hover:border-[#8E6300] pt-2.5 transition-colors"
                >
                  <span className="font-mono tabular-nums text-xs font-semibold text-[#5B3D00] shrink-0">
                    {String(idx + 1).padStart(2, '0')}
                  </span>
                  <span className="font-display text-sm font-bold text-[#0B111C] leading-snug">
                    {value}
                  </span>
                </li>
              ))}
            </ol>
          </div>

          {/* 7 Official Objectives — Clean Numbered Editorial Rows */}
          <div id="home-objectives" className="space-y-3 pt-2 scroll-mt-20">
            <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[#CBD5E1] pb-2">
              <div className="flex items-baseline gap-2.5">
                <h3 className="font-display text-base sm:text-lg font-bold text-[#0B111C]">
                  Our Objectives
                </h3>
                <span className="text-xs font-medium text-[#363F4F]">
                  Our shared mandate across Kilifi County
                </span>
              </div>
              <Link
                to="/about#vmvo"
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#0D3456] hover:text-[#0B111C] whitespace-nowrap"
              >
                <span>Full Charter</span>
                <ArrowRight className="w-3.5 h-3.5 shrink-0" />
              </Link>
            </div>

            <ol
              data-testid="home-seven-objectives"
              className="grid grid-cols-1 lg:grid-cols-2 gap-x-10"
            >
              {COMMUNITY_OBJECTIVES.map((obj) => (
                <li
                  key={obj.index}
                  className="group flex items-baseline justify-between gap-3 py-3 border-b border-[#CBD5E1]/90"
                >
                  <div className="flex items-baseline gap-3 min-w-0">
                    <span className="font-mono tabular-nums text-xs font-bold text-[#5B3D00] shrink-0">
                      {obj.index}
                    </span>
                    <p className="text-xs sm:text-sm font-medium text-[#0B111C] leading-snug">
                      {obj.text}
                    </p>
                  </div>
                  <Link
                    to={obj.actionTo}
                    aria-label={`${obj.actionLabel} — Objective ${obj.index}`}
                    className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#0D3456] hover:text-[#0B111C] whitespace-nowrap shrink-0"
                  >
                    <span className="hidden sm:inline">{obj.pillar}</span>
                    <ArrowRight className="w-3.5 h-3.5 transition-transform duration-150 group-hover:translate-x-0.5 shrink-0" />
                  </Link>
                </li>
              ))}

              {/* Symmetrical 8th editorial cell linking to the full Charter & Pillar breakdown */}
              <li className="flex items-center justify-between gap-3 py-3 border-b border-[#0D1524]">
                <span className="text-xs sm:text-sm font-semibold text-[#1F2735]">
                  Explore our objectives by Social, Economic &amp; Political pillar
                </span>
                <Link
                  to="/about#vmvo"
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0D3456] hover:text-[#0B111C] whitespace-nowrap shrink-0"
                >
                  <span>Open Charter</span>
                  <ArrowRight className="w-3.5 h-3.5 shrink-0" />
                </Link>
              </li>
            </ol>
          </div>
        </div>
      </section>

      {/* 5. Movement Pillars & Community Installation Highlight */}
      <section className="bg-white border-b border-[#CBD5E1]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 sm:py-12 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          {/* Left Column: Community Installation Video Highlight */}
          <div className="lg:col-span-5 space-y-3.5">
            <div className="space-y-1.5">
              <p className="inline-flex items-center gap-2 text-xs font-semibold text-[#5B3D00]">
                <span aria-hidden="true" className="h-[2px] w-4 bg-[#8E6300] shrink-0" />
                <span>Community Voices</span>
              </p>
              <h2 className="font-display text-2xl sm:text-[1.65rem] font-bold text-[#0B111C] leading-tight [text-wrap:balance]">
                Installation &amp; Leadership Addresses
              </h2>
              <p className="text-xs sm:text-sm text-[#1F2735] leading-relaxed">
                Recorded remarks from elders, stewards, and community gatherings
                across Kilifi County.
              </p>
            </div>

            <div className="rounded-lg overflow-hidden ring-1 ring-[#0B111C]/10">
              <VideoPlayer video={FEATURED_COMMUNITY_VIDEO} compact />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#1F2735]">
              <span>
                <strong className="text-[#0B111C]">
                  {NGWATANO_YOUTUBE_CHANNEL.name}
                </strong>{' '}
                · {NGWATANO_YOUTUBE_CHANNEL.handle}
              </span>
              <Link
                to="/about#leadership"
                className="inline-flex items-center font-semibold text-[#0D3456] hover:text-[#0B111C] whitespace-nowrap"
              >
                Leadership remarks &rarr;
              </Link>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
              <Link
                to="/gallery"
                className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 min-h-[42px] rounded-md bg-[#0D1524] text-[#F7D154] hover:bg-[#152033] text-xs font-semibold transition-colors whitespace-nowrap"
              >
                <span>All {COMMUNITY_VIDEOS.length} videos &amp; photos</span>
                <ArrowRight className="w-3.5 h-3.5 shrink-0" />
              </Link>
              <a
                href={NGWATANO_YOUTUBE_CHANNEL.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 min-h-[42px] rounded-md border border-[#CBD5E1] hover:border-[#8E6300] text-xs font-semibold text-[#0B111C] transition-colors whitespace-nowrap"
              >
                <YouTubeIcon className="w-4 h-4 shrink-0" />
                <span>YouTube Channel</span>
                <ExternalLink className="w-3.5 h-3.5 text-[#363F4F] shrink-0" />
              </a>
            </div>
          </div>

          {/* Right Column: Movement Pillars in Clean Editorial Grid */}
          <div className="lg:col-span-7 space-y-6">
            <div className="space-y-1.5">
              <p className="inline-flex items-center gap-2 text-xs font-semibold text-[#5B3D00]">
                <span aria-hidden="true" className="h-[2px] w-4 bg-[#8E6300] shrink-0" />
                <span>Three Core Pillars</span>
              </p>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#0B111C] [text-wrap:balance]">
                How Our Community Serves Kilifi
              </h2>
              <p className="text-xs sm:text-sm text-[#1F2735] leading-relaxed max-w-prose">
                Social solidarity, economic enterprise, and accountable civic
                voice working together across every ward.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-7 gap-y-6">
              {MOVEMENT_PILLARS.map((pillar, idx) => (
                <article
                  key={pillar.id}
                  className="group border-t-2 border-[#0D1524] hover:border-[#8E6300] pt-4 transition-colors duration-200 flex flex-col justify-between gap-3.5"
                >
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="font-semibold tracking-wide text-[#5B3D00]">
                        {pillar.eyebrow}
                      </span>
                      <span className="font-mono tabular-nums text-[11px] font-semibold text-[#5B3D00]">
                        {String(idx + 1).padStart(2, '0')}
                      </span>
                    </div>

                    <h3 className="font-display text-base sm:text-lg font-bold text-[#0B111C] leading-snug">
                      {pillar.title}
                    </h3>

                    <p className="text-xs sm:text-sm text-[#1F2735] leading-relaxed">
                      {pillar.summary}
                    </p>
                  </div>

                  <Link
                    to={pillar.linkTo}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0D3456] group-hover:text-[#0B111C] whitespace-nowrap"
                  >
                    <span>{pillar.linkLabel}</span>
                    <ArrowRight className="w-3.5 h-3.5 transition-transform duration-150 group-hover:translate-x-0.5" />
                  </Link>
                </article>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 6. Upcoming Meetings & Notices */}
      <section className="bg-[#EEF2F6]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 sm:py-12 space-y-5 sm:space-y-7">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-1.5 sm:gap-4">
            <div className="space-y-1">
              <p className="inline-flex items-center gap-2 text-xs font-semibold text-[#5B3D00]">
                <span aria-hidden="true" className="h-[2px] w-4 bg-[#8E6300] shrink-0" />
                <span>Kilifi Calendar</span>
              </p>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#0B111C]">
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
            <div className="border-t border-[#CBD5E1] pt-6 text-sm text-[#1F2735]">
              No upcoming meetings listed yet. Check back soon for ward updates.
            </div>
          ) : (
            <>
              <div className="md:hidden border-y border-[#CBD5E1] divide-y divide-[#CBD5E1]">
                {upcomingEvents.map((evt) => {
                  const dateParts = splitTimelineDateParts(evt.date, evt.endDate);
                  const area =
                    evt.ward &&
                    !evt.venue.toLowerCase().includes(evt.ward.toLowerCase())
                      ? `${evt.ward}, ${evt.constituency}`
                      : evt.constituency;
                  return (
                    <Link
                      key={evt.id}
                      to="/events"
                      className="py-3.5 flex items-start gap-3.5 group"
                    >
                      <div className="w-12 shrink-0 pt-0.5 text-center border-r border-[#CBD5E1] pr-3">
                        <span className="font-display text-lg font-bold tabular-nums text-[#0B111C] block leading-none whitespace-nowrap">
                          {dateParts.dayDisplay}
                        </span>
                        <span className="font-mono text-[11px] font-semibold text-[#5B3D00] uppercase mt-1 block">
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

              <div className="hidden md:grid md:grid-cols-2 lg:grid-cols-3 gap-8">
                {upcomingEvents.map((evt) => {
                  const dateParts = splitTimelineDateParts(evt.date, evt.endDate);
                  return (
                    <article
                      key={evt.id}
                      className="group border-t-2 border-[#0D1524] hover:border-[#8E6300] pt-5 transition-colors flex flex-col justify-between gap-4"
                    >
                      <div className="space-y-2.5">
                        <div className="flex items-baseline justify-between gap-3">
                          <div className="flex items-baseline gap-2 shrink-0">
                            <span className="font-display text-2xl font-bold tabular-nums text-[#0B111C] leading-none whitespace-nowrap">
                              {dateParts.dayDisplay}
                            </span>
                            <span className="font-mono text-xs font-semibold text-[#5B3D00] uppercase">
                              {dateParts.monthShort}
                            </span>
                          </div>

                          <span className="font-mono tabular-nums text-xs text-[#363F4F] whitespace-nowrap">
                            {evt.timeLabel}
                          </span>
                        </div>

                        <p className="text-xs font-semibold text-[#0D3456]">
                          {evt.isMajorAnnouncement && evt.status !== 'Recap'
                            ? 'Important Notice'
                            : evt.category}{' '}
                          <span aria-hidden="true" className="text-[#5E697B]">
                            ·
                          </span>{' '}
                          <span className="text-[#5B3D00]">{evt.constituency}</span>
                        </p>

                        <h3 className="font-display text-lg font-bold text-[#0B111C] leading-snug">
                          <Link
                            to="/events"
                            className="hover:text-[#0D3456] transition-colors"
                          >
                            {evt.title}
                          </Link>
                        </h3>

                        <p className="text-sm text-[#1F2735] leading-relaxed line-clamp-2">
                          {evt.summary}
                        </p>
                      </div>

                      <div className="pt-3 border-t border-[#CBD5E1] space-y-1.5 text-xs text-[#1F2735]">
                        <div className="flex items-center gap-2">
                          <MapPin className="w-3.5 h-3.5 text-[#0D3456] shrink-0" />
                          <span className="truncate">
                            {evt.venue} ·{' '}
                            {evt.ward
                              ? `${evt.ward}, ${evt.constituency}`
                              : evt.constituency}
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
        </div>
      </section>

      {/* 7. Edge-to-Edge Ward Registration Band */}
      <section className="bg-[#0D1524] text-white border-t border-white/10">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-9 sm:py-12 flex flex-col lg:flex-row lg:items-center justify-between gap-5 sm:gap-8">
          <div className="space-y-2 max-w-xl">
            <p className="inline-flex items-center gap-2 text-xs font-semibold tracking-wide text-[#F7D154]">
              <span aria-hidden="true" className="h-[2px] w-4 bg-[#F7D154] shrink-0" />
              <span>Kilifi Ward Chapters · Open Registration</span>
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-white [text-wrap:balance]">
              Join your Kilifi ward group
            </h2>
            <p className="text-xs sm:text-base text-[#E2E8F0] leading-relaxed">
              Add your name under your ward to get meeting dates and community
              notices.
            </p>
          </div>
          <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-stretch sm:items-center gap-2.5 sm:gap-3 shrink-0">
            <Link
              to="/join"
              className="inline-flex items-center justify-center gap-1.5 sm:gap-2 px-4 sm:px-5 py-2.5 sm:py-3 min-h-[44px] rounded-md bg-[#F7D154] text-[#0B111C] text-xs sm:text-sm font-bold hover:bg-[#FFE066] transition-colors whitespace-nowrap"
            >
              <span>Join Now</span>
              <ArrowRight className="w-4 h-4 shrink-0" />
            </Link>
            <Link
              to="/events"
              className="inline-flex items-center justify-center px-4 sm:px-5 py-2.5 sm:py-3 min-h-[44px] rounded-md border border-white/60 text-[#F8FAFC] text-xs sm:text-sm font-semibold hover:bg-white/10 hover:border-white transition-colors whitespace-nowrap"
            >
              Meeting Dates
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
