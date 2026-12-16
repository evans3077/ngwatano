import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type ReactNode,
  type TouchEvent,
} from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Pause,
  Play,
  Users,
} from 'lucide-react';
import type { CommunityPhotoEntry } from '../data/communityMedia';
import { prefersReducedMotion } from '../hooks/useScrollEditorial';

interface HeroMemberShowcaseProps {
  slides: CommunityPhotoEntry[];
  /** Optional hero headline, summary, and CTAs overlaid on the first carousel slide. */
  renderLeadOverlay?: (isActive: boolean) => ReactNode;
  /** Dwell duration (ms) for slide 0 when lead text/CTAs are rendered. */
  leadIntervalMs?: number;
  /** Dwell duration (ms) for subsequent photo slides. */
  intervalMs?: number;
}

const DEFAULT_LEAD_INTERVAL_MS = 8000;
const DEFAULT_INTERVAL_MS = 5600;

/**
 * Wide full-bleed focal points calibrated for the 4:3 (1280x960) community
 * group photographs so back-row caps and seated faces stay framed from 390px
 * mobile through 1920px desktop while keeping the lower edge grounded for type.
 */
const HERO_OBJECT_POSITIONS: Record<string, string> = {
  'photo-group-official-portrait': '50% 28%',
  'photo-group-courtyard-closeup': '50% 42%',
  'photo-group-golden-hour': '50% 44%',
  'photo-group-candid-garden': '50% 28%',
};

export function HeroMemberShowcase({
  slides,
  renderLeadOverlay,
  leadIntervalMs = DEFAULT_LEAD_INTERVAL_MS,
  intervalMs = DEFAULT_INTERVAL_MS,
}: HeroMemberShowcaseProps) {
  const slideCount = slides.length;
  const [activeIndex, setActiveIndex] = useState(0);
  const [isTextCollapsed, setIsTextCollapsed] = useState(false);
  const [userPaused, setUserPaused] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const [hasFocusWithin, setHasFocusWithin] = useState(false);
  const [warmed, setWarmed] = useState(false);
  const [failedSlides, setFailedSlides] = useState<Record<string, boolean>>({});
  const [reducedMotion, setReducedMotion] = useState(() => prefersReducedMotion());

  const sectionRef = useRef<HTMLElement | null>(null);
  const leadOverlayRef = useRef<HTMLDivElement | null>(null);
  const touchStartXRef = useRef<number | null>(null);
  const touchStartYRef = useRef<number | null>(null);

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = () => setReducedMotion(mq.matches);
    onChange();
    mq.addEventListener?.('change', onChange);
    return () => mq.removeEventListener?.('change', onChange);
  }, []);

  // Pre-warm remaining member group slides shortly after first paint so
  // initial LCP stays locked on slide 0 while subsequent slides glide seamlessly.
  useEffect(() => {
    if (slideCount <= 1 || warmed) return;
    const timer = window.setTimeout(() => setWarmed(true), 1200);
    return () => window.clearTimeout(timer);
  }, [slideCount, warmed]);

  const activeDurationMs =
    activeIndex === 0 && renderLeadOverlay ? leadIntervalMs : intervalMs;

  const isPlaying =
    slideCount > 1 && !userPaused && !isHovered && !hasFocusWithin && !reducedMotion;

  useEffect(() => {
    if (!isPlaying) return;
    const timer = window.setTimeout(() => {
      setActiveIndex((prev) => (prev + 1) % slideCount);
    }, activeDurationMs);
    return () => window.clearTimeout(timer);
  }, [isPlaying, activeIndex, slideCount, activeDurationMs]);

  const goToSlide = useCallback(
    (index: number) => {
      if (slideCount === 0) return;
      setWarmed(true);
      const normalized = ((index % slideCount) + slideCount) % slideCount;
      // Avoid leaving keyboard focus inside a slide that is about to become aria-hidden.
      if (
        normalized !== 0 &&
        typeof document !== 'undefined' &&
        document.activeElement instanceof HTMLElement &&
        leadOverlayRef.current?.contains(document.activeElement)
      ) {
        sectionRef.current?.focus({ preventScroll: true });
      }
      setActiveIndex(normalized);
    },
    [slideCount]
  );

  const handlePrev = useCallback(() => {
    goToSlide(activeIndex - 1);
  }, [activeIndex, goToSlide]);

  const handleNext = useCallback(() => {
    goToSlide(activeIndex + 1);
  }, [activeIndex, goToSlide]);

  const handleKeyDown = (e: KeyboardEvent<HTMLElement>) => {
    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      handlePrev();
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      handleNext();
    }
  };

  const handleTouchStart = (e: TouchEvent<HTMLDivElement>) => {
    if (e.touches.length !== 1) return;
    setWarmed(true);
    touchStartXRef.current = e.touches[0].clientX;
    touchStartYRef.current = e.touches[0].clientY;
  };

  const handleTouchEnd = (e: TouchEvent<HTMLDivElement>) => {
    if (touchStartXRef.current === null || touchStartYRef.current === null) return;
    const touch = e.changedTouches[0];
    if (!touch) return;
    const dx = touch.clientX - touchStartXRef.current;
    const dy = touch.clientY - touchStartYRef.current;
    touchStartXRef.current = null;
    touchStartYRef.current = null;

    if (Math.abs(dx) >= 36 && Math.abs(dx) > Math.abs(dy) * 1.2) {
      if (dx < 0) {
        handleNext();
      } else {
        handlePrev();
      }
    }
  };

  const currentSlide = slides[activeIndex] ?? slides[0];
  if (!currentSlide) return null;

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
        setWarmed(true);
        setIsHovered(true);
      }}
      onMouseLeave={() => setIsHovered(false)}
      onFocus={() => {
        setWarmed(true);
        setHasFocusWithin(true);
      }}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
          setHasFocusWithin(false);
        }
      }}
      onKeyDown={handleKeyDown}
      className="group/hero relative w-full overflow-hidden bg-[#0D1524] border-b border-[#CBD5E1] focus:outline-none"
    >
      {/* Subtle Floating Side Arrows on Left & Right Edges */}
      {slideCount > 1 && (
        <>
          <button
            type="button"
            onClick={handlePrev}
            aria-label="Previous hero slide"
            className="absolute left-2.5 sm:left-5 top-[28%] sm:top-1/2 -translate-y-1/2 z-30 inline-flex items-center justify-center w-10 h-10 sm:w-11 sm:h-11 rounded-full border border-white/25 bg-[#0D1524]/40 backdrop-blur-md text-white/90 hover:bg-[#0D1524]/85 hover:border-[#F7D154] hover:text-[#F7D154] lg:opacity-70 lg:group-hover/hero:opacity-100 focus-visible:opacity-100 transition-all duration-200 cursor-pointer"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>

          <button
            type="button"
            onClick={handleNext}
            aria-label="Next hero slide"
            className="absolute right-2.5 sm:right-5 top-[28%] sm:top-1/2 -translate-y-1/2 z-30 inline-flex items-center justify-center w-10 h-10 sm:w-11 sm:h-11 rounded-full border border-white/25 bg-[#0D1524]/40 backdrop-blur-md text-white/90 hover:bg-[#0D1524]/85 hover:border-[#F7D154] hover:text-[#F7D154] lg:opacity-70 lg:group-hover/hero:opacity-100 focus-visible:opacity-100 transition-all duration-200 cursor-pointer"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </>
      )}

      {/* Full-Bleed Horizontal Slide Track (height grows gracefully if text zooms) */}
      <div
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
        className="relative w-full touch-pan-y"
      >
        <div
          aria-live={userPaused ? 'polite' : 'off'}
          style={{
            transform: `translate3d(-${activeIndex * 100}%, 0, 0)`,
          }}
          className={`flex w-full items-stretch will-change-transform ${
            reducedMotion
              ? 'transition-none'
              : 'transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)]'
          }`}
        >
          {slides.map((slide, idx) => {
            const isFirst = idx === 0;
            const isActive = idx === activeIndex;
            const isLeadSlide = isFirst && Boolean(renderLeadOverlay);
            const hasFailed = Boolean(failedSlides[slide.id]);
            const focalPoint =
              HERO_OBJECT_POSITIONS[slide.id] ?? slide.objectPosition ?? '50% 30%';

            return (
              <div
                key={slide.id}
                role="group"
                aria-roledescription="slide"
                aria-label={`Slide ${idx + 1} of ${slideCount}: ${slide.title}`}
                aria-hidden={!isActive}
                className="relative w-full shrink-0 flex flex-col justify-end min-h-[520px] sm:min-h-[580px] lg:min-h-[clamp(520px,calc(100svh-104px),700px)] bg-[#0D1524]"
              >
                {/* Full-Bleed Background Photograph */}
                {!hasFailed ? (
                  <picture className="absolute inset-0 block w-full h-full">
                    <source
                      srcSet={slide.webpSrcSet ?? slide.src}
                      sizes="100vw"
                      type="image/webp"
                    />
                    <img
                      src={slide.fallbackSrc}
                      alt={slide.alt}
                      width={slide.width}
                      height={slide.height}
                      loading={isFirst || warmed ? 'eager' : 'lazy'}
                      fetchPriority={isFirst ? 'high' : 'low'}
                      decoding={isFirst ? 'sync' : 'async'}
                      referrerPolicy="no-referrer"
                      onError={() => markFailed(slide.id)}
                      style={{ objectPosition: focalPoint }}
                      className="w-full h-full object-cover select-none"
                    />
                  </picture>
                ) : (
                  <div className="absolute inset-0 bg-[#152033] text-[#E2E8F0] flex flex-col items-center justify-center p-6 text-center gap-2">
                    {!isLeadSlide && (
                      <>
                        <Users className="w-10 h-10 text-[#F7D154]" />
                        <p className="font-display text-base font-bold text-white">
                          {slide.title}
                        </p>
                      </>
                    )}
                  </div>
                )}

                {/* Velvet Contrast Scrims — dissolve smoothly when text is collapsed */}
                <div
                  aria-hidden="true"
                  className={`pointer-events-none absolute inset-0 ${
                    reducedMotion
                      ? 'transition-none'
                      : 'transition-opacity duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]'
                  } ${isTextCollapsed ? 'opacity-0' : 'opacity-100'}`}
                >
                  {isLeadSlide ? (
                    <>
                      <div className="absolute inset-0 bg-[linear-gradient(to_top,rgba(13,21,36,0.95)_0%,rgba(13,21,36,0.82)_34%,rgba(13,21,36,0.28)_58%,rgba(13,21,36,0)_80%)]" />
                      <div className="hidden md:block absolute inset-0 bg-[radial-gradient(ellipse_75%_85%_at_18%_92%,rgba(13,21,36,0.72)_0%,rgba(13,21,36,0.28)_55%,rgba(13,21,36,0)_100%)]" />
                    </>
                  ) : (
                    <div className="absolute inset-0 bg-[linear-gradient(to_top,rgba(13,21,36,0.88)_0%,rgba(13,21,36,0.44)_24%,rgba(13,21,36,0)_48%)]" />
                  )}
                </div>

                {/* Collapsible Slide Content (padded clear of side arrows & bottom bar) */}
                <div
                  className={`relative z-10 w-full max-w-6xl mx-auto px-4 sm:px-16 xl:px-6 pb-[80px] sm:pb-[86px] ${
                    isTextCollapsed ? 'pointer-events-none' : ''
                  }`}
                >
                  <div
                    id={`hero-slide-content-${idx}`}
                    aria-hidden={isTextCollapsed}
                    className={`grid ${
                      reducedMotion
                        ? 'transition-none'
                        : 'transition-[grid-template-rows,opacity,transform] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]'
                    } ${
                      isTextCollapsed
                        ? 'grid-rows-[0fr] opacity-0 translate-y-3'
                        : 'grid-rows-[1fr] opacity-100 translate-y-0'
                    }`}
                  >
                    <div className="overflow-hidden -mx-2 px-2">
                      {isLeadSlide ? (
                        <div ref={leadOverlayRef} className="pt-32 sm:pt-40 lg:pt-24 pb-2">
                          {renderLeadOverlay?.(isActive && !isTextCollapsed)}
                        </div>
                      ) : (
                        <div className="max-w-2xl space-y-1.5 sm:space-y-2 pt-32 sm:pt-40 lg:pt-24 pb-2">
                          <p className="inline-flex items-center gap-2 text-xs font-semibold tracking-wide text-[#F7D154]">
                            <span
                              aria-hidden="true"
                              className="h-[2px] w-5 bg-[#F7D154] shrink-0"
                            />
                            <span>Ngwatano Community Gathering</span>
                          </p>
                          <h2 className="font-display text-xl sm:text-3xl font-bold text-white leading-tight [text-wrap:balance] drop-shadow-[0_2px_10px_rgba(11,17,28,0.55)]">
                            {slide.title}
                          </h2>
                          <p className="text-xs sm:text-sm text-[#EEF2F6] leading-relaxed max-w-xl">
                            {slide.caption}
                          </p>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Minimal Bottom Bar: Text Toggle, Counter/Pause, Gallery Link & Hairline Progress Rail */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20 bg-[linear-gradient(to_top,rgba(13,21,36,0.78)_0%,rgba(13,21,36,0.34)_62%,rgba(13,21,36,0)_100%)]">
        <div className="pointer-events-auto max-w-6xl mx-auto px-4 sm:px-16 xl:px-6 pt-8 pb-3 sm:pb-4 space-y-1.5">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2 sm:gap-2.5 min-w-0">
              <button
                type="button"
                onClick={() => setIsTextCollapsed((c) => !c)}
                aria-expanded={!isTextCollapsed}
                aria-controls={`hero-slide-content-${activeIndex}`}
                className="inline-flex items-center gap-1.5 min-h-[36px] px-2.5 py-1 rounded-md border border-white/25 bg-[#0D1524]/50 backdrop-blur-sm text-xs font-medium text-white/95 hover:border-[#F7D154] hover:text-[#F7D154] hover:bg-[#0D1524]/80 transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <ChevronDown
                  className={`w-3.5 h-3.5 text-[#F7D154] transition-transform duration-300 ${
                    isTextCollapsed ? 'rotate-180' : 'rotate-0'
                  }`}
                />
                <span>
                  {isTextCollapsed
                    ? activeIndex === 0 && renderLeadOverlay
                      ? 'Show intro'
                      : 'Show caption'
                    : 'Hide text'}
                </span>
              </button>

              {slideCount > 1 && (
                <div className="flex items-center gap-0.5 text-[#EEF2F6]/85">
                  <span className="font-mono tabular-nums text-[11px] font-medium pl-0.5">
                    {String(activeIndex + 1).padStart(2, '0')} /{' '}
                    {String(slideCount).padStart(2, '0')}
                  </span>

                  <button
                    type="button"
                    onClick={() => setUserPaused((p) => !p)}
                    aria-label={
                      userPaused
                        ? 'Resume hero slideshow'
                        : 'Pause hero slideshow'
                    }
                    aria-pressed={userPaused}
                    className="inline-flex items-center justify-center w-9 h-9 -my-1 rounded-md text-white/80 hover:text-[#F7D154] transition-colors cursor-pointer"
                  >
                    {userPaused ? (
                      <Play className="w-3.5 h-3.5" />
                    ) : (
                      <Pause className="w-3.5 h-3.5" />
                    )}
                  </button>
                </div>
              )}
            </div>

            <Link
              to="/gallery"
              className="inline-flex items-center gap-1.5 min-h-[36px] px-1 text-xs font-semibold text-[#F7D154] hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              <span>Full gallery</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {slideCount > 1 && (
            <div
              role="tablist"
              aria-label="Choose organization group photograph"
              style={{
                gridTemplateColumns: `repeat(${slideCount}, minmax(0, 1fr))`,
              }}
              className="grid gap-1.5"
            >
              {slides.map((slide, idx) => {
                const isCurrent = idx === activeIndex;
                const isCompleted = idx < activeIndex;
                const tabDurationMs =
                  idx === 0 && renderLeadOverlay ? leadIntervalMs : intervalMs;

                return (
                  <button
                    key={slide.id}
                    type="button"
                    role="tab"
                    aria-selected={isCurrent}
                    aria-label={
                      idx === 0 && renderLeadOverlay
                        ? `Slide 1 of ${slideCount}: Overview and ${slide.title}`
                        : `Slide ${idx + 1} of ${slideCount}: ${slide.title}`
                    }
                    onClick={() => goToSlide(idx)}
                    className="group py-2 focus-visible:rounded-sm cursor-pointer"
                  >
                    <span className="relative block h-[2.5px] w-full overflow-hidden rounded-full bg-white/25">
                      {isCompleted && (
                        <span className="absolute inset-0 bg-white/80" />
                      )}
                      {isCurrent && isPlaying && (
                        <span
                          key={`fill-${activeIndex}`}
                          style={{ animationDuration: `${tabDurationMs}ms` }}
                          className="ngwatano-slide-progress absolute inset-0 bg-[#F7D154]"
                        />
                      )}
                      {isCurrent && !isPlaying && (
                        <span className="absolute inset-0 bg-[#F7D154]" />
                      )}
                      {!isCurrent && !isCompleted && (
                        <span className="absolute inset-0 bg-white/0 group-hover:bg-white/50 transition-colors" />
                      )}
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
