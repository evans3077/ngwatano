import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Calendar,
  CalendarPlus,
  ChevronDown,
  Clock,
  MapPin,
  MessageCircle,
  RotateCcw,
  Search,
  Users,
  X,
} from 'lucide-react';
import { ALL_CONSTITUENCY_NAMES } from '../data/kilifiGeography';
import { loadDatabase } from '../services/storageService';
import type { CommunityEvent } from '../types/ngwatano';
import {
  buildEventWhatsAppUrl,
  downloadEventIcs,
  formatLocationLabel,
  formatLongDate,
  formatMonthKeyHeading,
  formatShortDateRange,
  getMonthKey,
  getTodayIsoDate,
  splitTimelineDateParts,
} from '../utils/calendarUtils';

type HorizonFilter = 'upcoming' | 'archive' | 'all';

interface RoadMonthGroup {
  monthKey: string;
  heading: string;
  items: CommunityEvent[];
}

export function Events() {
  const [events, setEvents] = useState<CommunityEvent[]>([]);
  const [horizon, setHorizon] = useState<HorizonFilter>('upcoming');
  const [selectedMonth, setSelectedMonth] = useState<string>('All');
  const [selectedConstituency, setSelectedConstituency] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [activeScrollId, setActiveScrollId] = useState<string | null>(null);
  const [roadProgress, setRoadProgress] = useState<number>(0);
  const [posterPreview, setPosterPreview] = useState<CommunityEvent | null>(null);

  const roadContainerRef = useRef<HTMLDivElement | null>(null);
  const stopRefs = useRef<Record<string, HTMLElement | null>>({});

  const todayIso = useMemo(() => getTodayIsoDate(), []);
  const todayMonthKey = useMemo(() => getMonthKey(todayIso), [todayIso]);

  useEffect(() => {
    const syncEvents = () => {
      setEvents(loadDatabase().events);
    };
    syncEvents();
    window.addEventListener('ngwatano-db-updated', syncEvents);
    return () => window.removeEventListener('ngwatano-db-updated', syncEvents);
  }, []);

  useEffect(() => {
    if (!posterPreview) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setPosterPreview(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [posterPreview]);

  const upcomingCount = useMemo(
    () => events.filter((e) => e.status !== 'Recap').length,
    [events]
  );
  const archiveCount = useMemo(
    () => events.filter((e) => e.status === 'Recap').length,
    [events]
  );

  // Scope by Upcoming vs Archive vs All
  const horizonEvents = useMemo(() => {
    return events
      .filter((evt) => {
        if (horizon === 'upcoming') return evt.status !== 'Recap';
        if (horizon === 'archive') return evt.status === 'Recap';
        return true;
      })
      .sort((a, b) =>
        horizon === 'archive'
          ? b.date.localeCompare(a.date)
          : a.date.localeCompare(b.date)
      );
  }, [events, horizon]);

  const availableMonths = useMemo(() => {
    const set = new Set<string>();
    horizonEvents.forEach((evt) => set.add(getMonthKey(evt.date)));
    return Array.from(set).sort((a, b) =>
      horizon === 'archive' ? b.localeCompare(a) : a.localeCompare(b)
    );
  }, [horizonEvents, horizon]);

  const filteredEvents = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return horizonEvents.filter((evt) => {
      if (selectedMonth !== 'All' && getMonthKey(evt.date) !== selectedMonth) {
        return false;
      }
      if (
        selectedConstituency !== 'All' &&
        evt.constituency !== selectedConstituency
      ) {
        return false;
      }
      if (q) {
        const hay = `${evt.title} ${evt.venue} ${evt.constituency} ${evt.ward ?? ''} ${evt.chairpersonOrHost ?? ''} ${evt.summary}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [horizonEvents, selectedMonth, selectedConstituency, searchQuery]);

  const monthGroups = useMemo<RoadMonthGroup[]>(() => {
    const map = new Map<string, CommunityEvent[]>();
    filteredEvents.forEach((evt) => {
      const key = getMonthKey(evt.date);
      const list = map.get(key) ?? [];
      list.push(evt);
      map.set(key, list);
    });

    if (
      selectedMonth === 'All' &&
      horizon !== 'archive' &&
      !map.has(todayMonthKey) &&
      filteredEvents.some((e) => e.date >= todayIso) &&
      filteredEvents.some((e) => e.date < todayIso)
    ) {
      map.set(todayMonthKey, []);
    }

    return Array.from(map.entries())
      .sort(([a], [b]) =>
        horizon === 'archive' ? b.localeCompare(a) : a.localeCompare(b)
      )
      .map(([monthKey, items]) => ({
        monthKey,
        heading: formatMonthKeyHeading(monthKey),
        items,
      }));
  }, [filteredEvents, selectedMonth, horizon, todayMonthKey, todayIso]);

  // Smooth rAF scroll choreography: fills the gold progress filament and highlights the stop in the focal reading band
  useEffect(() => {
    if (filteredEvents.length === 0) {
      setRoadProgress(0);
      setActiveScrollId(null);
      return;
    }

    let rafId = 0;

    const updateRoadFocus = () => {
      rafId = 0;
      const container = roadContainerRef.current;
      if (!container) return;

      const viewportH = window.innerHeight;
      const focalY = viewportH * 0.38;
      const rect = container.getBoundingClientRect();

      if (rect.height > 0) {
        const raw = (focalY - rect.top) / rect.height;
        const clamped = Math.max(0.03, Math.min(1, raw));
        setRoadProgress(clamped);
      }

      let closestId: string | null = null;
      let closestDist = Infinity;

      filteredEvents.forEach((evt) => {
        const node = stopRefs.current[evt.id];
        if (!node) return;
        const r = node.getBoundingClientRect();
        // Consider elements near or within the viewport
        if (r.bottom < -40 || r.top > viewportH + 40) return;
        const centerY = r.top + Math.min(r.height, 80) * 0.5;
        const dist = Math.abs(centerY - focalY);
        if (dist < closestDist) {
          closestDist = dist;
          closestId = evt.id;
        }
      });

      if (!closestId && filteredEvents.length > 0) {
        closestId = filteredEvents[0].id;
      }
      setActiveScrollId(closestId);
    };

    const onScrollOrResize = () => {
      if (rafId) return;
      rafId = window.requestAnimationFrame(updateRoadFocus);
    };

    updateRoadFocus();
    window.addEventListener('scroll', onScrollOrResize, { passive: true });
    window.addEventListener('resize', onScrollOrResize, { passive: true });

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScrollOrResize);
      window.removeEventListener('resize', onScrollOrResize);
    };
  }, [filteredEvents]);

  const activeScrollIndex = useMemo(
    () =>
      activeScrollId
        ? filteredEvents.findIndex((e) => e.id === activeScrollId)
        : -1,
    [filteredEvents, activeScrollId]
  );

  const hasActiveFilter =
    selectedMonth !== 'All' ||
    selectedConstituency !== 'All' ||
    searchQuery.trim().length > 0;

  const handleHorizonChange = (next: HorizonFilter) => {
    setHorizon(next);
    setSelectedMonth('All');
    setExpandedId(null);
  };

  const handleReset = () => {
    setSelectedMonth('All');
    setSelectedConstituency('All');
    setSearchQuery('');
  };

  return (
    <div className="bg-[#F8F6F1] min-h-[70vh]">
      {/* 1. Quiet Header */}
      <section className="bg-[#0B1220] text-white border-b border-white/10">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 sm:py-10 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="space-y-1.5 max-w-xl">
            <h1 className="font-display text-3xl sm:text-4xl font-bold text-white leading-tight">
              Events &amp; Baraza Schedule
            </h1>
            <p className="text-sm text-slate-300 leading-relaxed">
              Follow the Kilifi calendar road and click any stop to inspect venue,
              host, and share options.
            </p>
          </div>
          <p className="font-mono tabular-nums text-xs text-slate-300 whitespace-nowrap">
            {upcomingCount} upcoming · {archiveCount} archive
          </p>
        </div>
      </section>

      {/* 2. Single Compact Filter Strip */}
      <section className="bg-white border-b border-[#E2DDD2]">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-3.5 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          {/* Upcoming vs Archive Toggle */}
          <div
            role="tablist"
            aria-label="Filter events by time"
            className="grid grid-cols-3 sm:inline-flex items-center gap-1 p-1 bg-[#F2EFE9] rounded-md w-full sm:w-auto shrink-0"
          >
            {(
              [
                { id: 'upcoming', label: `Upcoming (${upcomingCount})` },
                { id: 'archive', label: `Archive (${archiveCount})` },
                { id: 'all', label: 'All' },
              ] as const
            ).map((tab) => {
              const active = horizon === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => handleHorizonChange(tab.id)}
                  className={`px-2.5 sm:px-3 py-2 sm:py-1.5 min-h-[44px] sm:min-h-[38px] rounded text-xs font-semibold font-mono tabular-nums whitespace-nowrap ngwatano-gpu-glide ${
                    active
                      ? 'bg-[#0B1220] text-[#E3B84F]'
                      : 'text-slate-700 hover:text-[#0B1220]'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          {/* Month, Constituency, Search */}
          <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-2.5 flex-1 lg:justify-end">
            <div>
              <label htmlFor="road-month-filter" className="sr-only">
                Filter by month
              </label>
              <select
                id="road-month-filter"
                value={selectedMonth}
                onChange={(e) => setSelectedMonth(e.target.value)}
                className="w-full sm:w-auto px-3 py-2 sm:py-1.5 min-h-[44px] sm:min-h-[38px] rounded-md border border-[#D5CFC2] bg-white text-base sm:text-sm text-[#0B1220] focus:outline-none focus:ring-2 focus:ring-[#C69722]"
              >
                <option value="All">All Months</option>
                {availableMonths.map((m) => (
                  <option key={m} value={m}>
                    {formatMonthKeyHeading(m)}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="road-constituency-filter" className="sr-only">
                Filter by Kilifi constituency
              </label>
              <select
                id="road-constituency-filter"
                value={selectedConstituency}
                onChange={(e) => setSelectedConstituency(e.target.value)}
                className="w-full sm:w-auto px-3 py-2 sm:py-1.5 min-h-[44px] sm:min-h-[38px] rounded-md border border-[#D5CFC2] bg-white text-base sm:text-sm text-[#0B1220] focus:outline-none focus:ring-2 focus:ring-[#C69722]"
              >
                <option value="All">All Constituencies</option>
                <option value="Countywide">Countywide</option>
                {ALL_CONSTITUENCY_NAMES.map((name) => (
                  <option key={name} value={name}>
                    {name}
                  </option>
                ))}
              </select>
            </div>

            <div className="relative col-span-2 sm:col-span-1 sm:flex-1 lg:flex-initial lg:w-52 min-w-0">
              <label htmlFor="road-search" className="sr-only">
                Search events
              </label>
              <Search className="w-4 h-4 sm:w-3.5 sm:h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                id="road-search"
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search venue, ward..."
                className="w-full pl-9 sm:pl-8 pr-3 py-2 sm:py-1.5 min-h-[44px] sm:min-h-[38px] rounded-md border border-[#D5CFC2] bg-white text-base sm:text-sm text-[#0B1220] placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#C69722]"
              />
            </div>

            {hasActiveFilter && (
              <button
                type="button"
                onClick={handleReset}
                className="col-span-2 sm:col-span-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 sm:py-1.5 min-h-[44px] sm:min-h-[38px] rounded-md border border-[#D5CFC2] text-xs font-semibold text-[#0B1220] hover:bg-[#F2EFE9] ngwatano-gpu-glide whitespace-nowrap"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset</span>
              </button>
            )}
          </div>
        </div>
      </section>

      {/* 3. Vertical Road / Line with Scroll-Linked Brass Progress & Expandable Stops */}
      <section className="max-w-4xl mx-auto px-4 sm:px-6 py-8 sm:py-12">
        {monthGroups.length === 0 ? (
          <div className="bg-white border border-[#E2DDD2] rounded-lg p-8 sm:p-10 text-center space-y-3">
            <p className="font-display text-lg font-bold text-[#0B1220]">
              No Events Found for This Filter
            </p>
            <p className="text-sm text-slate-600">
              Try resetting your filters or switching between Upcoming and Archive.
            </p>
            <div className="pt-1 flex flex-wrap justify-center gap-2.5">
              {hasActiveFilter && (
                <button
                  type="button"
                  onClick={handleReset}
                  className="inline-flex items-center justify-center px-4 py-2.5 min-h-[44px] rounded-md bg-[#C69722] text-[#0B1220] text-xs font-bold hover:bg-[#AD8218]"
                >
                  Reset Filters
                </button>
              )}
              {horizon !== 'all' && (
                <button
                  type="button"
                  onClick={() => handleHorizonChange('all')}
                  className="inline-flex items-center justify-center px-4 py-2.5 min-h-[44px] rounded-md border border-[#D5CFC2] text-[#0B1220] text-xs font-semibold hover:bg-[#F2EFE9]"
                >
                  View All Events
                </button>
              )}
            </div>
          </div>
        ) : (
          <div ref={roadContainerRef} className="relative pl-6 sm:pl-9">
            {/* Continuous Base Road Track */}
            <div
              aria-hidden="true"
              className="absolute left-[7px] sm:left-[11px] top-3 bottom-3 w-[2px] bg-[#E2DDD2]"
            />

            {/* GPU Scroll-Linked Gold Filament */}
            <div
              aria-hidden="true"
              className="absolute left-[7px] sm:left-[11px] top-3 bottom-3 w-[2px] bg-[#C69722] origin-top will-change-transform pointer-events-none"
              style={{ transform: `scaleY(${roadProgress})` }}
            />

            <div className="space-y-10">
              {monthGroups.map((group) => {
                const isTodayMonth =
                  horizon !== 'archive' && group.monthKey === todayMonthKey;
                const firstUpcomingIdx = isTodayMonth
                  ? group.items.findIndex((evt) => evt.date >= todayIso)
                  : -1;
                const todayInsertIdx = !isTodayMonth
                  ? -1
                  : firstUpcomingIdx === -1
                  ? group.items.length
                  : firstUpcomingIdx;

                const groupHasFocalStop = group.items.some(
                  (e) => e.id === activeScrollId || e.id === expandedId
                );

                return (
                  <div key={group.monthKey} className="space-y-2">
                    {/* Month Chapter Milestone along the Road */}
                    <div className="relative flex items-baseline justify-between border-b border-[#0B1220]/15 pb-2 pt-1">
                      <span
                        aria-hidden="true"
                        className={`absolute -left-[20px] sm:-left-[28px] top-[14px] w-2 h-2 rounded-full ring-4 ring-[#F8F6F1] ngwatano-gpu-glide ${
                          groupHasFocalStop ? 'bg-[#C69722] scale-125' : 'bg-[#0B1220]/40'
                        }`}
                      />
                      <h2
                        className={`font-display text-xl sm:text-2xl font-bold ngwatano-gpu-glide ${
                          groupHasFocalStop ? 'text-[#0B1220]' : 'text-[#0B1220]/80'
                        }`}
                      >
                        {group.heading}
                      </h2>
                      <span className="font-mono tabular-nums text-xs text-slate-600">
                        {group.items.length}{' '}
                        {group.items.length === 1 ? 'stop' : 'stops'}
                      </span>
                    </div>

                    <div className="divide-y divide-[#E2DDD2]/80">
                      {group.items.map((evt, idx) => {
                        const globalIdx = filteredEvents.findIndex(
                          (item) => item.id === evt.id
                        );
                        const isTraversed =
                          activeScrollIndex >= 0 && globalIdx <= activeScrollIndex;
                        const isInFocusBand = activeScrollId === evt.id;

                        return (
                          <div key={evt.id}>
                            {isTodayMonth && idx === todayInsertIdx && (
                              <TodayRoadMarker todayIso={todayIso} />
                            )}
                            <RoadStopItem
                              evt={evt}
                              isExpanded={expandedId === evt.id}
                              isInFocusBand={isInFocusBand}
                              isTraversed={isTraversed}
                              onToggle={() =>
                                setExpandedId((prev) =>
                                  prev === evt.id ? null : evt.id
                                )
                              }
                              onOpenPoster={setPosterPreview}
                              registerRef={(el) => {
                                stopRefs.current[evt.id] = el;
                              }}
                            />
                          </div>
                        );
                      })}

                      {isTodayMonth && todayInsertIdx === group.items.length && (
                        <TodayRoadMarker todayIso={todayIso} />
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </section>

      {/* Poster Lightbox */}
      {posterPreview && posterPreview.posterUrl && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={posterPreview.title}
          className="fixed inset-0 z-50 bg-[#0B1220]/85 flex items-center justify-center p-4"
          onClick={() => setPosterPreview(null)}
        >
          <div
            className="ngwatano-panel-enter relative max-w-2xl w-full bg-[#0B1220] rounded-lg overflow-hidden border border-white/15"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-4 px-4 sm:px-5 py-3 border-b border-white/10 text-white">
              <h3 className="font-display text-base font-bold truncate">
                {posterPreview.title}
              </h3>
              <button
                type="button"
                onClick={() => setPosterPreview(null)}
                aria-label="Close poster preview"
                className="w-11 h-11 inline-flex items-center justify-center rounded-md hover:bg-white/10 text-slate-200 shrink-0"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="max-h-[80dvh] overflow-auto flex justify-center bg-[#10192D] p-3 sm:p-4">
              <img
                src={posterPreview.posterUrl}
                alt={posterPreview.title}
                referrerPolicy="no-referrer"
                decoding="async"
                className="max-h-[74dvh] w-auto object-contain rounded"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function TodayRoadMarker({ todayIso }: { todayIso: string }) {
  return (
    <div className="relative py-2.5 flex items-center gap-3">
      <span
        aria-hidden="true"
        className="absolute -left-[22px] sm:-left-[30px] w-3 h-3 rounded-full bg-[#F8F6F1] border-2 border-[#C69722] ring-4 ring-[#F8F6F1]"
      />
      <span className="font-mono tabular-nums text-[11px] font-semibold text-[#8C660D] whitespace-nowrap">
        Today · {formatLongDate(todayIso)}
      </span>
      <span aria-hidden="true" className="h-px flex-1 bg-[#C69722]/45" />
    </div>
  );
}

interface RoadStopItemProps {
  evt: CommunityEvent;
  isExpanded: boolean;
  isInFocusBand: boolean;
  isTraversed: boolean;
  onToggle: () => void;
  onOpenPoster: (evt: CommunityEvent) => void;
  registerRef: (el: HTMLElement | null) => void;
}

function RoadStopItem({
  evt,
  isExpanded,
  isInFocusBand,
  isTraversed,
  onToggle,
  onOpenPoster,
  registerRef,
}: RoadStopItemProps) {
  const dateParts = splitTimelineDateParts(evt.date, evt.endDate);
  const isRecap = evt.status === 'Recap';
  const isMajor = evt.isMajorAnnouncement && !isRecap;

  // Dynamic road node state driven by expand, viewport focus, scroll traversal, and hover
  const markerClasses = isExpanded
    ? 'bg-[#C69722] border-[#0B1220] scale-125'
    : isInFocusBand
    ? isMajor
      ? 'bg-[#C69722] border-[#0B1220] scale-125'
      : 'bg-[#0B1220] border-[#C69722] scale-125'
    : isMajor
    ? 'bg-[#C69722] border-[#C69722] group-hover:scale-125 group-hover:border-[#0B1220]'
    : isTraversed
    ? 'bg-[#C69722] border-[#C69722] group-hover:scale-125'
    : isRecap
    ? 'bg-[#F8F6F1] border-slate-400 group-hover:scale-125 group-hover:border-[#C69722]'
    : 'bg-[#0B1220] border-[#0B1220] group-hover:scale-125 group-hover:bg-[#C69722] group-hover:border-[#C69722]';

  return (
    <article ref={registerRef} className="group relative py-1.5">
      {/* Road Stop Node (scales cleanly via GPU on scroll focus & pointer hover) */}
      <span
        aria-hidden="true"
        className={`absolute -left-[22px] sm:-left-[30px] top-[20px] sm:top-[22px] w-3 h-3 rounded-full border-2 ring-4 ring-[#F8F6F1] ngwatano-gpu-glide ${markerClasses}`}
      />

      <div
        className={`rounded-lg border ngwatano-gpu-glide ${
          isExpanded
            ? 'bg-white border-[#C69722]/70 my-1.5'
            : isInFocusBand
            ? 'bg-white/90 border-[#E2DDD2] group-hover:bg-white group-hover:border-[#C69722]/60'
            : 'bg-transparent border-transparent group-hover:bg-white group-hover:border-[#E2DDD2]'
        }`}
      >
        {/* Compact Collapsed Row: 2-tier scannable layout on mobile, 4-col tabular ledger on tablet/desktop */}
        <button
          type="button"
          onClick={onToggle}
          aria-expanded={isExpanded}
          className="w-full text-left px-3 sm:px-4 py-3 min-h-[44px] grid grid-cols-12 gap-x-2 gap-y-1 sm:gap-4 items-center focus-visible:outline-2 focus-visible:outline-[#C69722] rounded-lg"
        >
          {/* Date */}
          <span
            className={`col-span-6 sm:col-span-2 order-1 font-mono tabular-nums text-xs sm:text-sm font-semibold whitespace-nowrap ngwatano-gpu-glide ${
              isExpanded || isInFocusBand
                ? 'text-[#8C660D]'
                : isRecap
                ? 'text-slate-500 group-hover:text-[#0B1220]'
                : 'text-[#0B1220] group-hover:text-[#8C660D]'
            }`}
          >
            {dateParts.dayDisplay} {dateParts.monthShort}
          </span>

          {/* Constituency / Ward */}
          <span className="col-span-12 sm:col-span-3 order-4 sm:order-2 text-xs font-medium text-[#1E3A5F] truncate">
            {formatLocationLabel(evt)}
          </span>

          {/* Event Title (micro GPU slide on hover-capable screens) */}
          <span
            className={`col-span-12 sm:col-span-5 order-3 sm:order-3 font-display text-sm sm:text-base font-bold leading-snug ngwatano-gpu-glide ${
              isExpanded ? '' : 'sm:truncate sm:group-hover:translate-x-1'
            } ${
              isRecap
                ? 'text-slate-700 group-hover:text-[#0B1220]'
                : 'text-[#0B1220] group-hover:text-[#1E3A5F]'
            }`}
          >
            {evt.title}
          </span>

          {/* Category / Notice Indicator + Interactive Chevron */}
          <span className="col-span-6 sm:col-span-2 order-2 sm:order-4 flex items-center justify-end gap-2">
            <span
              className={`text-xs whitespace-nowrap ngwatano-gpu-glide ${
                isMajor
                  ? 'font-semibold text-[#8C660D]'
                  : evt.status === 'Postponed / Updated'
                  ? 'font-semibold text-[#8C660D]'
                  : isRecap
                  ? 'text-slate-500'
                  : 'text-slate-600 group-hover:text-[#0B1220]'
              }`}
            >
              {isMajor
                ? 'Major Notice'
                : evt.status === 'Postponed / Updated'
                ? 'Updated'
                : isRecap
                ? 'Recap'
                : evt.category}
            </span>
            <ChevronDown
              className={`w-4 h-4 shrink-0 ngwatano-gpu-glide ${
                isExpanded
                  ? 'rotate-180 text-[#0B1220]'
                  : 'text-slate-400 group-hover:text-[#C69722] sm:group-hover:translate-y-0.5'
              }`}
            />
          </span>
        </button>

        {/* Expandable Stop Details (smooth CSS grid-row unfold) */}
        <div
          className="ngwatano-accordion-body"
          data-open={isExpanded}
          aria-hidden={!isExpanded}
        >
          <div className="ngwatano-accordion-inner">
            <div className="px-3 sm:px-4 pb-4 pt-3 border-t border-[#F2EFE9] space-y-4">
              <p className="text-sm text-slate-700 leading-relaxed max-w-2xl">
                {evt.summary}
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-2 text-xs text-slate-700 pt-1">
                <div className="flex items-center gap-2">
                  <Calendar className="w-3.5 h-3.5 text-[#1E3A5F] shrink-0" />
                  <span className="font-mono tabular-nums">
                    {formatShortDateRange(evt.date, evt.endDate)}
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <Clock className="w-3.5 h-3.5 text-[#1E3A5F] shrink-0" />
                  <span className="font-mono tabular-nums">{evt.timeLabel}</span>
                </div>

                <div className="flex items-start gap-2">
                  <MapPin className="w-3.5 h-3.5 text-[#1E3A5F] shrink-0 mt-0.5" />
                  <span>{evt.venue}</span>
                </div>

                {evt.chairpersonOrHost && (
                  <div className="flex items-start gap-2">
                    <Users className="w-3.5 h-3.5 text-[#1E3A5F] shrink-0 mt-0.5" />
                    <span>{evt.chairpersonOrHost}</span>
                  </div>
                )}
              </div>

              {evt.posterUrl && (
                <div>
                  <button
                    type="button"
                    tabIndex={isExpanded ? 0 : -1}
                    onClick={() => onOpenPoster(evt)}
                    className="inline-flex items-center gap-3 text-left p-2 min-h-[44px] rounded-md border border-[#E2DDD2] bg-[#F8F6F1] hover:border-[#C69722] ngwatano-gpu-glide"
                  >
                    <img
                      src={evt.posterUrl}
                      alt={evt.title}
                      referrerPolicy="no-referrer"
                      loading="lazy"
                      decoding="async"
                      className="w-11 h-11 rounded object-cover object-top shrink-0"
                    />
                    <span className="text-xs font-semibold text-[#1E3A5F] pr-2">
                      View Event Poster
                    </span>
                  </button>
                </div>
              )}

              <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-2.5 pt-1">
                <button
                  type="button"
                  tabIndex={isExpanded ? 0 : -1}
                  onClick={() => downloadEventIcs(evt)}
                  className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 sm:py-2 min-h-[44px] sm:min-h-[38px] rounded-md bg-[#0B1220] text-[#E3B84F] text-xs font-semibold hover:bg-[#10192D] ngwatano-gpu-glide whitespace-nowrap"
                >
                  <CalendarPlus className="w-3.5 h-3.5" />
                  <span>Add to Calendar (.ics)</span>
                </button>

                <a
                  href={buildEventWhatsAppUrl(evt)}
                  target="_blank"
                  rel="noopener noreferrer"
                  tabIndex={isExpanded ? 0 : -1}
                  className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 sm:py-2 min-h-[44px] sm:min-h-[38px] rounded-md border border-[#D5CFC2] bg-white text-[#0B1220] text-xs font-semibold hover:bg-[#F2EFE9] ngwatano-gpu-glide whitespace-nowrap"
                >
                  <MessageCircle className="w-3.5 h-3.5 text-[#1E3A5F]" />
                  <span>Share on WhatsApp</span>
                </a>

                <Link
                  to={
                    evt.constituency !== 'Countywide'
                      ? `/join?constituency=${encodeURIComponent(evt.constituency)}`
                      : '/join'
                  }
                  tabIndex={isExpanded ? 0 : -1}
                  className="inline-flex items-center justify-center sm:justify-start gap-1 px-2 py-2.5 sm:py-2 min-h-[44px] sm:min-h-[38px] text-xs font-semibold text-[#1E3A5F] hover:text-[#0B1220] ngwatano-gpu-glide whitespace-nowrap"
                >
                  <span>Join Chapter</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </article>
  );
}
