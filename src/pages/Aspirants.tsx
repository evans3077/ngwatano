import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { RotateCcw, Search } from 'lucide-react';
import { AspirantCard } from '../components/AspirantCard';
import {
  ALL_CONSTITUENCY_NAMES,
  getAllWards,
  getWardsForConstituency,
} from '../data/kilifiGeography';
import { loadDatabase } from '../services/storageService';
import { SEAT_TYPES, type Aspirant, type SeatType } from '../types/ngwatano';

type SeatFilter = 'All' | SeatType;

export function Aspirants() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialSeat = (searchParams.get('seat') as SeatFilter) || 'All';
  const initialConstituency = searchParams.get('constituency') || 'All';

  const [aspirants, setAspirants] = useState<Aspirant[]>([]);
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
  const [searchQuery, setSearchQuery] = useState<string>('');

  useEffect(() => {
    const db = loadDatabase();
    setAspirants(db.aspirants.filter((a) => a.endorsedStatus !== 'Archived'));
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

  const availableWards = useMemo(() => {
    if (selectedConstituency === 'All' || selectedConstituency === 'Countywide') {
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
    setSearchQuery('');
    setSearchParams({}, { replace: true });
  };

  const filteredAspirants = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return aspirants.filter((a) => {
      if (selectedSeat !== 'All' && a.seat !== selectedSeat) return false;

      if (selectedConstituency !== 'All') {
        if (selectedConstituency === 'Countywide') {
          if (a.constituency !== 'Countywide') return false;
        } else {
          // Include countywide seats when filtering by a constituency OR match constituency directly?
          // Show exact constituency matches so geographic filtering is accurate.
          if (a.constituency !== selectedConstituency) return false;
        }
      }

      if (selectedWard !== 'All') {
        if (a.ward !== selectedWard) return false;
      }

      if (q) {
        const haystack = [
          a.fullName,
          a.seat,
          a.constituency,
          a.ward ?? '',
          a.tagline,
          a.bio,
        ]
          .join(' ')
          .toLowerCase();
        if (!haystack.includes(q)) return false;
      }

      return true;
    });
  }, [aspirants, selectedSeat, selectedConstituency, selectedWard, searchQuery]);

  const hasActiveFilter =
    selectedSeat !== 'All' ||
    selectedConstituency !== 'All' ||
    selectedWard !== 'All' ||
    searchQuery.trim().length > 0;

  return (
    <div>
      {/* Header */}
      <section className="bg-[#070B14] text-white border-b border-white/10">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 sm:py-12 space-y-4">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#FACC15]">
            Kilifi County Directory
          </p>
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="space-y-2 max-w-2xl">
              <h1 className="font-display text-3xl sm:text-4xl font-bold text-white">
                Endorsed &amp; Community Aspirants
              </h1>
              <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
                Explore candidate manifestos, ward agendas, and campaign updates across
                Governor, Senator, Women Representative, MP, and MCA seats in Kilifi
                County.
              </p>
            </div>
            <p className="text-sm text-slate-300 font-mono tabular-nums whitespace-nowrap">
              {filteredAspirants.length} of {aspirants.length} profiles
            </p>
          </div>
        </div>
      </section>

      {/* Filter Controls */}
      <section className="bg-white border-b border-slate-200">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-5 space-y-4">
          {/* Seat Segmented Tabs */}
          <div
            role="tablist"
            aria-label="Filter aspirants by electoral seat"
            className="flex flex-wrap items-center gap-1.5 p-1 bg-slate-100 rounded-lg w-fit max-w-full"
          >
            {(['All', ...SEAT_TYPES] as SeatFilter[]).map((seat) => {
              const active = selectedSeat === seat;
              return (
                <button
                  key={seat}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => handleSeatChange(seat)}
                  className={`px-3.5 py-2 min-h-[40px] rounded-md text-xs sm:text-sm font-semibold whitespace-nowrap shrink-0 transition-colors ${
                    active
                      ? 'bg-[#070B14] text-[#FACC15]'
                      : 'text-slate-700 hover:text-slate-950 hover:bg-white/60'
                  }`}
                >
                  {seat}
                </button>
              );
            })}
          </div>

          {/* Search + Constituency + Ward */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3">
            <div className="lg:col-span-5 relative">
              <label htmlFor="aspirant-search" className="sr-only">
                Search aspirants
              </label>
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                id="aspirant-search"
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search name, manifesto focus, or location..."
                className="w-full pl-10 pr-4 py-2.5 min-h-[44px] rounded-lg border border-slate-300 bg-white text-sm text-slate-950 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#FACC15] focus:border-slate-900"
              />
            </div>

            <div className="lg:col-span-3">
              <label htmlFor="constituency-filter" className="sr-only">
                Filter by constituency
              </label>
              <select
                id="constituency-filter"
                value={selectedConstituency}
                onChange={(e) => handleConstituencyChange(e.target.value)}
                className="w-full px-3.5 py-2.5 min-h-[44px] rounded-lg border border-slate-300 bg-white text-sm text-slate-950 focus:outline-none focus:ring-2 focus:ring-[#FACC15] focus:border-slate-900"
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

            <div className="lg:col-span-3">
              <label htmlFor="ward-filter" className="sr-only">
                Filter by ward
              </label>
              <select
                id="ward-filter"
                value={selectedWard}
                onChange={(e) => setSelectedWard(e.target.value)}
                className="w-full px-3.5 py-2.5 min-h-[44px] rounded-lg border border-slate-300 bg-white text-sm text-slate-950 focus:outline-none focus:ring-2 focus:ring-[#FACC15] focus:border-slate-900"
              >
                <option value="All">All Wards</option>
                {availableWards.map((ward) => (
                  <option key={ward} value={ward}>
                    {ward}
                  </option>
                ))}
              </select>
            </div>

            <div className="lg:col-span-1 flex items-center">
              <button
                type="button"
                onClick={handleResetFilters}
                disabled={!hasActiveFilter}
                title="Reset filters"
                className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2.5 min-h-[44px] rounded-lg border border-slate-300 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors whitespace-nowrap"
              >
                <RotateCcw className="w-4 h-4" />
                <span className="lg:hidden">Reset</span>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Directory Grid */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 py-10 sm:py-12">
        {filteredAspirants.length === 0 ? (
          <div className="bg-white border border-slate-200 rounded-xl p-10 text-center space-y-4 max-w-lg mx-auto">
            <h2 className="font-display text-xl font-bold text-slate-950">
              No Matching Aspirants Found
            </h2>
            <p className="text-sm text-slate-600">
              No profiles match the current seat, constituency, or ward filter. Try
              clearing your filters to view the full Kilifi County slate.
            </p>
            <button
              type="button"
              onClick={handleResetFilters}
              className="inline-flex items-center justify-center px-4 py-2.5 min-h-[44px] rounded-lg bg-[#FACC15] text-[#070B14] text-sm font-semibold hover:bg-[#EAB308] transition-colors"
            >
              Reset All Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredAspirants.map((aspirant) => (
              <AspirantCard key={aspirant.id} aspirant={aspirant} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
