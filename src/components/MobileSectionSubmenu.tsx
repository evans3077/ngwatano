import { useCallback, useEffect, useLayoutEffect, useRef } from 'react';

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
}

const GLIDE_DURATION_MS = 200;
const GLIDE_TRANSITION =
  'transform 200ms cubic-bezier(0.2, 0.85, 0.3, 1)';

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
}: MobileSectionSubmenuProps) {
  const scrollWrapRef = useRef<HTMLDivElement | null>(null);
  const trackRef = useRef<HTMLDivElement | null>(null);
  const itemRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const leftCapRef = useRef<HTMLSpanElement | null>(null);
  const centerBarRef = useRef<HTMLSpanElement | null>(null);
  const rightCapRef = useRef<HTMLSpanElement | null>(null);

  const activeIndexRef = useRef(activeIndex);
  activeIndexRef.current = activeIndex;

  const hasPositionedRef = useRef(false);
  const prevIndexRef = useRef<number>(activeIndex);
  const lastTrackSizeRef = useRef<{ cw: number; sw: number } | null>(null);
  const scrollAnimRafRef = useRef<number>(0);

  const applyCapsuleTransforms = useCallback((animate: boolean) => {
    const activeBtn = itemRefs.current[activeIndexRef.current];
    const track = trackRef.current;
    const leftCap = leftCapRef.current;
    const centerBar = centerBarRef.current;
    const rightCap = rightCapRef.current;
    if (!leftCap || !centerBar || !rightCap || !track) return;

    if (!activeBtn) {
      leftCap.style.opacity = '0';
      centerBar.style.opacity = '0';
      rightCap.style.opacity = '0';
      return;
    }

    const trackRect = track.getBoundingClientRect();
    const btnRect = activeBtn.getBoundingClientRect();
    const x = btnRect.left - trackRect.left;
    const w = btnRect.width;
    if (w <= 0) return;

    const capW = 6;
    const centerWidth = Math.max(0, w - 10);
    const transitionValue = animate ? GLIDE_TRANSITION : 'none';

    leftCap.style.transition = transitionValue;
    centerBar.style.transition = transitionValue;
    rightCap.style.transition = transitionValue;

    leftCap.style.transform = `translate3d(${x}px, 0, 0)`;
    centerBar.style.transform = `translate3d(${x + 5}px, 0, 0) scaleX(${centerWidth})`;
    rightCap.style.transform = `translate3d(${x + w - capW}px, 0, 0)`;

    leftCap.style.opacity = '1';
    centerBar.style.opacity = '1';
    rightCap.style.opacity = '1';
  }, []);

  // Measure and glide smoothly whenever activeIndex or items change
  useLayoutEffect(() => {
    const animate = hasPositionedRef.current;
    applyCapsuleTransforms(animate);

    if (!animate) {
      // Commit initial placement cleanly before enabling subsequent transitions
      void trackRef.current?.offsetWidth;
      hasPositionedRef.current = true;
      const t = trackRef.current;
      if (t) {
        lastTrackSizeRef.current = { cw: t.clientWidth, sw: t.scrollWidth };
      }
      window.requestAnimationFrame(() => {
        if (!leftCapRef.current || !centerBarRef.current || !rightCapRef.current) {
          return;
        }
        leftCapRef.current.style.transition = GLIDE_TRANSITION;
        centerBarRef.current.style.transition = GLIDE_TRANSITION;
        rightCapRef.current.style.transition = GLIDE_TRANSITION;
      });
    }
  }, [activeIndex, items, applyCapsuleTransforms]);

  // Attach ResizeObserver & font listener ONCE so activeIndex updates never reset transitions
  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;

    const handleGeometryChange = () => {
      const prev = lastTrackSizeRef.current;
      const cw = track.clientWidth;
      const sw = track.scrollWidth;
      if (prev && prev.cw === cw && prev.sw === sw) return;

      lastTrackSizeRef.current = { cw, sw };
      applyCapsuleTransforms(false);
      void track.offsetWidth;
      window.requestAnimationFrame(() => {
        if (!leftCapRef.current || !centerBarRef.current || !rightCapRef.current) {
          return;
        }
        leftCapRef.current.style.transition = GLIDE_TRANSITION;
        centerBarRef.current.style.transition = GLIDE_TRANSITION;
        rightCapRef.current.style.transition = GLIDE_TRANSITION;
      });
    };

    const ro =
      typeof ResizeObserver !== 'undefined'
        ? new ResizeObserver(handleGeometryChange)
        : null;
    ro?.observe(track);

    let cancelled = false;
    if (typeof document !== 'undefined' && document.fonts?.ready) {
      document.fonts.ready
        .then(() => {
          if (!cancelled) {
            applyCapsuleTransforms(false);
            window.requestAnimationFrame(() => {
              if (!leftCapRef.current || !centerBarRef.current || !rightCapRef.current) {
                return;
              }
              leftCapRef.current.style.transition = GLIDE_TRANSITION;
              centerBarRef.current.style.transition = GLIDE_TRANSITION;
              rightCapRef.current.style.transition = GLIDE_TRANSITION;
            });
          }
        })
        .catch(() => {});
    }

    window.addEventListener('resize', handleGeometryChange, { passive: true });
    return () => {
      cancelled = true;
      ro?.disconnect();
      window.removeEventListener('resize', handleGeometryChange);
    };
  }, [applyCapsuleTransforms]);

  // Edge-aware, interruptible horizontal centering (only scrolls when tabs actually overflow)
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
      const progress = Math.min(1, (now - startTime) / GLIDE_DURATION_MS);
      wrap.scrollLeft = startLeft + delta * easeOutCubic(progress);
      if (progress < 1) {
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
      ? 'bg-[#F2EFE9]'
      : surface === 'stone'
      ? 'bg-white border border-[#E2DDD2]'
      : 'bg-[#EFECE4]';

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
      className={`relative overflow-x-auto no-scrollbar rounded-lg ${trackBg}`}
    >
      <div
        ref={trackRef}
        className="relative flex w-max min-w-full items-center justify-between gap-0.5 p-1"
      >
        {/* 100% GPU-composited 3-part capsule (pure transform, zero layout/width reflow) */}
        <span
          ref={leftCapRef}
          aria-hidden="true"
          className="pointer-events-none absolute top-1 bottom-1 left-0 w-[6px] rounded-l-md bg-[#0B1220] will-change-transform opacity-0"
        />
        <span
          ref={centerBarRef}
          aria-hidden="true"
          className="pointer-events-none absolute top-1 bottom-1 left-0 w-[1px] bg-[#0B1220] origin-left will-change-transform opacity-0"
        />
        <span
          ref={rightCapRef}
          aria-hidden="true"
          className="pointer-events-none absolute top-1 bottom-1 left-0 w-[6px] rounded-r-md bg-[#0B1220] will-change-transform opacity-0"
        />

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
              className={`relative z-10 inline-flex items-center justify-center px-2 sm:px-3 py-1.5 min-h-[38px] rounded-md text-xs font-semibold whitespace-nowrap shrink-0 transition-colors duration-200 ease-out ${
                isActive
                  ? 'text-[#E3B84F]'
                  : 'text-slate-700 hover:text-[#0B1220]'
              }`}
            >
              <span>{item.label}</span>
            </button>
          );
        })}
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
