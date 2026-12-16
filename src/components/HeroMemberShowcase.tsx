import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type KeyboardEvent,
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
  intervalMs?: number;
}

const DEFAULT_INTERVAL_MS = 5600;

export function HeroMemberShowcase({
  slides,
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

  const isPlaying =
    slideCount > 1 && !userPaused && !isHovered && !hasFocusWithin && !reducedMotion;

  useEffect(() => {
    if (!isPlaying) return;
    const timer = window.setTimeout(() => {
      setActiveIndex((prev) => (prev + 1) % slideCount);
    }, intervalMs);
    return () => window.clearTimeout(timer);
  }, [isPlaying, activeIndex, slideCount, intervalMs]);

  const goToSlide = useCallback(
    (index: number) => {
      if (slideCount === 0) return;
      setWarmed(true);
      const normalized = ((index % slideCount) + slideCount) % slideCount;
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
      aria-roledescription="carousel"
      aria-label="Ngwatano organization member gatherings"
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
      className="flex flex-col gap-2.5"
    >
      {/* Clean 4:3 Archival Frame with Smooth Horizontal Slide Track (faces unobstructed) */}
      <div
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
        className="relative rounded-lg overflow-hidden border border-[#CBD5E1] bg-[#EEF2F6] aspect-[4/3] lg:min-h-[340px]"
      >
        <div
          aria-live={userPaused ? 'polite' : 'off'}
          style={{
            transform: `translate3d(-${activeIndex * 100}%, 0, 0)`,
          }}
          className={`flex w-full h-full will-change-transform ${
            reducedMotion
              ? 'transition-none'
              : 'transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)]'
          }`}
        >
          {slides.map((slide, idx) => {
            const isFirst = idx === 0;
            const hasFailed = Boolean(failedSlides[slide.id]);
            return (
              <figure
                key={slide.id}
                aria-hidden={idx !== activeIndex}
                className="relative w-full h-full shrink-0"
              >
                {!hasFailed ? (
                  <picture className="block w-full h-full">
                    <source
                      srcSet={slide.webpSrcSet ?? slide.src}
                      sizes="(max-width: 639px) calc(100vw - 2rem), (max-width: 1023px) calc(100vw - 3rem), 540px"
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
                      style={{
                        objectPosition: slide.objectPosition ?? '50% 30%',
                      }}
                      className="w-full h-full object-cover select-none"
                    />
                  </picture>
                ) : (
                  <div className="w-full h-full bg-[#152033] text-[#E2E8F0] flex flex-col items-center justify-center p-6 text-center gap-2">
                    <Users className="w-9 h-9 text-[#F7D154]" />
                    <p className="font-display text-base font-bold text-white">
                      {slide.title}
                    </p>
                    <p className="text-xs text-[#E2E8F0] max-w-sm">
                      {slide.caption}
                    </p>
                  </div>
                )}
              </figure>
            );
          })}
        </div>
      </div>

      {/* Segmented Slide Progress Rail */}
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
            return (
              <button
                key={slide.id}
                type="button"
                role="tab"
                aria-selected={isCurrent}
                aria-label={`Photo ${idx + 1} of ${slideCount}: ${slide.title}`}
                onClick={() => goToSlide(idx)}
                className="group py-1.5 focus-visible:rounded-sm cursor-pointer"
              >
                <span className="relative block h-[3px] w-full overflow-hidden rounded-full bg-[#E2E8F0]">
                  {isCompleted && (
                    <span className="absolute inset-0 bg-[#0D1524]" />
                  )}
                  {isCurrent && isPlaying && (
                    <span
                      key={`fill-${activeIndex}`}
                      style={{ animationDuration: `${intervalMs}ms` }}
                      className="ngwatano-slide-progress absolute inset-0 bg-[#8E6300]"
                    />
                  )}
                  {isCurrent && !isPlaying && (
                    <span className="absolute inset-0 bg-[#0D1524]" />
                  )}
                  {!isCurrent && !isCompleted && (
                    <span className="absolute inset-0 bg-[#8E6300]/0 group-hover:bg-[#8E6300]/35 transition-colors" />
                  )}
                </span>
              </button>
            );
          })}
        </div>
      )}

      {/* Full-Width Editorial Caption Plate (zero ellipsis truncation) */}
      <div className="space-y-0.5 pt-0.5">
        <p className="text-sm font-semibold text-[#0B111C] leading-snug">
          {currentSlide.title}
        </p>
        <p className="text-xs text-[#363F4F] leading-snug">
          Ngwatano Chapter Leaders, Women Representatives &amp; Elders
        </p>
      </div>

      {/* Architectural Controls & Gallery Link Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#E2E8F0]">
        {slideCount > 1 ? (
          <div className="flex items-center gap-1.5">
            <span className="font-mono tabular-nums text-xs font-semibold text-[#363F4F] pr-1">
              {String(activeIndex + 1).padStart(2, '0')} /{' '}
              {String(slideCount).padStart(2, '0')}
            </span>

            <button
              type="button"
              onClick={() => setUserPaused((p) => !p)}
              aria-label={
                userPaused
                  ? 'Resume member slideshow'
                  : 'Pause member slideshow'
              }
              aria-pressed={userPaused}
              className="inline-flex items-center justify-center w-10 h-10 rounded-md border border-[#CBD5E1] bg-[#F8FAFC] text-[#0B111C] hover:border-[#8E6300] hover:bg-[#EEF2F6] transition-colors cursor-pointer"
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
              aria-label="Previous organization photo"
              className="inline-flex items-center justify-center w-10 h-10 rounded-md border border-[#CBD5E1] bg-[#F8FAFC] text-[#0B111C] hover:border-[#8E6300] hover:bg-[#EEF2F6] transition-colors cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={handleNext}
              aria-label="Next organization photo"
              className="inline-flex items-center justify-center w-10 h-10 rounded-md border border-[#CBD5E1] bg-[#F8FAFC] text-[#0B111C] hover:border-[#8E6300] hover:bg-[#EEF2F6] transition-colors cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        ) : (
          <span className="text-xs font-semibold text-[#5B3D00]">
            Official Organization Archive
          </span>
        )}

        <Link
          to="/gallery"
          className="inline-flex items-center gap-1 min-h-[40px] px-1 text-xs font-semibold text-[#0D3456] hover:text-[#0B111C] whitespace-nowrap shrink-0"
        >
          <span>Full gallery</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>
    </section>
  );
}
