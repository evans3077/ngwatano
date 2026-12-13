import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Calendar,
  CalendarPlus,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Clock,
  MapPin,
  Megaphone,
  MessageCircle,
  RotateCcw,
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

type CategoryFilter = 'All' | 'Pinned' | EventCategory;

interface TimelineMonthGroup {
  monthKey: string;
  heading: string;
  items: CommunityEvent[];
}

export function Events() {
  const [events, setEvents] = useState<CommunityEvent[]>([]);
  const [constituencyFilter, setConstituencyFilter] = useState<string>('All');
  const [categoryFilter, setCategoryFilter] = useState<CategoryFilter>('All');
  const [selectedMonthKey, setSelectedMonthKey] = useState<string>('All');
  const [showRecaps, setShowRecaps] = useState<boolean>(true);
  const [focusedEventId, setFocusedEventId] = useState<string | null>(null);
  const [posterPreview, setPosterPreview] = useState<CommunityEvent | null>(null);

  const todayIso = useMemo(() => getTodayIsoDate(), []);
  const todayMonthKey = useMemo(() => getMonthKey(todayIso), [todayIso]);
  const todayMarkerRef = useRef<HTMLDivElement | null>(null);
  const itemRefs = useRef<Record<string, HTMLElement | null>>({});

  useEffect(() => {
    const syncEvents = () => {
      setEvents(loadDatabase().events);
    };
    syncEvents();
    window.addEventListener('ngwatano-db-updated', syncEvents);
    return () => window.removeEventListener('ngwatano-db-updated', syncEvents);
  }, []);

  const pinnedAnnouncements = useMemo(() => {
    return events
      .filter((e) => e.isMajorAnnouncement && e.status !== 'Recap')
      .sort((a, b) => a.date.localeCompare(b.date));
  }, [events]);

  const baseFilteredEvents = useMemo(() => {
    return events
      .filter((evt) => {
        if (!showRecaps && evt.status === 'Recap') return false;
        if (constituencyFilter !== 'All' && evt.constituency !== constituencyFilter) {
          return false;
        }
        if (categoryFilter === 'Pinned') {
          if (!evt.isMajorAnnouncement) return false;
        } else if (categoryFilter !== 'All') {
          if (evt.category !== categoryFilter) return false;
        }
        return true;
      })
      .sort((a, b) => a.date.localeCompare(b.date));
  }, [events, showRecaps, constituencyFilter, categoryFilter]);

  const visibleEvents = useMemo(() => {
    return selectedMonthKey === 'All'
      ? baseFilteredEvents
      : baseFilteredEvents.filter((evt) => getMonthKey(evt.date) === selectedMonthKey);
  }, [baseFilteredEvents, selectedMonthKey]);

  const availableMonths = useMemo(() => {
    const set = new Set<string>();
    baseFilteredEvents.forEach((evt) => set.add(getMonthKey(evt.date)));
    return Array.from(set).sort();
  }, [baseFilteredEvents]);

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
      !groups.has(todayMonthKey) &&
      baseFilteredEvents.length > 0 &&
      baseFilteredEvents.some((e) => e.date >= todayIso) &&
      baseFilteredEvents.some((e) => e.date < todayIso)
    ) {
      groups.set(todayMonthKey, []);
    }

    return Array.from(groups.entries())
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([monthKey, items]) => ({
        monthKey,
        heading: formatMonthKeyHeading(monthKey),
        items,
      }));
  }, [visibleEvents, selectedMonthKey, todayMonthKey, baseFilteredEvents, todayIso]);

  // Keep focusedEventId synchronized with visibleEvents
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

  const nextUpcomingOverall = useMemo(() => {
    return [...events]
      .filter((e) => e.status !== 'Recap' && (e.date >= todayIso || (e.endDate ? e.endDate >= todayIso : false)))
      .sort((a, b) => a.date.localeCompare(b.date))[0];
  }, [events, todayIso]);

  const upcomingCount = events.filter((e) => e.status !== 'Recap').length;
  const hasActiveFilter =
    constituencyFilter !== 'All' ||
    categoryFilter !== 'All' ||
    selectedMonthKey !== 'All' ||
    !showRecaps;

  const scrollIntoCenter = (el: HTMLElement | null) => {
    if (!el) return;
    const prefersReduced = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;
    el.scrollIntoView({
      behavior: prefersReduced ? 'auto' : 'smooth',
      block: 'center',
    });
  };

  const focusAndScrollToEvent = (evt: CommunityEvent) => {
    const evtMonth = getMonthKey(evt.date);
    if (selectedMonthKey !== 'All' && selectedMonthKey !== evtMonth) {
      setSelectedMonthKey('All');
    }
    if (evt.status === 'Recap' && !showRecaps) {
      setShowRecaps(true);
    }
    setFocusedEventId(evt.id);

    requestAnimationFrame(() => {
      scrollIntoCenter(itemRefs.current[evt.id] ?? null);
    });
  };

  const handleStepEvent = (direction: -1 | 1) => {
    if (visibleEvents.length === 0 || focusedIndex === -1) return;
    const nextIdx = focusedIndex + direction;
    if (nextIdx < 0 || nextIdx >= visibleEvents.length) return;
    const targetEvt = visibleEvents[nextIdx];
    setFocusedEventId(targetEvt.id);
  };

  const handleJumpToday = () => {
    setSelectedMonthKey('All');
    const nearest = findNearestEventForDate(baseFilteredEvents, todayIso);
    if (nearest) {
      setFocusedEventId(nearest.id);
    }
    requestAnimationFrame(() => {
      const target =
        todayMarkerRef.current ??
        (nearest ? itemRefs.current[nearest.id] : null);
      scrollIntoCenter(target);
    });
  };

  const handleResetFilters = () => {
    setConstituencyFilter('All');
    setCategoryFilter('All');
    setSelectedMonthKey('All');
    setShowRecaps(true);
  };

  return (
    <div className="bg-[#F8F6F1]">
      {/* Architectural Header */}
      <section className="bg-gradient-to-b from-[#0B1220] to-[#10192D] text-white border-b border-white/10">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 sm:py-14 flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="space-y-3 max-w-2xl">
            <p className="text-xs font-semibold tracking-wide text-[#E3B84F]">
              Kilifi County Civic Chronicle · Official Schedule
            </p>
            <h1 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold text-white leading-[1.08] [text-wrap:balance]">
              Kilifi Barazas, Timeline &amp; Official Notices
            </h1>
            <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
              Follow upcoming delegates barazas, community welfare forums, cultural
              installations, and major countywide notices along one continuous timeline.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row lg:flex-col items-start lg:items-end gap-2 text-xs sm:text-sm text-slate-300 shrink-0">
            <p className="font-mono tabular-nums text-white font-medium">
              Today · {formatLongDate(todayIso)}
            </p>
            <div className="flex items-center gap-3 font-mono tabular-nums text-xs">
              <span>{upcomingCount} scheduled</span>
              <span aria-hidden="true" className="text-slate-600">
                ·
              </span>
              <span className="text-[#E3B84F]">
                {pinnedAnnouncements.length} pinned{' '}
                {pinnedAnnouncements.length === 1 ? 'notice' : 'notices'}
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Pinned Major Announcements Gazette Strip */}
      {pinnedAnnouncements.length > 0 && (
        <section
          aria-label="Pinned major community announcements"
          className="bg-[#F2EFE9] border-b border-[#E2DDD2]"
        >
          <div className="max-w-6xl mx-auto px-4 sm:px-6 py-5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-xs font-semibold text-[#8C660D]">
                <Megaphone className="w-4 h-4 shrink-0" />
                <span>Pinned Major Notices</span>
              </div>
              {nextUpcomingOverall && (
                <button
                  type="button"
                  onClick={() => focusAndScrollToEvent(nextUpcomingOverall)}
                  className="text-xs font-medium text-[#1E3A5F] hover:text-[#0B1220] transition-colors font-mono tabular-nums"
                >
                  Next gathering: {formatShortDateRange(nextUpcomingOverall.date, nextUpcomingOverall.endDate)} ·{' '}
                  {getRelativeDayLabel(nextUpcomingOverall.date, todayIso, nextUpcomingOverall.endDate)} &rarr;
                </button>
              )}
            </div>

            <div className="divide-y divide-[#E2DDD2] border-t border-[#E2DDD2]">
              {pinnedAnnouncements.map((item) => (
                <div
                  key={item.id}
                  className="py-3.5 last:pb-0 flex flex-col lg:flex-row lg:items-center justify-between gap-3"
                >
                  <div className="space-y-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-slate-600">
                      <span className="font-mono tabular-nums font-semibold text-[#0B1220]">
                        {formatShortDateRange(item.date, item.endDate)}
                      </span>
                      <span aria-hidden="true" className="text-slate-400">
                        ·
                      </span>
                      <span className="font-medium text-[#1E3A5F]">
                        {formatLocationLabel(item)}
                      </span>
                      <span aria-hidden="true" className="text-slate-400">
                        ·
                      </span>
                      <span>{item.venue}</span>
                      {item.status === 'Postponed / Updated' && (
                        <>
                          <span aria-hidden="true" className="text-slate-400">
                            ·
                          </span>
                          <span className="font-semibold text-[#8C660D]">
                            {item.status}
                          </span>
                        </>
                      )}
                    </div>
                    <h2 className="font-display text-lg font-bold text-[#0B1220]">
                      {item.title}
                    </h2>
                    <p className="text-xs sm:text-sm text-slate-700 leading-relaxed max-w-3xl">
                      {item.summary}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => focusAndScrollToEvent(item)}
                      className="inline-flex items-center justify-center px-3.5 py-2 min-h-[40px] rounded-md bg-[#0B1220] text-[#E3B84F] text-xs font-semibold hover:bg-[#10192D] transition-colors duration-200 ease-out whitespace-nowrap"
                    >
                      Inspect Briefing
                    </button>
                    <a
                      href={buildEventWhatsAppUrl(item)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 min-h-[40px] rounded-md border border-[#D5CFC2] bg-white text-[#0B1220] text-xs font-semibold hover:border-[#C69722] transition-colors duration-200 ease-out whitespace-nowrap"
                    >
                      <MessageCircle className="w-3.5 h-3.5 text-[#1E3A5F]" />
                      <span>Share Notice</span>
                    </a>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Top Month Scrubber & Filter Rail */}
      <section className="bg-white border-b border-[#E2DDD2]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-4 space-y-3">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
            {/* Month Scrubber + Today Jump */}
            <div className="flex flex-wrap items-center gap-2">
              <div
                role="tablist"
                aria-label="Filter timeline by month"
                className="flex flex-wrap items-center gap-1 p-1 bg-[#F2EFE9] rounded-md"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={selectedMonthKey === 'All'}
                  onClick={() => setSelectedMonthKey('All')}
                  className={`px-3.5 py-2 min-h-[40px] rounded text-xs sm:text-sm font-semibold whitespace-nowrap transition-colors duration-200 ease-out ${
                    selectedMonthKey === 'All'
                      ? 'bg-[#0B1220] text-[#E3B84F]'
                      : 'text-slate-700 hover:text-[#0B1220]'
                  }`}
                >
                  All Months
                </button>
                {availableMonths.map((monthKey) => (
                  <button
                    key={monthKey}
                    type="button"
                    role="tab"
                    aria-selected={selectedMonthKey === monthKey}
                    onClick={() => setSelectedMonthKey(monthKey)}
                    className={`px-3.5 py-2 min-h-[40px] rounded text-xs sm:text-sm font-semibold whitespace-nowrap transition-colors duration-200 ease-out ${
                      selectedMonthKey === monthKey
                        ? 'bg-[#0B1220] text-[#E3B84F]'
                        : 'text-slate-700 hover:text-[#0B1220]'
                    }`}
                  >
                    {formatShortMonthChip(monthKey)}
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={handleJumpToday}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[40px] rounded-md border border-[#D5CFC2] text-xs font-semibold text-[#0B1220] hover:bg-[#F2EFE9] hover:border-[#C69722] transition-colors duration-200 ease-out whitespace-nowrap"
              >
                <Calendar className="w-3.5 h-3.5 text-[#8C660D]" />
                <span>Jump to Today</span>
              </button>
            </div>

            {/* Constituency & Category Filters */}
            <div className="flex flex-wrap items-center gap-2.5">
              <div>
                <label htmlFor="events-constituency-filter" className="sr-only">
                  Filter by Kilifi constituency
                </label>
                <select
                  id="events-constituency-filter"
                  value={constituencyFilter}
                  onChange={(e) => setConstituencyFilter(e.target.value)}
                  className="px-3 py-2 min-h-[40px] rounded-md border border-[#D5CFC2] bg-white text-xs sm:text-sm text-[#0B1220] focus:outline-none focus:ring-2 focus:ring-[#C69722]"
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

              <button
                type="button"
                aria-pressed={showRecaps}
                onClick={() => setShowRecaps((prev) => !prev)}
                className={`px-3 py-2 min-h-[40px] rounded-md border text-xs font-semibold whitespace-nowrap transition-colors duration-200 ease-out ${
                  showRecaps
                    ? 'border-[#D5CFC2] bg-[#F8F6F1] text-[#0B1220]'
                    : 'border-[#D5CFC2] bg-white text-slate-500'
                }`}
              >
                {showRecaps ? 'Including Recaps' : 'Upcoming Only'}
              </button>

              {hasActiveFilter && (
                <button
                  type="button"
                  onClick={handleResetFilters}
                  className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[40px] rounded-md border border-[#D5CFC2] text-xs font-semibold text-[#0B1220] hover:bg-[#F2EFE9] transition-colors duration-200 ease-out whitespace-nowrap"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Reset</span>
                </button>
              )}
            </div>
          </div>

          {/* Quiet Timeline Key */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-1 text-xs text-slate-600 border-t border-[#F2EFE9]">
            <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5 pt-1">
              <span className="inline-flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-[#C69722]" />
                <span>Pinned Major Notice</span>
              </span>
              <span className="inline-flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-[#0B1220]" />
                <span>Scheduled Baraza / Event</span>
              </span>
              <span className="inline-flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-slate-400" />
                <span>Archive Recap</span>
              </span>
            </div>

            <Link
              to="/join"
              className="font-semibold text-[#1E3A5F] hover:text-[#0B1220] whitespace-nowrap pt-1"
            >
              Join a Ward Chapter &rarr;
            </Link>
          </div>
        </div>
      </section>

      {/* Main 12-Column Interactive Chronicle & Sticky Executive Dispatch Folio */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 py-10 sm:py-14">
        <div
          key={`${selectedMonthKey}-${constituencyFilter}-${categoryFilter}-${String(showRecaps)}`}
          className="ngwatano-panel-enter"
        >
          {timelineGroups.length === 0 ? (
            <div className="bg-white border border-[#E2DDD2] rounded-lg p-12 text-center space-y-3 max-w-xl mx-auto">
              <p className="font-display text-xl font-bold text-[#0B1220]">
                No Scheduled Entries Match Your Filter
              </p>
              <p className="text-sm text-slate-600">
                Try switching back to All Months or resetting your constituency and
                category filters.
              </p>
              {hasActiveFilter && (
                <button
                  type="button"
                  onClick={handleResetFilters}
                  className="inline-flex items-center justify-center px-5 py-2.5 min-h-[44px] rounded-md bg-[#C69722] text-[#0B1220] text-xs font-bold hover:bg-[#AD8218] transition-colors duration-200 ease-out"
                >
                  Reset Filters
                </button>
              )}
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
              {/* Left 7 Columns: Vertical Chronological Spine */}
              <div className="lg:col-span-7 space-y-12">
                {timelineGroups.map((group) => {
                  const isTodayMonth = group.monthKey === todayMonthKey;
                  const firstUpcomingIdx = isTodayMonth
                    ? group.items.findIndex((evt) => evt.date >= todayIso)
                    : -1;
                  const todayInsertIndex = !isTodayMonth
                    ? -1
                    : firstUpcomingIdx === -1
                    ? group.items.length
                    : firstUpcomingIdx;

                  return (
                    <div key={group.monthKey} className="space-y-4">
                      {/* Month Chapter Heading */}
                      <div className="flex items-baseline justify-between border-b border-[#0B1220]/20 pb-3">
                        <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#0B1220]">
                          {group.heading}
                        </h2>
                        <span className="font-mono tabular-nums text-xs font-semibold text-slate-600">
                          {group.items.length}{' '}
                          {group.items.length === 1 ? 'entry' : 'entries'}
                        </span>
                      </div>

                      {/* Vertical Civic Spine */}
                      <div className="relative pl-7 sm:pl-9">
                        <div
                          aria-hidden="true"
                          className="absolute left-2 sm:left-2.5 top-3 bottom-3 w-px bg-[#D5CFC2]"
                        />

                        <div className="divide-y divide-[#E2DDD2]">
                          {group.items.map((evt, idx) => (
                            <div key={evt.id}>
                              {isTodayMonth && idx === todayInsertIndex && (
                                <TodayMarker
                                  markerRef={todayMarkerRef}
                                  todayIso={todayIso}
                                />
                              )}
                              <TimelineEventRow
                                evt={evt}
                                todayIso={todayIso}
                                isFocused={focusedEvent?.id === evt.id}
                                onSelect={() => setFocusedEventId(evt.id)}
                                onOpenPoster={setPosterPreview}
                                registerRef={(el) => {
                                  itemRefs.current[evt.id] = el;
                                }}
                              />
                            </div>
                          ))}

                          {isTodayMonth &&
                            todayInsertIndex === group.items.length && (
                              <TodayMarker
                                markerRef={todayMarkerRef}
                                todayIso={todayIso}
                              />
                            )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Right 5 Columns (Desktop Sticky): Executive Dispatch Folio */}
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
        </div>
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

function TodayMarker({
  markerRef,
  todayIso,
}: {
  markerRef: React.RefObject<HTMLDivElement | null>;
  todayIso: string;
}) {
  return (
    <div
      ref={markerRef}
      className="relative py-4 flex items-center gap-3"
    >
      <span
        aria-hidden="true"
        className="absolute -left-[25px] sm:-left-[31px] w-3 h-3 rounded-full bg-[#F8F6F1] border-2 border-[#C69722]"
      />
      <span className="font-mono tabular-nums text-xs font-semibold text-[#8C660D] whitespace-nowrap">
        Today · {formatLongDate(todayIso)}
      </span>
      <span aria-hidden="true" className="h-px flex-1 bg-[#C69722]/45" />
    </div>
  );
}

interface TimelineEventRowProps {
  evt: CommunityEvent;
  todayIso: string;
  isFocused: boolean;
  onSelect: () => void;
  onOpenPoster: (evt: CommunityEvent) => void;
  registerRef: (el: HTMLElement | null) => void;
}

function TimelineEventRow({
  evt,
  todayIso,
  isFocused,
  onSelect,
  onOpenPoster,
  registerRef,
}: TimelineEventRowProps) {
  const isRecap = evt.status === 'Recap';
  const nodeColor =
    evt.isMajorAnnouncement && !isRecap
      ? 'bg-[#C69722]'
      : isRecap
      ? 'bg-slate-400'
      : 'bg-[#0B1220]';

  const dateParts = splitTimelineDateParts(evt.date, evt.endDate);
  const relativeLabel = getRelativeDayLabel(evt.date, todayIso, evt.endDate);

  return (
    <article ref={registerRef} className="relative py-5">
      {/* Spine Node */}
      <span
        aria-hidden="true"
        className={`absolute -left-[24px] sm:-left-[30px] top-8 w-2.5 h-2.5 rounded-full ring-4 ring-[#F8F6F1] transition-transform duration-200 ease-out ${nodeColor} ${
          isFocused ? 'scale-125' : ''
        }`}
      />

      <div
        className={`rounded-lg transition-colors duration-200 ease-out ${
          isFocused
            ? 'bg-white border border-[#C69722] p-4 sm:p-5'
            : 'p-2 sm:p-3 hover:bg-white/75 border border-transparent'
        }`}
      >
        <button
          type="button"
          onClick={onSelect}
          aria-expanded={isFocused}
          className="w-full text-left group grid grid-cols-1 sm:grid-cols-12 gap-3 sm:gap-5 items-start focus-visible:outline-2 focus-visible:outline-[#C69722] rounded"
        >
          {/* Monumental Date Column */}
          <div className="sm:col-span-3 space-y-0.5">
            <div className="flex items-baseline gap-2 sm:block">
              <span
                className={`font-display text-2xl sm:text-3xl font-bold tabular-nums leading-none ${
                  isRecap ? 'text-slate-500' : 'text-[#0B1220]'
                }`}
              >
                {dateParts.dayDisplay}
              </span>
              <span className="font-mono text-[11px] font-semibold tracking-wider text-[#8C660D] sm:block sm:mt-1">
                {dateParts.monthShort} · {dateParts.weekdayShort}
              </span>
            </div>
            <p className="font-mono tabular-nums text-[11px] text-slate-600 pt-0.5">
              {evt.timeLabel}
            </p>
          </div>

          {/* Chronicle Summary Column */}
          <div className="sm:col-span-9 space-y-1.5">
            <div className="flex items-start justify-between gap-3">
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2 text-xs text-slate-600">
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
                  <span className="font-semibold text-[#1E3A5F]">
                    {evt.category}
                  </span>
                  <span aria-hidden="true" className="text-slate-300">
                    ·
                  </span>
                  <span>{formatLocationLabel(evt)}</span>
                  {evt.status !== 'Upcoming' && (
                    <>
                      <span aria-hidden="true" className="text-slate-300">
                        ·
                      </span>
                      <span
                        className={
                          evt.status === 'Postponed / Updated'
                            ? 'font-semibold text-[#8C660D]'
                            : 'text-slate-500'
                        }
                      >
                        {evt.status}
                      </span>
                    </>
                  )}
                </div>

                <h3
                  className={`font-display text-lg sm:text-xl font-bold leading-snug group-hover:text-[#1E3A5F] transition-colors duration-200 ease-out ${
                    isRecap ? 'text-slate-700' : 'text-[#0B1220]'
                  }`}
                >
                  {evt.title}
                </h3>
              </div>

              <span className="hidden lg:inline-flex items-center text-xs font-semibold text-[#1E3A5F] shrink-0 pt-1">
                {isFocused ? 'Selected' : 'View'}
              </span>
              <ChevronDown
                className={`lg:hidden w-4 h-4 text-slate-500 shrink-0 mt-1.5 transition-transform duration-200 ease-out ${
                  isFocused ? 'rotate-180 text-[#0B1220]' : ''
                }`}
              />
            </div>

            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed line-clamp-2">
              {evt.venue} — {evt.summary}
            </p>

            <p className="hidden lg:block font-mono tabular-nums text-[11px] text-slate-500 pt-0.5">
              {relativeLabel}
            </p>
          </div>
        </button>

        {/* Mobile/Tablet Inline Drawer Details (hidden on lg where Sticky Folio displays) */}
        {isFocused && (
          <div className="lg:hidden ngwatano-panel-enter mt-4 pt-4 border-t border-[#E2DDD2] space-y-4">
            <p className="text-sm text-slate-700 leading-relaxed">
              {evt.summary}
            </p>

            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-slate-700">
              <span className="inline-flex items-center gap-2">
                <MapPin className="w-4 h-4 text-[#1E3A5F] shrink-0" />
                <span>{evt.venue}</span>
              </span>
              {evt.chairpersonOrHost && (
                <span className="inline-flex items-center gap-2">
                  <Users className="w-4 h-4 text-[#1E3A5F] shrink-0" />
                  <span>{evt.chairpersonOrHost}</span>
                </span>
              )}
              <span className="inline-flex items-center gap-2">
                <Calendar className="w-4 h-4 text-[#1E3A5F] shrink-0" />
                <span className="font-mono tabular-nums">
                  {formatShortDateRange(evt.date, evt.endDate)}
                </span>
              </span>
            </div>

            {evt.posterUrl && (
              <div>
                <button
                  type="button"
                  onClick={() => onOpenPoster(evt)}
                  className="inline-flex items-center gap-3 text-left p-2 rounded-md border border-[#E2DDD2] bg-[#F8F6F1] hover:border-[#C69722] transition-colors"
                >
                  <img
                    src={evt.posterUrl}
                    alt={evt.title}
                    referrerPolicy="no-referrer"
                    className="w-12 h-12 rounded object-cover object-top shrink-0"
                  />
                  <span className="text-xs font-semibold text-[#1E3A5F] pr-2">
                    View Official Poster
                  </span>
                </button>
              </div>
            )}

            <div className="flex flex-wrap items-center gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => downloadEventIcs(evt)}
                className="inline-flex items-center justify-center gap-1.5 px-4 py-2 min-h-[40px] rounded-md bg-[#0B1220] text-[#E3B84F] text-xs font-semibold hover:bg-[#10192D] transition-colors whitespace-nowrap"
              >
                <CalendarPlus className="w-3.5 h-3.5" />
                <span>Add to Calendar (.ics)</span>
              </button>

              <a
                href={buildEventWhatsAppUrl(evt)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-1.5 px-4 py-2 min-h-[40px] rounded-md border border-[#D5CFC2] bg-white text-[#0B1220] text-xs font-semibold hover:bg-[#F2EFE9] transition-colors whitespace-nowrap"
              >
                <MessageCircle className="w-3.5 h-3.5 text-[#1E3A5F]" />
                <span>Share on WhatsApp</span>
              </a>
            </div>
          </div>
        )}
      </div>
    </article>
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
    <div
      key={evt.id}
      className="ngwatano-panel-enter bg-white border border-[#E2DDD2] rounded-lg overflow-hidden"
    >
      {/* Top Executive Folio Bar */}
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
            className="w-9 h-9 inline-flex items-center justify-center rounded border border-white/20 text-white hover:bg-white/10 disabled:opacity-35 disabled:cursor-not-allowed transition-colors"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={onStepNext}
            disabled={currentIndex >= totalCount - 1}
            aria-label="Next chronological entry"
            className="w-9 h-9 inline-flex items-center justify-center rounded border border-white/20 text-white hover:bg-white/10 disabled:opacity-35 disabled:cursor-not-allowed transition-colors"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Folio Content */}
      <div className="p-6 space-y-5">
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-2 text-xs">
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

        <p className="text-sm text-slate-700 leading-relaxed">
          {evt.summary}
        </p>

        {/* Museum-Style Definition Ledger */}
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
            className="w-full group flex items-center gap-3.5 text-left p-2.5 rounded-md border border-[#E2DDD2] bg-[#F8F6F1] hover:border-[#C69722] transition-colors"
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
                Click to inspect full-size notice
              </span>
            </div>
          </button>
        )}

        <div className="space-y-2.5 pt-1">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => downloadEventIcs(evt)}
              className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 min-h-[42px] rounded-md bg-[#0B1220] text-[#E3B84F] text-xs font-semibold hover:bg-[#10192D] transition-colors whitespace-nowrap"
            >
              <CalendarPlus className="w-3.5 h-3.5" />
              <span>Add to Calendar</span>
            </button>

            <a
              href={buildEventWhatsAppUrl(evt)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 min-h-[42px] rounded-md border border-[#D5CFC2] bg-white text-[#0B1220] text-xs font-semibold hover:bg-[#F2EFE9] transition-colors whitespace-nowrap"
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
            className="w-full inline-flex items-center justify-center gap-1.5 px-4 py-2.5 min-h-[40px] rounded-md bg-[#F2EFE9] text-[#1E3A5F] text-xs font-semibold hover:text-[#0B1220] hover:bg-[#E2DDD2]/60 transition-colors"
          >
            <span>
              {evt.constituency !== 'Countywide'
                ? `Register with ${evt.constituency} Chapter`
                : 'Register with Your Ward Chapter'}
            </span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>
    </div>
  );
}
