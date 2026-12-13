import { useEffect, useRef, useState, type RefObject } from 'react';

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

    update();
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
    const checkFit = () => {
      const el = ref.current;
      if (!el || typeof window === 'undefined') {
        setCanStick(false);
        return;
      }
      const isDesktop = window.innerWidth >= 1024;
      const fitsHeight = el.offsetHeight + topClearancePx <= window.innerHeight;
      setCanStick(isDesktop && fitsHeight);
    };

    checkFit();
    const rafId = window.requestAnimationFrame(checkFit);

    const ro =
      typeof ResizeObserver !== 'undefined' && ref.current
        ? new ResizeObserver(checkFit)
        : null;
    if (ro && ref.current) {
      ro.observe(ref.current);
    }

    if (typeof document !== 'undefined' && document.fonts?.ready) {
      document.fonts.ready.then(checkFit).catch(() => {});
    }

    window.addEventListener('resize', checkFit, { passive: true });
    return () => {
      window.cancelAnimationFrame(rafId);
      ro?.disconnect();
      window.removeEventListener('resize', checkFit);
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

      if (container && filamentRef.current) {
        const rect = container.getBoundingClientRect();
        const travel = Math.max(1, rect.height - viewportH * 0.32);
        const raw = (focalY - rect.top) / travel;
        const clamped = Math.max(0.06, Math.min(1, raw));
        const mode = filamentRef.current.dataset.axis === 'x' ? 'scaleX' : 'scaleY';
        filamentRef.current.style.transform = `${mode}(${clamped})`;
      }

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

      setActiveIndex((prev) => (prev === bestIdx ? prev : bestIdx));
    };

    const schedule = () => {
      if (rafId) return;
      rafId = window.requestAnimationFrame(update);
    };

    update();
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
 * Synchronizes a semi-fixed top submenu with vertical content sections that follow
 * each other down the page: tracks scroll position cleanly, activates immediately on
 * section pointer-hover/focus, and locks scroll-spy briefly when jumping via tab click.
 */
export function useStickySectionSpy(
  itemCount: number,
  stickyOffsetPx = 104,
  recheckKey?: unknown
) {
  const itemRefs = useRef<(HTMLElement | null)[]>([]);
  const [activeIndex, setActiveIndex] = useState(0);
  const scrollLockUntilRef = useRef(0);
  const scrollTargetYRef = useRef<number | null>(null);
  const hoveredIndexRef = useRef<number | null>(null);
  const lastHoverScrollYRef = useRef(0);
  const lastScrollAtRef = useRef(0);
  const lastRealMoveAtRef = useRef(0);
  const lastMoveScrollYRef = useRef(0);
  const lastPointerPosRef = useRef<{ x: number; y: number } | null>(null);
  const pendingHoverTimerRef = useRef<number | null>(null);

  const clearPendingHover = () => {
    if (pendingHoverTimerRef.current !== null) {
      window.clearTimeout(pendingHoverTimerRef.current);
      pendingHoverTimerRef.current = null;
    }
  };

  useEffect(() => {
    hoveredIndexRef.current = null;
    scrollTargetYRef.current = null;
    scrollLockUntilRef.current = 0;
    clearPendingHover();
    setActiveIndex((prev) =>
      itemCount <= 0 ? 0 : Math.min(prev, itemCount - 1)
    );
  }, [itemCount, recheckKey]);

  useEffect(() => {
    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return;
      const prev = lastPointerPosRef.current;
      if (!prev || Math.hypot(e.clientX - prev.x, e.clientY - prev.y) >= 1) {
        lastPointerPosRef.current = { x: e.clientX, y: e.clientY };
        lastRealMoveAtRef.current = Date.now();
        lastMoveScrollYRef.current = window.scrollY;
      }
    };
    window.addEventListener('pointermove', onPointerMove, {
      capture: true,
      passive: true,
    });
    return () => {
      clearPendingHover();
      window.removeEventListener('pointermove', onPointerMove, { capture: true });
    };
  }, []);

  useEffect(() => {
    if (itemCount <= 0) return;
    let rafId = 0;

    const getEffectiveOffset = () =>
      window.innerWidth >= 768 ? Math.max(stickyOffsetPx, 124) : stickyOffsetPx;

    const isScrollLocked = () => {
      if (Date.now() >= scrollLockUntilRef.current) {
        scrollTargetYRef.current = null;
        return false;
      }
      if (
        scrollTargetYRef.current !== null &&
        Math.abs(window.scrollY - scrollTargetYRef.current) <= 4
      ) {
        scrollTargetYRef.current = null;
        scrollLockUntilRef.current = 0;
        return false;
      }
      return true;
    };

    const update = () => {
      rafId = 0;
      if (isScrollLocked()) return;

      if (hoveredIndexRef.current !== null) {
        if (Math.abs(window.scrollY - lastHoverScrollYRef.current) <= 28) {
          return;
        }
        hoveredIndexRef.current = null;
      }

      const offset = getEffectiveOffset();
      const viewportH = window.innerHeight;
      const focalY = Math.min(viewportH * 0.38, offset + 56);
      const doc = document.documentElement;
      const nearBottom =
        window.scrollY + viewportH >= doc.scrollHeight - 28;

      if (nearBottom) {
        const lastEl = itemRefs.current[itemCount - 1];
        if (lastEl) {
          const lr = lastEl.getBoundingClientRect();
          if (lr.top < viewportH && lr.bottom > offset) {
            setActiveIndex((prev) =>
              prev === itemCount - 1 ? prev : itemCount - 1
            );
            return;
          }
        }
      }

      let bestIdx = -1;
      let lastPassedIdx = -1;
      let firstVisibleIdx = -1;

      for (let i = 0; i < itemCount; i++) {
        const node = itemRefs.current[i];
        if (!node || node.offsetParent === null) continue;
        if (firstVisibleIdx === -1) firstVisibleIdx = i;
        const r = node.getBoundingClientRect();
        if (r.top <= focalY) {
          lastPassedIdx = i;
          if (r.bottom >= focalY - 6) {
            bestIdx = i;
            break;
          }
        }
      }

      const resolvedIdx =
        bestIdx >= 0
          ? bestIdx
          : lastPassedIdx >= 0
          ? lastPassedIdx
          : firstVisibleIdx;

      if (resolvedIdx >= 0) {
        setActiveIndex((prev) => (prev === resolvedIdx ? prev : resolvedIdx));
      }
    };

    const onScroll = () => {
      lastScrollAtRef.current = Date.now();
      if (rafId) return;
      rafId = window.requestAnimationFrame(update);
    };

    const onUserInterrupt = () => {
      if (scrollLockUntilRef.current > Date.now()) {
        scrollLockUntilRef.current = 0;
        scrollTargetYRef.current = null;
      }
    };

    const onResize = () => {
      if (rafId) return;
      rafId = window.requestAnimationFrame(update);
    };

    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('wheel', onUserInterrupt, { passive: true });
    window.addEventListener('touchmove', onUserInterrupt, { passive: true });
    window.addEventListener('resize', onResize, { passive: true });

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('wheel', onUserInterrupt);
      window.removeEventListener('touchmove', onUserInterrupt);
      window.removeEventListener('resize', onResize);
    };
  }, [itemCount, stickyOffsetPx, recheckKey]);

  const commitHover = (index: number) => {
    hoveredIndexRef.current = index;
    lastHoverScrollYRef.current = window.scrollY;
    setActiveIndex((prev) => (prev === index ? prev : index));
  };

  const isIntentionalPointerHover = () => {
    const now = Date.now();
    const scrolledRecently = now - lastScrollAtRef.current < 220;
    const movedRecently = now - lastRealMoveAtRef.current < 220;
    const scrolledSinceLastMove =
      Math.abs(window.scrollY - lastMoveScrollYRef.current) > 6;
    return !scrolledSinceLastMove && (!scrolledRecently || movedRecently);
  };

  const activateOnHover = (
    index: number,
    source: 'pointer' | 'focus' = 'pointer'
  ) => {
    if (index < 0 || index >= itemCount) return;
    if (Date.now() < scrollLockUntilRef.current) return;
    clearPendingHover();

    if (source === 'focus') {
      commitHover(index);
      return;
    }

    if (isIntentionalPointerHover()) {
      commitHover(index);
      return;
    }

    // Chromium fires pointerenter immediately before pointermove in the same dispatch.
    // Defer 16ms so an authentic move updates lastRealMoveAtRef/lastMoveScrollYRef first,
    // while synthetic pointerenter fired by scrolling under a stationary cursor is dropped.
    pendingHoverTimerRef.current = window.setTimeout(() => {
      pendingHoverTimerRef.current = null;
      if (Date.now() < scrollLockUntilRef.current) return;
      if (isIntentionalPointerHover()) {
        commitHover(index);
      }
    }, 16);
  };

  const jumpToSection = (index: number) => {
    if (index < 0 || index >= itemCount) return;
    clearPendingHover();
    hoveredIndexRef.current = null;
    setActiveIndex(index);

    const target = itemRefs.current[index];
    if (!target) return;
    const offset =
      window.innerWidth >= 768 ? Math.max(stickyOffsetPx, 124) : stickyOffsetPx;
    const doc = document.documentElement;
    const maxScroll = Math.max(0, doc.scrollHeight - window.innerHeight);
    const rawTop = target.getBoundingClientRect().top + window.scrollY - offset;
    const clampedTop = Math.min(maxScroll, Math.max(0, rawTop));

    scrollTargetYRef.current = clampedTop;
    scrollLockUntilRef.current = Date.now() + 1000;
    window.scrollTo({
      top: clampedTop,
      behavior: prefersReducedMotion() ? 'auto' : 'smooth',
    });
  };

  return {
    itemRefs,
    activeIndex,
    setActiveIndex,
    activateOnHover,
    jumpToSection,
  };
}

