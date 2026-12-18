import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type ReactNode,
  type TouchEvent,
} from 'react';
import { ChevronLeft, ChevronRight, Users } from 'lucide-react';
import type { CommunityPhotoEntry } from '../data/communityMedia';
import { prefersReducedMotion } from '../hooks/useScrollEditorial';

interface HeroMemberShowcaseProps {
  slides: CommunityPhotoEntry[];
  /** Persistent hero editorial copy and primary actions displayed beside/below the frame. */
  renderLeadOverlay?: (isInteractive: boolean) => ReactNode;
  /** Time (ms) between automatic slide transitions. */
  intervalMs?: number;
}

const DEFAULT_INTERVAL_MS = 8000;

/**
 * Natural head-safe focal positions inside the 3:2 exhibition frame so every
 * person in 4:3 group shots and 3:2 ceremony photographs stays uncropped.
 */
const HERO_OBJECT_POSITIONS: Record<string, string> = {
  'photo-group-official-portrait': '50% 15%',
  'photo-group-courtyard-closeup': '50% 15%',
  'photo-group-golden-hour': '50% 15%',
  'photo-group-candid-garden': '50% 15%',
  'photo-ceremony-06-oath-of-office': '50% 16%',
  'photo-ceremony-07-elder-staff': '50% 14%',
  'photo-ceremony-12-red-carpet-unity': '50% 18%',
};

export function HeroMemberShowcase({
  slides,
  renderLeadOverlay,
  intervalMs = DEFAULT_INTERVAL_MS,
}: HeroMemberShowcaseProps) {
  const slideCount = slides.length;
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [mountedIndices, setMountedIndices] = useState<number[]>([0]);
  const [failedSlides, setFailedSlides] = useState<Record<string, boolean>>({});
  const [reducedMotion, setReducedMotion] = useState(() => prefersReducedMotion());

  const sectionRef = useRef<HTMLElement | null>(null);
  const touchStartXRef = useRef<number | null>(null);
  const touchStartYRef = useRef<number | null>(null);

  const ensureSlideMounted = useCallback(
    (index: number) => {
      if (slideCount === 0) return;
      const normalized = ((index % slideCount) + slideCount) % slideCount;
      setMountedIndices((prev) =>
        prev.includes(normalized) ? prev : [...prev, normalized]
      );
    },
    [slideCount]
  );

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = () => setReducedMotion(mq.matches);
    onChange();
    mq.addEventListener?.('change', onChange);
    return () => mq.removeEventListener?.('change', onChange);
  }, []);

  // Pre-mount only the upcoming slide right before transition so initial load
  // never wastes bandwidth downloading off-screen hero carousel slides.
  useEffect(() => {
    if (slideCount <= 1 || isPaused || reducedMotion) return;
    const nextIdx = (activeIndex + 1) % slideCount;
    const warmDelay = Math.max(2500, intervalMs - 1400);
    const warmTimer = window.setTimeout(() => {
      ensureSlideMounted(nextIdx);
    }, warmDelay);
    const advanceTimer = window.setTimeout(() => {
      ensureSlideMounted(nextIdx);
      setActiveIndex(nextIdx);
    }, intervalMs);
    return () => {
      window.clearTimeout(warmTimer);
      window.clearTimeout(advanceTimer);
    };
  }, [slideCount, activeIndex, isPaused, reducedMotion, intervalMs, ensureSlideMounted]);

  const goToSlide = useCallback(
    (index: number) => {
      if (slideCount === 0) return;
      const normalized = ((index % slideCount) + slideCount) % slideCount;
      ensureSlideMounted(normalized);
      setActiveIndex(normalized);
    },
    [slideCount, ensureSlideMounted]
  );

  const handleKeyDown = (e: KeyboardEvent<HTMLElement>) => {
    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      goToSlide(activeIndex - 1);
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      goToSlide(activeIndex + 1);
    }
  };

  const handleTouchStart = (e: TouchEvent<HTMLDivElement>) => {
    if (e.touches.length !== 1) return;
    ensureSlideMounted(activeIndex + 1);
    ensureSlideMounted(activeIndex - 1);
    setIsPaused(true);
    touchStartXRef.current = e.touches[0].clientX;
    touchStartYRef.current = e.touches[0].clientY;
  };

  const handleTouchEnd = (e: TouchEvent<HTMLDivElement>) => {
    setIsPaused(false);
    if (touchStartXRef.current === null || touchStartYRef.current === null) return;
    const touch = e.changedTouches[0];
    if (!touch) return;
    const dx = touch.clientX - touchStartXRef.current;
    const dy = touch.clientY - touchStartYRef.current;
    touchStartXRef.current = null;
    touchStartYRef.current = null;

    if (Math.abs(dx) >= 36 && Math.abs(dx) > Math.abs(dy) * 1.2) {
      goToSlide(dx < 0 ? activeIndex + 1 : activeIndex - 1);
    }
  };

  if (slideCount === 0) return null;

  const activeSlide = slides[activeIndex] ?? slides[0];

  const markFailed = (id: string) => {
    setFailedSlides((prev) => (prev[id] ? prev : { ...prev, [id]: true }));
  };

  return (
    <section
      ref={sectionRef}
      tabIndex={-1}
      aria-roledescription="carousel"
      aria-label="Ngwatano — The Kilifi Kamba Community"
      onMouseEnter={() => {
        ensureSlideMounted(activeIndex + 1);
        setIsPaused(true);
      }}
      onMouseLeave={() => setIsPaused(false)}
      onKeyDown={handleKeyDown}
      className="relative overflow-hidden bg-[#0D1524] border-b border-white/10 text-white focus:outline-none"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_74%_42%,rgba(30,56,96,0.52)_0%,rgba(13,21,36,0)_70%)]"
      />
      <div className="relative max-w-6xl mx-auto px-4 sm:px-6 pt-5 pb-7 sm:py-10 lg:py-14">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 lg:gap-12 items-center">
          {/* Uncropped Framed Photograph Stage (first on mobile, right column on desktop) */}
          <div className="lg:col-span-7 lg:order-2">
            <div>
              <div
                onTouchStart={handleTouchStart}
                onTouchEnd={handleTouchEnd}
                className="relative w-full aspect-[4/3] sm:aspect-[3/2] rounded-lg overflow-hidden bg-[#090F1A] ring-1 ring-white/15 shadow-[0_24px_60px_-15px_rgba(0,0,0,0.65)] touch-pan-y"
              >
                {slides.map((slide, idx) => {
                  const isFirst = idx === 0;
                  const isActive = idx === activeIndex;
                  const hasFailed = Boolean(failedSlides[slide.id]);
                  const focalPoint =
                    HERO_OBJECT_POSITIONS[slide.id] ?? slide.objectPosition ?? '50% 16%';

                  if (!isActive && !mountedIndices.includes(idx)) {
                    return null;
                  }

                  return (
                    <div
                      key={slide.id}
                      role="group"
                      aria-roledescription="slide"
                      aria-label={`Slide ${idx + 1} of ${slideCount}: ${slide.title}`}
                      aria-hidden={!isActive}
                      className={`absolute inset-0 w-full h-full ${
                        reducedMotion
                          ? ''
                          : 'transition-opacity duration-500 ease-out'
                      } ${
                        isActive
                          ? 'opacity-100 z-10'
                          : 'opacity-0 z-0 pointer-events-none'
                      }`}
                    >
                      {!hasFailed ? (
                        <picture className="block w-full h-full">
                          <source
                            srcSet={slide.webpSrcSet ?? slide.src}
                            sizes="(max-width: 1023px) calc(100vw - 2rem), 660px"
                            type="image/webp"
                          />
                          <img
                            src={slide.fallbackSrc}
                            alt={slide.alt}
                            width={slide.width}
                            height={slide.height}
                            loading={isFirst ? 'eager' : 'lazy'}
                            fetchPriority={isFirst ? 'high' : 'low'}
                            decoding={isFirst ? 'sync' : 'async'}
                            referrerPolicy="no-referrer"
                            onError={() => markFailed(slide.id)}
                            style={{ objectPosition: focalPoint }}
                            className="w-full h-full object-cover select-none"
                          />
                        </picture>
                      ) : (
                        <div className="w-full h-full bg-[#152033] flex items-center justify-center">
                          <Users className="w-10 h-10 text-white/60" />
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              {/* Clean Caption & Architectural Progress Strip Beneath Photo */}
              <div className="pt-3 flex items-center justify-between gap-3">
                <div className="min-w-0 flex items-center gap-2.5">
                  <span className="font-mono text-[11px] font-semibold tabular-nums text-[#F7D154] shrink-0">
                    {String(activeIndex + 1).padStart(2, '0')} /{' '}
                    {String(slideCount).padStart(2, '0')}
                  </span>
                  <span aria-hidden="true" className="text-white/25 shrink-0">
                    ·
                  </span>
                  <p className="text-xs font-medium text-[#E2E8F0] truncate">
                    {activeSlide.title}
                  </p>
                </div>

                {slideCount > 1 && (
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => goToSlide(activeIndex - 1)}
                      aria-label="Previous slide"
                      className="inline-flex items-center justify-center w-8 h-8 rounded border border-white/15 text-[#E2E8F0] hover:text-white hover:border-white/40 hover:bg-white/10 transition-colors cursor-pointer"
                    >
                      <ChevronLeft className="w-4 h-4" />
                    </button>

                    <div
                      role="tablist"
                      aria-label="Choose slide"
                      className="hidden sm:flex items-center gap-1 px-1"
                    >
                      {slides.map((slide, idx) => {
                        const isCurrent = idx === activeIndex;
                        return (
                          <button
                            key={slide.id}
                            type="button"
                            role="tab"
                            aria-selected={isCurrent}
                            aria-label={`Slide ${idx + 1} of ${slideCount}`}
                            onClick={() => goToSlide(idx)}
                            className="py-2 px-0.5 flex items-center justify-center cursor-pointer group"
                          >
                            <span
                              aria-hidden="true"
                              className={`h-[3px] rounded-full transition-all duration-200 ${
                                isCurrent
                                  ? 'w-6 bg-[#F7D154]'
                                  : 'w-2.5 bg-white/30 group-hover:bg-white/65'
                              }`}
                            />
                          </button>
                        );
                      })}
                    </div>

                    <button
                      type="button"
                      onClick={() => goToSlide(activeIndex + 1)}
                      aria-label="Next slide"
                      className="inline-flex items-center justify-center w-8 h-8 rounded border border-white/15 text-[#E2E8F0] hover:text-white hover:border-white/40 hover:bg-white/10 transition-colors cursor-pointer"
                    >
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Dedicated Persistent Editorial Headline & Primary Actions */}
          <div className="lg:col-span-5 lg:order-1 min-w-0">
            {renderLeadOverlay?.(true)}
          </div>
        </div>
      </div>
    </section>
  );
}
