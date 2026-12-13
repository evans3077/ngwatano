import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  ChevronDown,
  GraduationCap,
  Handshake,
  HeartHandshake,
  Phone,
  Search,
  ShieldCheck,
  Store,
} from 'lucide-react';
import { NgwatanoLogo } from '../components/NgwatanoLogo';
import { loadDatabase } from '../services/storageService';
import type { CommitteeMember } from '../types/ngwatano';

type CommitteeFilter = 'All' | CommitteeMember['category'];

const WELFARE_FOUNDATIONS = [
  {
    index: '01',
    icon: HeartHandshake,
    title: 'Standing Together in Hard Times',
    description:
      'Ward chapters organize quick benevolence collections and hospital or bereavement visits when a household in Kilifi faces an emergency.',
  },
  {
    index: '02',
    icon: Store,
    title: 'Traders, Youth & Women Chamas',
    description:
      'Connecting market women groups, table-banking chamas, and bodaboda welfare SACCOs from Mariakani to Malindi and Magarini.',
  },
  {
    index: '03',
    icon: GraduationCap,
    title: 'Bursaries & Student Support',
    description:
      'Sharing verified county and NG-CDF bursary deadlines early and mentoring secondary and college youth across the county.',
  },
  {
    index: '04',
    icon: Handshake,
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
  const [committee, setCommittee] = useState<CommitteeMember[]>([]);
  const [categoryFilter, setCategoryFilter] = useState<CommitteeFilter>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [openGuidelineId, setOpenGuidelineId] = useState<string>('conduct');

  useEffect(() => {
    const syncCommittee = () => {
      setCommittee(loadDatabase().committee);
    };
    syncCommittee();
    window.addEventListener('ngwatano-db-updated', syncCommittee);
    return () => window.removeEventListener('ngwatano-db-updated', syncCommittee);
  }, []);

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

  return (
    <div className="bg-[#F8F6F1]">
      {/* 1. Institutional Identity Header */}
      <section className="bg-gradient-to-b from-[#0B1220] to-[#10192D] text-white border-b border-white/10">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-12 lg:py-16 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7 space-y-5">
            <h1 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold text-white leading-[1.1] [text-wrap:balance]">
              Rooted in Welfare. Active in All 7 Kilifi Constituencies.
            </h1>
            <p className="text-base text-slate-300 leading-relaxed max-w-2xl">
              The Kilifi Kamba Community (&ldquo;Ngwatano&rdquo;) brings together Akamba
              families, traders, bodaboda riders, youth, and elders across 35 wards—looking
              out for one another at home and speaking clearly on county leadership.
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Link
                to="/join"
                className="inline-flex items-center gap-2 px-5 py-3 min-h-[44px] rounded-lg bg-[#C69722] text-[#0B1220] text-sm font-bold hover:bg-[#AD8218] transition-colors whitespace-nowrap"
              >
                <span>Join Ngwatano</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/aspirants"
                className="inline-flex items-center justify-center px-5 py-3 min-h-[44px] rounded-lg border border-white/25 text-white text-sm font-semibold hover:bg-white/10 transition-colors whitespace-nowrap"
              >
                Browse Aspirants
              </Link>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="rounded-xl overflow-hidden border border-white/15 bg-[#10192D] p-5 space-y-4">
              <div className="bg-white text-[#0B1220] rounded-lg p-6 flex items-center justify-center">
                <NgwatanoLogo
                  variant="full"
                  className="w-full max-w-[260px] h-auto text-[#0B1220]"
                />
              </div>
              <div className="pt-3 border-t border-white/10 grid grid-cols-3 gap-3 text-center">
                <div>
                  <p className="font-mono tabular-nums text-lg font-bold text-[#E3B84F]">
                    7
                  </p>
                  <p className="text-[11px] text-slate-300">Constituencies</p>
                </div>
                <div>
                  <p className="font-mono tabular-nums text-lg font-bold text-[#E3B84F]">
                    35
                  </p>
                  <p className="text-[11px] text-slate-300">Kilifi Wards</p>
                </div>
                <div>
                  <p className="font-mono tabular-nums text-lg font-bold text-[#E3B84F]">
                    {committee.length}
                  </p>
                  <p className="text-[11px] text-slate-300">Committee Leads</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Kilifi Welfare Charter & Solidarity Foundations */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 py-14">
        <div className="max-w-2xl space-y-2 mb-10">
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#0B1220]">
            Our Welfare Roots
          </h2>
          <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
            Before any election cycle, Ngwatano is a neighborhood safety net for
            families, small businesses, and students living across Kilifi County.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-10 gap-y-8">
          {WELFARE_FOUNDATIONS.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.index}
                className="border-t border-[#E2DDD2] pt-5 flex items-start gap-4"
              >
                <Icon className="w-5 h-5 text-[#1E3A5F] shrink-0 mt-1" />
                <div className="space-y-1.5">
                  <div className="flex items-baseline gap-2.5">
                    <span className="font-mono tabular-nums text-xs font-semibold text-[#8C660D]">
                      {item.index}
                    </span>
                    <h3 className="font-display text-lg font-bold text-[#0B1220]">
                      {item.title}
                    </h3>
                  </div>
                  <p className="text-sm text-slate-600 leading-relaxed">
                    {item.description}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 3. How Ngwatano Works */}
      <section className="bg-white border-y border-[#E2DDD2]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-14">
          <div className="max-w-2xl space-y-2 mb-10">
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#0B1220]">
              How Chapters Work
            </h2>
            <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
              Every ward chapter links everyday family concerns with organized civic
              dialogue.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {HOW_IT_WORKS.map((stage) => (
              <div
                key={stage.step}
                className="border-t border-[#E2DDD2] pt-5 space-y-2.5"
              >
                <span className="font-mono tabular-nums text-xs font-semibold text-[#8C660D] block">
                  {stage.step}
                </span>
                <h3 className="font-display text-lg font-bold text-[#0B1220]">
                  {stage.title}
                </h3>
                <p className="text-sm text-slate-600 leading-relaxed">
                  {stage.detail}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 4. Leadership Committee & Ward Coordination Directory */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 py-14">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
          <div className="space-y-1.5">
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#0B1220]">
              Committee &amp; Ward Coordinators
            </h2>
            <p className="text-sm text-slate-600 max-w-2xl">
              Executive officials and constituency coordinators serving our Kilifi
              chapters.
            </p>
          </div>
          <Link
            to="/admin"
            className="inline-flex items-center min-h-[44px] sm:min-h-0 text-xs font-semibold text-[#1E3A5F] hover:text-[#0B1220] whitespace-nowrap"
          >
            Edit Committee in Admin &rarr;
          </Link>
        </div>

        {/* Filter & Search Bar */}
        <div className="bg-white border border-[#E2DDD2] rounded-xl p-3.5 sm:p-4 mb-6 flex flex-col lg:flex-row lg:items-center justify-between gap-3.5">
          <div
            role="tablist"
            aria-label="Filter committee by leadership category"
            className="flex flex-wrap items-center gap-1.5 p-1 bg-[#F2EFE9] rounded-lg w-full lg:w-fit"
          >
            <button
              type="button"
              role="tab"
              aria-selected={categoryFilter === 'All'}
              onClick={() => setCategoryFilter('All')}
              className={`px-3 sm:px-3.5 py-2 min-h-[44px] sm:min-h-[40px] rounded-md text-xs font-semibold transition-colors ${
                categoryFilter === 'All'
                  ? 'bg-[#0B1220] text-[#E3B84F]'
                  : 'text-slate-700 hover:text-[#0B1220]'
              }`}
            >
              All Leaders ({committee.length})
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={categoryFilter === 'Executive'}
              onClick={() => setCategoryFilter('Executive')}
              className={`px-3 sm:px-3.5 py-2 min-h-[44px] sm:min-h-[40px] rounded-md text-xs font-semibold transition-colors ${
                categoryFilter === 'Executive'
                  ? 'bg-[#0B1220] text-[#E3B84F]'
                  : 'text-slate-700 hover:text-[#0B1220]'
              }`}
            >
              Executive Committee ({executiveCount})
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={categoryFilter === 'Constituency & Ward Coordinators'}
              onClick={() => setCategoryFilter('Constituency & Ward Coordinators')}
              className={`px-3 sm:px-3.5 py-2 min-h-[44px] sm:min-h-[40px] rounded-md text-xs font-semibold text-left sm:text-center transition-colors ${
                categoryFilter === 'Constituency & Ward Coordinators'
                  ? 'bg-[#0B1220] text-[#E3B84F]'
                  : 'text-slate-700 hover:text-[#0B1220]'
              }`}
            >
              Constituency &amp; Ward Coordinators ({coordinatorCount})
            </button>
          </div>

          <div className="relative w-full lg:w-72">
            <label htmlFor="committee-search" className="sr-only">
              Search committee by name, role, or constituency
            </label>
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              id="committee-search"
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Filter name, role, or area..."
              className="w-full pl-9 pr-3 py-2 min-h-[44px] sm:min-h-[40px] rounded-lg border border-[#D5CFC2] text-base sm:text-sm text-[#0B1220] focus:outline-none focus:ring-2 focus:ring-[#C69722] focus:border-[#0B1220]"
            />
          </div>
        </div>

        <div key={categoryFilter} className="ngwatano-panel-enter">
          {filteredCommittee.length === 0 ? (
            <div className="bg-white border border-[#E2DDD2] rounded-xl p-8 text-center text-sm text-slate-600">
              No committee members match your current filter.
            </div>
          ) : (
            <div className="space-y-10">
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
                <div key={groupCategory} className="space-y-4">
                  <div className="flex items-baseline justify-between border-b border-[#E2DDD2] pb-2.5">
                    <h3 className="font-display text-lg sm:text-xl font-bold text-[#0B1220]">
                      {groupCategory === 'Executive'
                        ? 'Executive Committee'
                        : 'Constituency & Ward Coordinators'}
                    </h3>
                    <span className="font-mono tabular-nums text-xs font-semibold text-slate-500">
                      {groupItems.length}{' '}
                      {groupItems.length === 1 ? 'leader' : 'leaders'}
                    </span>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {groupItems.map((member) => (
                      <article
                        key={member.id}
                        className="bg-white border border-[#E2DDD2] rounded-xl p-6 flex flex-col justify-between space-y-4"
                      >
                        <div className="space-y-2.5">
                          <div className="flex flex-wrap items-center gap-2 text-xs">
                            <span
                              className={
                                member.category === 'Executive'
                                  ? 'font-semibold text-[#8C660D]'
                                  : 'font-semibold text-[#1E3A5F]'
                              }
                            >
                              {member.category === 'Executive'
                                ? 'Executive Committee'
                                : 'Area Coordinator'}
                            </span>
                            <span aria-hidden="true" className="text-slate-300">
                              ·
                            </span>
                            <span className="font-medium text-slate-600">
                              {member.chapter}
                            </span>
                          </div>

                          <div>
                            <p className="text-xs font-semibold tracking-wide text-[#1E3A5F]">
                              {member.role}
                            </p>
                            <h4 className="font-display text-lg font-bold text-[#0B1220] mt-0.5">
                              {member.name}
                            </h4>
                          </div>

                          <p className="text-sm text-slate-600 leading-relaxed">
                            {member.responsibility}
                          </p>
                        </div>

                        {member.contact && (
                          <div className="pt-3 border-t border-[#F2EFE9] flex items-center gap-2 text-xs font-mono tabular-nums text-slate-700">
                            <Phone className="w-3.5 h-3.5 text-[#1E3A5F] shrink-0" />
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

      {/* 5. Handover & Governance Transparency Accordion */}
      <section className="bg-white border-y border-[#E2DDD2]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-14 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-5 space-y-3">
            <div className="w-10 h-10 rounded-lg bg-[#F2EFE9] border border-[#E2DDD2] text-[#1E3A5F] flex items-center justify-center">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#0B1220]">
              Charter &amp; Handover Notes
            </h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              Practical guidelines that keep chapter funds, candidate listings, and
              community records clear for members and incoming officials.
            </p>
          </div>

          <div className="lg:col-span-7 space-y-3">
            {CHARTER_GUIDELINES.map((item) => {
              const isOpen = openGuidelineId === item.id;
              return (
                <div
                  key={item.id}
                  className="border border-[#E2DDD2] rounded-xl bg-[#F8F6F1] overflow-hidden"
                >
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() =>
                      setOpenGuidelineId(isOpen ? '' : item.id)
                    }
                    className="w-full px-5 py-4 text-left flex items-center justify-between gap-4 hover:bg-white transition-colors min-h-[52px]"
                  >
                    <span className="font-display text-base font-bold text-[#0B1220]">
                      {item.title}
                    </span>
                    <ChevronDown
                      className={`w-4 h-4 text-slate-600 shrink-0 transition-transform duration-200 ease-out ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <div className="ngwatano-panel-enter px-5 pb-5 pt-2 text-sm text-slate-700 leading-relaxed border-t border-[#E2DDD2] bg-white">
                      {item.content}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 6. Community Heritage & Mobilization Gallery + Action Bar */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 py-14 space-y-12">
        <div>
          <div className="max-w-2xl space-y-1.5 mb-8">
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#0B1220]">
              Outreach &amp; Ceremonies
            </h2>
            <p className="text-sm text-slate-600">
              Snapshots from ward outreach and official Ngwatano gatherings in Kilifi.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <figure className="bg-white border border-[#E2DDD2] rounded-xl overflow-hidden">
              <img
                src="/images/cap.jpeg"
                alt="Official Ngwatano handshake emblem cap"
                referrerPolicy="no-referrer"
                className="w-full aspect-[4/3] object-cover"
              />
              <figcaption className="p-4 text-xs text-slate-600">
                Ngwatano cap featuring the monochrome handshake crest.
              </figcaption>
            </figure>

            <figure className="bg-white border border-[#E2DDD2] rounded-xl overflow-hidden">
              <img
                src="/images/cap 2.jpeg"
                alt="Close-up of Ngwatano embroidered cap"
                referrerPolicy="no-referrer"
                className="w-full aspect-[4/3] object-cover"
              />
              <figcaption className="p-4 text-xs text-slate-600">
                Outreach apparel worn during Kilifi ward barazas.
              </figcaption>
            </figure>

            <figure className="bg-white border border-[#E2DDD2] rounded-xl overflow-hidden">
              <img
                src="/images/installation.jpeg"
                alt="Installation of the Kamba Spokesperson poster"
                referrerPolicy="no-referrer"
                className="w-full aspect-[4/3] object-cover object-top"
              />
              <figcaption className="p-4 text-xs text-slate-600">
                Barani Secondary School, Malindi — Spokesperson Installation notice.
              </figcaption>
            </figure>
          </div>
        </div>

        {/* Direct CTA Banner */}
        <div className="bg-[#0B1220] text-white rounded-2xl p-6 sm:p-10 border border-[#C69722]/40 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2 max-w-xl">
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-white">
              Get Involved with Ngwatano
            </h2>
            <p className="text-sm sm:text-base text-slate-300">
              Sign up with your ward chapter, meet Kilifi County aspirants, or check
              this month&rsquo;s baraza dates.
            </p>
          </div>
          <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-3 shrink-0">
            <Link
              to="/join"
              className="inline-flex items-center justify-center px-5 py-3 min-h-[44px] rounded-lg bg-[#C69722] text-[#0B1220] text-sm font-bold hover:bg-[#AD8218] transition-colors whitespace-nowrap"
            >
              Join Ngwatano
            </Link>
            <Link
              to="/aspirants"
              className="inline-flex items-center justify-center px-5 py-3 min-h-[44px] rounded-lg border border-white/25 text-white text-sm font-semibold hover:bg-white/10 transition-colors whitespace-nowrap"
            >
              Browse Aspirants
            </Link>
            <Link
              to="/events"
              className="inline-flex items-center justify-center px-5 py-3 min-h-[44px] rounded-lg border border-white/25 text-white text-sm font-semibold hover:bg-white/10 transition-colors whitespace-nowrap"
            >
              Upcoming Barazas
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
