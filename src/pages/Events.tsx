import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Calendar,
  CalendarDays,
  CalendarPlus,
  ChevronLeft,
  ChevronRight,
  List,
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
  eventOccursOnDate,
  findNearestEventForDate,
  formatLocationLabel,
  formatLongDate,
  formatMonthHeading,
  formatShortDateRange,
  getMonthGridCells,
  getTodayIsoDate,
  parseIsoParts,
  sortEventsForAgenda,
} from '../utils/calendarUtils';

type EventsViewMode = 'calendar' | 'agenda';
type CategoryFilter = 'All' | 'Pinned' | EventCategory;

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export function Events() {
  const [events, setEvents] = useState<CommunityEvent[]>([]);
  const [viewMode, setViewMode] = useState<EventsViewMode>('calendar');
  const [constituencyFilter, setConstituencyFilter] = useState<string>('All');
  const [categoryFilter, setCategoryFilter] = useState<CategoryFilter>('All');

  const todayIso = useMemo(() => getTodayIsoDate(), []);
  const initialParts = useMemo(() => parseIsoParts(todayIso), [todayIso]);

  const [displayYear, setDisplayYear] = useState<number>(initialParts.year);
  const [displayMonth, setDisplayMonth] = useState<number>(initialParts.monthIndex);
  const [selectedDate, setSelectedDate] = useState<string>(todayIso);
  const [posterPreview, setPosterPreview] = useState<CommunityEvent | null>(null);

  useEffect(() => {
    const syncEvents = () => {
      setEvents(loadDatabase().events);
    };
    syncEvents();
    window.addEventListener('ngwatano-db-updated', syncEvents);
    return () => window.removeEventListener('ngwatano-db-updated', syncEvents);
  }, []);

  // Automatically focus nearest upcoming event date on first load if today has none
  useEffect(() => {
    if (events.length === 0) return;
    const hasToday = events.some((evt) => eventOccursOnDate(evt, todayIso));
    if (!hasToday) {
      const nearest = findNearestEventForDate(events, todayIso);
      if (nearest) {
        const parts = parseIsoParts(nearest.date);
        setDisplayYear(parts.year);
        setDisplayMonth(parts.monthIndex);
        setSelectedDate(nearest.date);
      }
    }
  }, [events, todayIso]);

  const pinnedAnnouncements = useMemo(() => {
    return events
      .filter((e) => e.isMajorAnnouncement && e.status !== 'Recap')
      .sort((a, b) => a.date.localeCompare(b.date));
  }, [events]);

  const filteredEvents = useMemo(() => {
    return events.filter((evt) => {
      if (constituencyFilter !== 'All') {
        if (evt.constituency !== constituencyFilter) return false;
      }
      if (categoryFilter === 'Pinned') {
        if (!evt.isMajorAnnouncement) return false;
      } else if (categoryFilter !== 'All') {
        if (evt.category !== categoryFilter) return false;
      }
      return true;
    });
  }, [events, constituencyFilter, categoryFilter]);

  const monthCells = useMemo(
    () => getMonthGridCells(displayYear, displayMonth),
    [displayYear, displayMonth]
  );

  const selectedDayEvents = useMemo(() => {
    return filteredEvents
      .filter((evt) => eventOccursOnDate(evt, selectedDate))
      .sort((a, b) => {
        if (a.isMajorAnnouncement !== b.isMajorAnnouncement) {
          return a.isMajorAnnouncement ? -1 : 1;
        }
        return a.date.localeCompare(b.date);
      });
  }, [filteredEvents, selectedDate]);

  const nearestFallbackEvent = useMemo(() => {
    if (selectedDayEvents.length > 0) return undefined;
    return findNearestEventForDate(filteredEvents, selectedDate);
  }, [filteredEvents, selectedDate, selectedDayEvents.length]);

  const agendaGroups = useMemo(
    () => sortEventsForAgenda(filteredEvents),
    [filteredEvents]
  );

  const upcomingCount = events.filter((e) => e.status !== 'Recap').length;
  const hasActiveFilter = constituencyFilter !== 'All' || categoryFilter !== 'All';

  const jumpToDate = (isoDate: string) => {
    const parts = parseIsoParts(isoDate);
    setDisplayYear(parts.year);
    setDisplayMonth(parts.monthIndex);
    setSelectedDate(isoDate);
    setViewMode('calendar');
  };

  const handlePrevMonth = () => {
    if (displayMonth === 0) {
      setDisplayYear((y) => y - 1);
      setDisplayMonth(11);
    } else {
      setDisplayMonth((m) => m - 1);
    }
  };

  const handleNextMonth = () => {
    if (displayMonth === 11) {
      setDisplayYear((y) => y + 1);
      setDisplayMonth(0);
    } else {
      setDisplayMonth((m) => m + 1);
    }
  };

  const handleJumpToday = () => {
    setDisplayYear(initialParts.year);
    setDisplayMonth(initialParts.monthIndex);
    setSelectedDate(todayIso);
  };

  const handleResetFilters = () => {
    setConstituencyFilter('All');
    setCategoryFilter('All');
  };

  return (
    <div className="bg-[#F8F6F1]">
      {/* Header */}
      <section className="bg-[#0B1220] text-white border-b border-white/10">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 sm:py-12 flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="space-y-2.5 max-w-2xl">
            <h1 className="font-display text-3xl sm:text-4xl font-bold text-white">
              Kilifi Barazas, Calendar &amp; Notices
            </h1>
            <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
              Track ward barazas, welfare forums, ceremonies, and pinned community
              notices across all seven Kilifi constituencies.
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
                      onClick={() => jumpToDate(item.date)}
                      className="inline-flex items-center justify-center px-3.5 py-2 min-h-[40px] rounded-lg bg-[#0B1220] text-[#E3B84F] text-xs font-semibold hover:bg-[#10192D] transition-colors duration-200 ease-out whitespace-nowrap"
                    >
                      Jump to Date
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

      {/* View Switcher & Filters */}
      <section className="bg-white border-b border-[#E2DDD2]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-4 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div
            role="tablist"
            aria-label="Events presentation mode"
            className="inline-flex items-center gap-1 p-1 bg-[#F2EFE9] rounded-lg w-fit shrink-0"
          >
            <button
              type="button"
              role="tab"
              aria-selected={viewMode === 'calendar'}
              onClick={() => setViewMode('calendar')}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[40px] rounded-md text-xs sm:text-sm font-semibold whitespace-nowrap transition-colors duration-200 ease-out ${
                viewMode === 'calendar'
                  ? 'bg-[#0B1220] text-[#E3B84F]'
                  : 'text-slate-700 hover:text-[#0B1220]'
              }`}
            >
              <CalendarDays className="w-4 h-4" />
              <span>Interactive Calendar</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={viewMode === 'agenda'}
              onClick={() => setViewMode('agenda')}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[40px] rounded-md text-xs sm:text-sm font-semibold whitespace-nowrap transition-colors duration-200 ease-out ${
                viewMode === 'agenda'
                  ? 'bg-[#0B1220] text-[#E3B84F]'
                  : 'text-slate-700 hover:text-[#0B1220]'
              }`}
            >
              <List className="w-4 h-4" />
              <span>Agenda &amp; Announcements</span>
            </button>
          </div>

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
                <option value="All">All Categories</option>
                <option value="Pinned">Pinned Major Announcements</option>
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
                className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[40px] rounded-lg border border-[#D5CFC2] text-xs font-semibold text-[#0B1220] hover:bg-[#F2EFE9] transition-colors duration-200 ease-out whitespace-nowrap"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset</span>
              </button>
            )}

            <Link
              to="/join"
              className="text-xs sm:text-sm font-semibold text-[#1E3A5F] hover:text-[#0B1220] whitespace-nowrap min-h-[40px] inline-flex items-center pl-1"
            >
              Join a Ward Chapter &rarr;
            </Link>
          </div>
        </div>
      </section>

      {/* Main Presentation */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 py-10 sm:py-12">
        <div
          key={`${viewMode}-${constituencyFilter}-${categoryFilter}`}
          className="ngwatano-panel-enter"
        >
          {viewMode === 'calendar' ? (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              {/* Monthly Grid (Left 7 Cols) */}
              <div className="lg:col-span-7 bg-white border border-[#E2DDD2] rounded-xl p-4 sm:p-6 space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <h2 className="font-display text-xl sm:text-2xl font-bold text-[#0B1220]">
                    {formatMonthHeading(displayYear, displayMonth)}
                  </h2>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={handlePrevMonth}
                      aria-label="Previous month"
                      className="w-10 h-10 inline-flex items-center justify-center rounded-lg border border-[#D5CFC2] text-[#0B1220] hover:bg-[#F2EFE9] transition-colors duration-200 ease-out"
                    >
                      <ChevronLeft className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={handleJumpToday}
                      className="px-3.5 h-10 inline-flex items-center justify-center rounded-lg border border-[#D5CFC2] text-xs font-semibold text-[#0B1220] hover:bg-[#F2EFE9] transition-colors duration-200 ease-out whitespace-nowrap"
                    >
                      Today
                    </button>
                    <button
                      type="button"
                      onClick={handleNextMonth}
                      aria-label="Next month"
                      className="w-10 h-10 inline-flex items-center justify-center rounded-lg border border-[#D5CFC2] text-[#0B1220] hover:bg-[#F2EFE9] transition-colors duration-200 ease-out"
                    >
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* Weekday Headers */}
                <div className="grid grid-cols-7 border-b border-[#E2DDD2] pb-2">
                  {WEEKDAYS.map((day) => (
                    <div
                      key={day}
                      className="text-center text-[11px] sm:text-xs font-semibold text-slate-500"
                    >
                      {day}
                    </div>
                  ))}
                </div>

                {/* Day Cells */}
                <div className="grid grid-cols-7 gap-1 sm:gap-1.5">
                  {monthCells.map((cell) => {
                    const dayItems = filteredEvents.filter((evt) =>
                      eventOccursOnDate(evt, cell.isoDate)
                    );
                    const isSelected = cell.isoDate === selectedDate;
                    const isToday = cell.isoDate === todayIso;
                    const hasPinned = dayItems.some(
                      (e) => e.isMajorAnnouncement && e.status !== 'Recap'
                    );
                    const hasActiveEvent = dayItems.some(
                      (e) => !e.isMajorAnnouncement && e.status !== 'Recap'
                    );
                    const hasRecapOnly =
                      dayItems.length > 0 &&
                      dayItems.every((e) => e.status === 'Recap');

                    return (
                      <button
                        key={cell.isoDate}
                        type="button"
                        onClick={() => {
                          setSelectedDate(cell.isoDate);
                          if (!cell.inCurrentMonth) {
                            const p = parseIsoParts(cell.isoDate);
                            setDisplayYear(p.year);
                            setDisplayMonth(p.monthIndex);
                          }
                        }}
                        aria-label={`${formatLongDate(cell.isoDate)}${
                          dayItems.length > 0
                            ? `, ${dayItems.length} scheduled`
                            : ''
                        }`}
                        aria-pressed={isSelected}
                        className={`min-h-[56px] sm:min-h-[72px] p-1.5 sm:p-2 rounded-lg border text-left flex flex-col justify-between transition-[background-color,border-color,color] duration-150 ease-out ${
                          isSelected
                            ? 'bg-[#0B1220] text-white border-[#0B1220]'
                            : hasPinned
                            ? 'bg-[#F8F6F1] text-[#0B1220] border-[#C69722]/70 hover:bg-[#F2EFE9]'
                            : isToday
                            ? 'bg-white text-[#0B1220] border-[#0B1220]/50 hover:bg-[#F8F6F1]'
                            : cell.inCurrentMonth
                            ? 'bg-white text-[#0B1220] border-[#E2DDD2]/70 hover:bg-[#F8F6F1] hover:border-[#D5CFC2]'
                            : 'bg-[#F8F6F1]/50 text-slate-400 border-transparent hover:bg-[#F2EFE9]'
                        }`}
                      >
                        <div className="flex items-center justify-between w-full gap-1">
                          <span
                            className={`font-mono tabular-nums text-xs sm:text-sm font-semibold ${
                              isSelected
                                ? isToday
                                  ? 'text-[#E3B84F]'
                                  : 'text-white'
                                : isToday
                                ? 'text-[#8C660D] underline underline-offset-2'
                                : ''
                            }`}
                          >
                            {cell.dayNumber}
                          </span>
                          {dayItems.length > 1 && (
                            <span
                              className={`font-mono tabular-nums text-[10px] font-semibold ${
                                isSelected ? 'text-[#E3B84F]' : 'text-slate-500'
                              }`}
                            >
                              +{dayItems.length}
                            </span>
                          )}
                        </div>

                        {dayItems.length > 0 && (
                          <div className="space-y-1 w-full">
                            <div className="flex items-center gap-1">
                              {hasPinned && (
                                <span
                                  className={`h-1.5 flex-1 max-w-[18px] rounded-full ${
                                    isSelected ? 'bg-[#E3B84F]' : 'bg-[#C69722]'
                                  }`}
                                />
                              )}
                              {hasActiveEvent && (
                                <span
                                  className={`h-1.5 flex-1 max-w-[18px] rounded-full ${
                                    isSelected ? 'bg-slate-300' : 'bg-[#1E3A5F]'
                                  }`}
                                />
                              )}
                              {hasRecapOnly && (
                                <span
                                  className={`h-1.5 flex-1 max-w-[18px] rounded-full ${
                                    isSelected ? 'bg-slate-400' : 'bg-slate-400'
                                  }`}
                                />
                              )}
                            </div>
                            <span
                              className={`hidden sm:block text-[10px] leading-tight truncate font-medium ${
                                isSelected ? 'text-slate-200' : 'text-slate-600'
                              }`}
                            >
                              {dayItems[0].title}
                            </span>
                          </div>
                        )}
                      </button>
                    );
                  })}
                </div>

                {/* Quiet Calendar Legend */}
                <div className="pt-3 border-t border-[#F2EFE9] flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-slate-600">
                  <span className="inline-flex items-center gap-2">
                    <span className="w-3.5 h-1.5 rounded-full bg-[#C69722]" />
                    <span>Pinned Major Announcement</span>
                  </span>
                  <span className="inline-flex items-center gap-2">
                    <span className="w-3.5 h-1.5 rounded-full bg-[#1E3A5F]" />
                    <span>Baraza / Community Event</span>
                  </span>
                  <span className="inline-flex items-center gap-2">
                    <span className="w-3.5 h-1.5 rounded-full bg-slate-400" />
                    <span>Recap</span>
                  </span>
                </div>
              </div>

              {/* Selected-Day Schedule & Announcement Panel (Right 5 Cols) */}
              <div className="lg:col-span-5">
                <div
                  key={selectedDate}
                  className="ngwatano-panel-enter space-y-4"
                >
                  <div className="bg-white border border-[#E2DDD2] rounded-xl p-5 space-y-1">
                    <p className="font-mono tabular-nums text-xs font-semibold text-[#8C660D]">
                      {selectedDate === todayIso ? 'Today · ' : ''}
                      {selectedDate}
                    </p>
                    <h2 className="font-display text-lg sm:text-xl font-bold text-[#0B1220]">
                      {formatLongDate(selectedDate)}
                    </h2>
                    <p className="text-xs text-slate-600 font-mono tabular-nums">
                      {selectedDayEvents.length === 0
                        ? 'No scheduled items on this date'
                        : `${selectedDayEvents.length} scheduled ${
                            selectedDayEvents.length === 1 ? 'item' : 'items'
                          }`}
                    </p>
                  </div>

                  {selectedDayEvents.length > 0 ? (
                    <div className="space-y-4">
                      {selectedDayEvents.map((evt) => (
                        <article
                          key={evt.id}
                          className="bg-white border border-[#E2DDD2] rounded-xl p-5 sm:p-6 space-y-4"
                        >
                          {evt.isMajorAnnouncement && (
                            <div className="flex items-center gap-2 text-xs font-semibold text-[#8C660D] pb-2 border-b border-[#F2EFE9]">
                              <Megaphone className="w-3.5 h-3.5 shrink-0" />
                              <span>Pinned Major Community Announcement</span>
                            </div>
                          )}

                          <div className="space-y-2">
                            <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-slate-600">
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
                                    className={`font-semibold ${
                                      evt.status === 'Postponed / Updated'
                                        ? 'text-[#8C660D]'
                                        : 'text-slate-600'
                                    }`}
                                  >
                                    {evt.status}
                                  </span>
                                </>
                              )}
                            </div>

                            <h3 className="font-display text-lg sm:text-xl font-bold text-[#0B1220] leading-snug">
                              {evt.title}
                            </h3>

                            <p className="text-sm text-slate-600 leading-relaxed">
                              {evt.summary}
                            </p>
                          </div>

                          <div className="pt-3 border-t border-[#F2EFE9] space-y-1.5 text-xs sm:text-sm text-slate-700">
                            <div className="flex items-center gap-2">
                              <Calendar className="w-4 h-4 text-[#1E3A5F] shrink-0" />
                              <span className="font-mono tabular-nums">
                                {formatShortDateRange(evt.date, evt.endDate)} ·{' '}
                                {evt.timeLabel}
                              </span>
                            </div>
                            <div className="flex items-center gap-2">
                              <MapPin className="w-4 h-4 text-[#1E3A5F] shrink-0" />
                              <span>{evt.venue}</span>
                            </div>
                            {evt.chairpersonOrHost && (
                              <div className="flex items-center gap-2">
                                <Users className="w-4 h-4 text-[#1E3A5F] shrink-0" />
                                <span>{evt.chairpersonOrHost}</span>
                              </div>
                            )}
                          </div>

                          {evt.posterUrl && (
                            <button
                              type="button"
                              onClick={() => setPosterPreview(evt)}
                              className="text-xs font-semibold text-[#1E3A5F] hover:text-[#0B1220] underline underline-offset-4"
                            >
                              View Event Poster
                            </button>
                          )}

                          <div className="pt-3 border-t border-[#F2EFE9] flex flex-wrap items-center gap-2.5">
                            <button
                              type="button"
                              onClick={() => downloadEventIcs(evt)}
                              className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 min-h-[40px] rounded-lg bg-[#0B1220] text-[#E3B84F] text-xs font-semibold hover:bg-[#10192D] transition-colors duration-200 ease-out whitespace-nowrap"
                            >
                              <CalendarPlus className="w-3.5 h-3.5" />
                              <span>Add to Calendar (.ics)</span>
                            </button>

                            <a
                              href={buildEventWhatsAppUrl(evt)}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 min-h-[40px] rounded-lg border border-[#D5CFC2] text-[#0B1220] text-xs font-semibold hover:bg-[#F2EFE9] transition-colors duration-200 ease-out whitespace-nowrap"
                            >
                              <MessageCircle className="w-3.5 h-3.5 text-[#1E3A5F]" />
                              <span>Share on WhatsApp</span>
                            </a>
                          </div>
                        </article>
                      ))}
                    </div>
                  ) : (
                    <div className="bg-white border border-[#E2DDD2] rounded-xl p-6 space-y-5">
                      <p className="text-sm text-slate-600 leading-relaxed">
                        No barazas or notices match this date under your current
                        filters.
                      </p>

                      {nearestFallbackEvent ? (
                        <div className="pt-4 border-t border-[#E2DDD2] space-y-3">
                          <p className="text-xs font-semibold text-[#1E3A5F]">
                            {nearestFallbackEvent.date >= selectedDate
                              ? 'Nearest Upcoming Date'
                              : 'Most Recent Community Record'}
                          </p>
                          <div className="space-y-1">
                            <p className="font-mono tabular-nums text-xs font-semibold text-[#8C660D]">
                              {formatShortDateRange(
                                nearestFallbackEvent.date,
                                nearestFallbackEvent.endDate
                              )}{' '}
                              · {nearestFallbackEvent.timeLabel}
                            </p>
                            <h3 className="font-display text-base font-bold text-[#0B1220]">
                              {nearestFallbackEvent.title}
                            </h3>
                            <p className="text-xs text-slate-600">
                              {nearestFallbackEvent.venue} ·{' '}
                              {formatLocationLabel(nearestFallbackEvent)}
                            </p>
                          </div>

                          <div className="flex flex-wrap items-center gap-2.5 pt-1">
                            <button
                              type="button"
                              onClick={() => jumpToDate(nearestFallbackEvent.date)}
                              className="inline-flex items-center justify-center px-3.5 py-2 min-h-[40px] rounded-lg bg-[#C69722] text-[#0B1220] text-xs font-bold hover:bg-[#AD8218] transition-colors duration-200 ease-out whitespace-nowrap"
                            >
                              Open{' '}
                              {formatShortDateRange(
                                nearestFallbackEvent.date,
                                nearestFallbackEvent.endDate
                              )}
                            </button>
                            <button
                              type="button"
                              onClick={() => downloadEventIcs(nearestFallbackEvent)}
                              className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 min-h-[40px] rounded-lg border border-[#D5CFC2] text-[#0B1220] text-xs font-semibold hover:bg-[#F2EFE9] transition-colors duration-200 ease-out whitespace-nowrap"
                            >
                              <CalendarPlus className="w-3.5 h-3.5 text-[#1E3A5F]" />
                              <span>.ics</span>
                            </button>
                          </div>
                        </div>
                      ) : (
                        hasActiveFilter && (
                          <button
                            type="button"
                            onClick={handleResetFilters}
                            className="inline-flex items-center justify-center px-4 py-2 min-h-[40px] rounded-lg bg-[#C69722] text-[#0B1220] text-xs font-bold hover:bg-[#AD8218] transition-colors duration-200 ease-out"
                          >
                            Reset Filters
                          </button>
                        )
                      )}
                    </div>
                  )}
                </div>
              </div>
            </div>
          ) : (
            /* Agenda & Announcements View */
            <div className="space-y-10">
              {filteredEvents.length === 0 ? (
                <div className="bg-white border border-[#E2DDD2] rounded-xl p-10 text-center space-y-3">
                  <p className="font-display text-lg font-bold text-[#0B1220]">
                    No Events Match Your Current Filter
                  </p>
                  <p className="text-sm text-slate-600">
                    Reset the constituency or category filter to view all Kilifi
                    County schedules and notices.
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
                <>
                  {agendaGroups.active.length > 0 && (
                    <div className="space-y-5">
                      <div className="flex items-baseline justify-between border-b border-[#E2DDD2] pb-2.5">
                        <h2 className="font-display text-xl sm:text-2xl font-bold text-[#0B1220]">
                          Upcoming Schedule &amp; Notices
                        </h2>
                        <span className="font-mono tabular-nums text-xs font-semibold text-slate-500">
                          {agendaGroups.active.length}{' '}
                          {agendaGroups.active.length === 1 ? 'item' : 'items'}
                        </span>
                      </div>
                      <div className="space-y-5">
                        {agendaGroups.active.map((evt) => (
                          <AgendaEventCard
                            key={evt.id}
                            evt={evt}
                            onOpenPoster={setPosterPreview}
                            onJumpCalendar={jumpToDate}
                          />
                        ))}
                      </div>
                    </div>
                  )}

                  {agendaGroups.recaps.length > 0 && (
                    <div className="space-y-5">
                      <div className="flex items-baseline justify-between border-b border-[#E2DDD2] pb-2.5">
                        <h2 className="font-display text-xl sm:text-2xl font-bold text-[#0B1220]">
                          Recent Community Recaps
                        </h2>
                        <span className="font-mono tabular-nums text-xs font-semibold text-slate-500">
                          {agendaGroups.recaps.length}{' '}
                          {agendaGroups.recaps.length === 1 ? 'record' : 'records'}
                        </span>
                      </div>
                      <div className="space-y-5">
                        {agendaGroups.recaps.map((evt) => (
                          <AgendaEventCard
                            key={evt.id}
                            evt={evt}
                            onOpenPoster={setPosterPreview}
                            onJumpCalendar={jumpToDate}
                          />
                        ))}
                      </div>
                    </div>
                  )}
                </>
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

interface AgendaEventCardProps {
  evt: CommunityEvent;
  onOpenPoster: (evt: CommunityEvent) => void;
  onJumpCalendar: (isoDate: string) => void;
}

function AgendaEventCard({
  evt,
  onOpenPoster,
  onJumpCalendar,
}: AgendaEventCardProps) {
  return (
    <article className="bg-white border border-[#E2DDD2] rounded-xl overflow-hidden grid grid-cols-1 lg:grid-cols-12">
      {evt.posterUrl && (
        <div className="lg:col-span-4 bg-[#0B1220]">
          <button
            type="button"
            onClick={() => onOpenPoster(evt)}
            className="w-full h-full block text-left group relative overflow-hidden focus-visible:outline-2 focus-visible:outline-[#C69722]"
            aria-label={`View full poster for ${evt.title}`}
          >
            <img
              src={evt.posterUrl}
              alt={evt.title}
              referrerPolicy="no-referrer"
              className="w-full h-64 lg:h-full object-cover object-top transition-transform duration-300 group-hover:scale-[1.02]"
            />
          </button>
        </div>
      )}

      <div
        className={`${
          evt.posterUrl ? 'lg:col-span-8' : 'lg:col-span-12'
        } p-6 sm:p-7 flex flex-col justify-between space-y-5`}
      >
        <div className="space-y-3">
          <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-slate-600">
            {evt.isMajorAnnouncement && (
              <>
                <span className="font-semibold text-[#8C660D]">
                  Pinned Major Announcement
                </span>
                <span aria-hidden="true" className="text-slate-300">
                  ·
                </span>
              </>
            )}
            <span className="text-[#1E3A5F] font-semibold">{evt.category}</span>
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
                  className={`font-semibold ${
                    evt.status === 'Postponed / Updated'
                      ? 'text-[#8C660D]'
                      : 'text-slate-500'
                  }`}
                >
                  {evt.status}
                </span>
              </>
            )}
          </div>

          <h3 className="font-display text-xl sm:text-2xl font-bold text-[#0B1220]">
            {evt.title}
          </h3>

          <p className="text-sm sm:text-base text-slate-600 leading-relaxed max-w-2xl">
            {evt.summary}
          </p>
        </div>

        <div className="pt-4 border-t border-[#F2EFE9] flex flex-col xl:flex-row xl:items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-slate-700">
            <span className="inline-flex items-center gap-2">
              <Calendar className="w-4 h-4 text-[#1E3A5F] shrink-0" />
              <span className="font-mono tabular-nums text-xs sm:text-sm">
                {formatShortDateRange(evt.date, evt.endDate)} · {evt.timeLabel}
              </span>
            </span>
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
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => onJumpCalendar(evt.date)}
              className="inline-flex items-center justify-center px-3.5 py-2 min-h-[40px] rounded-lg border border-[#D5CFC2] text-xs font-semibold text-[#0B1220] hover:bg-[#F2EFE9] transition-colors duration-200 ease-out whitespace-nowrap"
            >
              View on Calendar
            </button>
            <button
              type="button"
              onClick={() => downloadEventIcs(evt)}
              className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 min-h-[40px] rounded-lg bg-[#0B1220] text-[#E3B84F] text-xs font-semibold hover:bg-[#10192D] transition-colors duration-200 ease-out whitespace-nowrap"
            >
              <CalendarPlus className="w-3.5 h-3.5" />
              <span>.ics</span>
            </button>
            <a
              href={buildEventWhatsAppUrl(evt)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 min-h-[40px] rounded-lg border border-[#D5CFC2] text-xs font-semibold text-[#0B1220] hover:bg-[#F2EFE9] transition-colors duration-200 ease-out whitespace-nowrap"
            >
              <MessageCircle className="w-3.5 h-3.5 text-[#1E3A5F]" />
              <span>WhatsApp</span>
            </a>
            {evt.posterUrl && (
              <button
                type="button"
                onClick={() => onOpenPoster(evt)}
                className="inline-flex items-center justify-center px-3.5 py-2 min-h-[40px] rounded-lg border border-[#D5CFC2] text-xs font-semibold text-[#0B1220] hover:bg-[#F2EFE9] transition-colors duration-200 ease-out whitespace-nowrap"
              >
                Full Poster
              </button>
            )}
          </div>
        </div>
      </div>
    </article>
  );
}
