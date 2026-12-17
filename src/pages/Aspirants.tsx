import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  ArrowRight,
  LayoutGrid,
  ListTree,
  RotateCcw,
  Table2,
  User,
} from 'lucide-react';
import { AreaWardFinder } from '../components/AreaWardFinder';
import { AspirantCard } from '../components/AspirantCard';
import { MobileSectionSubmenu } from '../components/MobileSectionSubmenu';
import { useNgwatanoData } from '../context/NgwatanoDataContext';
import {
  getAspirantImages,
  resolveOptimizedMediaSrc,
} from '../data/communityMedia';
import { POLICY_DOMAINS, getAspirantPolicyCommitments } from '../data/policyAlignment';
import {
  useHorizontalTabCenter,
  useSplitScrollProgress,
  useStickySafe,
  useStickySectionSpy,
} from '../hooks/useScrollEditorial';
import {
  SEAT_TYPES,
  type AlignmentLevel,
  type PolicyDomainId,
  type SeatType,
} from '../types/ngwatano';
import {
  filterAspirantsList,
  isValidConstituency,
  isValidWardForConstituency,
  type SeatFilter,
} from '../utils/areaNavigation';
import { usePageSeo } from '../utils/seo';

type ViewMode = 'grid' | 'grouped' | 'matrix';

const SEAT_LABELS: Record<SeatType, string> = {
  Governor: 'Governor (Kilifi County)',
  Senator: 'Senator (Kilifi County)',
  'Women Representative': 'Women Representative (Kilifi County)',
  MP: 'Member of Parliament (MP)',
  MCA: 'Ward Representative (MCA)',
};

function plainAlignmentLabel(level: AlignmentLevel): string {
  switch (level) {
    case 'Primary Mandate':
      return 'Main Focus';
    case 'Active Backing':
      return 'Supports This';
    case 'Oversight & Advocacy':
      return 'Follows Up';
  }
}

export function Aspirants() {
  usePageSeo({
    title: 'Candidates Directory — NGWATANO (The Kilifi Kamba Community)',
    description:
      'Browse Kilifi County community candidates by ward, constituency, or seat—Governor, Senator, Women Representative, MP, and MCA—and ask questions.',
    path: '/aspirants',
  });

  const [searchParams, setSearchParams] = useSearchParams();
  const initialSeat = (searchParams.get('seat') as SeatFilter) || 'All';
  const initialConstituency = searchParams.get('constituency') || 'All';
  const initialWard = searchParams.get('ward') || 'All';
  const initialQuery = searchParams.get('q') || '';

  const safeInitialConstituency = isValidConstituency(initialConstituency)
    ? initialConstituency
    : 'All';
  const safeInitialWard = isValidWardForConstituency(
    initialWard,
    safeInitialConstituency
  )
    ? initialWard
    : 'All';

  const { database } = useNgwatanoData();
  const aspirants = useMemo(
    () => database.aspirants.filter((a) => a.endorsedStatus !== 'Archived'),
    [database.aspirants]
  );
  const [selectedSeat, setSelectedSeat] = useState<SeatFilter>(
    initialSeat === 'All' || SEAT_TYPES.includes(initialSeat as SeatType)
      ? initialSeat
      : 'All'
  );
  const [selectedConstituency, setSelectedConstituency] = useState<string>(
    safeInitialConstituency
  );
  const [selectedWard, setSelectedWard] = useState<string>(safeInitialWard);
  const [backedOnly, setBackedOnly] = useState<boolean>(false);
  const [searchQuery, setSearchQuery] = useState<string>(initialQuery);
  const [viewMode, setViewMode] = useState<ViewMode>('grid');
  const [matrixDomain, setMatrixDomain] = useState<PolicyDomainId>('water');
  const [leadImageError, setLeadImageError] = useState(false);

  useEffect(() => {
    const paramSeat = searchParams.get('seat');
    if (paramSeat && SEAT_TYPES.includes(paramSeat as SeatType)) {
      setSelectedSeat(paramSeat as SeatType);
    } else if (!paramSeat) {
      setSelectedSeat('All');
    }

    const paramConstituency = searchParams.get('constituency') || 'All';
    const nextConstituency = isValidConstituency(paramConstituency)
      ? paramConstituency
      : 'All';
    setSelectedConstituency(nextConstituency);

    const paramWard = searchParams.get('ward') || 'All';
    setSelectedWard(
      isValidWardForConstituency(paramWard, nextConstituency)
        ? paramWard
        : 'All'
    );

    const paramQuery = searchParams.get('q');
    setSearchQuery(paramQuery ?? '');
  }, [searchParams]);

  const updateUrlParams = (updates: {
    seat?: SeatFilter;
    constituency?: string;
    ward?: string;
    q?: string;
  }) => {
    const next = new URLSearchParams(searchParams);

    if (updates.seat !== undefined) {
      if (updates.seat === 'All') next.delete('seat');
      else next.set('seat', updates.seat);
    }

    if (updates.constituency !== undefined) {
      if (updates.constituency === 'All') next.delete('constituency');
      else next.set('constituency', updates.constituency);
    }

    if (updates.ward !== undefined) {
      if (updates.ward === 'All') next.delete('ward');
      else next.set('ward', updates.ward);
    }

    if (updates.q !== undefined) {
      if (!updates.q.trim()) next.delete('q');
      else next.set('q', updates.q.trim());
    }

    setSearchParams(next, { replace: true });
  };

  const handleSeatChange = (seat: SeatFilter) => {
    setSelectedSeat(seat);
    updateUrlParams({ seat });
  };

  const handleConstituencyChange = (constituency: string) => {
    setSelectedConstituency(constituency);
    setSelectedWard('All');
    updateUrlParams({ constituency, ward: 'All' });
  };

  const handleWardChange = (ward: string) => {
    setSelectedWard(ward);
    updateUrlParams({ ward });
  };

  const handleSearchChange = (q: string) => {
    setSearchQuery(q);
    if (!q.trim() && searchParams.has('q')) {
      updateUrlParams({ q: '' });
    }
  };

  const handleResetFilters = () => {
    setSelectedSeat('All');
    setSelectedConstituency('All');
    setSelectedWard('All');
    setBackedOnly(false);
    setSearchQuery('');
    setSearchParams({}, { replace: true });
  };

  const filteredAspirants = useMemo(
    () =>
      filterAspirantsList(aspirants, {
        seat: selectedSeat,
        constituency: selectedConstituency,
        ward: selectedWard,
        backedOnly,
        query: searchQuery,
      }),
    [aspirants, selectedSeat, selectedConstituency, selectedWard, backedOnly, searchQuery]
  );

  const groupedBySeat = useMemo(() => {
    return SEAT_TYPES.map((seat) => ({
      seat,
      label: SEAT_LABELS[seat],
      items: filteredAspirants.filter((a) => a.seat === seat),
    })).filter((group) => group.items.length > 0);
  }, [filteredAspirants]);

  const mobileSubmenuSeats = useMemo<SeatFilter[]>(() => {
    if (selectedSeat === 'All' && groupedBySeat.length > 0) {
      return ['All', ...groupedBySeat.map((g) => g.seat)];
    }
    return [
      'All',
      ...SEAT_TYPES.filter((seat) => aspirants.some((a) => a.seat === seat)),
    ];
  }, [selectedSeat, groupedBySeat, aspirants]);

  const isContinuousMobileTube =
    selectedSeat === 'All' && filteredAspirants.length > 0;

  const seatStickyRef = useRef<HTMLDivElement | null>(null);
  const canSeatStick = useStickySafe(seatStickyRef, 92, viewMode);
  const seatScroll = useSplitScrollProgress(groupedBySeat.length, viewMode);
  const seatGroupKey = groupedBySeat.map((g) => g.seat).join(',');
  const mobileDirSpy = useStickySectionSpy(
    isContinuousMobileTube ? mobileSubmenuSeats.length : 0,
    106,
    `${viewMode}-${selectedSeat}-${seatGroupKey}-${filteredAspirants.length}`
  );
  const matrixDomainTablistRef = useRef<HTMLDivElement | null>(null);
  useHorizontalTabCenter(
    matrixDomainTablistRef,
    `${viewMode}-${matrixDomain}`
  );

  const hasActiveFilter =
    selectedSeat !== 'All' ||
    selectedConstituency !== 'All' ||
    selectedWard !== 'All' ||
    backedOnly ||
    searchQuery.trim().length > 0;

  const showEditorialLead =
    viewMode === 'grid' && !hasActiveFilter && filteredAspirants.length > 3;
  const leadAspirant = showEditorialLead
    ? filteredAspirants.find(
        (a) =>
          a.featured &&
          a.endorsedStatus === 'Official Flagbearer' &&
          a.seat === groupedBySeat[0]?.seat
      ) ?? filteredAspirants[0]
    : undefined;
  const gridAspirants = leadAspirant
    ? filteredAspirants.filter((a) => a.id !== leadAspirant.id)
    : filteredAspirants;

  const firstIdBySeat = useMemo(() => {
    const map = new Map<SeatType, string>();
    const ordered = leadAspirant
      ? [leadAspirant, ...gridAspirants]
      : filteredAspirants;
    for (const a of ordered) {
      if (!map.has(a.seat)) {
        map.set(a.seat, a.id);
      }
    }
    return map;
  }, [leadAspirant, gridAspirants, filteredAspirants]);

  const bindMobileSeatRef = (seat: SeatFilter) => {
    const idx = mobileSubmenuSeats.indexOf(seat);
    return idx >= 0 ? mobileDirSpy.getItemRef(idx) : undefined;
  };

  const activeMatrixMeta =
    POLICY_DOMAINS.find((d) => d.id === matrixDomain) ?? POLICY_DOMAINS[0];

  const seatCountLookup = useMemo(() => {
    const counts = new Map<SeatFilter, number>();
    counts.set('All', aspirants.length);
    for (const seat of SEAT_TYPES) {
      counts.set(
        seat,
        aspirants.filter((a) => a.seat === seat).length
      );
    }
    return counts;
  }, [aspirants]);

  const mobileSubmenuActiveIndex = isContinuousMobileTube
    ? mobileDirSpy.activeIndex
    : Math.max(0, mobileSubmenuSeats.indexOf(selectedSeat));

  const leadAreaLabel = leadAspirant
    ? leadAspirant.ward
      ? `${leadAspirant.ward}, ${leadAspirant.constituency}`
      : leadAspirant.constituency
    : '';
  const leadPrimaryUrl = leadAspirant ? getAspirantImages(leadAspirant)[0] ?? '' : '';
  const leadMediaAsset = leadPrimaryUrl
    ? resolveOptimizedMediaSrc(leadPrimaryUrl)
    : null;

  return (
    <div className="bg-[#F8FAFC]">
      {/* Calm Plain-Language Directory Header */}
      <section className="bg-[#F8FAFC] border-b border-[#CBD5E1]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-4 sm:py-9 flex flex-col md:flex-row md:items-end justify-between gap-2 sm:gap-4">
          <div className="space-y-1 sm:space-y-1.5 max-w-2xl">
            <p className="inline-flex items-center gap-2 text-xs font-semibold tracking-wide text-[#5B3D00]">
              <span aria-hidden="true" className="h-[2px] w-4 bg-[#8E6300] shrink-0" />
              <span>Kilifi County Leaders</span>
            </p>
            <h1 className="font-display text-2xl sm:text-4xl font-bold text-[#0B111C] [text-wrap:balance]">
              Kilifi County Aspirants
            </h1>
            <p className="text-xs sm:text-base text-[#1F2735] leading-relaxed">
              Pick your area or seat below to read who is standing and ask a question.
            </p>
          </div>

          <p className="text-xs sm:text-sm text-[#363F4F] font-mono tabular-nums whitespace-nowrap">
            Showing {filteredAspirants.length} of {aspirants.length}
          </p>
        </div>
      </section>

      {/* Clean 2-Step Area Finder + Seat Tabs + View Switcher */}
      <section className="bg-white border-b border-[#CBD5E1]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-3.5 sm:py-5 space-y-3.5">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-2.5">
            <div
              role="tablist"
              aria-label="Filter aspirants by seat"
              className="hidden lg:flex lg:flex-wrap items-center gap-1.5 p-1 bg-[#EEF2F6] rounded-lg w-fit"
            >
              {(['All', ...SEAT_TYPES] as SeatFilter[]).map((seat) => {
                const active = selectedSeat === seat;
                const label =
                  seat === 'All'
                    ? 'All'
                    : seat === 'Women Representative'
                    ? 'Women Rep'
                    : seat;
                const count = seatCountLookup.get(seat) ?? 0;
                return (
                  <button
                    key={seat}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => handleSeatChange(seat)}
                    className={`px-3 py-2 min-h-[40px] rounded-md text-sm font-semibold text-center whitespace-nowrap shrink-0 transition-colors inline-flex items-center justify-center gap-1.5 ${
                      active
                        ? 'bg-[#0D1524] text-[#F7D154]'
                        : 'text-[#1F2735] hover:text-[#0B111C] hover:bg-white'
                    }`}
                  >
                    <span>{label}</span>
                    <span
                      className={`font-mono tabular-nums text-xs ${
                        active ? 'text-[#F7D154]' : 'text-[#363F4F]'
                      }`}
                    >
                      {count}
                    </span>
                  </button>
                );
              })}
            </div>

            <div
              role="group"
              aria-label="How to show candidates"
              className="grid grid-cols-3 sm:inline-flex items-center gap-1 p-1 bg-[#EEF2F6] rounded-lg w-full sm:w-fit shrink-0"
            >
              <button
                type="button"
                onClick={() => setViewMode('grid')}
                className={`inline-flex items-center justify-center gap-1.5 px-2 sm:px-3 py-2 min-h-[40px] rounded-md text-xs font-semibold whitespace-nowrap transition-colors ${
                  viewMode === 'grid'
                    ? 'bg-white text-[#0B111C] border border-[#CBD5E1]'
                    : 'text-[#1F2735] hover:text-[#0B111C] hover:bg-white'
                }`}
              >
                <LayoutGrid className="w-3.5 h-3.5 shrink-0" />
                <span>Profiles</span>
              </button>
              <button
                type="button"
                onClick={() => setViewMode('grouped')}
                className={`inline-flex items-center justify-center gap-1.5 px-2 sm:px-3 py-2 min-h-[40px] rounded-md text-xs font-semibold whitespace-nowrap transition-colors ${
                  viewMode === 'grouped'
                    ? 'bg-white text-[#0B111C] border border-[#CBD5E1]'
                    : 'text-[#1F2735] hover:text-[#0B111C] hover:bg-white'
                }`}
              >
                <ListTree className="w-3.5 h-3.5 shrink-0" />
                <span>By Seat</span>
              </button>
              <button
                type="button"
                onClick={() => setViewMode('matrix')}
                className={`inline-flex items-center justify-center gap-1.5 px-2 sm:px-3 py-2 min-h-[40px] rounded-md text-xs font-semibold whitespace-nowrap transition-colors ${
                  viewMode === 'matrix'
                    ? 'bg-white text-[#0B111C] border border-[#CBD5E1]'
                    : 'text-[#1F2735] hover:text-[#0B111C] hover:bg-white'
                }`}
              >
                <Table2 className="w-3.5 h-3.5 shrink-0" />
                <span className="sm:hidden">Promises</span>
                <span className="hidden sm:inline">Compare Promises</span>
              </button>
            </div>
          </div>

          <AreaWardFinder
            mode="directory"
            selectedConstituency={selectedConstituency}
            selectedWard={selectedWard}
            onSelectConstituency={handleConstituencyChange}
            onSelectWard={handleWardChange}
            searchQuery={searchQuery}
            onSearchChange={handleSearchChange}
          />

          <div className="flex flex-wrap items-center justify-between gap-2.5 pt-1 border-t border-[#EEF2F6]">
            <label className="inline-flex items-center gap-2 min-h-[40px] cursor-pointer text-xs sm:text-sm font-medium text-[#0B111C]">
              <input
                type="checkbox"
                checked={backedOnly}
                onChange={(e) => setBackedOnly(e.target.checked)}
                className="w-4 h-4 accent-[#0D1524] rounded"
              />
              <span>Show community-backed leaders only</span>
            </label>

            {hasActiveFilter && (
              <button
                type="button"
                onClick={handleResetFilters}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[40px] rounded-md border border-[#5E697B] bg-[#F8FAFC] text-xs font-semibold text-[#0B111C] hover:bg-[#EEF2F6] transition-colors whitespace-nowrap"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Show All Candidates</span>
              </button>
            )}
          </div>
        </div>
      </section>

      {/* Directory Content */}
      <section
        ref={mobileDirSpy.groupRef}
        className="max-w-6xl mx-auto px-4 sm:px-6 pt-0 pb-6 sm:py-10"
      >
        {mobileSubmenuSeats.length > 1 && (
          <MobileSectionSubmenu
            sticky
            surface="cream"
            ariaLabel="Browse candidates by seat"
            items={mobileSubmenuSeats.map((seat) => ({
              id: seat,
              label:
                seat === 'All'
                  ? 'All'
                  : seat === 'Women Representative'
                  ? 'Women Rep'
                  : seat,
            }))}
            activeIndex={mobileSubmenuActiveIndex}
            subscribeProgress={
              isContinuousMobileTube ? mobileDirSpy.subscribeProgress : undefined
            }
            onMeasureTabs={
              isContinuousMobileTube ? mobileDirSpy.setTabRanges : undefined
            }
            onSelect={(idx) => {
              const seat = mobileSubmenuSeats[idx];
              if (!seat) return;
              if (isContinuousMobileTube) {
                mobileDirSpy.jumpToSection(idx);
              } else {
                handleSeatChange(seat);
              }
            }}
          />
        )}

        {selectedSeat === 'All' && filteredAspirants.length > 0 ? (
          <div
            ref={bindMobileSeatRef('All')}
            className="lg:hidden pt-2.5 pb-1.5 flex items-center justify-between gap-2 text-xs text-[#1F2735]"
          >
            <span className="font-semibold text-[#5B3D00]">
              {hasActiveFilter ? 'Matching Candidates' : 'All Seats'}
            </span>
            <span className="font-mono tabular-nums text-[#363F4F]">
              {filteredAspirants.length}{' '}
              {filteredAspirants.length === 1 ? 'person' : 'people'}
            </span>
          </div>
        ) : (
          selectedSeat !== 'All' && (
            <div className="lg:hidden pt-2.5 pb-1.5 flex items-center justify-between gap-2 text-xs text-[#1F2735]">
              <span>
                Showing <strong className="text-[#0B111C]">{selectedSeat}</strong> (
                {filteredAspirants.length})
              </span>
              <button
                type="button"
                onClick={() => handleSeatChange('All')}
                className="font-semibold text-[#0D3456] hover:text-[#0B111C] whitespace-nowrap"
              >
                Show all seats
              </button>
            </div>
          )
        )}

        <div
          key={`${selectedSeat}-${selectedConstituency}-${selectedWard}-${backedOnly}-${viewMode}`}
          className="ngwatano-page-enter pt-1.5 lg:pt-0"
        >
          {filteredAspirants.length === 0 ? (
            <div className="bg-white border border-[#CBD5E1] rounded-lg p-8 sm:p-10 text-center space-y-4 max-w-lg mx-auto">
              <h2 className="font-display text-xl font-bold text-[#0B111C]">
                No Candidates Found Here
              </h2>
              <p className="text-sm text-[#1F2735]">
                No candidate profiles match your area or search right now. Tap below to
                see everyone across Kilifi County.
              </p>
              <button
                type="button"
                onClick={handleResetFilters}
                className="inline-flex items-center justify-center px-5 py-2.5 min-h-[44px] rounded-lg bg-[#0D1524] text-white text-sm font-bold hover:bg-[#152033] transition-colors"
              >
                Show All Candidates
              </button>
            </div>
          ) : viewMode === 'grid' ? (
            <div className="space-y-3.5 sm:space-y-8">
              {/* Lead Profile (Strict 5 Elements: Photo, Name, Seat, Area, 1 Short Line) */}
              {leadAspirant && (
                <article
                  ref={
                    isContinuousMobileTube &&
                    firstIdBySeat.get(leadAspirant.seat) === leadAspirant.id
                      ? bindMobileSeatRef(leadAspirant.seat)
                      : undefined
                  }
                  className="border-t-2 border-[#0D1524] pt-5 sm:pt-6"
                >
                  <Link
                    to={`/aspirants/${leadAspirant.slug}`}
                    viewTransition
                    className="grid grid-cols-1 md:grid-cols-12 gap-5 md:gap-7 lg:gap-8 items-start group"
                  >
                    <div
                      style={{
                        viewTransitionName: `aspirant-portrait-${leadAspirant.id}`,
                      }}
                      className={`md:col-span-4 relative rounded-md bg-[#EEF2F6] overflow-hidden ${
                        leadMediaAsset && leadMediaAsset.width > leadMediaAsset.height
                          ? 'aspect-[3/2] w-full'
                          : 'aspect-[4/5] w-full max-w-[340px] mx-auto sm:max-w-[360px] md:max-w-none'
                      }`}
                    >
                      {!leadImageError && leadMediaAsset ? (
                        <picture className="block w-full h-full">
                          {leadMediaAsset.webpSrc && (
                            <source
                              srcSet={leadMediaAsset.webpSrcSet ?? leadMediaAsset.webpSrc}
                              sizes="(max-width: 767px) 360px, 380px"
                              type="image/webp"
                            />
                          )}
                          <img
                            src={leadMediaAsset.fallbackSrc}
                            alt={`${leadAspirant.fullName} — ${leadAspirant.seat}`}
                            width={leadMediaAsset.width}
                            height={leadMediaAsset.height}
                            referrerPolicy="no-referrer"
                            decoding="async"
                            onError={() => setLeadImageError(true)}
                            style={{
                              objectPosition: leadMediaAsset.objectPosition ?? '50% 16%',
                            }}
                            className="w-full h-full object-cover transition-transform duration-300 ease-out group-hover:scale-[1.02]"
                          />
                        </picture>
                      ) : (
                        <div className="w-full h-full min-h-[240px] bg-[#152033] flex flex-col items-center justify-center text-[#E2E8F0] p-6 text-center">
                          <User className="w-10 h-10 text-[#F7D154] mb-2" />
                          <span className="text-sm font-medium text-white">
                            {leadAspirant.fullName}
                          </span>
                        </div>
                      )}
                    </div>

                    <div className="md:col-span-8 flex flex-col justify-between gap-4 sm:gap-5 md:py-1">
                      <div className="space-y-2">
                        <div className="flex flex-wrap items-center gap-1.5 text-xs text-[#1F2735]">
                          <span className="font-semibold text-[#5B3D00]">
                            {leadAspirant.seat}
                          </span>
                          <span aria-hidden="true" className="text-[#5E697B]">
                            ·
                          </span>
                          <span>{leadAreaLabel}</span>
                          {leadAspirant.endorsedStatus && (
                            <>
                              <span aria-hidden="true" className="text-[#5E697B]">
                                ·
                              </span>
                              <span className="font-medium text-[#0D3456]">
                                {leadAspirant.endorsedStatus}
                              </span>
                            </>
                          )}
                        </div>

                        <h2 className="font-display text-xl sm:text-2xl lg:text-[1.75rem] font-bold text-[#0B111C] group-hover:text-[#0D3456] leading-tight transition-colors">
                          {leadAspirant.fullName}
                        </h2>

                        <p className="text-sm sm:text-[15px] font-medium text-[#1F2735] leading-snug max-w-2xl">
                          {leadAspirant.tagline}
                        </p>

                        {(leadAspirant.messageToKilifi || leadAspirant.bio) && (
                          <p className="text-xs sm:text-sm text-[#363F4F] leading-relaxed line-clamp-2 sm:line-clamp-3 max-w-2xl pt-0.5">
                            {leadAspirant.messageToKilifi || leadAspirant.bio}
                          </p>
                        )}
                      </div>

                      {leadAspirant.manifestoPillars.length > 0 && (
                        <div className="hidden sm:block border-t border-[#CBD5E1] pt-3.5 space-y-2">
                          <p className="text-[11px] font-semibold tracking-wide text-[#5B3D00]">
                            Key Priorities
                          </p>
                          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 lg:gap-4">
                            {leadAspirant.manifestoPillars.slice(0, 3).map((pillar, idx) => (
                              <div key={pillar.id} className="flex items-start gap-2 min-w-0">
                                <span className="font-mono tabular-nums text-[11px] font-semibold text-[#5B3D00] pt-0.5 shrink-0">
                                  {String(idx + 1).padStart(2, '0')}
                                </span>
                                <span className="text-xs font-medium text-[#0B111C] leading-snug line-clamp-2">
                                  {pillar.title}
                                </span>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                        <span className="inline-flex items-center gap-2 px-4 py-2 min-h-[42px] rounded-md bg-[#0D1524] text-white text-xs sm:text-sm font-semibold group-hover:bg-[#152033] transition-colors">
                          <span>Read Profile</span>
                          <ArrowRight className="w-4 h-4 text-[#F7D154]" />
                        </span>
                        {leadAspirant.partyOrCoalition && (
                          <span className="text-xs text-[#363F4F] font-medium">
                            {leadAspirant.partyOrCoalition}
                          </span>
                        )}
                      </div>
                    </div>
                  </Link>
                </article>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
                {gridAspirants.map((aspirant) => {
                  const isSeatStart =
                    isContinuousMobileTube &&
                    firstIdBySeat.get(aspirant.seat) === aspirant.id;
                  return (
                    <div
                      key={aspirant.id}
                      ref={
                        isSeatStart ? bindMobileSeatRef(aspirant.seat) : undefined
                      }
                      className="h-full"
                    >
                      <AspirantCard aspirant={aspirant} />
                    </div>
                  );
                })}
              </div>
            </div>
          ) : viewMode === 'grouped' ? (
            <>
              {groupedBySeat.length > 0 && (
                <div className="lg:hidden space-y-5">
                  {groupedBySeat.map((group) => {
                    const seatTabIdx = mobileSubmenuSeats.indexOf(group.seat);
                    const isActive = mobileSubmenuActiveIndex === seatTabIdx;
                    return (
                      <div
                        key={group.seat}
                        ref={
                          isContinuousMobileTube
                            ? bindMobileSeatRef(group.seat)
                            : undefined
                        }
                        className="space-y-2.5"
                      >
                        <div
                          className={`flex items-baseline justify-between gap-2 pb-1.5 border-b transition-colors duration-200 ${
                            isActive ? 'border-[#8E6300]' : 'border-[#CBD5E1]'
                          }`}
                        >
                          <h2 className="font-display text-lg font-bold text-[#0B111C]">
                            {group.label}
                          </h2>
                          <span className="font-mono tabular-nums text-xs font-semibold text-[#1F2735]">
                            {group.items.length}{' '}
                            {group.items.length === 1 ? 'person' : 'people'}
                          </span>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 sm:gap-5">
                          {group.items.map((aspirant) => (
                            <AspirantCard
                              key={aspirant.id}
                              aspirant={aspirant}
                            />
                          ))}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              <div className="hidden lg:grid lg:grid-cols-12 gap-10 items-start">
                <div
                  ref={seatStickyRef}
                  className={`lg:col-span-3 space-y-4 ${
                    canSeatStick ? 'lg:sticky lg:top-20' : ''
                  }`}
                >
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-[#5B3D00]">
                        Ballot Seats
                      </span>
                      <span className="font-mono tabular-nums text-[#363F4F]">
                        {String(seatScroll.activeIndex + 1).padStart(2, '0')} /{' '}
                        {String(groupedBySeat.length).padStart(2, '0')}
                      </span>
                    </div>
                    <h2 className="font-display text-xl font-bold text-[#0B111C]">
                      Jump by Seat
                    </h2>
                  </div>

                  <nav aria-label="Jump to seat section" className="relative pl-5 py-1">
                    <span
                      aria-hidden="true"
                      className="absolute left-[5px] top-2 bottom-2 w-[2px] bg-[#CBD5E1]"
                    />
                    <div
                      ref={seatScroll.filamentRef}
                      data-axis="y"
                      aria-hidden="true"
                      className="absolute left-[5px] top-2 bottom-2 w-[2px] bg-[#8E6300] origin-top will-change-transform"
                      style={{ transform: 'scaleY(0.2)' }}
                    />
                    <ol className="space-y-2.5">
                      {groupedBySeat.map((group, idx) => {
                        const isActive = seatScroll.activeIndex === idx;
                        return (
                          <li key={group.seat}>
                            <button
                              type="button"
                              onClick={() => seatScroll.scrollToStep(idx)}
                              aria-current={isActive ? 'step' : undefined}
                              className={`w-full text-left flex items-baseline justify-between gap-2 text-xs py-1 transition-colors ${
                                isActive
                                  ? 'text-[#0B111C] font-semibold'
                                  : 'text-[#1F2735] hover:text-[#0D3456]'
                              }`}
                            >
                              <span className="flex items-baseline gap-2 min-w-0">
                                <span
                                  className={`font-mono tabular-nums text-xs ${
                                    isActive ? 'text-[#5B3D00]' : 'text-[#363F4F]'
                                  }`}
                                >
                                  {String(idx + 1).padStart(2, '0')}
                                </span>
                                <span className="truncate">{group.seat}</span>
                              </span>
                              <span className="font-mono tabular-nums text-xs text-[#363F4F] shrink-0">
                                {group.items.length}
                              </span>
                            </button>
                          </li>
                        );
                      })}
                    </ol>
                  </nav>
                </div>

                <div
                  ref={seatScroll.containerRef}
                  className="lg:col-span-9 space-y-10"
                >
                  {groupedBySeat.map((group, idx) => (
                    <div
                      key={group.seat}
                      ref={(el) => {
                        seatScroll.itemRefs.current[idx] = el;
                      }}
                      className="space-y-4"
                    >
                      <div className="flex items-baseline justify-between gap-2 pb-2.5 border-b border-[#CBD5E1]">
                        <h2 className="font-display text-2xl font-bold text-[#0B111C]">
                          {group.label}
                        </h2>
                        <span className="font-mono tabular-nums text-xs font-semibold text-[#1F2735]">
                          {group.items.length}{' '}
                          {group.items.length === 1 ? 'person' : 'people'}
                        </span>
                      </div>
                      <div className="grid grid-cols-2 gap-6">
                        {group.items.map((aspirant) => (
                          <AspirantCard
                            key={aspirant.id}
                            aspirant={aspirant}
                          />
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </>
          ) : (
            /* Plain-Language Compare Promises View */
            <div className="space-y-4 sm:space-y-6 pt-2">
              <div className="space-y-2.5 sm:space-y-4">
                <div className="space-y-1">
                  <p className="text-xs font-semibold text-[#5B3D00]">
                    Compare Promises
                  </p>
                  <h2 className="font-display text-xl sm:text-2xl font-bold text-[#0B111C]">
                    {activeMatrixMeta.title}
                  </h2>
                  <p className="text-xs sm:text-sm text-[#1F2735] leading-relaxed max-w-2xl">
                    {activeMatrixMeta.charterStandard}
                  </p>
                </div>

                <div
                  ref={matrixDomainTablistRef}
                  role="tablist"
                  aria-label="Pick a community need to compare"
                  className="flex sm:flex-wrap items-center gap-x-2 sm:gap-x-3 border-b border-[#CBD5E1] overflow-x-auto no-scrollbar"
                >
                  {POLICY_DOMAINS.map((domain) => {
                    const active = matrixDomain === domain.id;
                    return (
                      <button
                        key={domain.id}
                        type="button"
                        role="tab"
                        aria-selected={active}
                        onClick={() => setMatrixDomain(domain.id)}
                        className={`px-2.5 pb-2.5 pt-2 min-h-[44px] lg:min-h-[38px] text-xs font-semibold border-b-2 -mb-px transition-colors whitespace-nowrap shrink-0 ${
                          active
                            ? 'border-[#0D1524] text-[#0B111C]'
                            : 'border-transparent text-[#363F4F] hover:text-[#0B111C]'
                        }`}
                      >
                        {domain.shortLabel}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="divide-y divide-[#CBD5E1] border-y border-[#CBD5E1]">
                {filteredAspirants.map((aspirant) => {
                  const commitments = getAspirantPolicyCommitments(aspirant);
                  const current = commitments.find(
                    (c) => c.domainId === matrixDomain
                  );
                  if (!current) return null;

                  const isSeatStart =
                    isContinuousMobileTube &&
                    firstIdBySeat.get(aspirant.seat) === aspirant.id;

                  return (
                    <div
                      key={aspirant.id}
                      ref={
                        isSeatStart ? bindMobileSeatRef(aspirant.seat) : undefined
                      }
                      className="py-3.5 sm:py-5 px-2.5 sm:px-3 -mx-2.5 sm:-mx-3 rounded-md hover:bg-[#EEF2F6] transition-colors duration-150 grid grid-cols-1 lg:grid-cols-12 gap-2.5 sm:gap-4 items-start"
                    >
                      <div className="lg:col-span-4 space-y-1">
                        <div className="flex flex-wrap items-center gap-2 text-xs text-[#363F4F]">
                          <span className="font-semibold text-[#0B111C]">
                            {aspirant.seat}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span>
                            {aspirant.ward
                              ? `${aspirant.ward}, ${aspirant.constituency}`
                              : aspirant.constituency}
                          </span>
                        </div>
                        <h3 className="font-display text-lg font-bold text-[#0B111C]">
                          <Link
                            to={`/aspirants/${aspirant.slug}`}
                            className="hover:text-[#0D3456] transition-colors"
                          >
                            {aspirant.fullName}
                          </Link>
                        </h3>
                        <p className="text-xs font-semibold text-[#5B3D00]">
                          {plainAlignmentLabel(current.level)}
                        </p>
                      </div>

                      <div className="lg:col-span-6 space-y-1">
                        <p className="text-sm text-[#1F2735] leading-relaxed">
                          {current.pledge}
                        </p>
                        <p className="text-xs text-[#363F4F]">
                          {current.deliveryMechanism} · {current.wardScope}
                        </p>
                      </div>

                      <div className="lg:col-span-2 flex lg:justify-end items-center">
                        <Link
                          to={`/aspirants/${aspirant.slug}`}
                          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0D3456] hover:text-[#0B111C] whitespace-nowrap min-h-[44px] lg:min-h-[36px]"
                        >
                          <span>Full Profile</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </Link>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
