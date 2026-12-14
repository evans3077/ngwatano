import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  ArrowRight,
  ExternalLink,
  LayoutGrid,
  ListTree,
  MapPin,
  RotateCcw,
  Search,
  SlidersHorizontal,
  Table2,
  User,
} from 'lucide-react';
import { AspirantCard, buildWhatsAppShareUrl } from '../components/AspirantCard';
import { WhatsAppIcon, YouTubeIcon } from '../components/BrandIcons';
import { MobileSectionSubmenu } from '../components/MobileSectionSubmenu';
import { NGWATANO_YOUTUBE_CHANNEL } from '../data/communityMedia';
import {
  ALL_CONSTITUENCY_NAMES,
  getAllWards,
  getWardsForConstituency,
} from '../data/kilifiGeography';
import {
  getAspirantPolicyCommitments,
  POLICY_DOMAINS,
} from '../data/policyAlignment';
import {
  useHorizontalTabCenter,
  useSplitScrollProgress,
  useStickySafe,
  useStickySectionSpy,
} from '../hooks/useScrollEditorial';
import { loadDatabase } from '../services/storageService';
import {
  SEAT_TYPES,
  type Aspirant,
  type AspirantInquiry,
  type PolicyDomainId,
  type SeatType,
} from '../types/ngwatano';

type SeatFilter = 'All' | SeatType;
type EndorsementFilter =
  | 'All'
  | 'Official Flagbearer'
  | 'Endorsed'
  | 'Community Candidate';
type ViewMode = 'grid' | 'grouped' | 'matrix';

const SEAT_LABELS: Record<SeatType, string> = {
  Governor: 'Governor (Kilifi County)',
  Senator: 'Senator (Kilifi County)',
  'Women Representative': 'Women Representative (Kilifi County)',
  MP: 'Member of National Assembly (MP)',
  MCA: 'Member of County Assembly (MCA)',
};

export function Aspirants() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialSeat = (searchParams.get('seat') as SeatFilter) || 'All';
  const initialConstituency = searchParams.get('constituency') || 'All';

  const [aspirants, setAspirants] = useState<Aspirant[]>([]);
  const [inquiries, setInquiries] = useState<AspirantInquiry[]>([]);
  const [selectedSeat, setSelectedSeat] = useState<SeatFilter>(
    initialSeat === 'All' || SEAT_TYPES.includes(initialSeat as SeatType)
      ? initialSeat
      : 'All'
  );
  const [selectedConstituency, setSelectedConstituency] = useState<string>(
    initialConstituency === 'All' ||
      initialConstituency === 'Countywide' ||
      ALL_CONSTITUENCY_NAMES.includes(initialConstituency)
      ? initialConstituency
      : 'All'
  );
  const [selectedWard, setSelectedWard] = useState<string>('All');
  const [selectedEndorsement, setSelectedEndorsement] =
    useState<EndorsementFilter>('All');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [viewMode, setViewMode] = useState<ViewMode>('grid');
  const [matrixDomain, setMatrixDomain] = useState<PolicyDomainId>('water');
  const [leadImageError, setLeadImageError] = useState(false);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  useEffect(() => {
    const syncData = () => {
      const db = loadDatabase();
      setAspirants(db.aspirants.filter((a) => a.endorsedStatus !== 'Archived'));
      setInquiries(db.inquiries);
    };
    syncData();
    window.addEventListener('ngwatano-db-updated', syncData);
    return () => window.removeEventListener('ngwatano-db-updated', syncData);
  }, []);

  useEffect(() => {
    const paramSeat = searchParams.get('seat');
    if (paramSeat && SEAT_TYPES.includes(paramSeat as SeatType)) {
      setSelectedSeat(paramSeat as SeatType);
    } else if (!paramSeat) {
      setSelectedSeat('All');
    }

    const paramConstituency = searchParams.get('constituency');
    if (
      paramConstituency &&
      (paramConstituency === 'Countywide' ||
        ALL_CONSTITUENCY_NAMES.includes(paramConstituency))
    ) {
      setSelectedConstituency(paramConstituency);
      setSelectedWard('All');
    } else if (!paramConstituency) {
      setSelectedConstituency('All');
    }
  }, [searchParams]);

  const endorsementCounts = useMemo(() => {
    const map = new Map<string, number>();
    for (const inq of inquiries) {
      if (inq.inquiryType === 'Endorsement Note') {
        map.set(inq.aspirantId, (map.get(inq.aspirantId) ?? 0) + 1);
      }
    }
    return map;
  }, [inquiries]);

  const totalEndorsements = useMemo(
    () =>
      inquiries.filter((i) => i.inquiryType === 'Endorsement Note').length,
    [inquiries]
  );

  const officialBackedCount = useMemo(
    () =>
      aspirants.filter(
        (a) =>
          a.endorsedStatus === 'Official Flagbearer' ||
          a.endorsedStatus === 'Endorsed'
      ).length,
    [aspirants]
  );

  const availableWards = useMemo(() => {
    if (selectedConstituency === 'Countywide') {
      return [];
    }
    if (selectedConstituency === 'All') {
      return getAllWards();
    }
    return getWardsForConstituency(selectedConstituency);
  }, [selectedConstituency]);

  const handleSeatChange = (seat: SeatFilter) => {
    setSelectedSeat(seat);
    const next = new URLSearchParams(searchParams);
    if (seat === 'All') {
      next.delete('seat');
    } else {
      next.set('seat', seat);
    }
    setSearchParams(next, { replace: true });
  };

  const handleConstituencyChange = (constituency: string) => {
    setSelectedConstituency(constituency);
    setSelectedWard('All');
    const next = new URLSearchParams(searchParams);
    if (constituency === 'All') {
      next.delete('constituency');
    } else {
      next.set('constituency', constituency);
    }
    setSearchParams(next, { replace: true });
  };

  const handleResetFilters = () => {
    setSelectedSeat('All');
    setSelectedConstituency('All');
    setSelectedWard('All');
    setSelectedEndorsement('All');
    setSearchQuery('');
    setSearchParams({}, { replace: true });
  };

  const filteredAspirants = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const matched = aspirants.filter((a) => {
      if (selectedSeat !== 'All' && a.seat !== selectedSeat) return false;

      if (selectedConstituency !== 'All') {
        if (selectedConstituency === 'Countywide') {
          if (a.constituency !== 'Countywide') return false;
        } else {
          if (a.constituency !== selectedConstituency) return false;
        }
      }

      if (selectedWard !== 'All') {
        if (a.ward !== selectedWard) return false;
      }

      if (
        selectedEndorsement !== 'All' &&
        a.endorsedStatus !== selectedEndorsement
      ) {
        return false;
      }

      if (q) {
        const pillarText = a.manifestoPillars
          .map((p) => `${p.title} ${p.summary}`)
          .join(' ');
        const credText = (a.credentials ?? [])
          .map((c) => `${c.label} ${c.value}`)
          .join(' ');
        const haystack = [
          a.fullName,
          a.seat,
          a.constituency,
          a.ward ?? '',
          a.homeRoots ?? '',
          a.partyOrCoalition,
          a.tagline,
          a.bio,
          pillarText,
          credText,
        ]
          .join(' ')
          .toLowerCase();
        if (!haystack.includes(q)) return false;
      }

      return true;
    });

    return matched
      .map((item, idx) => ({ item, idx }))
      .sort((a, b) => {
        const seatDiff =
          SEAT_TYPES.indexOf(a.item.seat) - SEAT_TYPES.indexOf(b.item.seat);
        return seatDiff !== 0 ? seatDiff : a.idx - b.idx;
      })
      .map((entry) => entry.item);
  }, [
    aspirants,
    selectedSeat,
    selectedConstituency,
    selectedWard,
    selectedEndorsement,
    searchQuery,
  ]);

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
      ...SEAT_TYPES.filter((seat) =>
        aspirants.some((a) => a.seat === seat)
      ),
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
    selectedEndorsement !== 'All' ||
    searchQuery.trim().length > 0;

  // Editorial lead spotlight on unfiltered grid view (kept in ballot order)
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

  const hasSecondaryFilter =
    selectedConstituency !== 'All' ||
    selectedWard !== 'All' ||
    selectedEndorsement !== 'All';

  const secondaryFilterCount =
    (selectedConstituency !== 'All' ? 1 : 0) +
    (selectedWard !== 'All' ? 1 : 0) +
    (selectedEndorsement !== 'All' ? 1 : 0);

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

  return (
    <div className="bg-[#FBF8F1]">
      {/* Daylight Broadsheet Header + Slate Ledger */}
      <section className="bg-[#FBF8F1] border-b border-[#B5AA94]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-4 sm:py-12 space-y-3 sm:space-y-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-2 sm:gap-4">
            <div className="space-y-1 sm:space-y-2 max-w-2xl">
              <p className="inline-flex items-center gap-2 text-xs font-semibold tracking-wide text-[#5B3D00]">
                <span aria-hidden="true" className="h-[2px] w-4 bg-[#8E6300] shrink-0" />
                <span>Kilifi County · Unity Slate &amp; Ward Contenders</span>
              </p>
              <h1 className="font-display text-2xl sm:text-4xl font-bold text-[#0B111C] [text-wrap:balance]">
                Kilifi County Aspirants
              </h1>
              <p className="text-xs sm:text-base text-[#1F2735] leading-relaxed">
                Compare candidate track records, charter commitments, and ward
                endorsements across all five Kilifi seats.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3 sm:gap-4">
              <a
                href={NGWATANO_YOUTUBE_CHANNEL.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[38px] rounded-md border border-[#6B6252] bg-white text-xs font-semibold text-[#0B111C] hover:border-[#0B111C] hover:bg-[#F1EAD9] transition-colors whitespace-nowrap"
              >
                <YouTubeIcon className="w-4 h-4 shrink-0" />
                <span>YouTube Channel</span>
                <ExternalLink className="w-3 h-3 shrink-0" />
              </a>
              <p className="text-xs sm:text-sm text-[#363F4F] font-mono tabular-nums whitespace-nowrap">
                {filteredAspirants.length} of {aspirants.length} matching
              </p>
            </div>
          </div>

          <div className="grid grid-cols-4 border-t border-[#B5AA94] pt-3 sm:pt-6 gap-x-2 sm:gap-x-6 lg:gap-x-0">
            <div className="pr-2 sm:pr-4 border-r border-[#B5AA94]">
              <p className="font-mono tabular-nums text-lg sm:text-2xl font-bold text-[#0B111C]">
                {aspirants.length}
              </p>
              <p className="text-xs text-[#1F2735] mt-0.5 leading-snug">
                <span className="sm:hidden">Profiles</span>
                <span className="hidden sm:inline">Active profiles</span>
              </p>
            </div>
            <div className="px-2 sm:px-6 border-r border-[#B5AA94]">
              <p className="font-mono tabular-nums text-lg sm:text-2xl font-bold text-[#0B111C]">
                {officialBackedCount}
              </p>
              <p className="text-xs text-[#1F2735] mt-0.5 leading-snug">
                <span className="sm:hidden">Backed</span>
                <span className="hidden sm:inline">Flagbearers &amp; endorsed</span>
              </p>
            </div>
            <div className="px-2 sm:px-6 border-r border-[#B5AA94]">
              <p className="font-mono tabular-nums text-lg sm:text-2xl font-bold text-[#0B111C]">
                5
              </p>
              <p className="text-xs text-[#1F2735] mt-0.5 leading-snug">
                <span className="sm:hidden">Priorities</span>
                <span className="hidden sm:inline">Kilifi charter policy areas</span>
              </p>
            </div>
            <div className="pl-2 sm:pl-6">
              <p className="font-mono tabular-nums text-lg sm:text-2xl font-bold text-[#0B111C]">
                {totalEndorsements}
              </p>
              <p className="text-xs text-[#1F2735] mt-0.5 leading-snug">
                <span className="sm:hidden">Voices</span>
                <span className="hidden sm:inline">Recorded ward endorsements</span>
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Filter Controls */}
      <section className="bg-white border-b border-[#B5AA94]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-2.5 sm:py-5 space-y-2 sm:space-y-4">
          {/* Top Row: Desktop Seat Filter Tabs + 3-Way View Mode Toggle */}
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-2 sm:gap-3">
            <div
              role="tablist"
              aria-label="Filter aspirants by electoral seat"
              className="hidden lg:flex lg:flex-wrap items-center gap-1.5 p-1 bg-[#F1EAD9] rounded-lg w-fit"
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

            {/* 3-Way View Toggle */}
            <div
              role="group"
              aria-label="Directory layout view"
              className="grid grid-cols-3 sm:inline-flex items-center gap-1 p-1 bg-[#F1EAD9] rounded-lg w-full sm:w-fit shrink-0"
            >
              <button
                type="button"
                onClick={() => setViewMode('grid')}
                className={`inline-flex items-center justify-center gap-1.5 px-2 sm:px-3 py-2 min-h-[40px] rounded-md text-xs font-semibold whitespace-nowrap transition-colors ${
                  viewMode === 'grid'
                    ? 'bg-white text-[#0B111C] border border-[#B5AA94]'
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
                    ? 'bg-white text-[#0B111C] border border-[#B5AA94]'
                    : 'text-[#1F2735] hover:text-[#0B111C] hover:bg-white'
                }`}
              >
                <ListTree className="w-3.5 h-3.5 shrink-0" />
                <span className="sm:hidden">Seats</span>
                <span className="hidden sm:inline">By Seat</span>
              </button>
              <button
                type="button"
                onClick={() => setViewMode('matrix')}
                className={`inline-flex items-center justify-center gap-1.5 px-2 sm:px-3 py-2 min-h-[40px] rounded-md text-xs font-semibold whitespace-nowrap transition-colors ${
                  viewMode === 'matrix'
                    ? 'bg-white text-[#0B111C] border border-[#B5AA94]'
                    : 'text-[#1F2735] hover:text-[#0B111C] hover:bg-white'
                }`}
              >
                <Table2 className="w-3.5 h-3.5 shrink-0" />
                <span className="sm:hidden">Matrix</span>
                <span className="hidden sm:inline">Policy Matrix</span>
              </button>
            </div>
          </div>

          {/* Mobile Search + Collapsible Secondary Filter Bar */}
          <div className="flex sm:hidden items-center gap-2">
            <div className="relative flex-1 min-w-0">
              <label htmlFor="aspirant-search-mobile" className="sr-only">
                Search aspirants by name, slogan, or issue
              </label>
              <Search className="w-4 h-4 text-[#363F4F] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                id="aspirant-search-mobile"
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search name, ward, or issue..."
                className="w-full pl-9 pr-3 py-2 min-h-[42px] rounded-lg border border-[#6B6252] bg-white text-base text-[#0B111C] placeholder:text-[#454E5E] focus:border-[#0B111C]"
              />
            </div>

            <button
              type="button"
              aria-expanded={mobileFiltersOpen}
              onClick={() => setMobileFiltersOpen((prev) => !prev)}
              className={`inline-flex items-center gap-1.5 px-3 py-2 min-h-[42px] rounded-lg border text-xs font-semibold whitespace-nowrap transition-colors ${
                mobileFiltersOpen || hasSecondaryFilter
                  ? 'bg-[#0D1524] text-[#F7D154] border-[#0D1524]'
                  : 'bg-white text-[#0B111C] border-[#6B6252]'
              }`}
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
              <span>Area</span>
              {secondaryFilterCount > 0 && (
                <span className="font-mono tabular-nums text-xs">
                  ({secondaryFilterCount})
                </span>
              )}
            </button>

            {hasActiveFilter && (
              <button
                type="button"
                aria-label="Reset filters"
                onClick={handleResetFilters}
                className="w-[42px] h-[42px] rounded-lg border border-[#6B6252] bg-white inline-flex items-center justify-center text-[#0B111C] shrink-0"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
            )}
          </div>

          {/* Secondary Constituency / Ward / Endorsement Filters (Always visible >=sm, expandable on <sm) */}
          <div
            className={`${
              mobileFiltersOpen || hasSecondaryFilter ? 'grid' : 'hidden'
            } sm:grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-2.5 sm:gap-3 pt-1 sm:pt-0`}
          >
            <div className="hidden sm:block sm:col-span-2 lg:col-span-4 relative">
              <label htmlFor="aspirant-search" className="sr-only">
                Search aspirants by name, slogan, or issue
              </label>
              <Search className="w-4 h-4 text-[#363F4F] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                id="aspirant-search"
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search name, slogan, or issue..."
                className="w-full pl-10 pr-4 py-2.5 min-h-[44px] rounded-lg border border-[#6B6252] bg-white text-sm text-[#0B111C] placeholder:text-[#454E5E] focus:border-[#0B111C]"
              />
            </div>

            <div className="lg:col-span-2">
              <label htmlFor="constituency-filter" className="sr-only">
                Filter by constituency
              </label>
              <select
                id="constituency-filter"
                value={selectedConstituency}
                onChange={(e) => handleConstituencyChange(e.target.value)}
                className="w-full px-3 py-2 min-h-[42px] sm:min-h-[44px] rounded-lg border border-[#6B6252] bg-white text-base sm:text-sm text-[#0B111C] focus:border-[#0B111C]"
              >
                <option value="All">All Constituencies</option>
                <option value="Countywide">Countywide Seats</option>
                {ALL_CONSTITUENCY_NAMES.map((name) => (
                  <option key={name} value={name}>
                    {name}
                  </option>
                ))}
              </select>
            </div>

            <div className="lg:col-span-2">
              <label htmlFor="ward-filter" className="sr-only">
                Filter by ward
              </label>
              <select
                id="ward-filter"
                value={selectedWard}
                disabled={selectedConstituency === 'Countywide'}
                onChange={(e) => setSelectedWard(e.target.value)}
                className="w-full px-3 py-2 min-h-[42px] sm:min-h-[44px] rounded-lg border border-[#6B6252] bg-white text-base sm:text-sm text-[#0B111C] disabled:bg-[#F1EAD9] disabled:text-[#363F4F] focus:border-[#0B111C]"
              >
                <option value="All">
                  {selectedConstituency === 'Countywide'
                    ? 'Countywide (No Ward)'
                    : selectedConstituency === 'All'
                    ? 'All 35 Wards'
                    : `All ${selectedConstituency} Wards`}
                </option>
                {availableWards.map((ward) => (
                  <option key={ward} value={ward}>
                    {ward}
                  </option>
                ))}
              </select>
            </div>

            <div className="lg:col-span-2">
              <label htmlFor="endorsement-filter" className="sr-only">
                Filter by endorsement status
              </label>
              <select
                id="endorsement-filter"
                value={selectedEndorsement}
                onChange={(e) =>
                  setSelectedEndorsement(e.target.value as EndorsementFilter)
                }
                className="w-full px-3 py-2 min-h-[42px] sm:min-h-[44px] rounded-lg border border-[#6B6252] bg-white text-base sm:text-sm text-[#0B111C] focus:border-[#0B111C]"
              >
                <option value="All">All Endorsements</option>
                <option value="Official Flagbearer">Official Flagbearer</option>
                <option value="Endorsed">Endorsed</option>
                <option value="Community Candidate">Community Candidate</option>
              </select>
            </div>

            <div className="hidden sm:flex lg:col-span-2 items-center">
              <button
                type="button"
                onClick={handleResetFilters}
                disabled={!hasActiveFilter}
                className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2.5 min-h-[44px] rounded-lg border border-[#6B6252] text-xs font-semibold text-[#0B111C] hover:bg-[#F1EAD9] disabled:opacity-65 disabled:bg-[#F1EAD9] disabled:text-[#363F4F] disabled:cursor-not-allowed transition-colors whitespace-nowrap"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset Filters</span>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Directory Content */}
      <section
        ref={mobileDirSpy.groupRef}
        className="max-w-6xl mx-auto px-4 sm:px-6 pt-0 pb-6 sm:py-12"
      >
        {mobileSubmenuSeats.length > 1 && (
          <MobileSectionSubmenu
            sticky
            surface="cream"
            ariaLabel="Browse aspirants by electoral seat"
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

        {/* Mobile Slate Anchor / Single-Seat Filter Indicator */}
        {selectedSeat === 'All' && filteredAspirants.length > 0 ? (
          <div
            ref={bindMobileSeatRef('All')}
            className="lg:hidden pt-2.5 pb-1.5 flex items-center justify-between gap-2 text-xs text-[#1F2735]"
          >
            <span className="font-semibold text-[#5B3D00]">
              {hasActiveFilter ? 'Matching Kilifi Slate' : 'All Kilifi Seats'}
            </span>
            <span className="font-mono tabular-nums text-[#363F4F]">
              {filteredAspirants.length}{' '}
              {filteredAspirants.length === 1 ? 'profile' : 'profiles'}
            </span>
          </div>
        ) : (
          selectedSeat !== 'All' && (
            <div className="lg:hidden pt-2.5 pb-1.5 flex items-center justify-between gap-2 text-xs text-[#1F2735]">
              <span>
                Filtered to{' '}
                <strong className="text-[#0B111C]">{selectedSeat}</strong> (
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
          key={`${selectedSeat}-${selectedConstituency}-${selectedWard}-${selectedEndorsement}-${viewMode}`}
          className="ngwatano-page-enter pt-1.5 lg:pt-0"
        >
          {filteredAspirants.length === 0 ? (
            <div className="bg-white border border-[#B5AA94] rounded-lg p-10 text-center space-y-4 max-w-lg mx-auto">
              <h2 className="font-display text-xl font-bold text-[#0B111C]">
                No Matching Aspirants Found
              </h2>
              <p className="text-sm text-[#1F2735]">
                No profiles match the current seat, constituency, ward, or endorsement
                filter. Reset filters to view all Kilifi County aspirants.
              </p>
              <button
                type="button"
                onClick={handleResetFilters}
                className="inline-flex items-center justify-center px-5 py-2.5 min-h-[44px] rounded-lg bg-[#E2AD24] text-[#0B111C] text-sm font-bold hover:bg-[#F0C042] transition-colors duration-200 ease-out"
              >
                Reset Filters
              </button>
            </div>
          ) : viewMode === 'grid' ? (
            <div className="space-y-3.5 sm:space-y-10">
              {/* Broadsheet Lead Feature when browsing the full slate */}
              {leadAspirant && (
                <article
                  ref={
                    isContinuousMobileTube &&
                    firstIdBySeat.get(leadAspirant.seat) === leadAspirant.id
                      ? bindMobileSeatRef(leadAspirant.seat)
                      : undefined
                  }
                  className="bg-white border border-[#B5AA94] hover:border-[#8E6300] rounded-lg overflow-hidden grid grid-cols-1 md:grid-cols-12 items-stretch transition-colors duration-200"
                >
                  <Link
                    to={`/aspirants/${leadAspirant.slug}`}
                    viewTransition
                    style={{
                      viewTransitionName: `aspirant-portrait-${leadAspirant.id}`,
                    }}
                    className="md:col-span-5 lg:col-span-4 relative aspect-[10/9] max-h-[340px] md:aspect-auto md:max-h-none md:h-auto md:min-h-[280px] bg-[#F1EAD9] overflow-hidden block"
                  >
                    {!leadImageError && leadAspirant.portraitUrl ? (
                      <img
                        src={leadAspirant.portraitUrl}
                        alt={`${leadAspirant.fullName} — ${leadAspirant.seat}`}
                        referrerPolicy="no-referrer"
                        decoding="async"
                        onError={() => setLeadImageError(true)}
                        className="w-full h-full object-cover object-[50%_14%] transition-transform duration-300 ease-out hover:scale-[1.02]"
                      />
                    ) : (
                      <div className="w-full h-full min-h-[220px] bg-[#152033] flex flex-col items-center justify-center text-[#F4EFE4] p-6 text-center">
                        <User className="w-10 h-10 text-[#F7D154] mb-2" />
                        <span className="text-sm font-medium text-white">
                          {leadAspirant.fullName}
                        </span>
                      </div>
                    )}
                  </Link>

                  <div className="md:col-span-7 lg:col-span-8 p-3.5 sm:p-6 flex flex-col justify-between gap-2.5 sm:gap-4">
                    <div className="space-y-2 sm:space-y-2.5">
                      <div className="flex flex-wrap items-center gap-1.5 sm:gap-2 text-xs">
                        <span className="font-semibold text-[#5B3D00]">
                          {leadAspirant.endorsedStatus}
                        </span>
                        <span aria-hidden="true" className="text-[#6B6252]">
                          ·
                        </span>
                        <span className="font-semibold text-[#0B111C]">
                          {leadAspirant.seat}
                        </span>
                        <span aria-hidden="true" className="text-[#6B6252]">
                          ·
                        </span>
                        <span className="inline-flex items-center gap-1 text-[#1F2735]">
                          <MapPin className="w-3.5 h-3.5 text-[#0D3456]" />
                          <span>
                            {leadAspirant.homeRoots
                              ? `${leadAspirant.constituency} (${leadAspirant.homeRoots})`
                              : leadAspirant.constituency}
                          </span>
                        </span>
                        {(endorsementCounts.get(leadAspirant.id) ?? 0) > 0 && (
                          <>
                            <span aria-hidden="true" className="text-[#6B6252]">
                              ·
                            </span>
                            <span className="font-mono tabular-nums text-[#5B3D00]">
                              {endorsementCounts.get(leadAspirant.id)} ward endorsements
                            </span>
                          </>
                        )}
                      </div>

                      <h2 className="font-display text-xl sm:text-2xl font-bold text-[#0B111C] leading-tight">
                        <Link
                          to={`/aspirants/${leadAspirant.slug}`}
                          viewTransition
                          className="hover:text-[#0D3456] transition-colors"
                        >
                          {leadAspirant.fullName}
                        </Link>
                      </h2>

                      <p className="text-sm sm:text-base text-[#1F2735] leading-relaxed max-w-prose">
                        {leadAspirant.tagline}
                      </p>

                      <blockquote className="pt-2 border-t border-[#B5AA94] font-display italic text-sm sm:text-base text-[#1F2735] leading-relaxed max-w-prose line-clamp-2 sm:line-clamp-none">
                        &ldquo;{leadAspirant.messageToKilifi}&rdquo;
                      </blockquote>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 sm:gap-2.5 pt-0.5">
                      <Link
                        to={`/aspirants/${leadAspirant.slug}`}
                        viewTransition
                        className="inline-flex items-center justify-center gap-2 px-4 py-2 min-h-[42px] lg:min-h-[40px] rounded-md bg-[#0D1524] text-white text-xs sm:text-sm font-semibold hover:bg-[#152033] transition-colors whitespace-nowrap"
                      >
                        <span>Read Profile</span>
                        <ArrowRight className="w-4 h-4 text-[#F7D154]" />
                      </Link>
                      <a
                        href={buildWhatsAppShareUrl(leadAspirant)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 min-h-[42px] lg:min-h-[40px] rounded-md border border-[#6B6252] text-xs sm:text-sm font-semibold text-[#0B111C] hover:bg-[#F1EAD9] transition-colors whitespace-nowrap"
                      >
                        <WhatsAppIcon className="w-4 h-4" />
                        <span className="sm:hidden">Share</span>
                        <span className="hidden sm:inline">Share on WhatsApp</span>
                      </a>
                    </div>
                  </div>
                </article>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2.5 sm:gap-6">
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
                      <AspirantCard
                        aspirant={aspirant}
                        endorsementCount={
                          endorsementCounts.get(aspirant.id) ?? 0
                        }
                      />
                    </div>
                  );
                })}
              </div>
            </div>
          ) : viewMode === 'grouped' ? (
            <>
              {/* Mobile / Tablet: Continuous Seat Chapters synced with Top Filling-Tube Submenu */}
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
                            isActive ? 'border-[#8E6300]' : 'border-[#B5AA94]'
                          }`}
                        >
                          <h2 className="font-display text-lg font-bold text-[#0B111C]">
                            {group.label}
                          </h2>
                          <span className="font-mono tabular-nums text-xs font-semibold text-[#1F2735]">
                            {group.items.length}{' '}
                            {group.items.length === 1 ? 'candidate' : 'candidates'}
                          </span>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 sm:gap-5">
                          {group.items.map((aspirant) => (
                            <AspirantCard
                              key={aspirant.id}
                              aspirant={aspirant}
                              endorsementCount={
                                endorsementCounts.get(aspirant.id) ?? 0
                              }
                            />
                          ))}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              {/* Desktop Sticky Left Seat Index + Scrolling Right Seat Chapters */}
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
                        Seat Chapters
                      </span>
                      <span className="font-mono tabular-nums text-[#363F4F]">
                        {String(seatScroll.activeIndex + 1).padStart(2, '0')} /{' '}
                        {String(groupedBySeat.length).padStart(2, '0')}
                      </span>
                    </div>
                    <h2 className="font-display text-xl font-bold text-[#0B111C]">
                      Jump by Ballot Seat
                    </h2>
                  </div>

                  <nav
                    aria-label="Jump to seat chapter"
                    className="relative pl-5 py-1"
                  >
                    <span
                      aria-hidden="true"
                      className="absolute left-[5px] top-2 bottom-2 w-[2px] bg-[#C7BCA7]"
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
                  className="lg:col-span-9 space-y-12"
                >
                  {groupedBySeat.map((group, idx) => (
                    <div
                      key={group.seat}
                      ref={(el) => {
                        seatScroll.itemRefs.current[idx] = el;
                      }}
                      className="space-y-5"
                    >
                      <div className="flex items-baseline justify-between gap-2 pb-3 border-b border-[#B5AA94]">
                        <h2 className="font-display text-2xl font-bold text-[#0B111C]">
                          {group.label}
                        </h2>
                        <span className="font-mono tabular-nums text-xs font-semibold text-[#1F2735]">
                          {group.items.length}{' '}
                          {group.items.length === 1 ? 'candidate' : 'candidates'}
                        </span>
                      </div>
                      <div className="grid grid-cols-2 gap-6">
                        {group.items.map((aspirant) => (
                          <AspirantCard
                            key={aspirant.id}
                            aspirant={aspirant}
                            endorsementCount={
                              endorsementCounts.get(aspirant.id) ?? 0
                            }
                          />
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </>
          ) : (
            /* Cross-Candidate Kilifi Policy Alignment Matrix View */
            <div className="bg-white border border-[#B5AA94] rounded-lg p-3.5 sm:p-7 space-y-3.5 sm:space-y-6">
              <div className="space-y-2.5 sm:space-y-4">
                <div className="space-y-1">
                  <p className="text-xs font-semibold text-[#5B3D00]">
                    Cross-Candidate Policy Comparison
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
                  aria-label="Select Kilifi policy priority to compare"
                  className="flex sm:flex-wrap items-center gap-x-2 sm:gap-x-3 border-b border-[#B5AA94] overflow-x-auto no-scrollbar"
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
                        className={`px-2.5 pb-2.5 pt-2 min-h-[40px] lg:min-h-[38px] text-xs font-semibold border-b-2 -mb-px transition-colors whitespace-nowrap shrink-0 ${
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

              <div className="divide-y divide-[#B5AA94] border-y border-[#B5AA94]">
                {filteredAspirants.map((aspirant) => {
                  const commitments = getAspirantPolicyCommitments(aspirant);
                  const current = commitments.find(
                    (c) => c.domainId === matrixDomain
                  );
                  if (!current) return null;
                  const count = endorsementCounts.get(aspirant.id) ?? 0;

                  const isSeatStart =
                    isContinuousMobileTube &&
                    firstIdBySeat.get(aspirant.seat) === aspirant.id;

                  return (
                    <div
                      key={aspirant.id}
                      ref={
                        isSeatStart ? bindMobileSeatRef(aspirant.seat) : undefined
                      }
                      className="py-3 sm:py-5 px-2.5 sm:px-3 -mx-2.5 sm:-mx-3 rounded-md hover:bg-[#F1EAD9] transition-colors duration-150 grid grid-cols-1 lg:grid-cols-12 gap-2.5 sm:gap-4 items-start"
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
                        <div className="flex flex-wrap items-center gap-2 text-xs">
                          <span className="font-semibold text-[#5B3D00]">
                            {current.level}
                          </span>
                          {count > 0 && (
                            <>
                              <span aria-hidden="true" className="text-[#6B6252]">
                                ·
                              </span>
                              <span className="font-mono tabular-nums text-[#1F2735]">
                                {count}{' '}
                                {count === 1 ? 'endorsement' : 'endorsements'}
                              </span>
                            </>
                          )}
                        </div>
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
