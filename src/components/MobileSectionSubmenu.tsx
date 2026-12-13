import { useEffect, useRef } from 'react';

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
}

export function MobileSectionSubmenu({
  items,
  activeIndex,
  onSelect,
  ariaLabel,
  surface = 'stone',
}: MobileSectionSubmenuProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const itemRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const prevIndexRef = useRef<number>(activeIndex);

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

  return (
    <div
      ref={containerRef}
      role="tablist"
      aria-label={ariaLabel}
      className={`lg:hidden relative flex items-center gap-1 p-1 rounded-lg overflow-x-auto no-scrollbar ${trackBg}`}
    >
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
            className={`inline-flex items-center gap-1.5 px-3 py-2 min-h-[40px] rounded-md text-xs font-semibold whitespace-nowrap shrink-0 transition-[background-color,color,transform] duration-200 ease-out active:scale-[0.97] ${
              isActive
                ? 'bg-[#0B1220] text-[#E3B84F]'
                : 'text-slate-700 hover:text-[#0B1220]'
            }`}
          >
            {item.indexLabel && (
              <span
                className={`font-mono tabular-nums text-[11px] ${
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
}
