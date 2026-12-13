import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';

export interface MobileSubmenuItem {
  id: string;
  indexLabel?: string;
  label: string;
}

interface MobileSectionSubmenuProps {
  items: MobileSubmenuItem[];
  activeIndex: number;
  onSelect: (index: number) => void;
  ariaLabel: string;
  surface?: 'cream' | 'white' | 'stone';
  sticky?: boolean;
  stickyHeaderRight?: string;
}

export function MobileSectionSubmenu({
  items,
  activeIndex,
  onSelect,
  ariaLabel,
  surface = 'stone',
  sticky = false,
  stickyHeaderRight,
}: MobileSectionSubmenuProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const itemRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const prevIndexRef = useRef<number>(activeIndex);
  const [indicator, setIndicator] = useState<{ x: number; w: number }>({
    x: 0,
    w: 0,
  });

  const measureIndicator = useCallback(() => {
    const activeBtn = itemRefs.current[activeIndex];
    if (!activeBtn) {
      setIndicator({ x: 0, w: 0 });
      return;
    }
    const nextX = activeBtn.offsetLeft;
    const nextW = activeBtn.offsetWidth;
    setIndicator((prev) =>
      prev.x === nextX && prev.w === nextW ? prev : { x: nextX, w: nextW }
    );
  }, [activeIndex]);

  useLayoutEffect(() => {
    measureIndicator();
  }, [measureIndicator, items]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const ro =
      typeof ResizeObserver !== 'undefined'
        ? new ResizeObserver(measureIndicator)
        : null;
    if (ro) {
      ro.observe(container);
      const activeBtn = itemRefs.current[activeIndex];
      if (activeBtn) ro.observe(activeBtn);
    }

    if (typeof document !== 'undefined' && document.fonts?.ready) {
      document.fonts.ready.then(measureIndicator).catch(() => {});
    }

    window.addEventListener('resize', measureIndicator, { passive: true });
    return () => {
      ro?.disconnect();
      window.removeEventListener('resize', measureIndicator);
    };
  }, [activeIndex, measureIndicator]);

  useEffect(() => {
    if (prevIndexRef.current === activeIndex) return;
    prevIndexRef.current = activeIndex;

    const container = containerRef.current;
    const activeBtn = itemRefs.current[activeIndex];
    if (!container || !activeBtn) return;

    const targetLeft =
      activeBtn.offsetLeft - container.clientWidth / 2 + activeBtn.offsetWidth / 2;
    container.scrollTo({
      left: Math.max(0, targetLeft),
      behavior: 'smooth',
    });
  }, [activeIndex]);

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
      ref={containerRef}
      role="tablist"
      aria-label={ariaLabel}
      className={`relative flex items-center gap-0.5 p-1 rounded-lg overflow-x-auto no-scrollbar ${trackBg}`}
    >
      <span
        aria-hidden="true"
        className="pointer-events-none absolute top-1 bottom-1 left-0 rounded-md bg-[#0B1220] transition-[transform,width,opacity] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] will-change-transform"
        style={{
          transform: `translate3d(${indicator.x}px, 0, 0)`,
          width: `${indicator.w}px`,
          opacity: indicator.w > 0 ? 1 : 0,
        }}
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
            className={`relative z-10 inline-flex items-center gap-1.5 px-2.5 py-1.5 min-h-[38px] rounded-md text-xs font-semibold whitespace-nowrap shrink-0 transition-colors duration-200 ease-out active:scale-[0.97] ${
              isActive
                ? 'text-[#E3B84F]'
                : 'text-slate-700 hover:text-[#0B1220]'
            }`}
          >
            {item.indexLabel && (
              <span
                className={`font-mono tabular-nums text-[11px] transition-colors duration-200 ${
                  isActive ? 'text-[#E3B84F]/85' : 'text-slate-500'
                }`}
              >
                {item.indexLabel}
              </span>
            )}
            <span>{item.label}</span>
          </button>
        );
      })}
    </div>
  );

  if (!sticky) {
    return <div className="lg:hidden">{tabStrip}</div>;
  }

  return (
    <div
      className={`lg:hidden sticky top-12 md:top-16 z-30 -mx-4 px-4 sm:-mx-6 sm:px-6 py-1.5 backdrop-blur-md border-b border-[#E2DDD2]/90 shadow-[0_6px_14px_-10px_rgba(11,18,32,0.18)] ${stickyBg}`}
    >
      <div className="flex items-center gap-2">
        <div className="min-w-0 flex-1">{tabStrip}</div>
        {stickyHeaderRight && (
          <span className="font-mono tabular-nums text-[11px] font-semibold text-[#8C660D] shrink-0">
            {stickyHeaderRight}
          </span>
        )}
      </div>
    </div>
  );
}
