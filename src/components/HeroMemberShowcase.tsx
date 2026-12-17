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
  /** Hero text/actions rendered on the first slide. */
  renderLeadOverlay?: (isInteractive: boolean) => ReactNode;
  /** Time (ms) before the text overlay automatically fades out so the photo is unobstructed. */
  textHideDelayMs?: number;
  /** Time (ms) between automatic slide transitions. */
  intervalMs?: number;
}

const DEFAULT_LEAD_HIDE_MS = 5000;
const DEFAULT_CAPTION_HIDE_MS = 3500;
const DEFAULT_INTERVAL_MS = 8500;

/**
 * Focal points for the 4:3 (1280x960) group photographs so heads stay in frame
 * across mobile and wide desktop screens.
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
  textHideDelayMs = DEFAULT_LEAD_HIDE_MS,
  intervalMs = DEFAULT_INTERVAL_MS,
}: HeroMemberShowcaseProps) {
  const slideCount = slides.length;
  const [activeIndex, setActiveIndex] = useState(0);
  const [textVisible, setTextVisible] = useState(true);
  const [userCollapsed, setUserCollapsed] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const [isTextInteracting, setIsTextInteracting] = useState(false);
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

  // Pre-warm remaining slides shortly after first paint.
  useEffect(() => {
    if (slideCount <= 1 || warmed) return;
    const timer = window.setTimeout(() => setWarmed(true), 1200);
    return () => window.clearTimeout(timer);
  }, [slideCount, warmed]);

  // Automatically fade out the text overlay after a short delay unless the user
  // is hovering/focusing it or prefers reduced motion.
  useEffect(() => {
    if (!textVisible || isTextInteracting || reducedMotion) return;
    const delay =
      activeIndex === 0 && renderLeadOverlay
        ? textHideDelayMs
        : DEFAULT_CAPTION_HIDE_MS;
    const timer = window.setTimeout(() => {
      setTextVisible(false);
    }, delay);
    return () => window.clearTimeout(timer);
  }, [
    textVisible,
    isTextInteracting,
    reducedMotion,
    activeIndex,
    renderLeadOverlay,
    textHideDelayMs,
  ]);

  // Gentle slide auto-advance when not hovered or actively interacting with text.
  useEffect(() => {
    if (slideCount <= 1 || isHovered || isTextInteracting || reducedMotion) return;
    const timer = window.setTimeout(() => {
      const next = (activeIndex + 1) % slideCount;
      setActiveIndex(next);
      if (next === 0 && !userCollapsed) {
        setTextVisible(true);
      }
    }, intervalMs);
    return () => window.clearTimeout(timer);
  }, [slideCount, activeIndex, isHovered, isTextInteracting, reducedMotion, intervalMs, userCollapsed]);

  const goToSlide = useCallback(
    (index: number) => {
      if (slideCount === 0) return;
      setWarmed(true);
      const normalized = ((index % slideCount) + slideCount) % slideCount;
      if (
        normalized !== 0 &&
        typeof document !== 'undefined' &&
        document.activeElement instanceof HTMLElement &&
        leadOverlayRef.current?.contains(document.activeElement)
      ) {
        sectionRef.current?.focus({ preventScroll: true });
      }
      setActiveIndex(normalized);
      setTextVisible(!userCollapsed);
    },
    [slideCount, userCollapsed]
  );

  const handleToggleText = () => {
    if (textVisible) {
      setUserCollapsed(true);
      setIsTextInteracting(false);
      setTextVisible(false);
    } else {
      setUserCollapsed(false);
      setTextVisible(true);
    }
  };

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
      goToSlide(dx < 0 ? activeIndex + 1 : activeIndex - 1);
    }
  };

  if (slideCount === 0) return null;

  const markFailed = (id: string) => {
    setFailedSlides((prev) => (prev[id] ? prev : { ...prev, [id]: true }));
  };

  const fadeClass = reducedMotion
    ? 'transition-none'
    : 'transition-opacity duration-500 ease-out';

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
      onKeyDown={handleKeyDown}
      className="relative w-full overflow-hidden bg-[#0D1524] focus:outline-none"
    >
      {/* Left & Right Slider Arrows */}
      {slideCount > 1 && (
        <>
          <button
            type="button"
            onClick={() => goToSlide(activeIndex - 1)}
            aria-label="Previous slide"
            className="absolute left-3 sm:left-5 top-[38%] sm:top-1/2 -translate-y-1/2 z-20 inline-flex items-center justify-center w-10 h-10 rounded-full bg-black/30 hover:bg-black/55 text-white transition-colors cursor-pointer"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>

          <button
            type="button"
            onClick={() => goToSlide(activeIndex + 1)}
            aria-label="Next slide"
            className="absolute right-3 sm:right-5 top-[38%] sm:top-1/2 -translate-y-1/2 z-20 inline-flex items-center justify-center w-10 h-10 rounded-full bg-black/30 hover:bg-black/55 text-white transition-colors cursor-pointer"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </>
      )}

      {/* Full-Width Slide Track */}
      <div
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
        className="relative w-full touch-pan-y"
      >
        <div
          style={{ transform: `translate3d(-${activeIndex * 100}%, 0, 0)` }}
          className={`flex w-full items-stretch will-change-transform ${
            reducedMotion
              ? 'transition-none'
              : 'transition-transform duration-700 ease-out'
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
                aria-label={`Slide ${idx + 1} of ${slideCount}`}
                aria-hidden={!isActive}
                className="relative w-full shrink-0 flex flex-col justify-end min-h-[480px] sm:min-h-[560px] lg:min-h-[clamp(500px,calc(100svh-104px),680px)] bg-[#0D1524]"
              >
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
                  <div className="absolute inset-0 bg-[#152033] flex items-center justify-center">
                    {!isLeadSlide && <Users className="w-10 h-10 text-white/60" />}
                  </div>
                )}

                {/* Single simple gradient that fades away completely with the text */}
                <div
                  aria-hidden="true"
                  className={`pointer-events-none absolute inset-0 ${fadeClass} ${
                    textVisible ? 'opacity-100' : 'opacity-0'
                  } ${
                    isLeadSlide
                      ? 'bg-gradient-to-t from-black/80 via-black/45 to-transparent'
                      : 'bg-gradient-to-t from-black/55 via-transparent to-transparent'
                  }`}
                />

                {/* Text Overlay */}
                <div
                  id={`hero-slide-text-${idx}`}
                  aria-hidden={!textVisible}
                  className={`relative z-10 w-full max-w-6xl mx-auto px-4 sm:px-16 xl:px-6 pt-28 pb-12 sm:pb-14 ${fadeClass} ${
                    textVisible ? 'opacity-100' : 'opacity-0 pointer-events-none'
                  }`}
                >
                  <div
                    ref={isLeadSlide ? leadOverlayRef : undefined}
                    onMouseEnter={() => setIsTextInteracting(true)}
                    onMouseLeave={() => setIsTextInteracting(false)}
                    onFocus={() => setIsTextInteracting(true)}
                    onBlur={(e) => {
                      if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
                        setIsTextInteracting(false);
                      }
                    }}
                    className="max-w-xl"
                  >
                    {isLeadSlide ? (
                      renderLeadOverlay?.(isActive && textVisible)
                    ) : (
                      <p className="text-sm sm:text-base font-medium text-white drop-shadow-[0_1px_3px_rgba(0,0,0,0.75)]">
                        {slide.title}
                      </p>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Quiet Toggle (bottom-left) */}
      <button
        type="button"
        onClick={handleToggleText}
        aria-expanded={textVisible}
        aria-controls={`hero-slide-text-${activeIndex}`}
        className="absolute left-4 sm:left-16 xl:left-[max(1.5rem,calc((100%-72rem)/2+1.5rem))] bottom-3.5 z-20 text-xs font-medium text-white/85 hover:text-white underline-offset-4 hover:underline drop-shadow-[0_1px_3px_rgba(0,0,0,0.9)] cursor-pointer"
      >
        {textVisible ? 'Hide text' : 'Show text'}
      </button>

      {/* Simple Slide Dots (bottom-center) */}
      {slideCount > 1 && (
        <div
          role="tablist"
          aria-label="Choose slide"
          className="absolute bottom-1.5 left-1/2 -translate-x-1/2 z-20 flex items-center"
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
                className="w-9 h-9 flex items-center justify-center cursor-pointer group"
              >
                <span
                  aria-hidden="true"
                  className={`w-2 h-2 rounded-full transition-colors drop-shadow-[0_1px_2px_rgba(0,0,0,0.85)] ${
                    isCurrent
                      ? 'bg-white'
                      : 'bg-white/45 group-hover:bg-white/75'
                  }`}
                />
              </button>
            );
          })}
        </div>
      )}
    </section>
  );
}
