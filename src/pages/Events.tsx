import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Calendar,
  CalendarPlus,
  Check,
  ChevronDown,
  Clock,
  ExternalLink,
  MapPin,
  RotateCcw,
  Search,
  Users,
  X,
} from 'lucide-react';
import { ShareIcon, WhatsAppIcon, YouTubeIcon } from '../components/BrandIcons';
import { MobileSectionSubmenu } from '../components/MobileSectionSubmenu';
import { useNgwatanoData } from '../context/NgwatanoDataContext';
import {
  CEREMONY_INSTALLATION_PHOTOS,
  NGWATANO_YOUTUBE_CHANNEL,
  resolveOptimizedMediaSrc,
} from '../data/communityMedia';
import { ALL_CONSTITUENCY_NAMES } from '../data/kilifiGeography';
import { useStickySectionSpy } from '../hooks/useScrollEditorial';
import type { CommunityEvent } from '../types/ngwatano';
import {
  buildEventWhatsAppUrl,
  downloadEventIcs,
  formatLocationLabel,
  formatLongDate,
  formatMonthKeyHeading,
  formatShortDateRange,
  getMonthKey,
  getRelativeDayLabel,
  getTodayIsoDate,
  isEventPast,
  splitTimelineDateParts,
} from '../utils/calendarUtils';
import { buildEventsJsonLd, getSiteOrigin, usePageSeo } from '../utils/seo';

type HorizonFilter = 'upcoming' | 'archive' | 'all';

interface RoadMonthGroup {
  monthKey: string;
  heading: string;
  items: CommunityEvent[];
}

export function Events() {
  const { database } = useNgwatanoData();
  const events = database.events;
  const origin = getSiteOrigin();
  const eventsJsonLd = useMemo(
    () =>
      buildEventsJsonLd(
        origin,
        events,
        CEREMONY_INSTALLATION_PHOTOS[5]?.src
      ),
    [origin, events]
  );

  usePageSeo({
    title: 'Meetings & Baraza Dates — NGWATANO (The Kilifi Kamba Community)',
    description:
      'View upcoming delegates barazas, bursary registration clinics, chama summits, and past ceremony summaries across all 7 Kilifi constituencies.',
    path: '/events',
    image: '/assets/ceremony/12-red-carpet-elders-unity.jpg',
    imageAlt:
      'Patron Advocate Geoffrey Wambua Kilonzo, Council of Elders, and community stewards in Malindi',
    jsonLd: eventsJsonLd,
  });
  const [horizon, setHorizon] = useState<HorizonFilter>('upcoming');
  const [selectedMonth, setSelectedMonth] = useState<string>('All');
  const [selectedConstituency, setSelectedConstituency] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [activeScrollId, setActiveScrollId] = useState<string | null>(null);
  const [roadProgress, setRoadProgress] = useState<number>(0);
  const [posterPreview, setPosterPreview] = useState<CommunityEvent | null>(null);
  const [copiedEventId, setCopiedEventId] = useState<string | null>(null);

  const roadContainerRef = useRef<HTMLDivElement | null>(null);
  const stopRefs = useRef<Record<string, HTMLElement | null>>({});

  const todayIso = useMemo(() => getTodayIsoDate(), []);
  const todayMonthKey = useMemo(() => getMonthKey(todayIso), [todayIso]);

  useEffect(() => {
    if (!posterPreview) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setPosterPreview(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [posterPreview]);

  const upcomingCount = useMemo(
    () => events.filter((e) => !isEventPast(e, todayIso)).length,
    [events, todayIso]
  );
  const archiveCount = useMemo(
    () => events.filter((e) => isEventPast(e, todayIso)).length,
    [events, todayIso]
  );

  // Scope by Upcoming vs Archive vs All
  const horizonEvents = useMemo(() => {
    return events
      .filter((evt) => {
        if (horizon === 'upcoming') return !isEventPast(evt, todayIso);
        if (horizon === 'archive') return isEventPast(evt, todayIso);
        return true;
      })
      .sort((a, b) =>
        horizon === 'archive'
          ? b.date.localeCompare(a.date)
          : a.date.localeCompare(b.date)
      );
  }, [events, horizon, todayIso]);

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

  const monthGroupKey = monthGroups.map((g) => g.monthKey).join(',');
  const mobileMonthSpy = useStickySectionSpy(
    monthGroups.length,
    106,
    `${horizon}-${monthGroupKey}`
  );

  // Smooth rAF scroll choreography: fills the gold progress filament and tracks the dominant event on screen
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
      const focalY = viewportH * 0.36;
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
        if (r.bottom < -40 || r.top > viewportH + 40) return;
        const centerY = r.top + Math.min(r.height, 96) * 0.45;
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

  // Dominant Spotlight event: Hovered stop > Expanded stop > Scroll-focused stop
  const spotlightId = hoveredId ?? expandedId ?? activeScrollId ?? filteredEvents[0]?.id ?? null;
  const spotlightEvent = useMemo(
    () => filteredEvents.find((e) => e.id === spotlightId) ?? filteredEvents[0],
    [filteredEvents, spotlightId]
  );
  const spotlightIndex = useMemo(
    () =>
      spotlightEvent
        ? filteredEvents.findIndex((e) => e.id === spotlightEvent.id)
        : -1,
    [filteredEvents, spotlightEvent]
  );

  const spotlightStatusLabel = hoveredId
    ? 'Previewing'
    : expandedId
    ? 'Selected'
    : 'On Screen';

  const hasActiveFilter =
    selectedMonth !== 'All' ||
    selectedConstituency !== 'All' ||
    searchQuery.trim().length > 0;

  const handleHorizonChange = (next: HorizonFilter) => {
    setHorizon(next);
    setSelectedMonth('All');
    setExpandedId(null);
    setHoveredId(null);
  };

  const handleReset = () => {
    setSelectedMonth('All');
    setSelectedConstituency('All');
    setSearchQuery('');
  };

  const scrollToStop = (evtId: string) => {
    const target = stopRefs.current[evtId];
    if (!target) return;
    const top = target.getBoundingClientRect().top + window.scrollY - 96;
    window.scrollTo({ top: Math.max(0, top), behavior: 'smooth' });
  };

  const handleShareEvent = async (evt: CommunityEvent) => {
    const shareUrl = window.location.href;
    if (typeof navigator !== 'undefined' && navigator.share) {
      try {
        await navigator.share({
          title: evt.title,
          text: `${evt.title} — ${evt.venue} (${evt.timeLabel})`,
          url: shareUrl,
        });
        return;
      } catch (err) {
        if (err instanceof Error && err.name === 'AbortError') return;
      }
    }
    try {
      await navigator.clipboard.writeText(
        `${evt.title} · ${evt.venue} (${formatShortDateRange(evt.date, evt.endDate)}, ${evt.timeLabel}) — ${shareUrl}`
      );
      setCopiedEventId(evt.id);
      window.setTimeout(() => setCopiedEventId((cur) => (cur === evt.id ? null : cur)), 2000);
    } catch {
      setCopiedEventId(null);
    }
  };

  return (
    <div className="bg-[#F8FAFC] min-h-[70vh]">
      {/* 1. Daylight Broadsheet Header aligned with site 6xl grid */}
      <section className="bg-[#F8FAFC] border-b border-[#CBD5E1]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-4 sm:py-10 flex flex-col sm:flex-row sm:items-end justify-between gap-2 sm:gap-4">
          <div className="space-y-1 sm:space-y-1.5 max-w-2xl">
            <p className="inline-flex items-center gap-2 text-xs font-semibold tracking-wide text-[#5B3D00]">
              <span aria-hidden="true" className="h-[2px] w-4 bg-[#8E6300] shrink-0" />
              <span>Kilifi Community Meetings</span>
            </p>
            <h1 className="font-display text-2xl sm:text-4xl font-bold text-[#0B111C] leading-tight [text-wrap:balance]">
              Meetings &amp; Baraza Dates
            </h1>
            <p className="text-xs sm:text-sm text-[#1F2735] leading-relaxed max-w-prose">
              Upcoming ward meetings, chama forums, bursary drives, and past
              gatherings across Kilifi County.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3 sm:gap-4">
            <a
              href={NGWATANO_YOUTUBE_CHANNEL.url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[38px] rounded-md border border-[#5E697B] bg-white text-xs font-semibold text-[#0B111C] hover:border-[#0B111C] hover:bg-[#EEF2F6] transition-colors whitespace-nowrap"
            >
              <YouTubeIcon className="w-4 h-4 shrink-0" />
              <span>Watch on YouTube</span>
              <ExternalLink className="w-3 h-3 shrink-0" />
            </a>
            <p className="font-mono tabular-nums text-xs text-[#363F4F] whitespace-nowrap">
              {upcomingCount} upcoming · {archiveCount} past
            </p>
          </div>
        </div>
      </section>

      {/* 2. Single Compact Filter Strip */}
      <section className="bg-white border-b border-[#CBD5E1]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-2.5 sm:py-3.5 flex flex-col lg:flex-row lg:items-center justify-between gap-2 sm:gap-3">
          {/* Upcoming vs Archive Toggle */}
          <div
            role="tablist"
            aria-label="Filter events by time"
            className="grid grid-cols-3 sm:inline-flex items-center gap-1 p-1 bg-[#EEF2F6] rounded-md w-full sm:w-auto shrink-0"
          >
            {(
              [
                { id: 'upcoming', mobileLabel: 'Upcoming', desktopLabel: `Upcoming (${upcomingCount})` },
                { id: 'archive', mobileLabel: 'Past', desktopLabel: `Past (${archiveCount})` },
                { id: 'all', mobileLabel: 'All', desktopLabel: 'All' },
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
                  className={`px-1.5 sm:px-3 py-2 lg:py-1.5 min-h-[44px] lg:min-h-[38px] rounded text-xs sm:text-xs font-semibold font-mono tabular-nums whitespace-nowrap ngwatano-gpu-glide ${
                    active
                      ? 'bg-[#0D1524] text-[#F7D154]'
                      : 'text-[#1F2735] hover:text-[#0B111C]'
                  }`}
                >
                  <span className="sm:hidden">{tab.mobileLabel}</span>
                  <span className="hidden sm:inline">{tab.desktopLabel}</span>
                </button>
              );
            })}
          </div>

          {/* Month, Constituency, Search */}
          <div className="grid grid-cols-[minmax(0,0.82fr)_minmax(0,1.18fr)] sm:flex sm:flex-wrap items-center gap-2.5 flex-1 lg:justify-end">
            <div>
              <label htmlFor="road-month-filter" className="sr-only">
                Filter by month
              </label>
              <select
                id="road-month-filter"
                value={selectedMonth}
                onChange={(e) => setSelectedMonth(e.target.value)}
                className="w-full sm:w-auto px-2.5 sm:px-3 py-2 lg:py-1.5 min-h-[44px] lg:min-h-[38px] rounded-md border border-[#5E697B] bg-white text-base sm:text-sm text-[#0B111C] focus:border-[#0B111C]"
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
                className="w-full sm:w-auto px-2.5 sm:px-3 py-2 lg:py-1.5 min-h-[44px] lg:min-h-[38px] rounded-md border border-[#5E697B] bg-white text-base sm:text-sm text-[#0B111C] focus:border-[#0B111C]"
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

            <div className="relative col-span-2 sm:col-span-1 sm:flex-1 lg:flex-initial lg:w-64 min-w-0">
              <label htmlFor="road-search" className="sr-only">
                Search events
              </label>
              <Search className="w-4 h-4 lg:w-3.5 lg:h-3.5 text-[#363F4F] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                id="road-search"
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search town, ward, or venue..."
                className="w-full pl-9 lg:pl-8 pr-3 py-2 lg:py-1.5 min-h-[44px] lg:min-h-[38px] rounded-md border border-[#5E697B] bg-white text-base sm:text-sm text-[#0B111C] placeholder:text-[#454E5E] focus:border-[#0B111C]"
              />
            </div>

            {hasActiveFilter && (
              <button
                type="button"
                onClick={handleReset}
                className="col-span-2 sm:col-span-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 lg:py-1.5 min-h-[44px] lg:min-h-[38px] rounded-md border border-[#5E697B] text-xs font-semibold text-[#0B111C] hover:bg-[#EEF2F6] ngwatano-gpu-glide whitespace-nowrap"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset</span>
              </button>
            )}
          </div>
        </div>
      </section>

      {/* 3. Far-Left Timeline Rail (Left 7 Cols) + Sticky Dominant Spotlight Stage (Right 5 Cols) */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 pt-2.5 pb-6 sm:py-12">
        {monthGroups.length === 0 ? (
          <div className="bg-white border border-[#CBD5E1] rounded-lg p-8 sm:p-10 text-center space-y-3 max-w-2xl mx-auto">
            <p className="font-display text-lg font-bold text-[#0B111C]">
              No Meetings Found for This Filter
            </p>
            <p className="text-sm text-[#1F2735]">
              Try clearing your filters or switching between Upcoming and Past.
            </p>
            <div className="pt-1 flex flex-wrap justify-center gap-2.5">
              {hasActiveFilter && (
                <button
                  type="button"
                  onClick={handleReset}
                  className="inline-flex items-center justify-center px-4 py-2.5 min-h-[44px] rounded-md bg-[#0D1524] text-white text-xs font-bold hover:bg-[#152033]"
                >
                  Reset Filters
                </button>
              )}
              {horizon !== 'all' && (
                <button
                  type="button"
                  onClick={() => handleHorizonChange('all')}
                  className="inline-flex items-center justify-center px-4 py-2.5 min-h-[44px] rounded-md border border-[#5E697B] text-[#0B111C] text-xs font-semibold hover:bg-[#EEF2F6]"
                >
                  View All Events
                </button>
              )}
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-10 items-start">
            {/* Far-Left Vertical Timeline Rail & Event Stops */}
            <div ref={mobileMonthSpy.groupRef} className="lg:col-span-7 lg:pb-56">
              {monthGroups.length > 1 && (
                <MobileSectionSubmenu
                  sticky
                  surface="cream"
                  ariaLabel="Jump to event month"
                  items={monthGroups.map((group) => {
                    const [monthName, year] = group.heading.split(' ');
                    const shortLabel =
                      monthName && year
                        ? `${monthName.slice(0, 3)} ${year}`
                        : group.heading;
                    return {
                      id: group.monthKey,
                      label: shortLabel,
                    };
                  })}
                  activeIndex={mobileMonthSpy.activeIndex}
                  subscribeProgress={mobileMonthSpy.subscribeProgress}
                  onMeasureTabs={mobileMonthSpy.setTabRanges}
                  onSelect={mobileMonthSpy.jumpToSection}
                />
              )}

              <div
                ref={roadContainerRef}
                onMouseLeave={() => setHoveredId(null)}
                onBlur={(e) => {
                  if (!e.currentTarget.contains(e.relatedTarget)) {
                    setHoveredId(null);
                  }
                }}
                className={`relative pl-4 sm:pl-7 ${
                  monthGroups.length > 1 ? 'mt-2.5 lg:mt-0' : ''
                }`}
              >
                {/* Continuous Far-Left Base Road Track */}
                <div
                  aria-hidden="true"
                  className="absolute left-[3px] sm:left-[5px] top-3 bottom-3 w-[3px] bg-[#CBD5E1]"
                />

                {/* GPU Scroll-Linked Gold Filament */}
                <div
                  aria-hidden="true"
                  className="absolute left-[3px] sm:left-[5px] top-3 bottom-3 w-[3px] bg-[#8E6300] origin-top will-change-transform pointer-events-none"
                  style={{ transform: `scaleY(${roadProgress})` }}
                />

                <div className="space-y-4 sm:space-y-10">
                  {monthGroups.map((group, groupIdx) => {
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
                      (e) =>
                        e.id === activeScrollId ||
                        e.id === expandedId ||
                        e.id === hoveredId
                    );

                    return (
                      <div
                        key={group.monthKey}
                        ref={mobileMonthSpy.getItemRef(groupIdx)}
                        className="space-y-1.5 sm:space-y-2.5"
                      >
                        {/* Month Chapter Milestone along the Far-Left Rail */}
                        <div className="relative flex items-baseline justify-between border-b border-[#CBD5E1] pb-1.5 sm:pb-2 pt-0.5 sm:pt-1">
                          <span
                            aria-hidden="true"
                            className={`absolute -left-[16px] sm:-left-[26px] top-[14px] w-2 h-2 rounded-full ring-4 ring-[#F8FAFC] ngwatano-gpu-glide ${
                              groupHasFocalStop
                                ? 'bg-[#8E6300] scale-125'
                                : 'bg-[#5E697B]'
                            }`}
                          />
                          <h2
                            className={`font-display text-lg sm:text-2xl font-bold ngwatano-gpu-glide ${
                              groupHasFocalStop ? 'text-[#0B111C]' : 'text-[#0B111C]'
                            }`}
                          >
                            {group.heading}
                          </h2>
                          <span className="font-mono tabular-nums text-xs text-[#1F2735]">
                            {group.items.length}{' '}
                            {group.items.length === 1 ? 'stop' : 'stops'}
                          </span>
                        </div>

                        <div className="space-y-1.5">
                          {group.items.map((evt, idx) => {
                            const globalIdx = filteredEvents.findIndex(
                              (item) => item.id === evt.id
                            );
                            const isTraversed =
                              activeScrollIndex >= 0 && globalIdx <= activeScrollIndex;
                            const isDominant = spotlightEvent?.id === evt.id;

                            return (
                              <div key={evt.id}>
                                {isTodayMonth && idx === todayInsertIdx && (
                                  <TodayRoadMarker todayIso={todayIso} />
                                )}
                                <RoadStopItem
                                  evt={evt}
                                  todayIso={todayIso}
                                  isExpanded={expandedId === evt.id}
                                  isDominant={isDominant}
                                  isHovered={hoveredId === evt.id}
                                  hasAnyFocus={Boolean(spotlightEvent)}
                                  isTraversed={isTraversed}
                                  onHover={() => setHoveredId(evt.id)}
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
            </div>

            {/* Right Sticky Stage: Dominant Live Dispatch for Current On-Screen / Hovered Event */}
            {spotlightEvent && (
              <aside className="hidden lg:block lg:col-span-5 lg:sticky lg:top-20">
                <div className="bg-white border border-[#5E697B] rounded-lg overflow-hidden shadow-[0_14px_34px_-18px_rgba(20,28,43,0.18)] lg:max-h-[calc(100dvh-96px)] lg:overflow-y-auto">
                  {/* Top Index & Live Stage Header */}
                  <div className="bg-[#0D1524] text-white px-4 sm:px-5 py-2.5 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2 text-xs">
                      <span className="font-semibold text-[#F7D154]">
                        {spotlightStatusLabel}
                      </span>
                      <span aria-hidden="true" className="text-[#E2E8F0]">
                        ·
                      </span>
                      <span className="text-[#E2E8F0]">
                        {getRelativeDayLabel(
                          spotlightEvent.date,
                          todayIso,
                          spotlightEvent.endDate
                        )}
                      </span>
                    </div>
                    <span className="font-mono tabular-nums text-xs text-[#F7D154]">
                      {String(spotlightIndex + 1).padStart(2, '0')} /{' '}
                      {String(filteredEvents.length).padStart(2, '0')}
                    </span>
                  </div>

                  <div
                    key={spotlightEvent.id}
                    className="ngwatano-panel-enter p-4 sm:p-5 space-y-3"
                  >
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2 text-xs text-[#1F2735]">
                        <span className="font-semibold text-[#5B3D00]">
                          {spotlightEvent.isMajorAnnouncement &&
                          spotlightEvent.status !== 'Recap'
                            ? 'Important Notice'
                            : spotlightEvent.status === 'Recap'
                            ? 'Past Meeting'
                            : spotlightEvent.category}
                        </span>
                        <span aria-hidden="true" className="text-[#5E697B]">
                          ·
                        </span>
                        <span className="font-medium text-[#0D3456]">
                          {formatLocationLabel(spotlightEvent)}
                        </span>
                      </div>

                      <h3 className="font-display text-xl sm:text-2xl font-bold text-[#0B111C] leading-snug [text-wrap:balance]">
                        {spotlightEvent.title}
                      </h3>
                    </div>

                    <p className="text-sm text-[#1F2735] leading-relaxed max-w-prose">
                      {spotlightEvent.summary}
                    </p>

                    {/* Logistics Ledger */}
                    <dl className="grid grid-cols-1 gap-2 py-2.5 border-y border-[#CBD5E1] text-xs text-[#1F2735]">
                      <div className="flex items-center justify-between gap-3">
                        <dt className="inline-flex items-center gap-1.5 text-[#363F4F]">
                          <Calendar className="w-3.5 h-3.5 text-[#0D3456]" />
                          <span>Date</span>
                        </dt>
                        <dd className="font-mono tabular-nums font-semibold text-[#0B111C] text-right">
                          {formatShortDateRange(
                            spotlightEvent.date,
                            spotlightEvent.endDate
                          )}
                        </dd>
                      </div>
                      <div className="flex items-center justify-between gap-3">
                        <dt className="inline-flex items-center gap-1.5 text-[#363F4F]">
                          <Clock className="w-3.5 h-3.5 text-[#0D3456]" />
                          <span>Time</span>
                        </dt>
                        <dd className="font-mono tabular-nums font-medium text-[#0B111C] text-right">
                          {spotlightEvent.timeLabel}
                        </dd>
                      </div>
                      <div className="flex items-start justify-between gap-3">
                        <dt className="inline-flex items-center gap-1.5 text-[#363F4F] shrink-0">
                          <MapPin className="w-3.5 h-3.5 text-[#0D3456]" />
                          <span>Venue</span>
                        </dt>
                        <dd className="font-medium text-[#0B111C] text-right">
                          {spotlightEvent.venue}
                        </dd>
                      </div>
                      {spotlightEvent.chairpersonOrHost && (
                        <div className="flex items-start justify-between gap-3">
                          <dt className="inline-flex items-center gap-1.5 text-[#363F4F] shrink-0">
                            <Users className="w-3.5 h-3.5 text-[#0D3456]" />
                            <span>Host</span>
                          </dt>
                          <dd className="text-[#1F2735] text-right">
                            {spotlightEvent.chairpersonOrHost}
                          </dd>
                        </div>
                      )}
                    </dl>

                    {spotlightEvent.posterUrl && (() => {
                      const posterAsset = resolveOptimizedMediaSrc(spotlightEvent.posterUrl);
                      return (
                        <button
                          type="button"
                          onClick={() => setPosterPreview(spotlightEvent)}
                          className="w-full flex items-center gap-3 text-left p-2 rounded-md border border-[#5E697B] bg-[#F8FAFC] hover:border-[#8E6300] transition-colors"
                        >
                          <picture className="shrink-0">
                            {posterAsset.webpSrc && (
                              <source
                                srcSet={posterAsset.webpSrcSet ?? posterAsset.webpSrc}
                                sizes="44px"
                                type="image/webp"
                              />
                            )}
                            <img
                              src={posterAsset.fallbackSrc}
                              alt={spotlightEvent.title}
                              width={posterAsset.width}
                              height={posterAsset.height}
                              referrerPolicy="no-referrer"
                              decoding="async"
                              className="w-11 h-11 rounded object-cover object-top shrink-0"
                            />
                          </picture>
                          <div className="min-w-0">
                            <p className="text-xs font-semibold text-[#0B111C]">
                              View Official Event Poster
                            </p>
                            <p className="text-xs text-[#363F4F]">
                              Open full notice poster
                            </p>
                          </div>
                        </button>
                      );
                    })()}

                    {spotlightEvent.id === 'evt-installation-2026' && (
                      <div className="space-y-2 pt-1">
                        <div className="flex items-center justify-between gap-2 text-xs">
                          <span className="font-semibold text-[#5B3D00]">
                            Ceremony Highlights
                          </span>
                          <Link
                            to="/gallery#photos"
                            className="inline-flex items-center gap-1 font-semibold text-[#0D3456] hover:text-[#0B111C]"
                          >
                            <span>All {CEREMONY_INSTALLATION_PHOTOS.length} photos</span>
                            <ArrowRight className="w-3.5 h-3.5" />
                          </Link>
                        </div>
                        <div className="grid grid-cols-2 gap-2">
                          {[
                            CEREMONY_INSTALLATION_PHOTOS[5],
                            CEREMONY_INSTALLATION_PHOTOS[7],
                          ]
                            .filter(Boolean)
                            .map((photo) => (
                              <Link
                                key={photo.id}
                                to="/gallery#photos"
                                className="group block rounded overflow-hidden border border-[#CBD5E1] hover:border-[#8E6300] bg-[#EEF2F6]"
                              >
                                <picture className="block aspect-[3/2] overflow-hidden">
                                  <source
                                    srcSet={photo.webpSrcSet ?? photo.src}
                                    sizes="190px"
                                    type="image/webp"
                                  />
                                  <img
                                    src={photo.fallbackSrc}
                                    alt={photo.alt}
                                    width={photo.width}
                                    height={photo.height}
                                    loading="lazy"
                                    decoding="async"
                                    referrerPolicy="no-referrer"
                                    style={{
                                      objectPosition: photo.objectPosition ?? '50% 25%',
                                    }}
                                    className="w-full h-full object-cover transition-transform duration-200 group-hover:scale-[1.03]"
                                  />
                                </picture>
                              </Link>
                            ))}
                        </div>
                      </div>
                    )}

                    <div className="flex flex-wrap items-center gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => downloadEventIcs(spotlightEvent)}
                        className="flex-1 inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 min-h-[40px] rounded-md bg-[#0D1524] text-white text-xs font-bold hover:bg-[#152033] transition-colors whitespace-nowrap"
                      >
                        <CalendarPlus className="w-3.5 h-3.5 text-[#F7D154]" />
                        <span>Add to Calendar</span>
                      </button>

                      <a
                        href={buildEventWhatsAppUrl(spotlightEvent)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 min-h-[40px] rounded-md border border-[#5E697B] bg-white text-[#0B111C] text-xs font-semibold hover:bg-[#EEF2F6] transition-colors whitespace-nowrap"
                      >
                        <WhatsAppIcon className="w-4 h-4" />
                        <span>WhatsApp</span>
                      </a>

                      <button
                        type="button"
                        onClick={() => handleShareEvent(spotlightEvent)}
                        aria-label={`Share ${spotlightEvent.title}`}
                        className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 min-h-[40px] rounded-md border border-[#5E697B] bg-white text-[#0B111C] text-xs font-semibold hover:bg-[#EEF2F6] transition-colors whitespace-nowrap"
                      >
                        {copiedEventId === spotlightEvent.id ? (
                          <>
                            <Check className="w-3.5 h-3.5 text-emerald-700" />
                            <span>Copied</span>
                          </>
                        ) : (
                          <>
                            <ShareIcon className="w-3.5 h-3.5" />
                            <span>Share</span>
                          </>
                        )}
                      </button>
                    </div>

                    <div className="flex items-center justify-between pt-1 text-xs">
                      <Link
                        to={
                          spotlightEvent.constituency !== 'Countywide'
                            ? `/join?constituency=${encodeURIComponent(
                                spotlightEvent.constituency
                              )}`
                            : '/join'
                        }
                        className="inline-flex items-center gap-1 font-semibold text-[#0D3456] hover:text-[#0B111C]"
                      >
                        <span>Join local chapter</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </Link>
                      <button
                        type="button"
                        onClick={() => scrollToStop(spotlightEvent.id)}
                        className="text-[#363F4F] hover:text-[#0B111C] font-medium"
                      >
                        Jump to stop
                      </button>
                    </div>
                  </div>
                </div>
              </aside>
            )}
          </div>
        )}
      </section>

      {/* Poster Lightbox */}
      {posterPreview && posterPreview.posterUrl && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={posterPreview.title}
          className="fixed inset-0 z-50 bg-[#0D1524]/85 flex items-center justify-center p-4"
          onClick={() => setPosterPreview(null)}
        >
          <div
            className="ngwatano-panel-enter relative max-w-2xl w-full bg-[#0D1524] rounded-lg overflow-hidden border border-white/45"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-4 px-4 sm:px-5 py-3 border-b border-white/45 text-white">
              <h3 className="font-display text-base font-bold truncate">
                {posterPreview.title}
              </h3>
              <button
                type="button"
                onClick={() => setPosterPreview(null)}
                aria-label="Close poster preview"
                className="w-11 h-11 inline-flex items-center justify-center rounded-md hover:bg-white/10 text-[#E2E8F0] shrink-0"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="max-h-[80dvh] overflow-auto flex justify-center bg-[#152033] p-3 sm:p-4">
              {(() => {
                const modalAsset = resolveOptimizedMediaSrc(posterPreview.posterUrl);
                return (
                  <picture>
                    {modalAsset.webpSrc && (
                      <source srcSet={modalAsset.webpSrc} type="image/webp" />
                    )}
                    <img
                      src={modalAsset.fallbackSrc}
                      alt={posterPreview.title}
                      width={modalAsset.width}
                      height={modalAsset.height}
                      referrerPolicy="no-referrer"
                      decoding="async"
                      className="max-h-[74dvh] w-auto object-contain rounded"
                    />
                  </picture>
                );
              })()}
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
        className="absolute -left-[18px] sm:-left-[28px] w-3 h-3 rounded-full bg-[#F8FAFC] border-2 border-[#8E6300] ring-4 ring-[#F8FAFC]"
      />
      <span className="font-mono tabular-nums text-xs font-semibold text-[#5B3D00] whitespace-nowrap">
        Today · {formatLongDate(todayIso)}
      </span>
      <span aria-hidden="true" className="h-px flex-1 bg-[#8E6300]/75" />
    </div>
  );
}

interface RoadStopItemProps {
  evt: CommunityEvent;
  todayIso: string;
  isExpanded: boolean;
  isDominant: boolean;
  isHovered: boolean;
  hasAnyFocus: boolean;
  isTraversed: boolean;
  onHover: () => void;
  onToggle: () => void;
  onOpenPoster: (evt: CommunityEvent) => void;
  registerRef: (el: HTMLElement | null) => void;
}

function RoadStopItem({
  evt,
  todayIso,
  isExpanded,
  isDominant,
  isHovered,
  hasAnyFocus,
  isTraversed,
  onHover,
  onToggle,
  onOpenPoster,
  registerRef,
}: RoadStopItemProps) {
  const dateParts = splitTimelineDateParts(evt.date, evt.endDate);
  const isRecap = isEventPast(evt, todayIso);
  const isMajor = evt.isMajorAnnouncement && !isRecap;
  const relativeLabel = getRelativeDayLabel(evt.date, todayIso, evt.endDate);

  // Node marker styling driven by dominant / hover / expanded / scroll traversal
  const markerClasses =
    isExpanded || isHovered
      ? 'bg-[#8E6300] border-[#0D1524] scale-125'
      : isDominant
      ? isMajor
        ? 'bg-[#8E6300] border-[#0D1524] scale-125'
        : 'bg-[#0D1524] border-[#8E6300] scale-125'
      : isMajor
      ? 'bg-[#8E6300] border-[#0D1524] group-hover:scale-125 group-hover:border-[#0D1524]'
      : isTraversed
      ? 'bg-[#8E6300] border-[#0D1524] group-hover:scale-125'
      : isRecap
      ? 'bg-[#F8FAFC] border-[#363F4F] group-hover:scale-125 group-hover:border-[#8E6300]'
      : 'bg-[#0D1524] border-[#0D1524] group-hover:scale-125 group-hover:bg-[#8E6300] group-hover:border-[#8E6300]';

  const isHighlighted = isExpanded || isDominant || isHovered;

  return (
    <article
      ref={registerRef}
      onMouseEnter={onHover}
      onFocus={onHover}
      className="group relative py-1"
    >
      {/* Far-Left Road Stop Node */}
      <span
        aria-hidden="true"
        className={`absolute -left-[18px] sm:-left-[28px] top-[22px] sm:top-[24px] w-3 h-3 rounded-full border-2 ring-4 ring-[#F8FAFC] ngwatano-gpu-glide ${markerClasses}`}
      />

      {/* Horizontal Brass Connector Spur extending from left rail to hovered/dominant card */}
      <span
        aria-hidden="true"
        className={`hidden sm:block absolute -left-[16px] top-[29px] w-4 h-[2px] bg-[#8E6300] origin-left transition-transform duration-200 ease-out ${
          isHighlighted ? 'scale-x-100' : 'scale-x-0 group-hover:scale-x-100'
        }`}
      />

      <div
        className={`rounded-lg border transition-[transform,opacity,background-color,border-color,box-shadow] duration-200 ease-out ${
          isExpanded
            ? 'bg-white border-[#8E6300] ring-1 ring-[#8E6300] shadow-[0_10px_28px_-14px_rgba(20,28,43,0.16)] sm:translate-x-1.5 opacity-100'
            : isHighlighted
            ? 'bg-white border-[#8E6300] ring-1 ring-[#8E6300] shadow-[0_10px_28px_-14px_rgba(20,28,43,0.14)] sm:translate-x-1.5 opacity-100'
            : hasAnyFocus
            ? 'bg-white border-[#CBD5E1] opacity-100 hover:bg-white hover:border-[#8E6300] sm:hover:translate-x-1.5'
            : 'bg-white border-[#CBD5E1] hover:bg-white hover:border-[#8E6300] sm:hover:translate-x-1.5'
        }`}
      >
        <button
          type="button"
          onClick={onToggle}
          aria-expanded={isExpanded}
          className="w-full text-left px-3 sm:px-5 py-3 sm:py-3.5 min-h-[44px] rounded-lg space-y-1.5"
        >
          {/* Top Metadata Line: Date · Relative Time · Location · Notice Status */}
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 min-w-0">
              <span
                className={`font-mono tabular-nums font-semibold whitespace-nowrap ngwatano-gpu-glide ${
                  isHighlighted
                    ? 'text-[#5B3D00]'
                    : isRecap
                    ? 'text-[#363F4F] group-hover:text-[#0B111C]'
                    : 'text-[#0B111C] group-hover:text-[#5B3D00]'
                }`}
              >
                {dateParts.dayDisplay} {dateParts.monthShort}
              </span>
              <span aria-hidden="true" className="text-[#5E697B]">
                ·
              </span>
              <span className="font-mono tabular-nums text-[#363F4F] whitespace-nowrap">
                {relativeLabel}
              </span>
              <span aria-hidden="true" className="text-[#5E697B]">
                ·
              </span>
              <span className="font-medium text-[#0D3456] truncate">
                {formatLocationLabel(evt)}
              </span>
            </div>

            <span className="inline-flex items-center gap-1.5 shrink-0">
              <span
                className={`text-xs whitespace-nowrap ngwatano-gpu-glide ${
                  isMajor || evt.status === 'Postponed / Updated'
                    ? 'font-semibold text-[#5B3D00]'
                    : isRecap
                    ? 'text-[#363F4F]'
                    : 'text-[#1F2735] group-hover:text-[#0B111C]'
                }`}
              >
                {isMajor
                  ? 'Important Notice'
                  : evt.status === 'Postponed / Updated'
                  ? 'Updated'
                  : isRecap
                  ? 'Past'
                  : evt.category}
              </span>
              <ChevronDown
                className={`w-4 h-4 shrink-0 ngwatano-gpu-glide ${
                  isExpanded
                    ? 'rotate-180 text-[#0B111C]'
                    : isHighlighted
                    ? 'text-[#5B3D00]'
                    : 'text-[#363F4F] group-hover:text-[#0B111C] sm:group-hover:translate-y-0.5'
                }`}
              />
            </span>
          </div>

          {/* Dominant Event Headline */}
          <h3
            className={`font-display text-base sm:text-lg font-bold leading-snug ngwatano-gpu-glide ${
              isHighlighted
                ? 'text-[#0B111C]'
                : isRecap
                ? 'text-[#1F2735] group-hover:text-[#0B111C]'
                : 'text-[#0B111C] group-hover:text-[#0D3456]'
            }`}
          >
            {evt.title}
          </h3>

          {/* Consistent-height Venue & Time line (zero layout shift on hover/scroll) */}
          <p
            className={`text-xs flex flex-wrap items-center gap-x-2 gap-y-0.5 ngwatano-gpu-glide ${
              isHighlighted ? 'text-[#1F2735]' : 'text-[#363F4F]'
            }`}
          >
            <span
              className={`font-mono tabular-nums ${
                isHighlighted ? 'text-[#0B111C] font-semibold' : 'font-medium'
              }`}
            >
              {evt.timeLabel}
            </span>
            <span aria-hidden="true" className="text-[#5E697B]">
              ·
            </span>
            <span className="truncate">{evt.venue}</span>
          </p>
        </button>

        {/* Expandable Stop Details (smooth CSS grid-row unfold, essential on mobile/tablet and pin on desktop) */}
        <div
          className="ngwatano-accordion-body"
          data-open={isExpanded}
          aria-hidden={!isExpanded}
        >
          <div className="ngwatano-accordion-inner">
            <div className="px-3.5 sm:px-5 pb-4 pt-3 border-t border-[#EEF2F6] space-y-4">
              <p className="text-sm text-[#1F2735] leading-relaxed max-w-2xl">
                {evt.summary}
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-2 text-xs text-[#1F2735] pt-1">
                <div className="flex items-center gap-2">
                  <Calendar className="w-3.5 h-3.5 text-[#0D3456] shrink-0" />
                  <span className="font-mono tabular-nums">
                    {formatShortDateRange(evt.date, evt.endDate)}
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <Clock className="w-3.5 h-3.5 text-[#0D3456] shrink-0" />
                  <span className="font-mono tabular-nums">{evt.timeLabel}</span>
                </div>

                <div className="flex items-start gap-2">
                  <MapPin className="w-3.5 h-3.5 text-[#0D3456] shrink-0 mt-0.5" />
                  <span>{evt.venue}</span>
                </div>

                {evt.chairpersonOrHost && (
                  <div className="flex items-start gap-2">
                    <Users className="w-3.5 h-3.5 text-[#0D3456] shrink-0 mt-0.5" />
                    <span>{evt.chairpersonOrHost}</span>
                  </div>
                )}
              </div>

              {evt.posterUrl && (() => {
                const stopPosterAsset = resolveOptimizedMediaSrc(evt.posterUrl);
                return (
                  <div className="space-y-3">
                    <button
                      type="button"
                      tabIndex={isExpanded ? 0 : -1}
                      onClick={() => onOpenPoster(evt)}
                      className="inline-flex items-center gap-3 text-left p-2 min-h-[44px] rounded-md border border-[#5E697B] bg-[#F8FAFC] hover:border-[#8E6300] ngwatano-gpu-glide"
                    >
                      <picture className="shrink-0">
                        {stopPosterAsset.webpSrc && (
                          <source
                            srcSet={stopPosterAsset.webpSrcSet ?? stopPosterAsset.webpSrc}
                            sizes="44px"
                            type="image/webp"
                          />
                        )}
                        <img
                          src={stopPosterAsset.fallbackSrc}
                          alt={evt.title}
                          width={stopPosterAsset.width}
                          height={stopPosterAsset.height}
                          referrerPolicy="no-referrer"
                          loading="lazy"
                          decoding="async"
                          className="w-11 h-11 rounded object-cover object-top shrink-0"
                        />
                      </picture>
                      <span className="text-xs font-semibold text-[#0D3456] pr-2">
                        View Event Poster
                      </span>
                    </button>

                    {evt.id === 'evt-installation-2026' && (
                      <div className="space-y-2">
                        <div className="flex items-center justify-between gap-2 text-xs">
                          <span className="font-semibold text-[#5B3D00]">
                            Installation Ceremony Highlights
                          </span>
                          <Link
                            to="/gallery#photos"
                            tabIndex={isExpanded ? 0 : -1}
                            className="inline-flex items-center gap-1 font-semibold text-[#0D3456] hover:text-[#0B111C]"
                          >
                            <span>Browse {CEREMONY_INSTALLATION_PHOTOS.length} ceremony photos</span>
                            <ArrowRight className="w-3.5 h-3.5" />
                          </Link>
                        </div>
                        <div className="grid grid-cols-2 sm:max-w-md gap-2.5">
                          {[
                            CEREMONY_INSTALLATION_PHOTOS[5],
                            CEREMONY_INSTALLATION_PHOTOS[7],
                          ]
                            .filter(Boolean)
                            .map((photo) => (
                              <Link
                                key={photo.id}
                                to="/gallery#photos"
                                tabIndex={isExpanded ? 0 : -1}
                                className="block rounded overflow-hidden border border-[#CBD5E1] hover:border-[#8E6300] bg-[#EEF2F6]"
                              >
                                <picture className="block aspect-[3/2] overflow-hidden">
                                  <source
                                    srcSet={photo.webpSrcSet ?? photo.src}
                                    sizes="(max-width: 639px) 44vw, 220px"
                                    type="image/webp"
                                  />
                                  <img
                                    src={photo.fallbackSrc}
                                    alt={photo.alt}
                                    width={photo.width}
                                    height={photo.height}
                                    loading="lazy"
                                    decoding="async"
                                    referrerPolicy="no-referrer"
                                    style={{
                                      objectPosition: photo.objectPosition ?? '50% 25%',
                                    }}
                                    className="w-full h-full object-cover"
                                  />
                                </picture>
                              </Link>
                            ))}
                        </div>
                      </div>
                    )}
                  </div>
                );
              })()}

              <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-2.5 pt-1">
                <button
                  type="button"
                  tabIndex={isExpanded ? 0 : -1}
                  onClick={() => downloadEventIcs(evt)}
                  className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 lg:py-2 min-h-[44px] lg:min-h-[38px] rounded-md bg-[#0D1524] text-[#F7D154] text-xs font-semibold hover:bg-[#152033] ngwatano-gpu-glide whitespace-nowrap"
                >
                  <CalendarPlus className="w-3.5 h-3.5" />
                  <span>Add to Calendar (.ics)</span>
                </button>

                <a
                  href={buildEventWhatsAppUrl(evt)}
                  target="_blank"
                  rel="noopener noreferrer"
                  tabIndex={isExpanded ? 0 : -1}
                  className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 lg:py-2 min-h-[44px] lg:min-h-[38px] rounded-md border border-[#5E697B] bg-white text-[#0B111C] text-xs font-semibold hover:bg-[#EEF2F6] ngwatano-gpu-glide whitespace-nowrap"
                >
                  <WhatsAppIcon className="w-4 h-4" />
                  <span>Share on WhatsApp</span>
                </a>

                <Link
                  to={
                    evt.constituency !== 'Countywide'
                      ? `/join?constituency=${encodeURIComponent(evt.constituency)}`
                      : '/join'
                  }
                  tabIndex={isExpanded ? 0 : -1}
                  className="inline-flex items-center justify-center sm:justify-start gap-1 px-2 py-2.5 lg:py-2 min-h-[44px] lg:min-h-[38px] text-xs font-semibold text-[#0D3456] hover:text-[#0B111C] ngwatano-gpu-glide whitespace-nowrap"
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
