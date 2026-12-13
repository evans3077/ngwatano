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
