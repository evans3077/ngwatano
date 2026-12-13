import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Calendar,
  CalendarPlus,
  ChevronDown,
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
  formatTimelineDayLabel,
  getMonthKey,
  getTodayIsoDate,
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

  // Default focus to the nearest upcoming event once events load
  useEffect(() => {
    if (events.length === 0 || focusedEventId) return;
    const nearest = findNearestEventForDate(events, todayIso);
    if (nearest) {
      setFocusedEventId(nearest.id);
    }
  }, [events, todayIso, focusedEventId]);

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

  const availableMonths = useMemo(() => {
    const set = new Set<string>();
    baseFilteredEvents.forEach((evt) => set.add(getMonthKey(evt.date)));
    return Array.from(set).sort();
  }, [baseFilteredEvents]);

  const timelineGroups = useMemo<TimelineMonthGroup[]>(() => {
    const scoped =
      selectedMonthKey === 'All'
        ? baseFilteredEvents
        : baseFilteredEvents.filter(
            (evt) => getMonthKey(evt.date) === selectedMonthKey
          );

    const groups = new Map<string, CommunityEvent[]>();
    scoped.forEach((evt) => {
      const key = getMonthKey(evt.date);
      const list = groups.get(key) ?? [];
      list.push(evt);
      groups.set(key, list);
    });

    // Ensure today's month still appears cleanly if "All" months and today sits in an active month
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
  }, [baseFilteredEvents, selectedMonthKey, todayMonthKey, todayIso]);

  const upcomingCount = events.filter((e) => e.status !== 'Recap').length;
  const hasActiveFilter =
    constituencyFilter !== 'All' ||
    categoryFilter !== 'All' ||
    selectedMonthKey !== 'All' ||
    !showRecaps;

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
      const node = itemRefs.current[evt.id];
      if (node) {
        const prefersReduced = window.matchMedia(
          '(prefers-reduced-motion: reduce)'
        ).matches;
        node.scrollIntoView({
          behavior: prefersReduced ? 'auto' : 'smooth',
          block: 'center',
        });
      }
    });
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
      if (target) {
        const prefersReduced = window.matchMedia(
          '(prefers-reduced-motion: reduce)'
        ).matches;
        target.scrollIntoView({
          behavior: prefersReduced ? 'auto' : 'smooth',
          block: 'center',
        });
      }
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
      {/* Header */}
      <section className="bg-[#0B1220] text-white border-b border-white/10">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 sm:py-12 flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="space-y-2.5 max-w-2xl">
            <h1 className="font-display text-3xl sm:text-4xl font-bold text-white">
              Kilifi Barazas, Timeline &amp; Notices
            </h1>
            <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
              Follow upcoming ward barazas, welfare forums, ceremonies, and pinned
              community announcements along a chronological Kilifi timeline.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-4 text-xs sm:text-sm text-slate-300 font-mono tabular-nums whitespace-nowrap">
            <span>{upcomingCount} upcoming</span>
            <span aria-hidden="true" className="text-slate-600">
              ·
            </span>
            <span className="text-[#E3B84F]">
              {pinnedAnnouncements.length} pinned{' '}
              {pinnedAnnouncements.length === 1 ? 'notice' : 'notices'}
            </span>
          </div>
        </div>
      </section>

      {/* Pinned Major Announcements Strip */}
      {pinnedAnnouncements.length > 0 && (
        <section
          aria-label="Pinned major community announcements"
          className="bg-[#F2EFE9] border-b border-[#E2DDD2]"
        >
          <div className="max-w-6xl mx-auto px-4 sm:px-6 py-5 space-y-3">
            <div className="flex items-center gap-2 text-xs font-semibold text-[#8C660D]">
              <Megaphone className="w-4 h-4 shrink-0" />
              <span>Pinned Major Announcements</span>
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
                    <h2 className="font-display text-base sm:text-lg font-bold text-[#0B1220]">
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
                      className="inline-flex items-center justify-center px-3.5 py-2 min-h-[40px] rounded-lg bg-[#0B1220] text-[#E3B84F] text-xs font-semibold hover:bg-[#10192D] transition-colors duration-200 ease-out whitespace-nowrap"
                    >
                      Focus on Timeline
                    </button>
                    <a
                      href={buildEventWhatsAppUrl(item)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 min-h-[40px] rounded-lg border border-[#D5CFC2] bg-white text-[#0B1220] text-xs font-semibold hover:border-[#C69722] transition-colors duration-200 ease-out whitespace-nowrap"
                    >
                      <MessageCircle className="w-3.5 h-3.5 text-[#1E3A5F]" />
                      <span>Share on WhatsApp</span>
                    </a>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Top Month & Jump Rail + Filters */}
      <section className="bg-white border-b border-[#E2DDD2]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-4 space-y-3">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
            {/* Month Scrubber + Today Jump */}
            <div className="flex flex-wrap items-center gap-1.5">
              <div
                role="tablist"
                aria-label="Filter timeline by month"
                className="flex flex-wrap items-center gap-1 p-1 bg-[#F2EFE9] rounded-lg"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={selectedMonthKey === 'All'}
                  onClick={() => setSelectedMonthKey('All')}
                  className={`px-3.5 py-2 min-h-[40px] rounded-md text-xs sm:text-sm font-semibold whitespace-nowrap transition-colors duration-200 ease-out ${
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
                    className={`px-3.5 py-2 min-h-[40px] rounded-md text-xs sm:text-sm font-semibold whitespace-nowrap transition-colors duration-200 ease-out ${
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
                className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[40px] rounded-lg border border-[#D5CFC2] text-xs font-semibold text-[#0B1220] hover:bg-[#F2EFE9] transition-colors duration-200 ease-out whitespace-nowrap"
              >
                <Calendar className="w-3.5 h-3.5 text-[#8C660D]" />
                <span>Today</span>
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
                  className="px-3 py-2 min-h-[40px] rounded-lg border border-[#D5CFC2] bg-white text-xs sm:text-sm text-[#0B1220] focus:outline-none focus:ring-2 focus:ring-[#C69722]"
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
                  className="px-3 py-2 min-h-[40px] rounded-lg border border-[#D5CFC2] bg-white text-xs sm:text-sm text-[#0B1220] focus:outline-none focus:ring-2 focus:ring-[#C69722]"
                >
                  <option value="All">All Types</option>
                  <option value="Pinned">Pinned Major Announcements</option>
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
                className={`px-3 py-2 min-h-[40px] rounded-lg border text-xs font-semibold whitespace-nowrap transition-colors duration-200 ease-out ${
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
                  className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[40px] rounded-lg border border-[#D5CFC2] text-xs font-semibold text-[#0B1220] hover:bg-[#F2EFE9] transition-colors duration-200 ease-out whitespace-nowrap"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Reset</span>
                </button>
              )}
            </div>
          </div>

          {/* Quiet Timeline Key */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-1 text-xs text-slate-600">
            <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5">
              <span className="inline-flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-[#C69722]" />
                <span>Pinned Major Announcement</span>
              </span>
              <span className="inline-flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-[#0B1220]" />
                <span>Scheduled Baraza / Event</span>
              </span>
              <span className="inline-flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-slate-400" />
                <span>Recap</span>
              </span>
            </div>

            <Link
              to="/join"
              className="font-semibold text-[#1E3A5F] hover:text-[#0B1220] whitespace-nowrap"
            >
              Join a Ward Chapter &rarr;
            </Link>
          </div>
        </div>
      </section>

      {/* Vertical Civic Spine Timeline */}
      <section className="max-w-5xl mx-auto px-4 sm:px-6 py-10 sm:py-14">
        <div
          key={`${selectedMonthKey}-${constituencyFilter}-${categoryFilter}-${String(showRecaps)}`}
          className="ngwatano-panel-enter"
        >
          {timelineGroups.length === 0 ? (
            <div className="bg-white border border-[#E2DDD2] rounded-xl p-10 text-center space-y-3">
              <p className="font-display text-lg font-bold text-[#0B1220]">
                No Scheduled Items Match Your Filter
              </p>
              <p className="text-sm text-slate-600">
                Try switching back to All Months or resetting your constituency and
                category filters.
              </p>
              {hasActiveFilter && (
                <button
                  type="button"
                  onClick={handleResetFilters}
                  className="inline-flex items-center justify-center px-4 py-2 min-h-[40px] rounded-lg bg-[#C69722] text-[#0B1220] text-xs font-bold hover:bg-[#AD8218] transition-colors duration-200 ease-out"
                >
                  Reset Filters
                </button>
              )}
            </div>
          ) : (
            <div className="space-y-14">
              {timelineGroups.map((group) => {
                const isTodayMonth = group.monthKey === todayMonthKey;
                // Find index where Today sits chronologically within this month's sorted items
                const firstUpcomingIdx = isTodayMonth
                  ? group.items.findIndex((evt) => evt.date >= todayIso)
                  : -1;
                const todayInsertIndex = !isTodayMonth
                  ? -1
                  : firstUpcomingIdx === -1
                  ? group.items.length
                  : firstUpcomingIdx;

                return (
                  <div key={group.monthKey} className="space-y-6">
                    {/* Month Header */}
                    <div className="flex items-baseline justify-between border-b border-[#0B1220]/15 pb-3">
                      <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#0B1220]">
                        {group.heading}
                      </h2>
                      <span className="font-mono tabular-nums text-xs font-semibold text-slate-600">
                        {group.items.length}{' '}
                        {group.items.length === 1 ? 'entry' : 'entries'}
                      </span>
                    </div>

                    {/* Vertical Spine */}
                    <div className="relative pl-7 sm:pl-10">
                      <div
                        aria-hidden="true"
                        className="absolute left-2 sm:left-3 top-3 bottom-3 w-px bg-[#D5CFC2]"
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
                              isFocused={focusedEventId === evt.id}
                              onToggleFocus={() =>
                                setFocusedEventId((prev) =>
                                  prev === evt.id ? null : evt.id
                                )
                              }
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
            className="ngwatano-panel-enter relative max-w-2xl w-full bg-[#0B1220] rounded-xl overflow-hidden border border-white/15"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-4 px-4 py-3 border-b border-white/10 text-white">
              <h3 className="text-sm font-semibold truncate">{posterPreview.title}</h3>
              <button
                type="button"
                onClick={() => setPosterPreview(null)}
                aria-label="Close poster preview"
                className="w-10 h-10 inline-flex items-center justify-center rounded-lg hover:bg-white/10 text-slate-200"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="max-h-[80vh] overflow-auto flex justify-center bg-[#10192D] p-3">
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
        className="absolute -left-[25px] sm:-left-[33px] w-3 h-3 rounded-full bg-[#F8F6F1] border-2 border-[#C69722]"
      />
      <span className="font-mono tabular-nums text-xs font-semibold text-[#8C660D] whitespace-nowrap">
        Today · {formatLongDate(todayIso)}
      </span>
      <span aria-hidden="true" className="h-px flex-1 bg-[#C69722]/40" />
    </div>
  );
}

interface TimelineEventRowProps {
  evt: CommunityEvent;
  isFocused: boolean;
  onToggleFocus: () => void;
  onOpenPoster: (evt: CommunityEvent) => void;
  registerRef: (el: HTMLElement | null) => void;
}

function TimelineEventRow({
  evt,
  isFocused,
  onToggleFocus,
  onOpenPoster,
  registerRef,
}: TimelineEventRowProps) {
  const isRecap = evt.status === 'Recap';
  const nodeColor = evt.isMajorAnnouncement && !isRecap
    ? 'bg-[#C69722]'
    : isRecap
    ? 'bg-slate-400'
    : 'bg-[#0B1220]';

  return (
    <article
      ref={registerRef}
      className="relative py-6"
    >
      {/* Spine Node */}
      <span
        aria-hidden="true"
        className={`absolute -left-[24px] sm:-left-[32px] top-8 w-2.5 h-2.5 rounded-full ring-4 ring-[#F8F6F1] transition-transform duration-200 ease-out ${nodeColor} ${
          isFocused ? 'scale-125' : ''
        }`}
      />

      <div
        className={`rounded-xl transition-[background-color,border-color,padding] duration-200 ease-out ${
          isFocused
            ? 'bg-white border border-[#E2DDD2] p-5 sm:p-6'
            : 'px-1 sm:px-2 hover:bg-white/60'
        }`}
      >
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3 md:gap-6 items-start">
          {/* Date & Time Column */}
          <div className="md:col-span-3 space-y-1">
            <p
              className={`font-display text-lg sm:text-xl font-bold tabular-nums leading-tight ${
                isRecap ? 'text-slate-600' : 'text-[#0B1220]'
              }`}
            >
              {formatTimelineDayLabel(evt.date, evt.endDate)}
            </p>
            <p className="font-mono tabular-nums text-xs text-slate-600">
              {evt.timeLabel}
            </p>
            {evt.status !== 'Upcoming' && (
              <p
                className={`text-xs font-semibold pt-0.5 ${
                  evt.status === 'Postponed / Updated'
                    ? 'text-[#8C660D]'
                    : 'text-slate-500'
                }`}
              >
                {evt.status}
              </p>
            )}
          </div>

          {/* Event Content Column */}
          <div className="md:col-span-9 space-y-3">
            <button
              type="button"
              onClick={onToggleFocus}
              aria-expanded={isFocused}
              className="w-full text-left group space-y-1.5 focus-visible:outline-2 focus-visible:outline-[#C69722] rounded-md"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-slate-600">
                    {evt.isMajorAnnouncement && (
                      <>
                        <span className="font-semibold text-[#8C660D]">
                          Major Announcement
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
                  </div>

                  <h3
                    className={`font-display text-lg sm:text-xl font-bold leading-snug group-hover:text-[#1E3A5F] transition-colors duration-200 ease-out ${
                      isRecap ? 'text-slate-700' : 'text-[#0B1220]'
                    }`}
                  >
                    {evt.title}
                  </h3>
                </div>

                <ChevronDown
                  className={`w-4 h-4 text-slate-500 shrink-0 mt-1.5 transition-transform duration-200 ease-out ${
                    isFocused ? 'rotate-180 text-[#0B1220]' : ''
                  }`}
                />
              </div>

              {!isFocused && (
                <p className="text-sm text-slate-600 leading-relaxed line-clamp-2">
                  {evt.venue} — {evt.summary}
                </p>
              )}
            </button>

            {isFocused && (
              <div className="ngwatano-panel-enter space-y-4 pt-1">
                <p className="text-sm sm:text-base text-slate-700 leading-relaxed max-w-2xl">
                  {evt.summary}
                </p>

                <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs sm:text-sm text-slate-700 pt-2 border-t border-[#F2EFE9]">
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
                      className="group inline-flex items-center gap-3 text-left p-2 rounded-lg border border-[#E2DDD2] bg-[#F8F6F1] hover:border-[#C69722] transition-colors duration-200 ease-out"
                    >
                      <img
                        src={evt.posterUrl}
                        alt={evt.title}
                        referrerPolicy="no-referrer"
                        className="w-12 h-12 rounded object-cover object-top shrink-0"
                      />
                      <span className="text-xs font-semibold text-[#1E3A5F] group-hover:text-[#0B1220] pr-2">
                        View Event Poster
                      </span>
                    </button>
                  </div>
                )}

                <div className="flex flex-wrap items-center gap-2.5 pt-2">
                  <button
                    type="button"
                    onClick={() => downloadEventIcs(evt)}
                    className="inline-flex items-center justify-center gap-1.5 px-4 py-2 min-h-[40px] rounded-lg bg-[#0B1220] text-[#E3B84F] text-xs font-semibold hover:bg-[#10192D] transition-colors duration-200 ease-out whitespace-nowrap"
                  >
                    <CalendarPlus className="w-3.5 h-3.5" />
                    <span>Add to Calendar (.ics)</span>
                  </button>

                  <a
                    href={buildEventWhatsAppUrl(evt)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-1.5 px-4 py-2 min-h-[40px] rounded-lg border border-[#D5CFC2] bg-white text-[#0B1220] text-xs font-semibold hover:bg-[#F2EFE9] transition-colors duration-200 ease-out whitespace-nowrap"
                  >
                    <MessageCircle className="w-3.5 h-3.5 text-[#1E3A5F]" />
                    <span>Share on WhatsApp</span>
                  </a>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </article>
  );
}
