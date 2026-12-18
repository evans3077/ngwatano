import { useRef, useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, ChevronDown, Search, X } from 'lucide-react';
import { ALL_CONSTITUENCY_NAMES } from '../data/kilifiGeography';
import {
  buildDirectoryUrl,
  getWardsToDisplay,
} from '../utils/areaNavigation';

interface AreaWardFinderProps {
  mode: 'home' | 'directory';
  selectedConstituency?: string;
  selectedWard?: string;
  onSelectConstituency?: (constituency: string) => void;
  onSelectWard?: (ward: string) => void;
  searchQuery?: string;
  onSearchChange?: (query: string) => void;
}

export function AreaWardFinder({
  mode,
  selectedConstituency = 'All',
  selectedWard = 'All',
  onSelectConstituency,
  onSelectWard,
  searchQuery = '',
  onSearchChange,
}: AreaWardFinderProps) {
  const navigate = useNavigate();
  const [homeArea, setHomeArea] = useState<string>('');
  const [homeQuery, setHomeQuery] = useState<string>('');
  const wardPanelRef = useRef<HTMLDivElement | null>(null);

  const activeConstituency =
    mode === 'home' ? homeArea : selectedConstituency;
  const activeWards = getWardsToDisplay(activeConstituency);

  const scrollWardsIntoViewIfNeeded = () => {
    if (typeof window === 'undefined' || window.innerWidth >= 640) return;
    window.requestAnimationFrame(() => {
      const panel = wardPanelRef.current;
      if (!panel) return;
      const rect = panel.getBoundingClientRect();
      if (rect.bottom > window.innerHeight - 16) {
        panel.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }
    });
  };

  const handleConstituencyPress = (name: string) => {
    if (mode === 'home') {
      if (name === 'Countywide') {
        navigate(buildDirectoryUrl({ constituency: 'Countywide' }));
        return;
      }
      const next = homeArea === name ? '' : name;
      setHomeArea(next);
      if (next) {
        scrollWardsIntoViewIfNeeded();
      }
      return;
    }

    onSelectConstituency?.(name);
    if (name !== 'All' && name !== 'Countywide') {
      scrollWardsIntoViewIfNeeded();
    }
  };

  const handleHomeSearchSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = homeQuery.trim();
    if (!trimmed) {
      navigate('/aspirants');
      return;
    }
    navigate(buildDirectoryUrl({ query: trimmed }));
  };

  const areas: Array<{ value: string; label: string }> = [
    ...(mode === 'directory' ? [{ value: 'All', label: 'All Kilifi' }] : []),
    ...ALL_CONSTITUENCY_NAMES.map((name) => ({ value: name, label: name })),
    { value: 'Countywide', label: 'Countywide' },
  ];

  return (
    <div className="space-y-3.5 sm:space-y-3">
      {/* Direct Name / Ward Search (Unified Single-Frame Bar) */}
      {mode === 'home' ? (
        <form
          onSubmit={handleHomeSearchSubmit}
          className="flex items-center gap-1 p-1 rounded-lg border border-[#5E697B] bg-white shadow-xs focus-within:border-[#0B111C] focus-within:ring-2 focus-within:ring-[#0D1524]/15 transition-shadow"
        >
          <div className="relative flex-1 min-w-0">
            <label htmlFor="home-area-search" className="sr-only">
              Search ward or candidate name
            </label>
            <Search
              aria-hidden="true"
              className="w-4 h-4 text-[#363F4F] absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none"
            />
            <input
              id="home-area-search"
              type="search"
              value={homeQuery}
              onChange={(e) => setHomeQuery(e.target.value)}
              placeholder="Search ward or leader..."
              className="w-full pl-8 pr-2 py-2 min-h-[40px] bg-transparent text-base sm:text-sm text-[#0B111C] placeholder:text-[#454E5E] focus:outline-none"
            />
          </div>
          <button
            type="submit"
            className="inline-flex items-center justify-center gap-1.5 px-4 py-2 min-h-[40px] rounded-md bg-[#0D1524] text-[#F7D154] text-xs sm:text-sm font-bold hover:bg-[#152033] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <span>Find</span>
            <ArrowRight className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
          </button>
        </form>
      ) : (
        onSearchChange && (
          <div className="relative max-w-md">
            <label htmlFor="directory-search" className="sr-only">
              Search candidate name, ward, or issue
            </label>
            <Search
              aria-hidden="true"
              className="w-4 h-4 text-[#363F4F] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
            />
            <input
              id="directory-search"
              type="search"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search name, ward, or issue..."
              className="w-full pl-9 pr-9 py-2.5 min-h-[44px] rounded-lg border border-[#5E697B] bg-white text-base sm:text-sm text-[#0B111C] placeholder:text-[#454E5E] focus:border-[#0B111C] focus:outline-none focus:ring-2 focus:ring-[#0D1524]/15"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => onSearchChange('')}
                aria-label="Clear search"
                className="absolute right-1.5 top-1/2 -translate-y-1/2 inline-flex items-center justify-center w-8 h-8 rounded-md text-[#363F4F] hover:text-[#0B111C] hover:bg-[#EEF2F6]"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
        )
      )}

      {/* Step 1: Symmetrical 2x4 Mobile Grid & 4x2 Desktop Grid on Home */}
      <div className="space-y-2.5">
        <p className="text-xs font-semibold text-[#5B3D00]">
          {mode === 'home'
            ? 'Step 1 · Tap your constituency:'
            : 'Filter by area:'}
        </p>

        <div
          role="group"
          aria-label="Kilifi constituencies"
          className={
            mode === 'home'
              ? 'grid grid-cols-2 sm:grid-cols-4 gap-2'
              : 'grid grid-cols-2 gap-2 sm:flex sm:flex-wrap sm:items-center'
          }
        >
          {areas.map((item) => {
            const isSelected = activeConstituency === item.value;
            const isAllOption = item.value === 'All';
            const isCountywide = item.value === 'Countywide';
            const hasSubWards = !isAllOption && !isCountywide;
            return (
              <button
                key={item.value}
                type="button"
                aria-pressed={isSelected}
                aria-expanded={
                  mode === 'home' && hasSubWards ? isSelected : undefined
                }
                onClick={() => handleConstituencyPress(item.value)}
                className={`inline-flex items-center justify-between gap-1.5 px-3 py-2.5 sm:py-2 min-h-[44px] sm:min-h-[42px] rounded-md border text-[13px] sm:text-sm font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                  isAllOption ? 'col-span-2 sm:col-span-1 justify-center' : ''
                } ${
                  mode === 'directory' ? 'sm:justify-center' : ''
                } ${
                  isSelected
                    ? 'bg-[#0D1524] text-[#F7D154] border-[#0D1524]'
                    : isCountywide && mode === 'home'
                    ? 'bg-[#F8FAFC] text-[#0B111C] border-[#CBD5E1] hover:border-[#8E6300] hover:bg-white'
                    : 'bg-white text-[#0B111C] border-[#CBD5E1] hover:border-[#8E6300] hover:bg-[#F8FAFC]'
                }`}
              >
                <span className="truncate">{item.label}</span>
                {mode === 'home' && hasSubWards && (
                  <ChevronDown
                    aria-hidden="true"
                    className={`w-3.5 h-3.5 shrink-0 transition-transform duration-150 ${
                      isSelected ? 'rotate-180 text-[#F7D154]' : 'text-[#363F4F]'
                    }`}
                  />
                )}
                {mode === 'home' && isCountywide && (
                  <ArrowRight
                    aria-hidden="true"
                    className="w-3.5 h-3.5 shrink-0 text-[#0D3456]"
                  />
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Step 2: Only the 4-7 Wards Inside the Chosen Constituency */}
      {activeWards.length > 0 && (
        <div
          ref={wardPanelRef}
          aria-live="polite"
          className="ngwatano-panel-enter pt-3 border-t border-[#CBD5E1] space-y-2.5"
        >
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs font-semibold text-[#0B111C]">
              Step 2 · Pick a ward in{' '}
              <span className="text-[#5B3D00]">{activeConstituency}</span>:
            </p>
            {mode === 'home' && (
              <button
                type="button"
                onClick={() => setHomeArea('')}
                aria-label="Close ward list"
                className="inline-flex items-center gap-1 px-2 py-1 min-h-[36px] text-xs font-semibold text-[#363F4F] hover:text-[#0B111C]"
              >
                <X className="w-3.5 h-3.5" />
                <span>Close</span>
              </button>
            )}
          </div>

          <div className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap sm:items-center">
            {mode === 'home' ? (
              <>
                <Link
                  to={buildDirectoryUrl({ constituency: activeConstituency })}
                  className="col-span-2 sm:col-span-1 inline-flex items-center justify-center sm:justify-start gap-1.5 px-3 py-2.5 sm:py-2 min-h-[44px] sm:min-h-[38px] rounded-md bg-[#0D1524] text-white text-[13px] sm:text-sm font-bold hover:bg-[#152033] transition-colors whitespace-nowrap"
                >
                  <span>All {activeConstituency} candidates</span>
                  <ArrowRight className="w-3.5 h-3.5 text-[#F7D154] shrink-0" />
                </Link>
                {activeWards.map((ward) => (
                  <Link
                    key={ward}
                    to={buildDirectoryUrl({
                      constituency: activeConstituency,
                      ward,
                    })}
                    className="inline-flex items-center justify-between sm:justify-start gap-1 px-3 py-2.5 sm:py-2 min-h-[44px] sm:min-h-[38px] rounded-md border border-[#CBD5E1] bg-[#F8FAFC] text-[13px] sm:text-sm font-semibold text-[#0B111C] hover:border-[#8E6300] hover:bg-[#EEF2F6] transition-colors whitespace-nowrap"
                  >
                    <span className="truncate">{ward}</span>
                  </Link>
                ))}
              </>
            ) : (
              <>
                <button
                  type="button"
                  aria-pressed={selectedWard === 'All'}
                  onClick={() => onSelectWard?.('All')}
                  className={`col-span-2 sm:col-span-1 inline-flex items-center justify-center px-3 py-2.5 sm:py-2 min-h-[44px] sm:min-h-[38px] rounded-md border text-[13px] sm:text-sm font-semibold transition-colors whitespace-nowrap ${
                    selectedWard === 'All'
                      ? 'bg-[#0D1524] text-[#F7D154] border-[#0D1524]'
                      : 'bg-[#F8FAFC] text-[#0B111C] border-[#CBD5E1] hover:border-[#0D3456]'
                  }`}
                >
                  All {activeConstituency} Wards
                </button>
                {activeWards.map((ward) => {
                  const isWardSelected = selectedWard === ward;
                  return (
                    <button
                      key={ward}
                      type="button"
                      aria-pressed={isWardSelected}
                      onClick={() =>
                        onSelectWard?.(isWardSelected ? 'All' : ward)
                      }
                      className={`inline-flex items-center justify-start px-3 py-2.5 sm:py-2 min-h-[44px] sm:min-h-[38px] rounded-md border text-[13px] sm:text-sm font-semibold transition-colors whitespace-nowrap ${
                        isWardSelected
                          ? 'bg-[#0D1524] text-[#F7D154] border-[#0D1524]'
                          : 'bg-[#F8FAFC] text-[#0B111C] border-[#CBD5E1] hover:border-[#8E6300]'
                      }`}
                    >
                      <span className="truncate">{ward}</span>
                    </button>
                  );
                })}
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
