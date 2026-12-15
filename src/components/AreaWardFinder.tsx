import { useState, type FormEvent } from 'react';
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

  const activeConstituency =
    mode === 'home' ? homeArea : selectedConstituency;
  const activeWards = getWardsToDisplay(activeConstituency);

  const handleConstituencyPress = (name: string) => {
    if (mode === 'home') {
      if (name === 'Countywide') {
        navigate(buildDirectoryUrl({ constituency: 'Countywide' }));
        return;
      }
      setHomeArea((prev) => (prev === name ? '' : name));
      return;
    }

    onSelectConstituency?.(name);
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
    <div className="space-y-3">
      {/* Optional Direct Name / Ward Search */}
      {mode === 'home' ? (
        <form
          onSubmit={handleHomeSearchSubmit}
          className="flex items-stretch gap-2 max-w-xl"
        >
          <div className="relative flex-1 min-w-0">
            <label htmlFor="home-area-search" className="sr-only">
              Type your ward or candidate name
            </label>
            <Search className="w-4 h-4 text-[#363F4F] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              id="home-area-search"
              type="search"
              value={homeQuery}
              onChange={(e) => setHomeQuery(e.target.value)}
              placeholder="Type your ward or leader's name..."
              className="w-full pl-9 pr-3 py-2.5 min-h-[44px] rounded-md border border-[#6B6252] bg-white text-base sm:text-sm text-[#0B111C] placeholder:text-[#454E5E] focus:border-[#0B111C]"
            />
          </div>
          <button
            type="submit"
            className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 min-h-[44px] rounded-md bg-[#0D1524] text-[#F7D154] text-sm font-bold hover:bg-[#152033] transition-colors whitespace-nowrap shrink-0"
          >
            <span>Find</span>
            <ArrowRight className="w-4 h-4 shrink-0" />
          </button>
        </form>
      ) : (
        onSearchChange && (
          <div className="relative max-w-md">
            <label htmlFor="directory-search" className="sr-only">
              Type a candidate name, ward, or issue
            </label>
            <Search className="w-4 h-4 text-[#363F4F] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              id="directory-search"
              type="search"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Type name, ward, or issue..."
              className="w-full pl-9 pr-3 py-2.5 min-h-[44px] rounded-md border border-[#6B6252] bg-white text-base sm:text-sm text-[#0B111C] placeholder:text-[#454E5E] focus:border-[#0B111C]"
            />
          </div>
        )
      )}

      {/* Step 1: Compact 7 Constituencies + Countywide Strip (Zero Heavy Cards) */}
      <div className="space-y-1.5">
        <p className="text-xs font-semibold text-[#5B3D00]">
          {mode === 'home'
            ? 'Step 1 · Tap your constituency:'
            : 'Filter by area:'}
        </p>

        <div
          role="group"
          aria-label="Kilifi constituencies"
          className="flex flex-wrap items-center gap-1.5 sm:gap-2"
        >
          {areas.map((item) => {
            const isSelected = activeConstituency === item.value;
            const hasSubWards =
              item.value !== 'All' && item.value !== 'Countywide';
            return (
              <button
                key={item.value}
                type="button"
                aria-pressed={isSelected}
                aria-expanded={
                  mode === 'home' && hasSubWards ? isSelected : undefined
                }
                onClick={() => handleConstituencyPress(item.value)}
                className={`inline-flex items-center gap-1 px-3 py-2 min-h-[44px] sm:min-h-[40px] rounded-md border text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap ${
                  isSelected
                    ? 'bg-[#0D1524] text-[#F7D154] border-[#0D1524]'
                    : 'bg-white text-[#0B111C] border-[#B5AA94] hover:border-[#8E6300] hover:bg-[#FBF8F1]'
                }`}
              >
                <span>{item.label}</span>
                {mode === 'home' && hasSubWards && (
                  <ChevronDown
                    className={`w-3.5 h-3.5 transition-transform duration-150 ${
                      isSelected ? 'rotate-180 text-[#F7D154]' : 'text-[#363F4F]'
                    }`}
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
          aria-live="polite"
          className="ngwatano-panel-enter bg-white border border-[#B5AA94] rounded-md p-3 sm:p-4 space-y-2.5"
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

          <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
            {mode === 'home' ? (
              <>
                <Link
                  to={buildDirectoryUrl({ constituency: activeConstituency })}
                  className="inline-flex items-center gap-1 px-3 py-2 min-h-[44px] sm:min-h-[38px] rounded-md bg-[#E2AD24] text-[#0B111C] border border-[#8E6300] text-xs sm:text-sm font-bold hover:bg-[#F0C042] transition-colors whitespace-nowrap"
                >
                  <span>All {activeConstituency}</span>
                  <ArrowRight className="w-3.5 h-3.5 shrink-0" />
                </Link>
                {activeWards.map((ward) => (
                  <Link
                    key={ward}
                    to={buildDirectoryUrl({
                      constituency: activeConstituency,
                      ward,
                    })}
                    className="inline-flex items-center px-3 py-2 min-h-[44px] sm:min-h-[38px] rounded-md border border-[#B5AA94] bg-[#FBF8F1] text-xs sm:text-sm font-semibold text-[#0B111C] hover:border-[#8E6300] hover:bg-[#F1EAD9] transition-colors whitespace-nowrap"
                  >
                    {ward}
                  </Link>
                ))}
              </>
            ) : (
              <>
                <button
                  type="button"
                  aria-pressed={selectedWard === 'All'}
                  onClick={() => onSelectWard?.('All')}
                  className={`inline-flex items-center px-3 py-2 min-h-[44px] sm:min-h-[38px] rounded-md border text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap ${
                    selectedWard === 'All'
                      ? 'bg-[#E2AD24] text-[#0B111C] border-[#8E6300]'
                      : 'bg-[#FBF8F1] text-[#0B111C] border-[#B5AA94] hover:border-[#8E6300]'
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
                      className={`inline-flex items-center px-3 py-2 min-h-[44px] sm:min-h-[38px] rounded-md border text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap ${
                        isWardSelected
                          ? 'bg-[#0D1524] text-[#F7D154] border-[#0D1524]'
                          : 'bg-[#FBF8F1] text-[#0B111C] border-[#B5AA94] hover:border-[#8E6300]'
                      }`}
                    >
                      {ward}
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
