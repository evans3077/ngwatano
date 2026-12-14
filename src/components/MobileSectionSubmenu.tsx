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
  subscribeProgress?: (listener: (progress: number) => void) => () => void;
  onMeasureTabs?: (ranges: TabRange[]) => void;
}

const PAN_DURATION_MS = 200;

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
  subscribeProgress,
  onMeasureTabs,
}: MobileSectionSubmenuProps) {
  const scrollWrapRef = useRef<HTMLDivElement | null>(null);
  const trackRef = useRef<HTMLDivElement | null>(null);
  const itemRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const fillMaskRef = useRef<HTMLDivElement | null>(null);
  const mirrorTrackRef = useRef<HTMLDivElement | null>(null);

  const prevIndexRef = useRef<number>(activeIndex);
  const scrollAnimRafRef = useRef<number>(0);
  const measuredRangesRef = useRef<TabRange[]>([]);

  const applyTubeFill = useCallback((progress: number) => {
    const mask = fillMaskRef.current;
    const mirror = mirrorTrackRef.current;
    if (!mask || !mirror) return;

    const clamped = Math.min(1, Math.max(0.02, progress));
    const offsetPct = (1 - clamped) * 100;
    mask.style.transform = `translate3d(-${offsetPct}%, 0, 0)`;
    mirror.style.transform = `translate3d(${offsetPct}%, 0, 0)`;
  }, []);

  const measureAndReportRanges = useCallback(() => {
    const track = trackRef.current;
    if (!track || items.length === 0) return;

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
  }, [items, onMeasureTabs]);

  useLayoutEffect(() => {
    measureAndReportRanges();
  }, [measureAndReportRanges]);

  useEffect(() => {
    if (!subscribeProgress) return;
    return subscribeProgress(applyTubeFill);
  }, [subscribeProgress, applyTubeFill]);

  useEffect(() => {
    if (subscribeProgress) return;
    const rangeEnd = measuredRangesRef.current[activeIndex]?.endFrac;
    const fallbackFill =
      rangeEnd ?? (items.length > 0 ? (activeIndex + 1) / items.length : 0.045);
    applyTubeFill(fallbackFill);
  }, [subscribeProgress, activeIndex, items.length, applyTubeFill]);

  // Re-measure tab proportions whenever container geometry or font metrics settle
  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;

    const ro =
      typeof ResizeObserver !== 'undefined'
        ? new ResizeObserver(() => measureAndReportRanges())
        : null;
    ro?.observe(track);

    let cancelled = false;
    if (typeof document !== 'undefined' && document.fonts?.ready) {
      document.fonts.ready
        .then(() => {
          if (!cancelled) measureAndReportRanges();
        })
        .catch(() => {});
    }

    window.addEventListener('resize', measureAndReportRanges, { passive: true });
    return () => {
      cancelled = true;
      ro?.disconnect();
      window.removeEventListener('resize', measureAndReportRanges);
    };
  }, [measureAndReportRanges]);

  // Edge-aware horizontal pan only when tabs actually overflow narrower screens
  useEffect(() => {
    if (prevIndexRef.current === activeIndex) return;
    prevIndexRef.current = activeIndex;

    const wrap = scrollWrapRef.current;
    const activeBtn = itemRefs.current[activeIndex];
    if (!wrap || !activeBtn) return;

    if (wrap.scrollWidth <= wrap.clientWidth + 2) return;

    const viewLeft = wrap.scrollLeft;
    const viewRight = viewLeft + wrap.clientWidth;
    const btnLeft = activeBtn.offsetLeft;
    const btnRight = btnLeft + activeBtn.offsetWidth;

    if (btnLeft >= viewLeft + 10 && btnRight <= viewRight - 10) return;

    const maxScroll = Math.max(0, wrap.scrollWidth - wrap.clientWidth);
    const targetLeft = Math.max(
      0,
      Math.min(
        maxScroll,
        btnLeft - wrap.clientWidth / 2 + activeBtn.offsetWidth / 2
      )
    );

    if (Math.abs(targetLeft - viewLeft) < 2) return;

    if (scrollAnimRafRef.current) {
      window.cancelAnimationFrame(scrollAnimRafRef.current);
      scrollAnimRafRef.current = 0;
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
  }, [activeIndex]);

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
      ? 'bg-[#F2EFE9] border-[#DFD9CC]'
      : surface === 'stone'
      ? 'bg-white border-[#DDD7CB]'
      : 'bg-[#ECE8DF] border-[#DCD6C9]';

  const stickyBg =
    surface === 'white'
      ? 'bg-white/95'
      : surface === 'stone'
      ? 'bg-[#F2EFE9]/95'
      : 'bg-[#F8F6F1]/95';

  const tabStrip = (
    <div
      ref={scrollWrapRef}
      role="tablist"
      aria-label={ariaLabel}
      className={`relative overflow-x-auto no-scrollbar rounded-lg border shadow-[inset_0_1px_2px_rgba(11,18,32,0.06)] ${trackBg}`}
    >
      <div
        ref={trackRef}
        className="relative flex w-max min-w-full items-center justify-between gap-0.5 p-1"
      >
        {/* Base Layer: Empty glass/paper tube track with dark ink labels */}
        {items.map((item, idx) => {
          const isActive = idx === activeIndex;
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
              className="relative z-0 inline-flex items-center justify-center px-2 sm:px-3 py-1.5 min-h-[38px] rounded-md text-xs font-semibold text-slate-700 hover:text-[#0B1220] whitespace-nowrap shrink-0 transition-colors duration-150"
            >
              <span>{item.label}</span>
            </button>
          );
        })}

        {/* Filling Tube Overlay: 100% GPU-composited counter-translate liquid fill */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-1 overflow-hidden rounded-md z-10"
        >
          <div
            ref={fillMaskRef}
            className="relative w-full h-full overflow-hidden bg-[#0B1220] will-change-transform"
            style={{ transform: 'translate3d(-95.5%, 0, 0)' }}
          >
            {/* Gold meniscus line marking exact scroll fill position */}
            <span className="absolute right-0 top-0 bottom-0 w-[2.5px] bg-[#C69722] z-20" />

            {/* Mirrored gold labels locked at 0px net displacement */}
            <div
              ref={mirrorTrackRef}
              className="w-full h-full flex items-center justify-between gap-0.5 will-change-transform"
              style={{ transform: 'translate3d(95.5%, 0, 0)' }}
            >
              {items.map((item) => (
                <span
                  key={item.id}
                  className="inline-flex items-center justify-center px-2 sm:px-3 py-1.5 min-h-[38px] rounded-md text-xs font-semibold text-[#E3B84F] whitespace-nowrap shrink-0"
                >
                  {item.label}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  if (!sticky) {
    return <div className="lg:hidden">{tabStrip}</div>;
  }

  return (
    <div
      className={`lg:hidden sticky top-12 md:top-16 z-30 -mx-4 px-4 sm:-mx-6 sm:px-6 py-1.5 backdrop-blur-md border-b border-[#E2DDD2]/90 shadow-[0_6px_14px_-10px_rgba(11,18,32,0.18)] ${stickyBg}`}
    >
      {tabStrip}
    </div>
  );
}
