import { useCallback, useEffect, useLayoutEffect, useRef } from 'react';
import {
  computeTabRangesFromRects,
  type TabRange,
} from '../utils/scrollTubeUtils';

export interface MobileSubmenuItem {
  id: string;
  label: string;
}

interface MobileSectionSubmenuProps {
  items: MobileSubmenuItem[];
  activeIndex: number;
  onSelect: (index: number) => void;
  ariaLabel: string;
  surface?: 'cream' | 'white' | 'stone';
  sticky?: boolean;
  fullBleed?: boolean;
  showOnDesktop?: boolean;
  stickyClassName?: string;
  activeMode?: 'tube' | 'tab';
  suppressed?: boolean;
  subscribeProgress?: (listener: (progress: number) => void) => () => void;
  onMeasureTabs?: (ranges: TabRange[]) => void;
}

const PAN_DURATION_MS = 115;
const EDGE_VISIBILITY_MARGIN = 28;

function easeOutCubic(t: number): number {
  return 1 - Math.pow(1 - t, 3);
}

export function MobileSectionSubmenu({
  items,
  activeIndex,
  onSelect,
  ariaLabel,
  surface = 'stone',
  sticky = false,
  fullBleed = false,
  showOnDesktop = false,
  stickyClassName = 'top-12 md:top-16 z-30',
  activeMode = 'tube',
  suppressed = false,
  subscribeProgress,
  onMeasureTabs,
}: MobileSectionSubmenuProps) {
  const scrollWrapRef = useRef<HTMLDivElement | null>(null);
  const trackRef = useRef<HTMLDivElement | null>(null);
  const itemRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const fillMaskRef = useRef<HTMLDivElement | null>(null);
  const mirrorTrackRef = useRef<HTMLDivElement | null>(null);

  const prevItemsRef = useRef<MobileSubmenuItem[] | null>(null);
  const scrollAnimRafRef = useRef<number>(0);
  const measuredRangesRef = useRef<TabRange[]>([]);
  const latestProgressRef = useRef<number>(0.045);

  const applyTubeFill = useCallback((progress: number) => {
    latestProgressRef.current = progress;
    const mask = fillMaskRef.current;
    const mirror = mirrorTrackRef.current;
    if (!mask || !mirror) return;

    const clamped = Math.min(1, Math.max(0.02, progress));
    const offsetPct = (1 - clamped) * 100;
    mask.style.transform = `translate3d(-${offsetPct}%, 0, 0)`;
    mirror.style.transform = `translate3d(${offsetPct}%, 0, 0)`;
  }, []);

  const alignActiveTab = useCallback(
    (instant: boolean) => {
      const wrap = scrollWrapRef.current;
      const activeBtn = itemRefs.current[activeIndex];
      if (
        !wrap ||
        !activeBtn ||
        (!showOnDesktop && typeof window !== 'undefined' && window.innerWidth >= 1024)
      ) {
        return;
      }

      if (wrap.clientWidth <= 0) return;

      if (wrap.scrollWidth <= wrap.clientWidth + 2) {
        if (wrap.scrollLeft !== 0) {
          wrap.scrollLeft = 0;
        }
        return;
      }

      const maxScroll = Math.max(0, wrap.scrollWidth - wrap.clientWidth);
      const viewLeft = wrap.scrollLeft;
      const viewRight = viewLeft + wrap.clientWidth;
      const btnLeft = activeBtn.offsetLeft;
      const btnRight = btnLeft + activeBtn.offsetWidth;

      let targetLeft: number | null = null;
      if (activeIndex === 0) {
        if (viewLeft > 1) targetLeft = 0;
      } else if (activeIndex === items.length - 1) {
        if (viewLeft < maxScroll - 1) targetLeft = maxScroll;
      } else if (
        btnLeft < viewLeft + EDGE_VISIBILITY_MARGIN ||
        btnRight > viewRight - EDGE_VISIBILITY_MARGIN
      ) {
        targetLeft = Math.max(
          0,
          Math.min(
            maxScroll,
            btnLeft - wrap.clientWidth / 2 + activeBtn.offsetWidth / 2
          )
        );
      }

      if (targetLeft === null || Math.abs(targetLeft - viewLeft) < 2) return;

      if (scrollAnimRafRef.current) {
        window.cancelAnimationFrame(scrollAnimRafRef.current);
        scrollAnimRafRef.current = 0;
      }

      const reduced =
        typeof window !== 'undefined' &&
        window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

      if (instant || reduced) {
        wrap.scrollLeft = targetLeft;
        return;
      }

      const startLeft = viewLeft;
      const delta = targetLeft - startLeft;
      const startTime = performance.now();

      const step = (now: number) => {
        const p = Math.min(1, (now - startTime) / PAN_DURATION_MS);
        wrap.scrollLeft = startLeft + delta * easeOutCubic(p);
        if (p < 1) {
          scrollAnimRafRef.current = window.requestAnimationFrame(step);
        } else {
          scrollAnimRafRef.current = 0;
        }
      };

      scrollAnimRafRef.current = window.requestAnimationFrame(step);
    },
    [activeIndex, items.length, showOnDesktop]
  );

  const measureAndReportRanges = useCallback(() => {
    const track = trackRef.current;
    if (
      !track ||
      items.length === 0 ||
      (!showOnDesktop && typeof window !== 'undefined' && window.innerWidth >= 1024)
    ) {
      return;
    }

    const trackRect = track.getBoundingClientRect();
    if (trackRect.width <= 0) return;

    const style = window.getComputedStyle(track);
    const padLeft = parseFloat(style.paddingLeft) || 4;
    const padRight = parseFloat(style.paddingRight) || 4;
    const innerLeft = trackRect.left + padLeft;
    const innerWidth = Math.max(1, trackRect.width - padLeft - padRight);

    const rects = items.map((_, idx) => {
      const btn = itemRefs.current[idx];
      if (!btn) return { left: 0, width: 0 };
      const r = btn.getBoundingClientRect();
      return { left: r.left, width: r.width };
    });

    const ranges = computeTabRangesFromRects(rects, innerLeft, innerWidth);
    measuredRangesRef.current = ranges;
    onMeasureTabs?.(ranges);
  }, [items, onMeasureTabs, showOnDesktop]);

  useEffect(() => {
    itemRefs.current.length = items.length;
    const rafId = window.requestAnimationFrame(() => {
      measureAndReportRanges();
    });
    return () => window.cancelAnimationFrame(rafId);
  }, [items.length, measureAndReportRanges]);

  useLayoutEffect(() => {
    if (activeMode !== 'tube') return;
    if (!subscribeProgress) {
      const rangeEnd = measuredRangesRef.current[activeIndex]?.endFrac;
      const fallbackFill =
        rangeEnd ?? (items.length > 0 ? (activeIndex + 1) / items.length : 0.045);
      applyTubeFill(fallbackFill);
      return;
    }
    applyTubeFill(latestProgressRef.current);
    return subscribeProgress(applyTubeFill);
  }, [activeMode, subscribeProgress, activeIndex, items.length, applyTubeFill]);

  // Re-measure tab proportions & horizontal alignment whenever geometry or fonts settle
  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;

    let geoRafId = 0;
    const handleGeometryChange = () => {
      if (geoRafId) {
        window.cancelAnimationFrame(geoRafId);
      }
      geoRafId = window.requestAnimationFrame(() => {
        geoRafId = 0;
        measureAndReportRanges();
        alignActiveTab(true);
      });
    };

    const ro =
      typeof ResizeObserver !== 'undefined'
        ? new ResizeObserver(handleGeometryChange)
        : null;
    ro?.observe(track);
    if (scrollWrapRef.current) ro?.observe(scrollWrapRef.current);

    let cancelled = false;
    if (typeof document !== 'undefined' && document.fonts?.ready) {
      document.fonts.ready
        .then(() => {
          if (!cancelled) handleGeometryChange();
        })
        .catch(() => {});
    }

    window.addEventListener('resize', handleGeometryChange, { passive: true });
    return () => {
      cancelled = true;
      if (geoRafId) {
        window.cancelAnimationFrame(geoRafId);
      }
      ro?.disconnect();
      window.removeEventListener('resize', handleGeometryChange);
    };
  }, [measureAndReportRanges, alignActiveTab]);

  // Keep active tab clearly visible on overflowing narrow viewports (instant on mount/filter change, smooth on scroll)
  useEffect(() => {
    const itemsChanged = prevItemsRef.current !== items;
    prevItemsRef.current = items;
    const rafId = window.requestAnimationFrame(() => {
      alignActiveTab(itemsChanged);
    });
    return () => window.cancelAnimationFrame(rafId);
  }, [items, activeIndex, alignActiveTab]);

  useEffect(() => {
    const wrap = scrollWrapRef.current;
    const cancelScrollAnim = () => {
      if (scrollAnimRafRef.current) {
        window.cancelAnimationFrame(scrollAnimRafRef.current);
        scrollAnimRafRef.current = 0;
      }
    };
    wrap?.addEventListener('touchstart', cancelScrollAnim, { passive: true });
    return () => {
      cancelScrollAnim();
      wrap?.removeEventListener('touchstart', cancelScrollAnim);
    };
  }, []);

  const trackBg =
    surface === 'white'
      ? 'bg-[#EEF2F6] border-[#5E697B]'
      : surface === 'stone'
      ? 'bg-white border-[#5E697B]'
      : 'bg-[#EEF2F6] border-[#5E697B]';

  const stickyBg =
    surface === 'white'
      ? 'bg-white/98'
      : surface === 'stone'
      ? 'bg-[#EEF2F6]/98'
      : 'bg-[#F8FAFC]/98';

  const visibilityClass = showOnDesktop ? '' : 'lg:hidden';

  const tabStrip = (
    <div
      ref={scrollWrapRef}
      role="tablist"
      aria-label={ariaLabel}
      className={`relative overflow-x-auto no-scrollbar rounded-lg border shadow-[inset_0_1px_2px_rgba(13,21,36,0.08)] ${trackBg}`}
    >
      <div
        ref={trackRef}
        className="relative flex w-max min-w-full items-center justify-between gap-0.5 p-[4px]"
      >
        {/* Base Layer: Empty glass/paper tube track with dark ink labels */}
        {items.map((item, idx) => {
          const isActive = idx === activeIndex;
          const buttonColorClass =
            activeMode === 'tab'
              ? isActive
                ? 'bg-[#0D1524] text-[#F7D154]'
                : 'text-[#1F2735] hover:text-[#0B111C] hover:bg-white'
              : 'text-[#1F2735] hover:text-[#0B111C]';
          return (
            <button
              key={item.id}
              ref={(el) => {
                itemRefs.current[idx] = el;
              }}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => onSelect(idx)}
              className={`relative z-0 inline-flex items-center justify-center px-2.5 sm:px-3 py-1.5 min-h-[40px] rounded-md text-xs font-semibold whitespace-nowrap shrink-0 transition-colors duration-150 ${buttonColorClass}`}
            >
              <span>{item.label}</span>
            </button>
          );
        })}

        {/* Filling Tube Overlay: 100% GPU-composited counter-translate liquid fill */}
        {activeMode === 'tube' && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-[4px] overflow-hidden rounded-md z-10"
          >
            <div
              ref={fillMaskRef}
              className="relative w-full h-full overflow-hidden bg-[#0D1524] will-change-transform"
            >
              {/* Gold meniscus line marking exact scroll fill position */}
              <span className="absolute right-0 top-0 bottom-0 w-[3px] bg-[#F7D154] z-20" />

              {/* Mirrored gold labels locked at 0px net displacement */}
              <div
                ref={mirrorTrackRef}
                className="w-full h-full flex items-center justify-between gap-0.5 will-change-transform"
              >
                {items.map((item) => (
                  <span
                    key={item.id}
                    className="inline-flex items-center justify-center px-2.5 sm:px-3 py-1.5 min-h-[40px] rounded-md text-xs font-semibold text-[#F7D154] whitespace-nowrap shrink-0"
                  >
                    {item.label}
                  </span>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );

  const suppressedClass = suppressed
    ? 'opacity-0 invisible pointer-events-none'
    : 'opacity-100';

  if (!sticky) {
    return (
      <div
        aria-hidden={suppressed || undefined}
        className={`${visibilityClass} transition-opacity duration-150 ${suppressedClass}`}
      >
        {tabStrip}
      </div>
    );
  }

  if (fullBleed) {
    return (
      <div
        aria-hidden={suppressed || undefined}
        className={`${visibilityClass} sticky ${stickyClassName} px-4 sm:px-6 py-[6px] backdrop-blur-md border-b border-[#CBD5E1] shadow-[0_6px_14px_-10px_rgba(13,21,36,0.22)] transition-opacity duration-150 ${stickyBg} ${suppressedClass}`}
      >
        <div className="max-w-6xl mx-auto">{tabStrip}</div>
      </div>
    );
  }

  return (
    <div
      aria-hidden={suppressed || undefined}
      className={`${visibilityClass} sticky ${stickyClassName} -mx-4 px-4 sm:-mx-6 sm:px-6 py-[6px] backdrop-blur-md border-b border-[#CBD5E1] shadow-[0_6px_14px_-10px_rgba(13,21,36,0.22)] transition-opacity duration-150 ${stickyBg} ${suppressedClass}`}
    >
      {tabStrip}
    </div>
  );
}
