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
      className="relative w-full overflow-hidden bg-[#0D1524] border-b border-[#CBD5E1] focus:outline-none"
    >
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
                className="relative w-full shrink-0 flex flex-col justify-end min-h-[540px] sm:min-h-[600px] lg:min-h-[clamp(500px,calc(100svh-104px),680px)] bg-[#0D1524]"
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

                {/* Measured Contrast Scrims (deeper on lead text slide, lighter on pure photo slides) */}
                {isLeadSlide ? (
                  <>
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_top,rgba(13,21,36,0.97)_0%,rgba(13,21,36,0.88)_36%,rgba(13,21,36,0.44)_62%,rgba(13,21,36,0.14)_100%)]"
                    />
                    <div
                      aria-hidden="true"
                      className="pointer-events-none hidden md:block absolute inset-0 bg-[linear-gradient(to_right,rgba(13,21,36,0.72)_0%,rgba(13,21,36,0.34)_52%,rgba(13,21,36,0)_82%)]"
                    />
                  </>
                ) : (
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_top,rgba(13,21,36,0.94)_0%,rgba(13,21,36,0.58)_28%,rgba(13,21,36,0.1)_54%,rgba(13,21,36,0)_100%)]"
                  />
                )}

                {/* Slide Content anchored cleanly above the bottom control bar */}
                <div className="relative z-10 w-full max-w-6xl mx-auto px-4 sm:px-6 pt-36 sm:pt-44 lg:pt-28 pb-[106px] sm:pb-[112px]">
                  {isLeadSlide ? (
                    <div ref={leadOverlayRef}>{renderLeadOverlay?.(isActive)}</div>
                  ) : (
                    <div className="max-w-2xl space-y-1.5 sm:space-y-2">
                      <p className="inline-flex items-center gap-2 text-xs font-semibold tracking-wide text-[#F7D154]">
                        <span
                          aria-hidden="true"
                          className="h-[2px] w-5 bg-[#F7D154] shrink-0"
                        />
                        <span>Ngwatano Community Gathering</span>
                      </p>
                      <h2 className="font-display text-xl sm:text-3xl font-bold text-white leading-tight [text-wrap:balance] drop-shadow-[0_2px_10px_rgba(11,17,28,0.5)]">
                        {slide.title}
                      </h2>
                      <p className="text-xs sm:text-sm text-[#EEF2F6] leading-relaxed max-w-xl">
                        {slide.caption}
                      </p>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Unified Bottom Progress Rail & Carousel Controls */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20">
        <div className="pointer-events-auto max-w-6xl mx-auto px-4 sm:px-6 pt-2 pb-4 sm:pb-5">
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
                    <span className="relative block h-[3px] w-full overflow-hidden rounded-full bg-white/25">
                      {isCompleted && (
                        <span className="absolute inset-0 bg-white/85" />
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

          <div className="flex items-center justify-between gap-3 pt-1.5">
            {slideCount > 1 ? (
              <div className="flex items-center gap-1.5">
                <span className="font-mono tabular-nums text-xs font-semibold text-[#EEF2F6] pr-1.5">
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
                  className="inline-flex items-center justify-center w-11 h-11 sm:w-10 sm:h-10 rounded-md border border-white/30 bg-[#0D1524]/70 text-white hover:border-[#F7D154] hover:bg-[#0D1524]/95 transition-colors cursor-pointer"
                >
                  {userPaused ? (
                    <Play className="w-4 h-4" />
                  ) : (
                    <Pause className="w-4 h-4" />
                  )}
                </button>

                <button
                  type="button"
                  onClick={handlePrev}
                  aria-label="Previous hero slide"
                  className="inline-flex items-center justify-center w-11 h-11 sm:w-10 sm:h-10 rounded-md border border-white/30 bg-[#0D1524]/70 text-white hover:border-[#F7D154] hover:bg-[#0D1524]/95 transition-colors cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>

                <button
                  type="button"
                  onClick={handleNext}
                  aria-label="Next hero slide"
                  className="inline-flex items-center justify-center w-11 h-11 sm:w-10 sm:h-10 rounded-md border border-white/30 bg-[#0D1524]/70 text-white hover:border-[#F7D154] hover:bg-[#0D1524]/95 transition-colors cursor-pointer"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <span className="text-xs font-semibold text-[#F7D154]">
                Official Organization Archive
              </span>
            )}

            <Link
              to="/gallery"
              className="inline-flex items-center gap-1.5 min-h-[44px] sm:min-h-[40px] px-1 text-xs font-semibold text-[#F7D154] hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              <span>Full gallery</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
