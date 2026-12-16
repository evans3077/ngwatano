import { useCallback, useEffect, useRef, useState, type RefObject } from 'react';
import {
  computeEffectiveStickyOffset,
  computeJumpDestination,
  computeTabCenterScrollLeft,
  computeTubeBreakpoints,
  computeTubeProgress,
  type TabRange,
} from '../utils/scrollTubeUtils';

export function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/**
 * Drives a 0 -> 1 reading progress bar directly via transform: scaleX()
 * inside requestAnimationFrame so scrolling never triggers React re-renders.
 */
export function useRootReadingProgress(
  barRef: RefObject<HTMLElement | null>,
  onVisibilityChange?: (visible: boolean) => void
) {
  useEffect(() => {
    let rafId = 0;
    let lastVisible = false;

    const update = () => {
      rafId = 0;
      const bar = barRef.current;
      if (!bar) return;

      const doc = document.documentElement;
      const maxScroll = Math.max(0, doc.scrollHeight - window.innerHeight);
      const y = window.scrollY || doc.scrollTop || 0;
      const progress = maxScroll > 20 ? Math.min(1, Math.max(0, y / maxScroll)) : 0;

      bar.style.transform = `scaleX(${progress})`;

      const isVisible = y > 24 && maxScroll > 120;
      if (isVisible !== lastVisible) {
        lastVisible = isVisible;
        onVisibilityChange?.(isVisible);
      }
    };

    const schedule = () => {
      if (rafId) return;
      rafId = window.requestAnimationFrame(update);
    };

    schedule();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule, { passive: true });

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
    };
  }, [barRef, onVisibilityChange]);
}

/**
 * Ensures a sticky sidebar/panel never clips or hides text on shorter viewports.
 * Sticky engages only on desktop (>= 1024px) AND when the element + header clearance
 * comfortably fit inside the current viewport height.
 */
export function useStickySafe(
  ref: RefObject<HTMLElement | null>,
  topClearancePx = 84,
  recheckKey?: unknown
): boolean {
  const [canStick, setCanStick] = useState(true);

  useEffect(() => {
    let rafId = 0;

    const checkFit = () => {
      rafId = 0;
      const el = ref.current;
      if (!el || typeof window === 'undefined' || window.innerWidth < 1024) {
        setCanStick(false);
        return;
      }
      const fitsHeight = el.offsetHeight + topClearancePx <= window.innerHeight;
      setCanStick(fitsHeight);
    };

    const scheduleCheck = () => {
      if (rafId) return;
      rafId = window.requestAnimationFrame(checkFit);
    };

    scheduleCheck();

    const ro =
      typeof ResizeObserver !== 'undefined' && ref.current
        ? new ResizeObserver(scheduleCheck)
        : null;
    if (ro && ref.current) {
      ro.observe(ref.current);
    }

    if (typeof document !== 'undefined' && document.fonts?.ready) {
      document.fonts.ready.then(scheduleCheck).catch(() => {});
    }

    window.addEventListener('resize', scheduleCheck, { passive: true });
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      ro?.disconnect();
      window.removeEventListener('resize', scheduleCheck);
    };
  }, [ref, topClearancePx, recheckKey]);

  return canStick;
}

/**
 * Tracks the active item inside a scrolling right-hand editorial column and drives
 * a GPU-composited progress filament (scaleY or scaleX) on the static left rail.
 */
export function useSplitScrollProgress(itemCount: number, recheckKey?: unknown) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const itemRefs = useRef<(HTMLElement | null)[]>([]);
  const filamentRef = useRef<HTMLDivElement | null>(null);
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    if (itemCount <= 0) return;
    let rafId = 0;

    const update = () => {
      rafId = 0;
      const container = containerRef.current;
      const viewportH = window.innerHeight;
      const focalY = viewportH * 0.4;

      // Batch all DOM geometry reads before writing styles
      const containerRect =
        container && filamentRef.current ? container.getBoundingClientRect() : null;

      let bestIdx = 0;
      let bestDist = Infinity;

      for (let i = 0; i < itemCount; i++) {
        const node = itemRefs.current[i];
        if (!node) continue;
        const r = node.getBoundingClientRect();
        const center = r.top + Math.min(r.height, 140) * 0.45;
        const dist = Math.abs(center - focalY);
        if (dist < bestDist) {
          bestDist = dist;
          bestIdx = i;
        }
      }

      if (containerRect && filamentRef.current) {
        const travel = Math.max(1, containerRect.height - viewportH * 0.32);
        const raw = (focalY - containerRect.top) / travel;
        const clamped = Math.max(0.06, Math.min(1, raw));
        const mode = filamentRef.current.dataset.axis === 'x' ? 'scaleX' : 'scaleY';
        filamentRef.current.style.transform = `${mode}(${clamped})`;
      }

      setActiveIndex((prev) => (prev === bestIdx ? prev : bestIdx));
    };

    const schedule = () => {
      if (rafId) return;
      rafId = window.requestAnimationFrame(update);
    };

    schedule();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule, { passive: true });

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
    };
  }, [itemCount, recheckKey]);

  const scrollToStep = (index: number) => {
    const target = itemRefs.current[index];
    if (!target) return;
    const headerOffset = 92;
    const top = target.getBoundingClientRect().top + window.scrollY - headerOffset;
    window.scrollTo({
      top: Math.max(0, top),
      behavior: prefersReducedMotion() ? 'auto' : 'smooth',
    });
  };

  return {
    containerRef,
    itemRefs,
    filamentRef,
    activeIndex,
    scrollToStep,
  };
}

/**
 * One-way IntersectionObserver reveal: elements settle cleanly into place
 * the first time they enter the viewport and never re-hide if scrolled fast.
 */
export function useRevealOnce(
  ref: RefObject<HTMLElement | null>,
  threshold = 0.14
): boolean {
  const [visible, setVisible] = useState(() => prefersReducedMotion());

  useEffect(() => {
    if (visible) return;
    const node = ref.current;
    if (!node || typeof IntersectionObserver === 'undefined') {
      setVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting || entry.boundingClientRect.top < window.innerHeight) {
            setVisible(true);
            observer.disconnect();
            break;
          }
        }
      },
      { threshold, rootMargin: '0px 0px -32px 0px' }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [ref, threshold, visible]);

  return visible;
}

/**
 * Synchronizes a sticky mobile/tablet submenu filling tube with vertical sections
 * that follow each other down the page. Drives 60fps progress updates via subscription
 * (zero per-pixel React re-renders) so the tube fills smoothly as the user scrolls down,
 * reaches 100% at the end of the section group, and drains seamlessly when scrolling up.
 */
export function useStickySectionSpy(
  itemCount: number,
  stickyOffsetPx = 106,
  recheckKey?: unknown
) {
  const groupElRef = useRef<HTMLElement | null>(null);
  const roRef = useRef<ResizeObserver | null>(null);
  const scheduleRef = useRef<() => void>(() => {});
  const stableSchedule = useCallback(() => {
    scheduleRef.current();
  }, []);
  const itemRefs = useRef<(HTMLElement | null)[]>([]);
  const itemCallbackCacheRef = useRef<Map<number, (el: HTMLElement | null) => void>>(
    new Map()
  );

  const setGroupRef = useCallback(
    (el: HTMLElement | null) => {
      const prev = groupElRef.current;
      if (prev && prev !== el) {
        roRef.current?.unobserve(prev);
        prev.removeEventListener('transitionend', stableSchedule);
        prev.removeEventListener('load', stableSchedule, true);
      }
      groupElRef.current = el;
      if (el) {
        roRef.current?.observe(el);
        el.addEventListener('transitionend', stableSchedule, { passive: true });
        el.addEventListener('load', stableSchedule, true);
        scheduleRef.current();
      }
    },
    [stableSchedule]
  );

  const getItemRef = useCallback((index: number) => {
    let cb = itemCallbackCacheRef.current.get(index);
    if (!cb) {
      cb = (el: HTMLElement | null) => {
        const prev = itemRefs.current[index];
        if (prev && prev !== el) {
          roRef.current?.unobserve(prev);
        }
        itemRefs.current[index] = el;
        if (el) {
          roRef.current?.observe(el);
          scheduleRef.current();
        }
      };
      itemCallbackCacheRef.current.set(index, cb);
    }
    return cb;
  }, []);

  const [activeIndex, setActiveIndex] = useState(0);
  const tabRangesRef = useRef<TabRange[]>([]);
  const progressRef = useRef<number>(0.045);
  const progressListenersRef = useRef<Set<(progress: number) => void>>(new Set());
  const updateRef = useRef<() => void>(() => {});

  const emitProgress = useCallback((value: number) => {
    progressRef.current = value;
    progressListenersRef.current.forEach((listener) => listener(value));
  }, []);

  const subscribeProgress = useCallback(
    (listener: (progress: number) => void) => {
      progressListenersRef.current.add(listener);
      listener(progressRef.current);
      return () => {
        progressListenersRef.current.delete(listener);
      };
    },
    []
  );

  const setTabRanges = useCallback((ranges: TabRange[]) => {
    tabRangesRef.current = ranges;
    scheduleRef.current();
  }, []);

  useEffect(() => {
    itemRefs.current.length = Math.max(0, itemCount);
    setActiveIndex((prev) =>
      itemCount <= 0 ? 0 : Math.min(prev, itemCount - 1)
    );
  }, [itemCount, recheckKey]);

  const measureGeometry = useCallback(() => {
    if (itemCount <= 0 || typeof window === 'undefined') return null;

    const rawRects: (DOMRect | null)[] = Array.from(
      { length: itemCount },
      (_, i) => {
        const node = itemRefs.current[i];
        if (!node || node.offsetParent === null) return null;
        return node.getBoundingClientRect();
      }
    );

    if (rawRects.every((r) => r === null)) return null;

    // Preserve exact 1:1 index mapping even if a slot hasn't mounted or is empty
    const filledRects: DOMRect[] = new Array(itemCount);
    let lastValid: DOMRect | null = null;
    for (let i = itemCount - 1; i >= 0; i--) {
      if (rawRects[i]) lastValid = rawRects[i];
      if (lastValid) filledRects[i] = lastValid;
    }
    lastValid = null;
    for (let i = 0; i < itemCount; i++) {
      if (rawRects[i]) lastValid = rawRects[i];
      if (!filledRects[i] && lastValid) filledRects[i] = lastValid;
    }

    const y = window.scrollY || document.documentElement.scrollTop || 0;
    const sectionTops = filledRects.map((r) => r.top + y);
    const lastBottom = filledRects[filledRects.length - 1].bottom + y;

    const groupEl = groupElRef.current;
    const groupBottom =
      groupEl && groupEl.offsetParent !== null
        ? Math.max(lastBottom, groupEl.getBoundingClientRect().bottom + y)
        : lastBottom;

    const doc = document.documentElement;
    const maxScrollY = Math.max(0, doc.scrollHeight - window.innerHeight);
    const effectiveOffset = computeEffectiveStickyOffset(
      stickyOffsetPx,
      window.innerWidth
    );

    return {
      scrollY: y,
      maxScrollY,
      viewportHeight: window.innerHeight,
      stickyOffsetPx: effectiveOffset,
      sectionTops,
      groupBottom,
      tabRanges:
        tabRangesRef.current.length === itemCount
          ? tabRangesRef.current
          : undefined,
    };
  }, [itemCount, stickyOffsetPx]);

  useEffect(() => {
    if (itemCount <= 0) {
      updateRef.current = () => {};
      scheduleRef.current = () => {};
      emitProgress(0);
      return;
    }

    let rafId = 0;

    const computeAndEmit = () => {
      rafId = 0;
      const geometry = measureGeometry();
      if (!geometry) return;

      const res = computeTubeProgress(geometry);
      emitProgress(res.progress);
      setActiveIndex((prev) =>
        prev === res.activeIndex ? prev : res.activeIndex
      );
    };

    const schedule = () => {
      if (rafId) return;
      rafId = window.requestAnimationFrame(computeAndEmit);
    };

    updateRef.current = computeAndEmit;
    scheduleRef.current = schedule;

    const postLayoutRaf1 = window.requestAnimationFrame(() => {
      computeAndEmit();
    });
    const ro =
      typeof ResizeObserver !== 'undefined'
        ? new ResizeObserver(schedule)
        : null;
    roRef.current = ro;
    if (ro) {
      if (groupElRef.current) ro.observe(groupElRef.current);
      if (document.body) ro.observe(document.body);
      for (let i = 0; i < itemCount; i++) {
        const node = itemRefs.current[i];
        if (node) ro.observe(node);
      }
    }

    let cancelled = false;
    if (typeof document !== 'undefined' && document.fonts?.ready) {
      document.fonts.ready
        .then(() => {
          if (!cancelled) schedule();
        })
        .catch(() => {});
    }

    const groupEl = groupElRef.current;
    groupEl?.addEventListener('transitionend', stableSchedule, { passive: true });
    groupEl?.addEventListener('load', stableSchedule, true);
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule, { passive: true });
    window.addEventListener('load', schedule, { passive: true });
    window.addEventListener('pageshow', schedule, { passive: true });

    return () => {
      cancelled = true;
      window.cancelAnimationFrame(postLayoutRaf1);
      if (rafId) window.cancelAnimationFrame(rafId);
      ro?.disconnect();
      roRef.current = null;
      scheduleRef.current = () => {};
      groupEl?.removeEventListener('transitionend', stableSchedule);
      groupEl?.removeEventListener('load', stableSchedule, true);
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      window.removeEventListener('load', schedule);
      window.removeEventListener('pageshow', schedule);
    };
  }, [itemCount, recheckKey, measureGeometry, emitProgress, stableSchedule]);

  const jumpToSection = (index: number) => {
    if (index < 0 || index >= itemCount) return;
    const geometry = measureGeometry();
    const target = itemRefs.current[index];
    if (!target) return;

    const offset =
      geometry?.stickyOffsetPx ??
      computeEffectiveStickyOffset(stickyOffsetPx, window.innerWidth);
    const doc = document.documentElement;
    const maxScroll = Math.max(0, doc.scrollHeight - window.innerHeight);
    const rawTop = target.getBoundingClientRect().top + window.scrollY - offset;
    let destination = Math.min(maxScroll, Math.max(0, rawTop));

    if (geometry) {
      const { breakpoints } = computeTubeBreakpoints(geometry);
      destination = computeJumpDestination(index, rawTop, maxScroll, breakpoints);
    }

    window.scrollTo({
      top: destination,
      behavior: prefersReducedMotion() ? 'auto' : 'smooth',
    });
  };

  return {
    groupRef: setGroupRef,
    itemRefs,
    getItemRef,
    activeIndex,
    setActiveIndex,
    subscribeProgress,
    setTabRanges,
    jumpToSection,
  };
}

/**
 * Keeps the active tab centered inside an overflowing horizontal tablist
 * on narrow mobile screens so selected tabs never clip partially off-screen.
 */
export function useHorizontalTabCenter(
  listRef: RefObject<HTMLElement | null>,
  activeKey: unknown
) {
  const hasMountedRef = useRef(false);

  useEffect(() => {
    const syncScroll = (instant: boolean) => {
      const wrap = listRef.current;
      if (!wrap) return;
      const activeEl = wrap.querySelector<HTMLElement>(
        '[aria-selected="true"], [data-active-tab="true"]'
      );
      if (!activeEl) return;

      const targetLeft = computeTabCenterScrollLeft(
        wrap.scrollWidth,
        wrap.clientWidth,
        activeEl.offsetLeft,
        activeEl.offsetWidth
      );
      if (Math.abs(targetLeft - wrap.scrollLeft) < 2) return;

      wrap.scrollTo({
        left: targetLeft,
        behavior: instant || prefersReducedMotion() ? 'auto' : 'smooth',
      });
    };

    const instant = !hasMountedRef.current;
    hasMountedRef.current = true;
    const rafId = window.requestAnimationFrame(() => syncScroll(instant));
    const onResize = () => syncScroll(true);
    window.addEventListener('resize', onResize, { passive: true });
    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', onResize);
    };
  }, [listRef, activeKey]);
}


