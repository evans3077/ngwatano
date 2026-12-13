import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Calendar,
  CalendarPlus,
  ChevronLeft,
  ChevronRight,
  Clock,
  MapPin,
  Megaphone,
  MessageCircle,
  RotateCcw,
  Search,
  Users,
  X,
} from 'lucide-react';
import { ALL_CONSTITUENCY_NAMES } from '../data/kilifiGeography';
import { loadDatabase } from '../services/storageService';
import {
  EVENT_CATEGORIES,
  type CommunityEvent,
  type EventCategory,
} from '../types/ngwatano';
import {
  buildEventWhatsAppUrl,
  downloadEventIcs,
  findNearestEventForDate,
  formatLocationLabel,
  formatLongDate,
  formatMonthKeyHeading,
  formatShortDateRange,
  formatShortMonthChip,
  getMonthKey,
  getRelativeDayLabel,
  getTodayIsoDate,
  splitTimelineDateParts,
} from '../utils/calendarUtils';

type HorizonFilter = 'upcoming' | 'archive' | 'all';
type CategoryFilter = 'All' | 'Pinned' | EventCategory;

interface TimelineMonthGroup {
  monthKey: string;
  heading: string;
  items: CommunityEvent[];
}

export function Events() {
  const [events, setEvents] = useState<CommunityEvent[]>([]);
  const [horizon, setHorizon] = useState<HorizonFilter>('upcoming');
  const [constituencyFilter, setConstituencyFilter] = useState<string>('All');
  const [categoryFilter, setCategoryFilter] = useState<CategoryFilter>('All');
  const [selectedMonthKey, setSelectedMonthKey] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [focusedEventId, setFocusedEventId] = useState<string | null>(null);
  const [mobileSheetOpen, setMobileSheetOpen] = useState<boolean>(false);
  const [posterPreview, setPosterPreview] = useState<CommunityEvent | null>(null);

  const todayIso = useMemo(() => getTodayIsoDate(), []);
  const todayMonthKey = useMemo(() => getMonthKey(todayIso), [todayIso]);
  const todayMarkerRef = useRef<HTMLDivElement | null>(null);
  const rowButtonRefs = useRef<Record<string, HTMLButtonElement | null>>({});

  useEffect(() => {
    const syncEvents = () => {
      setEvents(loadDatabase().events);
    };
    syncEvents();
    window.addEventListener('ngwatano-db-updated', syncEvents);
    return () => window.removeEventListener('ngwatano-db-updated', syncEvents);
  }, []);

  // Close mobile briefing sheet or poster preview on Escape
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (posterPreview) {
          setPosterPreview(null);
        } else if (mobileSheetOpen) {
          setMobileSheetOpen(false);
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [posterPreview, mobileSheetOpen]);

  // Horizon-scoped events (used to compute month density & constituency footprint counts)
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

  const upcomingCount = useMemo(
    () => events.filter((e) => e.status !== 'Recap').length,
    [events]
  );
  const archiveCount = useMemo(
    () => events.filter((e) => e.status === 'Recap').length,
    [events]
  );

  // Nearest flagship gathering for Hero Dispatch
  const nextFlagshipEvent = useMemo(() => {
    const activeUpcoming = events
      .filter(
        (e) =>
          e.status !== 'Recap' &&
          (e.date >= todayIso || (e.endDate ? e.endDate >= todayIso : false))
      )
      .sort((a, b) => a.date.localeCompare(b.date));
    return (
      activeUpcoming.find((e) => e.isMajorAnnouncement) ??
      activeUpcoming[0] ??
      null
    );
  }, [events, todayIso]);

  const pinnedAnnouncements = useMemo(() => {
    return events
      .filter((e) => e.isMajorAnnouncement && e.status !== 'Recap')
      .sort((a, b) => a.date.localeCompare(b.date));
  }, [events]);

  // Constituency counts within current horizon + category + search
  const constituencyCounts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const map = new Map<string, number>();
    let total = 0;

    horizonEvents.forEach((evt) => {
      if (categoryFilter === 'Pinned' && !evt.isMajorAnnouncement) return;
      if (
        categoryFilter !== 'All' &&
        categoryFilter !== 'Pinned' &&
        evt.category !== categoryFilter
      ) {
        return;
      }
      if (q) {
        const hay = `${evt.title} ${evt.venue} ${evt.constituency} ${evt.ward ?? ''} ${evt.chairpersonOrHost ?? ''} ${evt.summary}`.toLowerCase();
        if (!hay.includes(q)) return;
      }
      total += 1;
      map.set(evt.constituency, (map.get(evt.constituency) ?? 0) + 1);
    });

    return { total, map };
  }, [horizonEvents, categoryFilter, searchQuery]);

  // Apply constituency, category, and search filters
  const baseFilteredEvents = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return horizonEvents.filter((evt) => {
      if (constituencyFilter !== 'All' && evt.constituency !== constituencyFilter) {
        return false;
      }
      if (categoryFilter === 'Pinned') {
        if (!evt.isMajorAnnouncement) return false;
      } else if (categoryFilter !== 'All') {
        if (evt.category !== categoryFilter) return false;
      }
      if (q) {
        const hay = `${evt.title} ${evt.venue} ${evt.constituency} ${evt.ward ?? ''} ${evt.chairpersonOrHost ?? ''} ${evt.summary}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [horizonEvents, constituencyFilter, categoryFilter, searchQuery]);

  // Month density bins for scrubber
  const monthBins = useMemo(() => {
    const map = new Map<string, number>();
    baseFilteredEvents.forEach((evt) => {
      const key = getMonthKey(evt.date);
      map.set(key, (map.get(key) ?? 0) + 1);
    });
    const keys = Array.from(map.keys()).sort((a, b) =>
      horizon === 'archive' ? b.localeCompare(a) : a.localeCompare(b)
    );
    const maxCount = Math.max(1, ...Array.from(map.values()));
    return keys.map((key) => ({
      monthKey: key,
      label: formatShortMonthChip(key),
      count: map.get(key) ?? 0,
      ratio: (map.get(key) ?? 0) / maxCount,
    }));
  }, [baseFilteredEvents, horizon]);

  const visibleEvents = useMemo(() => {
    if (selectedMonthKey === 'All') return baseFilteredEvents;
    return baseFilteredEvents.filter(
      (evt) => getMonthKey(evt.date) === selectedMonthKey
    );
  }, [baseFilteredEvents, selectedMonthKey]);

  const timelineGroups = useMemo<TimelineMonthGroup[]>(() => {
    const groups = new Map<string, CommunityEvent[]>();
    visibleEvents.forEach((evt) => {
      const key = getMonthKey(evt.date);
      const list = groups.get(key) ?? [];
      list.push(evt);
      groups.set(key, list);
    });

    if (
      selectedMonthKey === 'All' &&
      horizon !== 'archive' &&
      !groups.has(todayMonthKey) &&
      baseFilteredEvents.some((e) => e.date >= todayIso) &&
      baseFilteredEvents.some((e) => e.date < todayIso)
    ) {
      groups.set(todayMonthKey, []);
    }

    return Array.from(groups.entries())
      .sort(([a], [b]) =>
        horizon === 'archive' ? b.localeCompare(a) : a.localeCompare(b)
      )
      .map(([monthKey, items]) => ({
        monthKey,
        heading: formatMonthKeyHeading(monthKey),
        items,
      }));
  }, [
    visibleEvents,
    selectedMonthKey,
    horizon,
    todayMonthKey,
    baseFilteredEvents,
    todayIso,
  ]);

  // Synchronize focusedEventId cleanly without unmounting DOM
  useEffect(() => {
    if (visibleEvents.length === 0) {
      if (focusedEventId !== null) setFocusedEventId(null);
      return;
    }
    const stillVisible = visibleEvents.some((e) => e.id === focusedEventId);
    if (!stillVisible) {
      const nearest = findNearestEventForDate(visibleEvents, todayIso);
      setFocusedEventId(nearest ? nearest.id : visibleEvents[0].id);
    }
  }, [visibleEvents, focusedEventId, todayIso]);

  const focusedEvent = useMemo(() => {
    return visibleEvents.find((e) => e.id === focusedEventId) ?? visibleEvents[0] ?? null;
  }, [visibleEvents, focusedEventId]);

  const focusedIndex = focusedEvent
    ? visibleEvents.findIndex((e) => e.id === focusedEvent.id)
    : -1;

  const hasActiveFilter =
    constituencyFilter !== 'All' ||
    categoryFilter !== 'All' ||
    selectedMonthKey !== 'All' ||
    searchQuery.trim().length > 0;

  const handleSelectRow = useCallback((evt: CommunityEvent) => {
    setFocusedEventId(evt.id);
    if (typeof window !== 'undefined' && window.innerWidth < 1024) {
      setMobileSheetOpen(true);
    }
  }, []);

  const handleInspectExternalEvent = useCallback((evt: CommunityEvent) => {
    const targetHorizon: HorizonFilter =
      evt.status === 'Recap' ? 'archive' : 'upcoming';
    setHorizon(targetHorizon);
    setSelectedMonthKey('All');
    setConstituencyFilter('All');
    setCategoryFilter('All');
    setSearchQuery('');
    setFocusedEventId(evt.id);

    if (typeof window !== 'undefined' && window.innerWidth < 1024) {
      setMobileSheetOpen(true);
    } else {
      requestAnimationFrame(() => {
        rowButtonRefs.current[evt.id]?.scrollIntoView({
          behavior: 'auto',
          block: 'center',
        });
      });
    }
  }, []);

  const handleStepEvent = useCallback(
    (direction: -1 | 1) => {
      if (visibleEvents.length === 0 || focusedIndex === -1) return;
      const nextIdx = focusedIndex + direction;
      if (nextIdx < 0 || nextIdx >= visibleEvents.length) return;
      const nextEvt = visibleEvents[nextIdx];
      setFocusedEventId(nextEvt.id);
    },
    [visibleEvents, focusedIndex]
  );

  const handleRowKeyDown = useCallback(
    (e: React.KeyboardEvent<HTMLButtonElement>, currentIndex: number) => {
      if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
      e.preventDefault();
      const targetIndex =
        e.key === 'ArrowDown' ? currentIndex + 1 : currentIndex - 1;
      if (targetIndex < 0 || targetIndex >= visibleEvents.length) return;
      const nextEvt = visibleEvents[targetIndex];
      setFocusedEventId(nextEvt.id);
      rowButtonRefs.current[nextEvt.id]?.focus();
    },
    [visibleEvents]
  );

  const handleJumpToday = () => {
    setHorizon('upcoming');
    setSelectedMonthKey('All');
    const nearest = findNearestEventForDate(
      events.filter((e) => e.status !== 'Recap'),
      todayIso
    );
    if (nearest) {
      setFocusedEventId(nearest.id);
    }
    requestAnimationFrame(() => {
      const target =
        todayMarkerRef.current ??
        (nearest ? rowButtonRefs.current[nearest.id] : null);
      target?.scrollIntoView({ behavior: 'auto', block: 'center' });
    });
  };

  const handleResetFilters = () => {
    setConstituencyFilter('All');
    setCategoryFilter('All');
    setSelectedMonthKey('All');
    setSearchQuery('');
  };

  const handleHorizonChange = (next: HorizonFilter) => {
    setHorizon(next);
    setSelectedMonthKey('All');
  };

  return (
    <div className="bg-[#F8F6F1]">
      {/* 1. Header + Above-the-Fold Next Flagship Gathering Dispatch */}
      <section className="bg-gradient-to-b from-[#0B1220] to-[#10192D] text-white border-b border-white/10">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 lg:py-12 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-6 space-y-3.5">
            <p className="text-xs font-semibold tracking-wide text-[#E3B84F]">
              Kilifi County Civic Schedule · {formatLongDate(todayIso)}
            </p>
            <h1 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold text-white leading-[1.06] [text-wrap:balance]">
              Kilifi Barazas, Rallies &amp; Community Calendar
            </h1>
            <p className="text-sm sm:text-base text-slate-300 leading-relaxed max-w-xl">
              Scan upcoming countywide barazas, ward mobilizations, and major notices
              at a glance across all seven Kilifi constituencies.
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-1 font-mono tabular-nums text-xs text-slate-300">
              <span>{upcomingCount} upcoming dates</span>
              <span aria-hidden="true" className="text-slate-600">
                ·
              </span>
              <span>{archiveCount} archived recaps</span>
              <span aria-hidden="true" className="text-slate-600">
                ·
              </span>
              <span className="text-[#E3B84F]">
                {pinnedAnnouncements.length} pinned notices
              </span>
            </div>
          </div>

          {nextFlagshipEvent && (
            <div className="lg:col-span-6">
              <div className="bg-[#10192D] border border-[#C69722]/45 rounded-lg p-5 sm:p-6 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <span className="font-mono tabular-nums font-semibold text-[#E3B84F]">
                    Next Flagship Gathering ·{' '}
                    {getRelativeDayLabel(
                      nextFlagshipEvent.date,
                      todayIso,
                      nextFlagshipEvent.endDate
                    )}
                  </span>
                  <span className="font-mono tabular-nums text-slate-300">
                    {formatShortDateRange(
                      nextFlagshipEvent.date,
                      nextFlagshipEvent.endDate
                    )}{' '}
                    · {nextFlagshipEvent.timeLabel}
                  </span>
                </div>

                <div className="space-y-1.5">
                  <h2 className="font-display text-xl sm:text-2xl font-bold text-white leading-snug [text-wrap:balance]">
                    {nextFlagshipEvent.title}
                  </h2>
                  <p className="text-xs sm:text-sm text-slate-300">
                    {nextFlagshipEvent.venue} ·{' '}
                    {formatLocationLabel(nextFlagshipEvent)}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2.5 pt-1">
                  <button
                    type="button"
                    onClick={() => handleInspectExternalEvent(nextFlagshipEvent)}
                    className="inline-flex items-center justify-center gap-1.5 px-4 py-2 min-h-[40px] rounded-md bg-[#C69722] text-[#0B1220] text-xs font-bold hover:bg-[#AD8218] transition-colors duration-100 whitespace-nowrap"
                  >
                    <span>Inspect Briefing</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>

                  <button
                    type="button"
                    onClick={() => downloadEventIcs(nextFlagshipEvent)}
                    className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 min-h-[40px] rounded-md border border-white/20 text-white text-xs font-semibold hover:bg-white/10 transition-colors duration-100 whitespace-nowrap"
                  >
                    <CalendarPlus className="w-3.5 h-3.5 text-[#E3B84F]" />
                    <span>Add to Calendar</span>
                  </button>

                  <a
                    href={buildEventWhatsAppUrl(nextFlagshipEvent)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 min-h-[40px] rounded-md border border-white/20 text-white text-xs font-semibold hover:bg-white/10 transition-colors duration-100 whitespace-nowrap"
                  >
                    <MessageCircle className="w-3.5 h-3.5 text-[#E3B84F]" />
                    <span>Share</span>
                  </a>
                </div>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* 2. Compact Pinned Major Notices Quick Ticker */}
      {pinnedAnnouncements.length > 0 && (
        <section
          aria-label="Pinned major announcements"
          className="bg-[#F2EFE9] border-b border-[#E2DDD2]"
        >
          <div className="max-w-6xl mx-auto px-4 sm:px-6 py-3 flex flex-col md:flex-row md:items-center gap-3">
            <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#8C660D] shrink-0">
              <Megaphone className="w-3.5 h-3.5" />
              <span>Pinned Notices:</span>
            </div>

            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 min-w-0">
              {pinnedAnnouncements.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleInspectExternalEvent(item)}
                  className="group text-left inline-flex items-baseline gap-2 text-xs text-[#0B1220] hover:text-[#1E3A5F] min-h-[32px]"
                >
                  <span className="font-mono tabular-nums font-semibold text-[#8C660D] shrink-0">
                    {formatShortDateRange(item.date, item.endDate)}
                  </span>
                  <span className="font-semibold group-hover:underline underline-offset-4 decoration-[#C69722] truncate max-w-[260px] sm:max-w-xs">
                    {item.title}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 3. Season Control Strip (Time Horizon, Month Density Scrubber, Constituency Reach) */}
      <section className="bg-white border-b border-[#E2DDD2]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-4 space-y-3.5">
          {/* Row A: Horizon Tabs + Search + Category */}
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
            <div
              role="tablist"
              aria-label="Event time horizon"
              className="inline-flex items-center gap-1 p-1 bg-[#F2EFE9] rounded-md w-fit"
            >
              {(
                [
                  { id: 'upcoming', label: `Upcoming (${upcomingCount})` },
                  { id: 'archive', label: `Archive Recaps (${archiveCount})` },
                  { id: 'all', label: `All Season (${events.length})` },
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
                    className={`px-3.5 py-2 min-h-[38px] rounded text-xs font-semibold font-mono tabular-nums whitespace-nowrap shrink-0 transition-colors duration-100 ${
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

            <div className="flex flex-wrap items-center gap-2.5 flex-1 lg:justify-end">
              <div className="relative flex-1 sm:flex-initial sm:w-64">
                <label htmlFor="events-search" className="sr-only">
                  Search events by title, ward, venue, or host
                </label>
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="events-search"
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search ward, venue, topic..."
                  className="w-full pl-9 pr-3 py-2 min-h-[40px] rounded-md border border-[#D5CFC2] bg-white text-xs sm:text-sm text-[#0B1220] placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#C69722]"
                />
              </div>

              <div>
                <label htmlFor="events-category-filter" className="sr-only">
                  Filter by event category
                </label>
                <select
                  id="events-category-filter"
                  value={categoryFilter}
                  onChange={(e) =>
                    setCategoryFilter(e.target.value as CategoryFilter)
                  }
                  className="px-3 py-2 min-h-[40px] rounded-md border border-[#D5CFC2] bg-white text-xs sm:text-sm text-[#0B1220] focus:outline-none focus:ring-2 focus:ring-[#C69722]"
                >
                  <option value="All">All Types</option>
                  <option value="Pinned">Pinned Major Notices</option>
                  {EVENT_CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>

              {hasActiveFilter && (
                <button
                  type="button"
                  onClick={handleResetFilters}
                  className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[40px] rounded-md border border-[#D5CFC2] text-xs font-semibold text-[#0B1220] hover:bg-[#F2EFE9] whitespace-nowrap"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Reset</span>
                </button>
              )}
            </div>
          </div>

          {/* Row B: Month Density Scrubber + Jump to Today */}
          <div className="flex flex-wrap items-center justify-between gap-2.5 pt-2 border-t border-[#F2EFE9]">
            <div
              role="tablist"
              aria-label="Jump by month"
              className="flex flex-wrap items-center gap-1.5"
            >
              <button
                type="button"
                role="tab"
                aria-selected={selectedMonthKey === 'All'}
                onClick={() => setSelectedMonthKey('All')}
                className={`px-3 py-1.5 min-h-[38px] rounded-md border text-xs font-semibold whitespace-nowrap shrink-0 transition-colors duration-100 ${
                  selectedMonthKey === 'All'
                    ? 'bg-[#0B1220] text-[#E3B84F] border-[#0B1220]'
                    : 'bg-[#F8F6F1] text-[#0B1220] border-[#E2DDD2] hover:border-[#C69722]'
                }`}
              >
                <span>All Months</span>{' '}
                <span className="font-mono tabular-nums opacity-80">
                  ({baseFilteredEvents.length})
                </span>
              </button>

              {monthBins.map((bin) => {
                const active = selectedMonthKey === bin.monthKey;
                return (
                  <button
                    key={bin.monthKey}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setSelectedMonthKey(bin.monthKey)}
                    className={`px-3 py-1.5 min-h-[38px] rounded-md border text-xs font-semibold whitespace-nowrap shrink-0 transition-colors duration-100 flex flex-col justify-center gap-1 ${
                      active
                        ? 'bg-[#0B1220] text-white border-[#0B1220]'
                        : 'bg-white text-[#0B1220] border-[#E2DDD2] hover:bg-[#F8F6F1] hover:border-[#C69722]'
                    }`}
                  >
                    <span className="flex items-center gap-1.5">
                      <span>{bin.label}</span>
                      <span
                        className={`font-mono tabular-nums text-[11px] ${
                          active ? 'text-[#E3B84F]' : 'text-slate-500'
                        }`}
                      >
                        {bin.count}
                      </span>
                    </span>
                    <span className="w-full h-1 bg-[#E2DDD2]/60 rounded-full overflow-hidden block">
                      <span
                        className={`block h-full ${
                          active ? 'bg-[#E3B84F]' : 'bg-[#C69722]'
                        }`}
                        style={{ width: `${Math.max(20, Math.round(bin.ratio * 100))}%` }}
                      />
                    </span>
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={handleJumpToday}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[38px] rounded-md border border-[#D5CFC2] text-xs font-semibold text-[#0B1220] hover:bg-[#F2EFE9] hover:border-[#C69722] whitespace-nowrap shrink-0"
            >
              <Calendar className="w-3.5 h-3.5 text-[#8C660D]" />
              <span>Today</span>
            </button>
          </div>

          {/* Row C: Kilifi Constituency Reach Strip */}
          <div
            role="tablist"
            aria-label="Filter by Kilifi constituency"
            className="flex items-center gap-1.5 overflow-x-auto pt-2 border-t border-[#F2EFE9] pb-0.5"
          >
            <button
              type="button"
              role="tab"
              aria-selected={constituencyFilter === 'All'}
              onClick={() => setConstituencyFilter('All')}
              className={`px-3 py-1.5 min-h-[36px] rounded text-xs font-semibold whitespace-nowrap shrink-0 transition-colors duration-100 ${
                constituencyFilter === 'All'
                  ? 'bg-[#0B1220] text-[#E3B84F]'
                  : 'text-slate-700 hover:bg-[#F2EFE9] hover:text-[#0B1220]'
              }`}
            >
              All Areas{' '}
              <span className="font-mono tabular-nums opacity-80">
                ({constituencyCounts.total})
              </span>
            </button>

            {['Countywide', ...ALL_CONSTITUENCY_NAMES].map((area) => {
              const count = constituencyCounts.map.get(area) ?? 0;
              const active = constituencyFilter === area;
              return (
                <button
                  key={area}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setConstituencyFilter(area)}
                  className={`px-3 py-1.5 min-h-[36px] rounded text-xs font-medium whitespace-nowrap shrink-0 transition-colors duration-100 ${
                    active
                      ? 'bg-[#0B1220] text-[#E3B84F] font-semibold'
                      : count === 0
                      ? 'text-slate-400 hover:text-slate-600'
                      : 'text-slate-700 hover:bg-[#F2EFE9] hover:text-[#0B1220]'
                  }`}
                >
                  {area}{' '}
                  <span className="font-mono tabular-nums opacity-80">
                    ({count})
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* 4. Main Flight-Board Ledger (7 cols) + Sticky Executive Briefing Folio (5 cols) */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 py-8 sm:py-12">
        {timelineGroups.length === 0 ? (
          <div className="bg-white border border-[#E2DDD2] rounded-lg p-12 text-center space-y-3 max-w-xl mx-auto">
            <p className="font-display text-xl font-bold text-[#0B1220]">
              No Scheduled Dates Match This Filter
            </p>
            <p className="text-sm text-slate-600">
              Try switching to All Season or resetting your constituency, month, or
              search filters.
            </p>
            <div className="pt-1 flex flex-wrap justify-center gap-2.5">
              {hasActiveFilter && (
                <button
                  type="button"
                  onClick={handleResetFilters}
                  className="inline-flex items-center justify-center px-5 py-2.5 min-h-[42px] rounded-md bg-[#C69722] text-[#0B1220] text-xs font-bold hover:bg-[#AD8218]"
                >
                  Reset Filters
                </button>
              )}
              {horizon !== 'all' && (
                <button
                  type="button"
                  onClick={() => handleHorizonChange('all')}
                  className="inline-flex items-center justify-center px-5 py-2.5 min-h-[42px] rounded-md border border-[#D5CFC2] text-[#0B1220] text-xs font-semibold hover:bg-[#F2EFE9]"
                >
                  Show All Season ({events.length})
                </button>
              )}
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
            {/* Left 7 Cols: High-Density Chronological Flight-Board */}
            <div className="lg:col-span-7 space-y-9">
              {timelineGroups.map((group) => {
                const isTodayMonth =
                  horizon !== 'archive' && group.monthKey === todayMonthKey;
                const firstUpcomingIdx = isTodayMonth
                  ? group.items.findIndex((evt) => evt.date >= todayIso)
                  : -1;
                const todayInsertIndex = !isTodayMonth
                  ? -1
                  : firstUpcomingIdx === -1
                  ? group.items.length
                  : firstUpcomingIdx;

                return (
                  <div key={group.monthKey} className="space-y-2">
                    {/* Month Chapter Divider */}
                    <div className="flex items-baseline justify-between border-b border-[#0B1220]/25 pb-2">
                      <h2 className="font-display text-xl sm:text-2xl font-bold text-[#0B1220]">
                        {group.heading}
                      </h2>
                      <span className="font-mono tabular-nums text-xs font-semibold text-slate-600">
                        {group.items.length}{' '}
                        {group.items.length === 1 ? 'date' : 'dates'}
                      </span>
                    </div>

                    {/* Crisp Hairline-Separated Rows (Zero remount, zero layout animation) */}
                    <div className="divide-y divide-[#E2DDD2]">
                      {group.items.map((evt, idxInGroup) => {
                        const globalIndex = visibleEvents.findIndex(
                          (item) => item.id === evt.id
                        );
                        return (
                          <div key={evt.id}>
                            {isTodayMonth && idxInGroup === todayInsertIndex && (
                              <TodayDatumLine
                                markerRef={todayMarkerRef}
                                todayIso={todayIso}
                              />
                            )}
                            <FlightBoardRow
                              evt={evt}
                              isSelected={focusedEvent?.id === evt.id}
                              onSelect={() => handleSelectRow(evt)}
                              onKeyDown={(e) => handleRowKeyDown(e, globalIndex)}
                              registerRef={(el) => {
                                rowButtonRefs.current[evt.id] = el;
                              }}
                            />
                          </div>
                        );
                      })}

                      {isTodayMonth &&
                        todayInsertIndex === group.items.length && (
                          <TodayDatumLine
                            markerRef={todayMarkerRef}
                            todayIso={todayIso}
                          />
                        )}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Right 5 Cols (Desktop Sticky): Persistent Briefing Folio */}
            {focusedEvent && (
              <aside
                aria-label="Selected event briefing"
                className="hidden lg:block lg:col-span-5 lg:sticky lg:top-24"
              >
                <ExecutiveDispatchFolio
                  evt={focusedEvent}
                  todayIso={todayIso}
                  currentIndex={focusedIndex}
                  totalCount={visibleEvents.length}
                  onStepPrev={() => handleStepEvent(-1)}
                  onStepNext={() => handleStepEvent(1)}
                  onOpenPoster={setPosterPreview}
                />
              </aside>
            )}
          </div>
        )}
      </section>

      {/* Mobile Slide-Up Briefing Sheet (<1024px) */}
      {mobileSheetOpen && focusedEvent && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={focusedEvent.title}
          className="lg:hidden fixed inset-0 z-50 bg-[#0B1220]/70 flex items-end"
          onClick={() => setMobileSheetOpen(false)}
        >
          <div
            className="ngwatano-sheet-enter w-full max-h-[86vh] overflow-y-auto bg-white rounded-t-xl border-t border-[#E2DDD2]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="sticky top-0 z-10 bg-[#0B1220] text-white px-5 py-3.5 flex items-center justify-between gap-3">
              <span className="font-mono tabular-nums text-xs font-semibold text-[#E3B84F]">
                Briefing {String(focusedIndex + 1).padStart(2, '0')} of{' '}
                {String(visibleEvents.length).padStart(2, '0')} ·{' '}
                {getRelativeDayLabel(
                  focusedEvent.date,
                  todayIso,
                  focusedEvent.endDate
                )}
              </span>
              <button
                type="button"
                onClick={() => setMobileSheetOpen(false)}
                aria-label="Close event briefing"
                className="w-9 h-9 inline-flex items-center justify-center rounded border border-white/20 text-white hover:bg-white/10"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5">
              <FolioContent
                evt={focusedEvent}
                onOpenPoster={setPosterPreview}
                showMobileStepper
                currentIndex={focusedIndex}
                totalCount={visibleEvents.length}
                onStepPrev={() => handleStepEvent(-1)}
                onStepNext={() => handleStepEvent(1)}
              />
            </div>
          </div>
        </div>
      )}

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
            <div className="flex items-center justify-between gap-4 px-5 py-3.5 border-b border-white/10 text-white">
              <h3 className="font-display text-base font-bold truncate">
                {posterPreview.title}
              </h3>
              <button
                type="button"
                onClick={() => setPosterPreview(null)}
                aria-label="Close poster preview"
                className="w-10 h-10 inline-flex items-center justify-center rounded-md hover:bg-white/10 text-slate-200"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="max-h-[80vh] overflow-auto flex justify-center bg-[#10192D] p-4">
              <img
                src={posterPreview.posterUrl}
                alt={posterPreview.title}
                referrerPolicy="no-referrer"
                className="max-h-[75vh] w-auto object-contain rounded"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function TodayDatumLine({
  markerRef,
  todayIso,
}: {
  markerRef: React.RefObject<HTMLDivElement | null>;
  todayIso: string;
}) {
  return (
    <div ref={markerRef} className="py-2.5 flex items-center gap-3">
      <span className="font-mono tabular-nums text-[11px] font-semibold tracking-wider text-[#8C660D] uppercase whitespace-nowrap">
        Today · {formatLongDate(todayIso)}
      </span>
      <span aria-hidden="true" className="h-px flex-1 bg-[#C69722]/55" />
    </div>
  );
}

interface FlightBoardRowProps {
  evt: CommunityEvent;
  isSelected: boolean;
  onSelect: () => void;
  onKeyDown: (e: React.KeyboardEvent<HTMLButtonElement>) => void;
  registerRef: (el: HTMLButtonElement | null) => void;
}

function FlightBoardRow({
  evt,
  isSelected,
  onSelect,
  onKeyDown,
  registerRef,
}: FlightBoardRowProps) {
  const dateParts = splitTimelineDateParts(evt.date, evt.endDate);
  const isRecap = evt.status === 'Recap';

  return (
    <button
      ref={registerRef}
      type="button"
      onClick={onSelect}
      onKeyDown={onKeyDown}
      aria-pressed={isSelected}
      className={`w-full text-left py-3.5 px-3 sm:px-4 rounded-md grid grid-cols-1 sm:grid-cols-12 gap-2 sm:gap-3 items-center focus-visible:outline-2 focus-visible:outline-[#C69722] ${
        isSelected
          ? 'bg-[#0B1220] text-white'
          : 'text-[#0B1220] hover:bg-white'
      }`}
    >
      {/* Col 1-2: Datum */}
      <div className="sm:col-span-2 flex sm:flex-col items-baseline sm:items-start gap-2 sm:gap-0">
        <span
          className={`font-mono tabular-nums text-sm font-bold leading-tight whitespace-nowrap ${
            isSelected
              ? 'text-[#E3B84F]'
              : isRecap
              ? 'text-slate-500'
              : 'text-[#0B1220]'
          }`}
        >
          {dateParts.dayDisplay} {dateParts.monthShort}
        </span>
        <span
          className={`font-mono tabular-nums text-[11px] ${
            isSelected ? 'text-slate-300' : 'text-slate-500'
          }`}
        >
          {evt.timeLabel}
        </span>
      </div>

      {/* Col 3-5: Constituency & Ward (Tour City Equivalent) */}
      <div className="sm:col-span-3 min-w-0">
        <span
          className={`block text-xs font-semibold uppercase tracking-wider truncate ${
            isSelected ? 'text-white' : 'text-[#1E3A5F]'
          }`}
        >
          {evt.constituency}
        </span>
        <span
          className={`block text-[11px] truncate ${
            isSelected ? 'text-slate-300' : 'text-slate-500'
          }`}
        >
          {evt.ward ? `${evt.ward} Ward` : 'All 7 Constituencies'}
        </span>
      </div>

      {/* Col 6-10: Event Title & Venue */}
      <div className="sm:col-span-5 min-w-0">
        <h3
          className={`font-display text-sm sm:text-base font-bold leading-snug truncate ${
            isSelected
              ? 'text-white'
              : isRecap
              ? 'text-slate-700'
              : 'text-[#0B1220]'
          }`}
        >
          {evt.title}
        </h3>
        <p
          className={`text-xs truncate ${
            isSelected ? 'text-slate-300' : 'text-slate-600'
          }`}
        >
          {evt.venue}
        </p>
      </div>

      {/* Col 11-12: Unboxed Status + Chevron */}
      <div className="sm:col-span-2 flex items-center justify-between sm:justify-end gap-2">
        <span
          className={`text-[11px] font-semibold whitespace-nowrap ${
            isSelected
              ? evt.isMajorAnnouncement
                ? 'text-[#E3B84F]'
                : 'text-slate-200'
              : evt.isMajorAnnouncement && !isRecap
              ? 'text-[#8C660D]'
              : evt.status === 'Postponed / Updated'
              ? 'text-[#8C660D]'
              : isRecap
              ? 'text-slate-500'
              : 'text-slate-600'
          }`}
        >
          {evt.isMajorAnnouncement && !isRecap
            ? 'Major Notice'
            : evt.status === 'Postponed / Updated'
            ? 'Updated'
            : evt.category}
        </span>
        <ChevronRight
          className={`w-4 h-4 shrink-0 ${
            isSelected ? 'text-[#E3B84F]' : 'text-slate-400'
          }`}
        />
      </div>
    </button>
  );
}

interface ExecutiveDispatchFolioProps {
  evt: CommunityEvent;
  todayIso: string;
  currentIndex: number;
  totalCount: number;
  onStepPrev: () => void;
  onStepNext: () => void;
  onOpenPoster: (evt: CommunityEvent) => void;
}

function ExecutiveDispatchFolio({
  evt,
  todayIso,
  currentIndex,
  totalCount,
  onStepPrev,
  onStepNext,
  onOpenPoster,
}: ExecutiveDispatchFolioProps) {
  const relativeLabel = getRelativeDayLabel(evt.date, todayIso, evt.endDate);

  return (
    <div className="bg-white border border-[#E2DDD2] rounded-lg overflow-hidden">
      {/* Persistent Top Bar (never unmounts on click) */}
      <div className="bg-[#0B1220] text-white px-6 py-4 flex items-center justify-between gap-4">
        <div className="space-y-0.5 min-w-0">
          <p className="font-mono tabular-nums text-[11px] text-[#E3B84F] font-semibold">
            Briefing {String(currentIndex + 1).padStart(2, '0')} of{' '}
            {String(totalCount).padStart(2, '0')} · {relativeLabel}
          </p>
          <p className="text-xs text-slate-300 truncate">
            {evt.isMajorAnnouncement ? 'Pinned Major Notice' : `${evt.category} Dispatch`}
          </p>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={onStepPrev}
            disabled={currentIndex <= 0}
            aria-label="Previous chronological entry"
            className="w-9 h-9 inline-flex items-center justify-center rounded border border-white/20 text-white hover:bg-white/10 disabled:opacity-35 disabled:cursor-not-allowed transition-colors duration-100"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={onStepNext}
            disabled={currentIndex >= totalCount - 1}
            aria-label="Next chronological entry"
            className="w-9 h-9 inline-flex items-center justify-center rounded border border-white/20 text-white hover:bg-white/10 disabled:opacity-35 disabled:cursor-not-allowed transition-colors duration-100"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      <div className="p-6">
        <FolioContent evt={evt} onOpenPoster={onOpenPoster} />
      </div>
    </div>
  );
}

interface FolioContentProps {
  evt: CommunityEvent;
  onOpenPoster: (evt: CommunityEvent) => void;
  showMobileStepper?: boolean;
  currentIndex?: number;
  totalCount?: number;
  onStepPrev?: () => void;
  onStepNext?: () => void;
}

function FolioContent({
  evt,
  onOpenPoster,
  showMobileStepper = false,
  currentIndex = 0,
  totalCount = 0,
  onStepPrev,
  onStepNext,
}: FolioContentProps) {
  return (
    <div className="space-y-5">
      <div className="space-y-2">
        <div className="flex flex-wrap items-center gap-2 text-xs">
          {evt.isMajorAnnouncement && (
            <>
              <span className="font-semibold text-[#8C660D]">
                Major Notice
              </span>
              <span aria-hidden="true" className="text-slate-300">
                ·
              </span>
            </>
          )}
          <span className="font-semibold text-[#1E3A5F]">{evt.category}</span>
          <span aria-hidden="true" className="text-slate-300">
            ·
          </span>
          <span
            className={
              evt.status === 'Postponed / Updated'
                ? 'font-semibold text-[#8C660D]'
                : evt.status === 'Recap'
                ? 'text-slate-500 font-medium'
                : 'text-slate-700 font-medium'
            }
          >
            {evt.status}
          </span>
        </div>

        <h2 className="font-display text-2xl font-bold text-[#0B1220] leading-snug [text-wrap:balance]">
          {evt.title}
        </h2>
      </div>

      <p className="text-sm text-slate-700 leading-relaxed">{evt.summary}</p>

      <dl className="border-y border-[#E2DDD2] divide-y divide-[#F2EFE9] text-xs sm:text-sm">
        <div className="py-3 flex items-start justify-between gap-4">
          <dt className="text-slate-500 inline-flex items-center gap-2 shrink-0">
            <Calendar className="w-3.5 h-3.5 text-[#1E3A5F]" />
            <span>Date</span>
          </dt>
          <dd className="font-mono tabular-nums font-medium text-[#0B1220] text-right">
            {formatShortDateRange(evt.date, evt.endDate)}
          </dd>
        </div>

        <div className="py-3 flex items-start justify-between gap-4">
          <dt className="text-slate-500 inline-flex items-center gap-2 shrink-0">
            <Clock className="w-3.5 h-3.5 text-[#1E3A5F]" />
            <span>Time</span>
          </dt>
          <dd className="font-mono tabular-nums font-medium text-[#0B1220] text-right">
            {evt.timeLabel}
          </dd>
        </div>

        <div className="py-3 flex items-start justify-between gap-4">
          <dt className="text-slate-500 inline-flex items-center gap-2 shrink-0">
            <MapPin className="w-3.5 h-3.5 text-[#1E3A5F]" />
            <span>Venue</span>
          </dt>
          <dd className="font-medium text-[#0B1220] text-right">
            {evt.venue}
            <span className="block text-xs text-slate-600 font-normal">
              {formatLocationLabel(evt)}
            </span>
          </dd>
        </div>

        {evt.chairpersonOrHost && (
          <div className="py-3 flex items-start justify-between gap-4">
            <dt className="text-slate-500 inline-flex items-center gap-2 shrink-0">
              <Users className="w-3.5 h-3.5 text-[#1E3A5F]" />
              <span>Convener</span>
            </dt>
            <dd className="font-medium text-[#0B1220] text-right">
              {evt.chairpersonOrHost}
            </dd>
          </div>
        )}
      </dl>

      {evt.posterUrl && (
        <button
          type="button"
          onClick={() => onOpenPoster(evt)}
          className="w-full group flex items-center gap-3.5 text-left p-2.5 rounded-md border border-[#E2DDD2] bg-[#F8F6F1] hover:border-[#C69722]"
        >
          <img
            src={evt.posterUrl}
            alt={evt.title}
            referrerPolicy="no-referrer"
            className="w-14 h-14 rounded object-cover object-top shrink-0"
          />
          <div className="min-w-0 flex-1">
            <span className="block text-xs font-semibold text-[#0B1220] group-hover:text-[#1E3A5F]">
              Official Event Poster
            </span>
            <span className="block text-[11px] text-slate-600">
              Tap to inspect full-size notice
            </span>
          </div>
        </button>
      )}

      <div className="space-y-2.5 pt-1">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={() => downloadEventIcs(evt)}
            className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 min-h-[42px] rounded-md bg-[#0B1220] text-[#E3B84F] text-xs font-semibold hover:bg-[#10192D] transition-colors duration-100 whitespace-nowrap"
          >
            <CalendarPlus className="w-3.5 h-3.5" />
            <span>Add to Calendar</span>
          </button>

          <a
            href={buildEventWhatsAppUrl(evt)}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 min-h-[42px] rounded-md border border-[#D5CFC2] bg-white text-[#0B1220] text-xs font-semibold hover:bg-[#F2EFE9] transition-colors duration-100 whitespace-nowrap"
          >
            <MessageCircle className="w-3.5 h-3.5 text-[#1E3A5F]" />
            <span>Share WhatsApp</span>
          </a>
        </div>

        <Link
          to={
            evt.constituency !== 'Countywide'
              ? `/join?constituency=${encodeURIComponent(evt.constituency)}`
              : '/join'
          }
          className="w-full inline-flex items-center justify-center gap-1.5 px-4 py-2.5 min-h-[40px] rounded-md bg-[#F2EFE9] text-[#1E3A5F] text-xs font-semibold hover:text-[#0B1220] hover:bg-[#E2DDD2]/60 transition-colors duration-100"
        >
          <span>
            {evt.constituency !== 'Countywide'
              ? `Register with ${evt.constituency} Chapter`
              : 'Register with Your Ward Chapter'}
          </span>
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>

        {showMobileStepper && onStepPrev && onStepNext && (
          <div className="flex items-center justify-between gap-3 pt-2 border-t border-[#E2DDD2]">
            <button
              type="button"
              onClick={onStepPrev}
              disabled={currentIndex <= 0}
              className="inline-flex items-center gap-1 px-3 py-2 min-h-[40px] rounded border border-[#D5CFC2] text-xs font-semibold text-[#0B1220] disabled:opacity-35"
            >
              <ChevronLeft className="w-4 h-4" />
              <span>Previous</span>
            </button>
            <button
              type="button"
              onClick={onStepNext}
              disabled={currentIndex >= totalCount - 1}
              className="inline-flex items-center gap-1 px-3 py-2 min-h-[40px] rounded border border-[#D5CFC2] text-xs font-semibold text-[#0B1220] disabled:opacity-35"
            >
              <span>Next</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
