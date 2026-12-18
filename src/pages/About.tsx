import { useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  ChevronDown,
  ExternalLink,
  Phone,
  Search,
} from 'lucide-react';
import { YouTubeIcon } from '../components/BrandIcons';
import { LeaderPortrait } from '../components/LeadershipTriangle';
import { MobileSectionSubmenu } from '../components/MobileSectionSubmenu';
import { useNgwatanoData } from '../context/NgwatanoDataContext';
import {
  ABOUT_UNITY_STATEMENT,
  COMMUNITY_HOME_STATEMENT,
  COMMUNITY_LEADERSHIP,
  COMMUNITY_OBJECTIVES,
  CORE_VALUES,
  KEY_PILLARS,
  OFFICIAL_MISSION,
  OFFICIAL_PURPOSE,
  OFFICIAL_TAGLINE,
  OFFICIAL_VISION,
} from '../data/communityLeadership';
import {
  CEREMONY_INSTALLATION_PHOTOS,
  COMMUNITY_PHOTOS,
  NGWATANO_YOUTUBE_CHANNEL,
} from '../data/communityMedia';
import {
  useHorizontalTabCenter,
  useRevealOnce,
  useSplitScrollProgress,
  useStickySafe,
  useStickySectionSpy,
} from '../hooks/useScrollEditorial';
import type { CommitteeMember } from '../types/ngwatano';
import type { KeyPillarItem } from '../data/communityLeadership';
import { buildAboutJsonLd, getSiteOrigin, usePageSeo } from '../utils/seo';

type CommitteeFilter = 'All' | CommitteeMember['category'];
type ObjectivePillarFilter = 'All' | KeyPillarItem['title'];

const CORE_VALUE_NOTES: Record<string, string> = {
  'Fear of God': 'Rooted in reverence, humility, and ethical stewardship.',
  Unity: 'Standing together across families, chamas, and ward chapters.',
  Integrity: 'Honest conduct in community trust and public service.',
  Accountability: 'Open records and clear answers from leaders to residents.',
  Excellence: 'Disciplined execution in education, welfare, and enterprise.',
  'Servant Leadership': 'Putting household needs ahead of personal ambition.',
};

const OBJECTIVE_FILTER_OPTIONS: readonly ObjectivePillarFilter[] = [
  'All',
  'Social',
  'Economic',
  'Political',
];

const WELFARE_FOUNDATIONS = [
  {
    index: '01',
    title: 'Standing Together in Hard Times',
    description:
      'Ward chapters organize quick benevolence collections and hospital or bereavement visits when a household in Kilifi faces an emergency.',
  },
  {
    index: '02',
    title: 'Traders, Youth & Women Chamas',
    description:
      'Connecting market women groups, table-banking chamas, and bodaboda welfare SACCOs from Mariakani to Malindi and Magarini.',
  },
  {
    index: '03',
    title: 'Bursaries & Student Support',
    description:
      'Sharing verified county and NG-CDF bursary deadlines early and mentoring secondary and college youth across the county.',
  },
  {
    index: '04',
    title: 'Good Neighbors in Kilifi',
    description:
      'Working peacefully alongside all coastal communities while bringing practical ward issues—water, roads, and market spaces—to county leaders.',
  },
];

const HOW_IT_WORKS = [
  {
    step: '01',
    title: 'Meet at Ward Level',
    detail:
      'Families, traders, youth, and elders stay connected through local chapters across Kilifi’s 7 constituencies and 35 wards.',
  },
  {
    step: '02',
    title: 'Listen & Gather Priorities',
    detail:
      'Sub-county barazas and chapter coordinators note everyday concerns—from clean water and market levies to school bursaries and land titles.',
  },
  {
    step: '03',
    title: 'Put Leaders on Record',
    detail:
      'We publish clear profiles for every aspirant, pass resident questions to their desks, and track commitments made to voters.',
  },
];

const CHARTER_GUIDELINES = [
  {
    id: 'conduct',
    title: 'How Members Support Each Other',
    content:
      'Ngwatano is open to every Akamba resident and friend of the community living or working in Kilifi County. Members commit to mutual respect, peaceful neighborliness across the Coast, and transparent welfare support.',
  },
  {
    id: 'accountability',
    title: 'Accountable Leadership & Ward Governance',
    content:
      'Chapter leadership operates by open consultation across Kilifi’s 7 constituencies and 35 wards. Stewards publish baraza schedules openly, record community priorities directly from ward meetings, and keep welfare contributions separate from electoral campaigning.',
  },
  {
    id: 'endorsement',
    title: 'How Endorsements and Listings Work',
    content:
      'Welfare comes before politics. Even when community delegates endorse an Official Flagbearer, multiple aspirants vying for the same seat or ward receive equal profile space, video listings, and direct voter question channels.',
  },
  {
    id: 'handover',
    title: 'Passing Records to New Officials',
    content:
      'Aspirant profiles, committee contacts, baraza notices, member lists, and voter messages can all be updated and exported from the Admin page so incoming officials take over cleanly.',
  },
];

export function About() {
  const origin = getSiteOrigin();
  const featuredAboutPhotos = useMemo(
    () =>
      [
        COMMUNITY_PHOTOS[1] ?? COMMUNITY_PHOTOS[0],
        COMMUNITY_PHOTOS[0],
        CEREMONY_INSTALLATION_PHOTOS[5],
        CEREMONY_INSTALLATION_PHOTOS[6],
        CEREMONY_INSTALLATION_PHOTOS[11],
      ].filter(Boolean),
    []
  );
  const aboutJsonLd = useMemo(
    () =>
      buildAboutJsonLd(
        origin,
        COMMUNITY_LEADERSHIP,
        featuredAboutPhotos,
        CHARTER_GUIDELINES.map((g) => ({
          question: g.title,
          answer: g.content,
        }))
      ),
    [origin, featuredAboutPhotos]
  );

  usePageSeo({
    title: 'About & Charter — NGWATANO (The Kilifi Kamba Community)',
    description:
      'Official NGWATANO Charter: Vision, Mission, Purpose (Unity), Key Pillars (Social, Economic, Political), Core Values, 7 Objectives, and Kilifi County leadership.',
    path: '/about',
    image: '/images/og-default.jpg',
    imageAlt: 'Ngwatano community members gathered outdoors in light-blue branded polo shirts and white caps',
    jsonLd: aboutJsonLd,
  });

  const { database } = useNgwatanoData();
  const committee = database.committee;
  const [categoryFilter, setCategoryFilter] = useState<CommitteeFilter>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [openGuidelineId, setOpenGuidelineId] = useState<string>('conduct');
  const [objectivePillarFilter, setObjectivePillarFilter] =
    useState<ObjectivePillarFilter>('All');

  const vmvoRef = useRef<HTMLDivElement | null>(null);
  const vmvoVisible = useRevealOnce(vmvoRef, 0.04);

  const rootsStickyRef = useRef<HTMLDivElement | null>(null);
  const canRootsStick = useStickySafe(rootsStickyRef, 108, committee.length);
  const rootsScroll = useSplitScrollProgress(
    WELFARE_FOUNDATIONS.length,
    committee.length
  );
  const rootsMobileSpy = useStickySectionSpy(
    WELFARE_FOUNDATIONS.length,
    106,
    committee.length
  );

  const committeeTablistRef = useRef<HTMLDivElement | null>(null);
  useHorizontalTabCenter(committeeTablistRef, categoryFilter);

  const galleryRef = useRef<HTMLDivElement | null>(null);
  const galleryVisible = useRevealOnce(galleryRef, 0.02);

  const filteredObjectives = useMemo(() => {
    if (objectivePillarFilter === 'All') return COMMUNITY_OBJECTIVES;
    return COMMUNITY_OBJECTIVES.filter(
      (item) => item.pillar === objectivePillarFilter
    );
  }, [objectivePillarFilter]);

  const filteredCommittee = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return committee.filter((member) => {
      if (categoryFilter !== 'All' && member.category !== categoryFilter) {
        return false;
      }
      if (q) {
        const text = `${member.name} ${member.role} ${member.chapter} ${member.responsibility}`.toLowerCase();
        if (!text.includes(q)) return false;
      }
      return true;
    });
  }, [committee, categoryFilter, searchQuery]);

  const executiveCount = committee.filter((c) => c.category === 'Executive').length;
  const coordinatorCount = committee.filter(
    (c) => c.category === 'Constituency & Ward Coordinators'
  ).length;

  const aboutHeroPhoto = COMMUNITY_PHOTOS[1] ?? COMMUNITY_PHOTOS[0];

  return (
    <div className="bg-[#F8FAFC]">
      {/* 1. Daylight Institutional Identity Header */}
      <section className="bg-[#F8FAFC] border-b border-[#CBD5E1]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-6 lg:py-14 grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-center">
          <div className="lg:col-span-7 space-y-3 lg:space-y-5">
            <p className="inline-flex items-center gap-2 text-xs font-semibold tracking-[0.06em] text-[#5B3D00]">
              <span aria-hidden="true" className="h-[2px] w-5 bg-[#8E6300] shrink-0" />
              <span>{OFFICIAL_TAGLINE}</span>
            </p>
            <h1 className="font-display text-2xl sm:text-4xl lg:text-5xl font-bold text-[#0B111C] leading-[1.1] [text-wrap:balance]">
              The Community Home for All Kambas in Kilifi County.
            </h1>
            <p className="text-sm sm:text-base text-[#1F2735] leading-relaxed max-w-2xl">
              {COMMUNITY_HOME_STATEMENT} Together, we advance our social welfare,
              economic groups, cultural heritage, and accountable leadership across
              all 7 constituencies and 35 wards.
            </p>
            <div className="space-y-2.5 pt-1">
              <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-2.5 sm:gap-3">
                <Link
                  to="/join"
                  className="inline-flex items-center justify-center gap-1.5 sm:gap-2 px-3 sm:px-5 py-2.5 sm:py-3 min-h-[44px] rounded-lg bg-[#0D1524] text-white text-xs sm:text-sm font-bold hover:bg-[#152033] transition-colors whitespace-nowrap"
                >
                  <span>Join Ngwatano</span>
                  <ArrowRight className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#F7D154] shrink-0" />
                </Link>
                <Link
                  to="/aspirants"
                  className="inline-flex items-center justify-center px-3 sm:px-5 py-2.5 sm:py-3 min-h-[44px] rounded-lg border border-[#0D1524] bg-white text-[#0B111C] text-xs sm:text-sm font-semibold hover:bg-[#EEF2F6] transition-colors whitespace-nowrap"
                >
                  Browse Aspirants
                </Link>
              </div>

              <div className="flex flex-wrap items-center gap-x-5 gap-y-1">
                <a
                  href={NGWATANO_YOUTUBE_CHANNEL.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 py-1 text-xs font-semibold text-[#0D3456] hover:text-[#0B111C] transition-colors"
                >
                  <YouTubeIcon className="w-4 h-4 shrink-0" />
                  <span>{NGWATANO_YOUTUBE_CHANNEL.name} on YouTube</span>
                  <ExternalLink className="w-3 h-3 shrink-0" />
                </a>
              </div>
            </div>
          </div>

          <div className="lg:col-span-5 space-y-4">
            <figure className="space-y-2.5">
              <div className="rounded-md overflow-hidden bg-[#EEF2F6] aspect-[3/2]">
                <picture className="block w-full h-full">
                  <source
                    srcSet={aboutHeroPhoto.webpSrcSet ?? aboutHeroPhoto.src}
                    sizes="(max-width: 1023px) calc(100vw - 2rem), 460px"
                    type="image/webp"
                  />
                  <img
                    src={aboutHeroPhoto.fallbackSrc}
                    alt={aboutHeroPhoto.alt}
                    width={aboutHeroPhoto.width}
                    height={aboutHeroPhoto.height}
                    fetchPriority="high"
                    decoding="async"
                    referrerPolicy="no-referrer"
                    style={{
                      objectPosition: aboutHeroPhoto.objectPosition ?? '50% 35%',
                    }}
                    className="w-full h-full object-cover"
                  />
                </picture>
              </div>
              <figcaption className="flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.06em] text-[#5B3D00] truncate">
                    Community Photograph
                  </p>
                  <p className="text-xs font-medium text-[#1F2735] truncate">
                    {aboutHeroPhoto.title}
                  </p>
                </div>
                <Link
                  to="/gallery"
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#0D3456] hover:text-[#0B111C] whitespace-nowrap shrink-0"
                >
                  <span>Archive</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </figcaption>
            </figure>

            <div className="pt-3 border-t border-[#CBD5E1] grid grid-cols-3 divide-x divide-[#E2E8F0] text-center">
              <div className="px-2">
                <p className="font-mono tabular-nums text-lg font-bold text-[#0B111C]">
                  7
                </p>
                <p className="text-xs text-[#1F2735]">Constituencies</p>
              </div>
              <div className="px-2">
                <p className="font-mono tabular-nums text-lg font-bold text-[#0B111C]">
                  35
                </p>
                <p className="text-xs text-[#1F2735]">Kilifi Wards</p>
              </div>
              <div className="px-2">
                <p className="font-mono tabular-nums text-lg font-bold text-[#0B111C]">
                  {committee.length > 0 ? committee.length : KEY_PILLARS.length}
                </p>
                <p className="text-xs text-[#1F2735]">
                  {committee.length > 0 ? 'Committee Leads' : 'Key Pillars'}
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Community Leadership (Patron, Spokesperson, Chairman) */}
      <section
        id="leadership"
        className="bg-white border-b border-[#CBD5E1] scroll-mt-20"
      >
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-5 lg:py-14 space-y-4 sm:space-y-7">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
            <div className="space-y-1.5 max-w-2xl">
              <p className="text-xs font-semibold tracking-wide text-[#5B3D00]">
                Community Stewardship &amp; Accountable Leadership
              </p>
              <h2 className="font-display text-xl sm:text-3xl font-bold text-[#0B111C]">
                Community Leaders
              </h2>
              <p className="text-xs sm:text-sm text-[#1F2735] leading-relaxed">
                The Patron, Spokesperson, and Chairman serve as custodians of community unity, transparent ward consultation, and accountable representation across Kilifi County&apos;s seven constituencies.
              </p>
            </div>
            <a
              href={NGWATANO_YOUTUBE_CHANNEL.url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0D3456] hover:text-[#0B111C] transition-colors whitespace-nowrap min-h-[36px] sm:min-h-0"
            >
              <YouTubeIcon className="w-4 h-4 shrink-0" />
              <span>Leadership Remarks on YouTube</span>
              <ExternalLink className="w-3 h-3 shrink-0" />
            </a>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8">
            {COMMUNITY_LEADERSHIP.map((leader) => (
              <article
                key={leader.id}
                className="border-t border-[#CBD5E1] pt-5 flex flex-col justify-between gap-4"
              >
                <div className="space-y-3.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-2 text-xs font-semibold tracking-[0.06em] uppercase text-[#5B3D00]">
                      <span
                        aria-hidden="true"
                        className="h-[2px] w-4 bg-[#8E6300] shrink-0"
                      />
                      <span>{leader.role}</span>
                    </span>
                    <span className="font-mono text-[11px] font-medium text-[#454E5E]">
                      Foreword
                    </span>
                  </div>

                  <div className="flex items-start gap-4">
                    <LeaderPortrait
                      leader={leader}
                      sizeClass="w-24 sm:w-28"
                      sizes="(max-width: 639px) 96px, 112px"
                    />

                    <div className="min-w-0 space-y-0.5 pt-0.5">
                      <h3 className="font-display text-base sm:text-lg font-bold text-[#0B111C] leading-snug">
                        {leader.name}
                      </h3>
                      <p className="text-xs text-[#363F4F]">
                        Kilifi County Community
                      </p>
                    </div>
                  </div>

                  <p className="text-xs sm:text-sm text-[#1F2735] leading-relaxed">
                    &ldquo;{leader.foreword}&rdquo;
                  </p>
                </div>

                {leader.videoUrl && (
                  <div className="pt-1">
                    <a
                      href={leader.videoUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0D3456] hover:text-[#0B111C] transition-colors"
                    >
                      <YouTubeIcon className="w-3.5 h-3.5 shrink-0" />
                      <span>Watch {leader.videoLabel ?? 'Remarks'}</span>
                      <ExternalLink className="w-3 h-3 shrink-0" />
                    </a>
                  </div>
                )}
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* 3. Official Ngwatano Charter: Purpose, Vision, Mission, Key Pillars, Core Values & Objectives */}
      <section
        id="vmvo"
        className="bg-[#EEF2F6] border-b border-[#CBD5E1] scroll-mt-20"
      >
        <div
          ref={vmvoRef}
          className="max-w-6xl mx-auto px-4 sm:px-6 py-7 lg:py-16 space-y-8 sm:space-y-12"
        >
          {/* Section Header */}
          <div
            data-visible={vmvoVisible}
            className="ngwatano-reveal flex flex-col md:flex-row md:items-end justify-between gap-3"
          >
            <div className="max-w-2xl space-y-1.5">
              <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#5B3D00]">
                <span
                  aria-hidden="true"
                  data-visible={vmvoVisible}
                  className="ngwatano-rule-draw h-[2px] w-6 bg-[#8E6300] shrink-0"
                />
                <span>Official Ngwatano Charter</span>
              </div>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#0B111C] [text-wrap:balance]">
                Purpose, Vision, Mission, Pillars &amp; Objectives
              </h2>
              <p className="text-xs sm:text-sm text-[#1F2735] leading-relaxed">
                The foundational principles guiding every family, chama, social
                group, and ward chapter across Kilifi County.
              </p>
            </div>
            <Link
              to="/join"
              className="group inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-[#0D3456] hover:text-[#0B111C] whitespace-nowrap shrink-0 transition-colors"
            >
              <span>Register your member or group chapter</span>
              <ArrowRight className="w-4 h-4 transition-transform duration-200 ease-out group-hover:translate-x-0.5" />
            </Link>
          </div>

          {/* 00 · Purpose: Unity (Open Editorial Spread) */}
          <article className="border-t border-[#CBD5E1] pt-6 sm:pt-8 grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-6 lg:gap-8 items-start">
            <div className="lg:col-span-4 space-y-1.5">
              <span className="font-mono text-xs font-semibold uppercase tracking-[0.08em] text-[#5B3D00] block">
                Founding Purpose
              </span>
              <h3 className="font-display text-3xl sm:text-4xl font-bold text-[#0B111C] leading-[1.08]">
                {OFFICIAL_PURPOSE}
              </h3>
              <p className="text-xs text-[#363F4F] font-medium">
                {OFFICIAL_TAGLINE}
              </p>
            </div>

            <div className="lg:col-span-8 border-t border-[#CBD5E1] pt-4 lg:border-t-0 lg:pt-0 lg:border-l lg:pl-8 space-y-1.5">
              <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.08em] text-[#5B3D00]">
                Our Unity Pledge
              </p>
              <p className="text-sm sm:text-base lg:text-lg text-[#1F2735] leading-relaxed font-medium">
                {ABOUT_UNITY_STATEMENT}
              </p>
            </div>
          </article>

          {/* 01 · Vision & 02 · Mission Open Broadsheet Pair */}
          <div
            data-visible={vmvoVisible}
            data-delay="2"
            className="ngwatano-reveal grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-10"
          >
            <article className="group border-t-2 border-[#0D1524] hover:border-[#8E6300] pt-4 sm:pt-5 space-y-2.5 transition-colors duration-200">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <span aria-hidden="true" className="h-[2px] w-4 bg-[#8E6300]" />
                  <span className="font-mono tabular-nums text-xs font-semibold uppercase tracking-[0.06em] text-[#5B3D00]">
                    01 · Vision
                  </span>
                </div>
                <span className="font-mono text-[11px] font-medium text-[#454E5E]">
                  Horizon
                </span>
              </div>
              <h3 className="font-display text-xl sm:text-2xl font-bold text-[#0B111C] leading-snug">
                {OFFICIAL_VISION}
              </h3>
              <p className="text-xs sm:text-sm text-[#1F2735] leading-relaxed">
                A dependable community home offering solidarity, mentorship, and
                shared dignity for Kamba households across every Kilifi ward.
              </p>
            </article>

            <article className="group border-t-2 border-[#0D1524] hover:border-[#8E6300] pt-4 sm:pt-5 space-y-2.5 transition-colors duration-200">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <span aria-hidden="true" className="h-[2px] w-4 bg-[#8E6300]" />
                  <span className="font-mono tabular-nums text-xs font-semibold uppercase tracking-[0.06em] text-[#5B3D00]">
                    02 · Mission
                  </span>
                </div>
                <span className="font-mono text-[11px] font-medium text-[#454E5E]">
                  Mandate
                </span>
              </div>
              <h3 className="font-display text-xl sm:text-2xl font-bold text-[#0B111C] leading-snug">
                {OFFICIAL_MISSION}
              </h3>
              <p className="text-xs sm:text-sm text-[#1F2735] leading-relaxed">
                Cultivating servant-hearted, transparent leaders connected directly
                to ward priorities from County Hall down.
              </p>
            </article>
          </div>

          {/* 03 · Key Pillars: Social, Economic, Political (Open Editorial Columns) */}
          <div
            data-visible={vmvoVisible}
            data-delay="3"
            className="ngwatano-reveal space-y-4 sm:space-y-5"
          >
            <div className="flex items-baseline justify-between gap-2 border-b border-[#CBD5E1] pb-2">
              <h3 className="font-display text-lg sm:text-2xl font-bold text-[#0B111C]">
                03 · Key Pillars
              </h3>
              <span className="font-mono tabular-nums text-xs font-semibold text-[#5B3D00]">
                {KEY_PILLARS.length} Pillars
              </span>
            </div>

            <div className="divide-y divide-[#CBD5E1] border-b border-[#CBD5E1] md:border-b-0 md:divide-y-0 md:grid md:grid-cols-3 md:gap-8">
              {KEY_PILLARS.map((pillar) => (
                <article
                  key={pillar.id}
                  className="group py-4 md:py-0 md:border-t-2 md:border-[#0D1524] md:hover:border-[#8E6300] md:pt-5 flex flex-col justify-between gap-3 transition-colors duration-200"
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono tabular-nums text-xs font-semibold uppercase tracking-[0.06em] text-[#5B3D00]">
                        Pillar {pillar.index}
                      </span>
                      <span
                        aria-hidden="true"
                        className="h-[2px] w-4 bg-[#8E6300] transition-[width] duration-200 group-hover:w-8"
                      />
                    </div>
                    <h4 className="font-display text-xl font-bold text-[#0B111C] group-hover:text-[#0D3456] transition-colors">
                      {pillar.title}
                    </h4>
                    <p className="text-xs sm:text-sm text-[#1F2735] leading-relaxed">
                      {pillar.summary}
                    </p>
                  </div>

                  <Link
                    to={pillar.actionTo}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0D3456] group-hover:text-[#0B111C] pt-1 transition-colors"
                  >
                    <span>{pillar.actionLabel}</span>
                    <ArrowRight className="w-3.5 h-3.5 shrink-0 transition-transform duration-200 ease-out group-hover:translate-x-1" />
                  </Link>
                </article>
              ))}
            </div>
          </div>

          {/* 04 · Core Values (Clean Open Grid) */}
          <div
            data-visible={vmvoVisible}
            data-delay="3"
            className="ngwatano-reveal space-y-4 sm:space-y-5"
          >
            <div className="flex items-baseline justify-between gap-2 border-b border-[#CBD5E1] pb-2">
              <h3 className="font-display text-lg sm:text-2xl font-bold text-[#0B111C]">
                04 · Core Values
              </h3>
              <span className="font-mono tabular-nums text-xs font-semibold text-[#5B3D00]">
                {CORE_VALUES.length} Guiding Values
              </span>
            </div>

            <ol className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-4 sm:gap-y-6">
              {CORE_VALUES.map((value, idx) => (
                <li
                  key={value}
                  className="border-t border-[#CBD5E1] hover:border-[#8E6300] pt-3 sm:pt-4 space-y-1 transition-colors duration-200"
                >
                  <div className="flex items-baseline gap-2.5">
                    <span className="font-mono tabular-nums text-xs font-semibold text-[#5B3D00] shrink-0">
                      {String(idx + 1).padStart(2, '0')}
                    </span>
                    <p className="font-display text-base sm:text-lg font-bold text-[#0B111C] leading-snug">
                      {value}
                    </p>
                  </div>
                  {CORE_VALUE_NOTES[value] && (
                    <p className="text-xs text-[#363F4F] leading-relaxed pl-6">
                      {CORE_VALUE_NOTES[value]}
                    </p>
                  )}
                </li>
              ))}
            </ol>
          </div>

          {/* 05 · Objectives (Open Hairline Ledger with Interactive Pillar Filter) */}
          <div
            data-visible={vmvoVisible}
            data-delay="4"
            className="ngwatano-reveal space-y-3 sm:space-y-4"
          >
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 border-b border-[#CBD5E1] pb-3">
              <div className="space-y-0.5">
                <h3 className="font-display text-lg sm:text-2xl font-bold text-[#0B111C]">
                  05 · Objectives
                </h3>
                <p className="text-xs text-[#363F4F]">
                  Filter our {COMMUNITY_OBJECTIVES.length} constitutional objectives by focus pillar.
                </p>
              </div>

              <div
                role="tablist"
                aria-label="Filter objectives by pillar"
                className="flex flex-wrap items-center gap-1.5"
              >
                {OBJECTIVE_FILTER_OPTIONS.map((pillarOption) => {
                  const isSelected = objectivePillarFilter === pillarOption;
                  const count =
                    pillarOption === 'All'
                      ? COMMUNITY_OBJECTIVES.length
                      : COMMUNITY_OBJECTIVES.filter((o) => o.pillar === pillarOption).length;
                  return (
                    <button
                      key={pillarOption}
                      type="button"
                      role="tab"
                      aria-selected={isSelected}
                      onClick={() => setObjectivePillarFilter(pillarOption)}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[36px] rounded-md text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                        isSelected
                          ? 'bg-[#0D1524] text-white'
                          : 'bg-white text-[#0B111C] border border-[#CBD5E1] hover:border-[#0D3456]'
                      }`}
                    >
                      <span>{pillarOption === 'All' ? 'All' : pillarOption}</span>
                      <span
                        className={`font-mono tabular-nums text-[11px] ${
                          isSelected ? 'text-[#F7D154]' : 'text-[#5B3D00]'
                        }`}
                      >
                        {count}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <ol
              key={objectivePillarFilter}
              className="ngwatano-panel-enter divide-y divide-[#CBD5E1] border-b border-[#CBD5E1]"
            >
              {filteredObjectives.map((objective) => (
                <li
                  key={objective.index}
                  className="group py-3.5 sm:py-4 sm:px-2 flex flex-col sm:flex-row sm:items-center justify-between gap-2 sm:gap-5 hover:bg-white/75 transition-colors"
                >
                  <div className="flex items-start gap-3.5 min-w-0">
                    <span className="font-mono tabular-nums text-xs font-semibold text-[#5B3D00] pt-1 shrink-0">
                      {objective.index}
                    </span>
                    <div className="space-y-0.5 min-w-0">
                      <p className="text-sm sm:text-base font-semibold text-[#0B111C] leading-snug">
                        {objective.text}
                      </p>
                      <p className="font-mono text-[11px] font-medium uppercase tracking-[0.06em] text-[#454E5E]">
                        {objective.pillar} Pillar
                      </p>
                    </div>
                  </div>

                  <Link
                    to={objective.actionTo}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0D3456] hover:text-[#0B111C] whitespace-nowrap shrink-0 pl-7 sm:pl-0 transition-colors"
                  >
                    <span>{objective.actionLabel}</span>
                    <ArrowRight className="w-3.5 h-3.5 shrink-0 transition-transform duration-200 ease-out group-hover:translate-x-0.5" />
                  </Link>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      {/* 4. Kilifi Welfare Charter & Solidarity Foundations (Continuous + Semi-Fixed Submenu on Mobile, Sticky Split on Desktop) */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 py-5 lg:py-14">
        {/* Mobile Continuous Welfare Foundations + Filling-Tube Submenu */}
        <div ref={rootsMobileSpy.groupRef} className="lg:hidden">
          <div className="space-y-1 mb-2.5">
            <p className="text-xs font-semibold text-[#5B3D00]">How We Stand Together</p>
            <h2 className="font-display text-xl sm:text-2xl font-bold text-[#0B111C] [text-wrap:balance]">
              How We Help Families
            </h2>
            <p className="text-xs text-[#1F2735] leading-relaxed">
              Before any election, Ngwatano is a family safety net for households,
              traders, and students living across Kilifi County.
            </p>
          </div>

          <MobileSectionSubmenu
            sticky
            surface="cream"
            ariaLabel="Select welfare foundation"
            items={WELFARE_FOUNDATIONS.map((item) => ({
              id: item.index,
              label:
                item.index === '01'
                  ? 'Solidarity'
                  : item.index === '02'
                  ? 'Chamas'
                  : item.index === '03'
                  ? 'Bursaries'
                  : 'Neighbors',
            }))}
            activeIndex={rootsMobileSpy.activeIndex}
            subscribeProgress={rootsMobileSpy.subscribeProgress}
            onMeasureTabs={rootsMobileSpy.setTabRanges}
            onSelect={rootsMobileSpy.jumpToSection}
          />

          <div className="mt-3 border-t border-[#CBD5E1] divide-y divide-[#CBD5E1]">
            {WELFARE_FOUNDATIONS.map((item, idx) => {
              const isActive = rootsMobileSpy.activeIndex === idx;
              return (
                <article
                  key={item.index}
                  ref={rootsMobileSpy.getItemRef(idx)}
                  className={`py-4 flex flex-col justify-between gap-1.5 transition-colors duration-150 ${
                    isActive
                      ? 'bg-[#EEF2F6]/60 px-3 rounded'
                      : 'px-1'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <span
                      aria-hidden="true"
                      className={`h-[2px] w-5 transition-colors duration-200 ${
                        isActive ? 'bg-[#8E6300]' : 'bg-[#5E697B]'
                      }`}
                    />
                    <span className="font-mono tabular-nums text-xs font-semibold text-[#5B3D00]">
                      {item.index}
                    </span>
                  </div>
                  <h3 className="font-display text-lg font-bold text-[#0B111C] leading-snug">
                    {item.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-[#1F2735] leading-relaxed">
                    {item.description}
                  </p>
                </article>
              );
            })}
          </div>
        </div>

        {/* Desktop Sticky Split Layout */}
        <div className="hidden lg:grid lg:grid-cols-12 gap-12 items-start">
          <div
            ref={rootsStickyRef}
            className={`lg:col-span-5 space-y-5 ${
              canRootsStick ? 'lg:sticky lg:top-24' : ''
            }`}
          >
            <div className="space-y-2.5">
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="font-semibold text-[#5B3D00]">
                  How We Stand Together
                </span>
                <span className="font-mono tabular-nums text-[#363F4F]">
                  {String(rootsScroll.activeIndex + 1).padStart(2, '0')} /{' '}
                  {String(WELFARE_FOUNDATIONS.length).padStart(2, '0')}
                </span>
              </div>
              <h2 className="font-display text-3xl font-bold text-[#0B111C] [text-wrap:balance]">
                How We Help Families
              </h2>
              <p className="text-base text-[#1F2735] leading-relaxed">
                Before any election, Ngwatano is a family safety net for households,
                traders, and students living across Kilifi County.
              </p>
            </div>

            <nav
              aria-label="Jump to welfare foundation"
              className="relative pl-5 py-1"
            >
              <span
                aria-hidden="true"
                className="absolute left-[5px] top-2 bottom-2 w-[2px] bg-[#CBD5E1]"
              />
              <div
                ref={rootsScroll.filamentRef}
                data-axis="y"
                aria-hidden="true"
                className="absolute left-[5px] top-2 bottom-2 w-[2px] bg-[#8E6300] origin-top will-change-transform"
                style={{ transform: 'scaleY(0.25)' }}
              />
              <ol className="space-y-2.5">
                {WELFARE_FOUNDATIONS.map((item, idx) => {
                  const isActive = rootsScroll.activeIndex === idx;
                  return (
                    <li key={item.index}>
                      <button
                        type="button"
                        onClick={() => rootsScroll.scrollToStep(idx)}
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
                          {item.index}
                        </span>
                        <span className="truncate">{item.title}</span>
                      </button>
                    </li>
                  );
                })}
              </ol>
            </nav>
          </div>

          <div
            ref={rootsScroll.containerRef}
            className="lg:col-span-7 border-y border-[#CBD5E1] divide-y divide-[#CBD5E1]"
          >
            {WELFARE_FOUNDATIONS.map((item, idx) => {
              const isFocal = rootsScroll.activeIndex === idx;
              return (
                <article
                  key={item.index}
                  ref={(el) => {
                    rootsScroll.itemRefs.current[idx] = el;
                  }}
                  className={`py-8 px-4 transition-[opacity,background-color] duration-300 ease-out ${
                    isFocal
                      ? 'bg-white opacity-100'
                      : 'bg-transparent opacity-100'
                  }`}
                >
                  <div
                    className={`space-y-2 transition-transform duration-300 ease-out ${
                      isFocal ? 'translate-x-1' : ''
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <span
                        aria-hidden="true"
                        className={`h-[2px] w-7 transition-colors duration-300 ${
                          isFocal ? 'bg-[#8E6300]' : 'bg-[#5E697B]'
                        }`}
                      />
                      <span className="font-mono tabular-nums text-xs font-semibold text-[#5B3D00]">
                        {item.index}
                      </span>
                    </div>
                    <h3 className="font-display text-xl font-bold text-[#0B111C]">
                      {item.title}
                    </h3>
                    <p className="text-base text-[#1F2735] leading-relaxed max-w-prose">
                      {item.description}
                    </p>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* 5. How Ngwatano Works */}
      <section className="bg-white border-y border-[#CBD5E1]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-5 lg:py-14">
          <div className="max-w-2xl space-y-1 sm:space-y-2 mb-3.5 sm:mb-10">
            <h2 className="font-display text-xl sm:text-3xl font-bold text-[#0B111C]">
              How Local Groups Work
            </h2>
            <p className="text-xs sm:text-base text-[#1F2735] leading-relaxed">
              Every ward group connects everyday family needs with clear community action.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 sm:gap-6 lg:gap-8">
            {HOW_IT_WORKS.map((stage) => (
              <div
                key={stage.step}
                className="border-t border-[#CBD5E1] pt-2.5 sm:pt-5 space-y-1 sm:space-y-2"
              >
                <span className="font-mono tabular-nums text-xs font-semibold text-[#5B3D00] block">
                  {stage.step}
                </span>
                <h3 className="font-display text-base sm:text-lg font-bold text-[#0B111C]">
                  {stage.title}
                </h3>
                <p className="text-xs sm:text-sm text-[#1F2735] leading-relaxed">
                  {stage.detail}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 6. Leadership Committee & Ward Coordination Directory */}
      {committee.length > 0 && (
      <section className="max-w-6xl mx-auto px-4 sm:px-6 py-5 lg:py-14">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-1.5 sm:gap-4 mb-3.5 sm:mb-6">
          <div className="space-y-0.5 sm:space-y-1">
            <h2 className="font-display text-xl sm:text-3xl font-bold text-[#0B111C]">
              Local Coordinators
            </h2>
            <p className="text-xs sm:text-sm text-[#1F2735] max-w-2xl">
              Officials and ward coordinators serving families across Kilifi.
            </p>
          </div>
        </div>

        {/* Filter & Search Bar */}
        <div className="mb-3.5 sm:mb-6 flex flex-col lg:flex-row lg:items-center justify-between gap-2.5 sm:gap-3">
          <div
            ref={committeeTablistRef}
            role="tablist"
            aria-label="Filter committee by leadership category"
            className="flex sm:flex-wrap items-center gap-1 sm:gap-1.5 p-1 bg-[#EEF2F6] rounded-lg w-full lg:w-fit overflow-x-auto no-scrollbar"
          >
            <button
              type="button"
              role="tab"
              aria-selected={categoryFilter === 'All'}
              onClick={() => setCategoryFilter('All')}
              className={`px-3 sm:px-3.5 py-2 min-h-[40px] rounded-md text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
                categoryFilter === 'All'
                  ? 'bg-[#0D1524] text-[#F7D154]'
                  : 'text-[#1F2735] hover:text-[#0B111C]'
              }`}
            >
              <span className="sm:hidden">All ({committee.length})</span>
              <span className="hidden sm:inline">All Leaders ({committee.length})</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={categoryFilter === 'Executive'}
              onClick={() => setCategoryFilter('Executive')}
              className={`px-3 sm:px-3.5 py-2 min-h-[40px] rounded-md text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
                categoryFilter === 'Executive'
                  ? 'bg-[#0D1524] text-[#F7D154]'
                  : 'text-[#1F2735] hover:text-[#0B111C]'
              }`}
            >
              <span className="sm:hidden">Executive ({executiveCount})</span>
              <span className="hidden sm:inline">Executive Committee ({executiveCount})</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={categoryFilter === 'Constituency & Ward Coordinators'}
              onClick={() => setCategoryFilter('Constituency & Ward Coordinators')}
              className={`px-3 sm:px-3.5 py-2 min-h-[40px] rounded-md text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
                categoryFilter === 'Constituency & Ward Coordinators'
                  ? 'bg-[#0D1524] text-[#F7D154]'
                  : 'text-[#1F2735] hover:text-[#0B111C]'
              }`}
            >
              <span className="sm:hidden">Coordinators ({coordinatorCount})</span>
              <span className="hidden sm:inline">Constituency &amp; Ward Coordinators ({coordinatorCount})</span>
            </button>
          </div>

          <div className="relative w-full lg:w-72">
            <label htmlFor="committee-search" className="sr-only">
              Search committee by name, role, or constituency
            </label>
            <Search className="w-4 h-4 text-[#363F4F] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              id="committee-search"
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Filter name, role, or area..."
              className="w-full pl-9 pr-3 py-2 min-h-[42px] sm:min-h-[40px] rounded-lg border border-[#5E697B] bg-white text-base sm:text-sm text-[#0B111C] placeholder:text-[#454E5E] focus:border-[#0B111C]"
            />
          </div>
        </div>

        <div key={categoryFilter} className="ngwatano-panel-enter">
          {filteredCommittee.length === 0 ? (
            <div className="bg-white border border-[#CBD5E1] rounded-lg p-8 text-center space-y-3 text-sm text-[#1F2735]">
              <p>No committee members match your current filter.</p>
              {(categoryFilter !== 'All' || searchQuery.trim().length > 0) && (
                <button
                  type="button"
                  onClick={() => {
                    setCategoryFilter('All');
                    setSearchQuery('');
                  }}
                  className="inline-flex items-center justify-center px-4 py-2 min-h-[40px] rounded-md border border-[#5E697B] bg-[#F8FAFC] text-xs font-semibold text-[#0B111C] hover:border-[#8E6300] transition-colors"
                >
                  Reset filters
                </button>
              )}
            </div>
          ) : (
            <div className="space-y-6 sm:space-y-10">
              {(categoryFilter === 'All'
                ? ([
                    'Executive',
                    'Constituency & Ward Coordinators',
                  ] as CommitteeMember['category'][])
                : [categoryFilter]
              ).map((groupCategory) => {
                const groupItems = filteredCommittee.filter(
                  (m) => m.category === groupCategory
                );
                if (groupItems.length === 0) return null;
                return (
                  <div key={groupCategory} className="space-y-3 sm:space-y-4">
                    <div className="flex items-baseline justify-between border-b border-[#CBD5E1] pb-2">
                      <h3 className="font-display text-lg sm:text-xl font-bold text-[#0B111C]">
                        {groupCategory === 'Executive'
                          ? 'Executive Committee'
                          : 'Constituency & Ward Coordinators'}
                      </h3>
                      <span className="font-mono tabular-nums text-xs font-semibold text-[#363F4F]">
                        {groupItems.length}{' '}
                        {groupItems.length === 1 ? 'leader' : 'leaders'}
                      </span>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8">
                      {groupItems.map((member) => (
                        <article
                          key={member.id}
                          className="border-t border-[#CBD5E1] pt-4 flex flex-col justify-between space-y-3"
                        >
                          <div className="space-y-1.5 sm:space-y-2">
                            <div className="flex flex-wrap items-center gap-1.5 sm:gap-2 text-xs">
                              <span
                                className={
                                  member.category === 'Executive'
                                    ? 'font-semibold text-[#5B3D00]'
                                    : 'font-semibold text-[#0D3456]'
                                }
                              >
                                {member.category === 'Executive'
                                  ? 'Executive Committee'
                                  : 'Area Coordinator'}
                              </span>
                              <span aria-hidden="true" className="text-[#5E697B]">
                                ·
                              </span>
                              <span className="font-medium text-[#1F2735]">
                                {member.chapter}
                              </span>
                            </div>

                            <div>
                              <p className="text-xs font-semibold tracking-wide text-[#0D3456]">
                                {member.role}
                              </p>
                              <h4 className="font-display text-base sm:text-lg font-bold text-[#0B111C] mt-0.5">
                                {member.name}
                              </h4>
                            </div>

                            <p className="text-xs sm:text-sm text-[#1F2735] leading-relaxed">
                              {member.responsibility}
                            </p>
                          </div>

                          {member.contact && (
                            <div className="pt-2 border-t border-[#CBD5E1]/70 flex items-center gap-2 text-xs font-mono tabular-nums text-[#1F2735]">
                              <Phone className="w-3.5 h-3.5 text-[#0D3456] shrink-0" />
                              <span>{member.contact}</span>
                            </div>
                          )}
                        </article>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </section>
      )}

      {/* 7. Handover & Governance Transparency Accordion */}
      <section className="bg-white border-y border-[#CBD5E1]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-5 lg:py-14 grid grid-cols-1 lg:grid-cols-12 gap-3.5 lg:gap-8 items-start">
          <div className="lg:col-span-5 space-y-1.5 sm:space-y-2">
            <h2 className="font-display text-xl sm:text-3xl font-bold text-[#0B111C]">
              How We Run Things
            </h2>
            <p className="text-xs sm:text-sm text-[#1F2735] leading-relaxed">
              Simple rules that keep community records, candidate listings, and
              support open for everyone.
            </p>
          </div>

          <div className="lg:col-span-7 border-y border-[#CBD5E1] divide-y divide-[#CBD5E1]">
            {CHARTER_GUIDELINES.map((item) => {
              const isOpen = openGuidelineId === item.id;
              return (
                <div key={item.id}>
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() =>
                      setOpenGuidelineId(isOpen ? '' : item.id)
                    }
                    className="group w-full py-3.5 sm:py-4 px-1 text-left flex items-center justify-between gap-4 transition-colors min-h-[48px]"
                  >
                    <span className="font-display text-sm sm:text-base font-bold text-[#0B111C] group-hover:text-[#0D3456] transition-colors">
                      {item.title}
                    </span>
                    <ChevronDown
                      className={`w-4 h-4 text-[#1F2735] group-hover:text-[#0B111C] shrink-0 transition-transform duration-200 ease-out ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                  <div
                    className="ngwatano-accordion-body"
                    data-open={isOpen}
                    aria-hidden={!isOpen}
                  >
                    <div className="ngwatano-accordion-inner">
                      <div className="px-1 pb-4 pt-1 text-sm text-[#1F2735] leading-relaxed">
                        {item.content}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 8. Community Heritage & Mobilization Gallery + Action Bar */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 py-5 lg:py-14 space-y-5 sm:space-y-12">
        <div ref={galleryRef}>
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 mb-3.5 sm:mb-8">
            <div className="max-w-2xl space-y-0.5 sm:space-y-1">
              <h2 className="font-display text-xl sm:text-3xl font-bold text-[#0B111C]">
                Community Photos
              </h2>
              <p className="text-xs sm:text-sm text-[#1F2735]">
                Photos from ward visits and Ngwatano gatherings in Kilifi.
              </p>
            </div>
            <Link
              to="/gallery"
              className="inline-flex items-center gap-1.5 min-h-[36px] text-xs sm:text-sm font-semibold text-[#0D3456] hover:text-[#0B111C] whitespace-nowrap shrink-0"
            >
              <span>Open Gallery &amp; Videos</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8 mb-6 sm:mb-10">
            {[
              COMMUNITY_PHOTOS[0],
              CEREMONY_INSTALLATION_PHOTOS[5],
              CEREMONY_INSTALLATION_PHOTOS[6],
              CEREMONY_INSTALLATION_PHOTOS[11],
            ]
              .filter(Boolean)
              .map((photo, idx) => (
                <figure
                  key={photo.id}
                  data-visible={galleryVisible}
                  style={{ transitionDelay: `${idx * 70}ms` }}
                  className="ngwatano-reveal space-y-2.5"
                >
                  <div className="rounded-md overflow-hidden bg-[#EEF2F6]">
                    <picture>
                      <source
                        srcSet={photo.webpSrcSet ?? photo.src}
                        sizes="(max-width: 767px) calc(100vw - 2rem), 540px"
                        type="image/webp"
                      />
                      <img
                        src={photo.fallbackSrc}
                        alt={photo.alt}
                        width={photo.width}
                        height={photo.height}
                        loading="lazy"
                        referrerPolicy="no-referrer"
                        decoding="async"
                        data-visible={galleryVisible}
                        style={{ objectPosition: photo.objectPosition ?? 'center' }}
                        className="ngwatano-media-settle w-full aspect-[3/2] object-cover"
                      />
                    </picture>
                  </div>
                  <figcaption className="text-xs sm:text-sm text-[#1F2735]">
                    {photo.ceremonyMoment ? (
                      <span className="block font-sans text-[10px] font-semibold uppercase tracking-[0.14em] text-[#5B3D00] mb-0.5">
                        {photo.ceremonyMoment}
                      </span>
                    ) : null}
                    <strong className="font-semibold text-[#0B111C] block mb-0.5">
                      {photo.title}
                    </strong>
                    {photo.caption}
                  </figcaption>
                </figure>
              ))}
          </div>

          <div className="flex overflow-x-auto snap-x snap-mandatory gap-4 pb-2 -mx-4 px-4 md:mx-0 md:px-0 md:grid md:grid-cols-2 md:max-w-3xl md:gap-7 no-scrollbar">
            <figure
              data-visible={galleryVisible}
              className="ngwatano-reveal w-[72vw] max-w-[280px] shrink-0 snap-start md:w-auto md:max-w-none space-y-2"
            >
              <div className="rounded-md overflow-hidden bg-[#EEF2F6]">
                <picture>
                  <source
                    srcSet="/images/cap-480.webp 480w, /images/cap.webp 900w"
                    sizes="(max-width: 767px) 72vw, 360px"
                    type="image/webp"
                  />
                  <img
                    src="/images/cap.jpeg"
                    alt="White Ngwatano cap printed with the community handshake emblem"
                    width={900}
                    height={1200}
                    loading="lazy"
                    referrerPolicy="no-referrer"
                    decoding="async"
                    data-visible={galleryVisible}
                    className="ngwatano-media-settle w-full aspect-[4/5] object-cover object-center"
                  />
                </picture>
              </div>
              <figcaption className="text-xs text-[#1F2735]">
                White Ngwatano cap featuring the community handshake emblem.
              </figcaption>
            </figure>

            <figure
              data-visible={galleryVisible}
              style={{ transitionDelay: '70ms' }}
              className="ngwatano-reveal w-[72vw] max-w-[280px] shrink-0 snap-start md:w-auto md:max-w-none space-y-2"
            >
              <div className="rounded-md overflow-hidden bg-[#EEF2F6] p-2">
                <picture>
                  <source
                    srcSet="/images/installation-480.webp 480w, /images/installation.webp 760w"
                    sizes="(max-width: 767px) 72vw, 360px"
                    type="image/webp"
                  />
                  <img
                    src="/images/installation.jpeg"
                    alt="Installation of the Kamba Spokesperson event poster"
                    width={760}
                    height={1140}
                    loading="lazy"
                    referrerPolicy="no-referrer"
                    decoding="async"
                    data-visible={galleryVisible}
                    className="ngwatano-media-settle w-full aspect-[4/5] object-contain"
                  />
                </picture>
              </div>
              <figcaption className="text-xs text-[#1F2735]">
                Barani Secondary School, Malindi — Spokesperson Installation notice.
              </figcaption>
            </figure>
          </div>
        </div>
      </section>

      {/* Edge-to-Edge Direct CTA Band */}
      <section className="bg-[#0D1524] text-white border-t border-white/10">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 sm:py-12 flex flex-col lg:flex-row lg:items-center justify-between gap-4 sm:gap-6">
          <div className="space-y-1 sm:space-y-2 max-w-xl">
            <p className="text-xs font-semibold tracking-[0.06em] text-[#F7D154]">
              {OFFICIAL_TAGLINE}
            </p>
            <h2 className="font-display text-xl sm:text-3xl font-bold text-white">
              Get Involved with Ngwatano
            </h2>
            <p className="text-xs sm:text-base text-[#E2E8F0]">
              Sign up with your ward chapter, meet Kilifi County aspirants, or watch
              recordings on our YouTube channel.
            </p>
          </div>
          <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-stretch sm:items-center gap-2.5 sm:gap-3 shrink-0">
            <Link
              to="/join"
              className="col-span-2 sm:col-span-1 inline-flex items-center justify-center px-5 py-2.5 sm:py-3 min-h-[44px] rounded-md bg-[#E2AD24] text-[#0B111C] text-xs sm:text-sm font-bold hover:bg-[#F0C042] transition-colors whitespace-nowrap"
            >
              Join Ngwatano
            </Link>
            <Link
              to="/aspirants"
              className="inline-flex items-center justify-center px-4 py-2.5 sm:py-3 min-h-[44px] rounded-md border border-white/55 text-[#F8FAFC] text-xs sm:text-sm font-semibold hover:bg-white/10 transition-colors whitespace-nowrap"
            >
              Browse Aspirants
            </Link>
            <a
              href={NGWATANO_YOUTUBE_CHANNEL.url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 sm:py-3 min-h-[44px] rounded-md border border-white/55 text-[#F8FAFC] text-xs sm:text-sm font-semibold hover:bg-white/10 transition-colors whitespace-nowrap"
            >
              <YouTubeIcon className="w-4 h-4 shrink-0" />
              <span>YouTube</span>
              <ExternalLink className="w-3 h-3 shrink-0" />
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}
