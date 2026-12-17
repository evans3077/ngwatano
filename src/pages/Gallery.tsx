import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  Camera,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Film,
  Maximize2,
  User,
  X,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { YouTubeIcon } from '../components/BrandIcons';
import { MobileSectionSubmenu } from '../components/MobileSectionSubmenu';
import { VideoPlayer } from '../components/VideoPlayer';
import { useNgwatanoData } from '../context/NgwatanoDataContext';
import { OFFICIAL_TAGLINE } from '../data/communityLeadership';
import {
  COMMUNITY_PHOTOS,
  COMMUNITY_VIDEOS,
  NGWATANO_YOUTUBE_CHANNEL,
  buildAspirantPhotoGroups,
  flattenAspirantPhotoGroups,
  type CommunityPhotoCategory,
  type CommunityPhotoEntry,
  type CommunityVideoCategory,
} from '../data/communityMedia';
import {
  prefersReducedMotion,
  useHorizontalTabCenter,
  useStickySectionSpy,
} from '../hooks/useScrollEditorial';
import { buildGalleryJsonLd, getSiteOrigin, usePageSeo } from '../utils/seo';

type VideoFilter = 'All' | CommunityVideoCategory;
type PhotoFilter = 'All' | CommunityPhotoCategory;

const VIDEO_FILTERS: VideoFilter[] = ['All', 'Ceremony', 'Leadership', 'Culture'];
const PHOTO_FILTERS: PhotoFilter[] = [
  'All',
  'Aspirants',
  'Group Photos',
  'Ceremony & Identity',
];

export function Gallery() {
  const { database } = useNgwatanoData();
  const [videoFilter, setVideoFilter] = useState<VideoFilter>('All');
  const [photoFilter, setPhotoFilter] = useState<PhotoFilter>('All');
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [isPhotoBarInView, setIsPhotoBarInView] = useState(false);

  const videoTablistRef = useRef<HTMLDivElement | null>(null);
  const photoTablistRef = useRef<HTMLDivElement | null>(null);
  const photoGroupDomRef = useRef<HTMLDivElement | null>(null);
  const photoStickyBarRef = useRef<HTMLDivElement | null>(null);
  const photoAlbumsAnchorRef = useRef<HTMLDivElement | null>(null);
  useHorizontalTabCenter(videoTablistRef, videoFilter);
  useHorizontalTabCenter(photoTablistRef, photoFilter);

  const activeAspirants = useMemo(
    () => database.aspirants.filter((a) => a.endorsedStatus !== 'Archived'),
    [database.aspirants]
  );

  const aspirantPhotoGroups = useMemo(
    () => buildAspirantPhotoGroups(activeAspirants),
    [activeAspirants]
  );

  const aspirantPhotos = useMemo(
    () => flattenAspirantPhotoGroups(aspirantPhotoGroups),
    [aspirantPhotoGroups]
  );

  const allPhotos = useMemo<CommunityPhotoEntry[]>(
    () => [...aspirantPhotos, ...COMMUNITY_PHOTOS],
    [aspirantPhotos]
  );

  const submenuSections = useMemo(
    () => [
      { id: 'videos', label: `Videos (${COMMUNITY_VIDEOS.length})` },
      { id: 'photos', label: `Photos (${allPhotos.length})` },
      { id: 'join', label: 'Join & YouTube' },
    ],
    [allPhotos.length]
  );

  const gallerySpy = useStickySectionSpy(
    submenuSections.length,
    106,
    `${videoFilter}-${photoFilter}-${allPhotos.length}`
  );

  const isContinuousPhotoTube = photoFilter === 'All';

  const photoSpy = useStickySectionSpy(
    isContinuousPhotoTube ? PHOTO_FILTERS.length : 0,
    114,
    `${photoFilter}-${allPhotos.length}-${aspirantPhotoGroups.length}`,
    true
  );

  const bindPhotoGroupRef = (el: HTMLDivElement | null) => {
    photoGroupDomRef.current = el;
    photoSpy.groupRef(el);
  };

  useEffect(() => {
    let rafId = 0;

    const updateVisibility = () => {
      rafId = 0;
      const barEl = photoStickyBarRef.current;
      const groupEl = photoGroupDomRef.current;
      if (!barEl || !groupEl) {
        setIsPhotoBarInView(false);
        return;
      }

      const navClearance = window.innerWidth >= 768 ? 64 : 48;
      const barRect = barEl.getBoundingClientRect();
      const groupRect = groupEl.getBoundingClientRect();
      const inView =
        barRect.top < window.innerHeight &&
        barRect.bottom > 0 &&
        groupRect.bottom > navClearance + 52;

      setIsPhotoBarInView((prev) => (prev === inView ? prev : inView));
    };

    const schedule = () => {
      if (rafId) return;
      rafId = window.requestAnimationFrame(updateVisibility);
    };

    schedule();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule, { passive: true });

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
    };
  }, [photoFilter, allPhotos.length]);

  const handlePhotoSubmenuSelect = (cat: PhotoFilter) => {
    setPhotoFilter(cat);

    const anchor = photoAlbumsAnchorRef.current;
    if (anchor && typeof window !== 'undefined') {
      const clearance = window.innerWidth >= 768 ? 128 : 112;
      const top = anchor.getBoundingClientRect().top + window.scrollY - clearance;
      if (window.scrollY > top + 24 || cat === 'All') {
        window.scrollTo({
          top: Math.max(0, top),
          behavior: prefersReducedMotion() ? 'auto' : 'smooth',
        });
      }
    }
  };

  const origin = getSiteOrigin();

  const galleryJsonLd = useMemo(
    () => buildGalleryJsonLd(origin, COMMUNITY_VIDEOS, allPhotos),
    [origin, allPhotos]
  );

  usePageSeo({
    title: 'Gallery & Videos — NGWATANO (The Kilifi Kamba Community)',
    description:
      `Watch ${COMMUNITY_VIDEOS.length} community recordings from Kilifi Kamba Unity and browse candidate portraits, group gatherings, and the Malindi Spokesperson installation.`,
    path: '/gallery',
    image: '/assets/ceremony/06-oath-of-office.jpg',
    imageAlt:
      'Dr. Titus Mutua Kangangi taking the oath of office beside an advocate in legal robes in Malindi',
    jsonLd: galleryJsonLd,
  });

  const filteredVideos = useMemo(
    () =>
      videoFilter === 'All'
        ? COMMUNITY_VIDEOS
        : COMMUNITY_VIDEOS.filter((v) => v.category === videoFilter),
    [videoFilter]
  );

  const filteredPhotos = useMemo(
    () =>
      photoFilter === 'All'
        ? allPhotos
        : allPhotos.filter((p) => p.category === photoFilter),
    [allPhotos, photoFilter]
  );

  const photoIndexById = useMemo(() => {
    const map = new Map<string, number>();
    filteredPhotos.forEach((p, idx) => map.set(p.id, idx));
    return map;
  }, [filteredPhotos]);

  const groupPhotos = useMemo(
    () =>
      photoFilter === 'All' || photoFilter === 'Group Photos'
        ? COMMUNITY_PHOTOS.filter((p) => p.category === 'Group Photos')
        : [],
    [photoFilter]
  );

  const ceremonyPhotos = useMemo(
    () =>
      photoFilter === 'All' || photoFilter === 'Ceremony & Identity'
        ? COMMUNITY_PHOTOS.filter((p) => p.category === 'Ceremony & Identity')
        : [],
    [photoFilter]
  );

  const landscapeCeremonyPhotos = useMemo(
    () => ceremonyPhotos.filter((p) => p.width > p.height),
    [ceremonyPhotos]
  );

  const portraitIdentityPhotos = useMemo(
    () => ceremonyPhotos.filter((p) => p.height >= p.width),
    [ceremonyPhotos]
  );

  const showAspirantGalleries =
    (photoFilter === 'All' || photoFilter === 'Aspirants') &&
    aspirantPhotoGroups.length > 0;

  const activePhoto =
    lightboxIndex !== null && filteredPhotos[lightboxIndex]
      ? filteredPhotos[lightboxIndex]
      : null;

  useEffect(() => {
    if (lightboxIndex === null) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setLightboxIndex(null);
      } else if (e.key === 'ArrowRight') {
        setLightboxIndex((prev) =>
          prev === null ? null : (prev + 1) % filteredPhotos.length
        );
      } else if (e.key === 'ArrowLeft') {
        setLightboxIndex((prev) =>
          prev === null
            ? null
            : (prev - 1 + filteredPhotos.length) % filteredPhotos.length
        );
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [lightboxIndex, filteredPhotos.length]);

  useEffect(() => {
    setLightboxIndex(null);
  }, [photoFilter]);

  return (
    <div className="bg-[#F8FAFC]">
      {/* 1. Clean Editorial Header Band */}
      <section className="bg-white border-b border-[#CBD5E1]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-6 sm:py-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-center">
            <div className="lg:col-span-6 space-y-3 sm:space-y-4">
              <p className="inline-flex items-center gap-2 text-xs font-semibold tracking-wide text-[#5B3D00]">
                <span
                  aria-hidden="true"
                  className="h-[2px] w-5 bg-[#8E6300] shrink-0"
                />
                <span>{NGWATANO_YOUTUBE_CHANNEL.name} · Official Media</span>
              </p>

              <h1 className="font-display text-3xl sm:text-5xl font-bold tracking-tight text-[#0B111C] leading-[1.1] [text-wrap:balance]">
                Community Gallery &amp; Videos
              </h1>

              <p className="text-sm sm:text-base text-[#1F2735] leading-relaxed max-w-xl">
                Watch recordings from the Kilifi Kamba Unity YouTube channel
                and browse candidate portraits, community meetings, and the
                Malindi Spokesperson installation.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <a
                  href="#videos"
                  className="inline-flex items-center gap-2 px-4 py-2.5 min-h-[44px] rounded-md bg-[#0D1524] text-white text-xs sm:text-sm font-bold hover:bg-[#152033] transition-colors whitespace-nowrap"
                >
                  <Film className="w-4 h-4 text-[#F7D154] shrink-0" />
                  <span>{COMMUNITY_VIDEOS.length} YouTube Videos</span>
                </a>
                <a
                  href="#photos"
                  className="inline-flex items-center gap-2 px-4 py-2.5 min-h-[44px] rounded-md border border-[#0D1524] bg-[#F8FAFC] text-[#0B111C] text-xs sm:text-sm font-semibold hover:bg-[#EEF2F6] transition-colors whitespace-nowrap"
                >
                  <Camera className="w-4 h-4 text-[#0D3456] shrink-0" />
                  <span>{allPhotos.length} Gallery Photos</span>
                </a>
                <a
                  href={NGWATANO_YOUTUBE_CHANNEL.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-3.5 py-2.5 min-h-[44px] rounded-md border border-[#CBD5E1] bg-white text-xs sm:text-sm font-semibold text-[#0D3456] hover:border-[#8E6300] hover:text-[#0B111C] transition-colors whitespace-nowrap"
                >
                  <YouTubeIcon className="w-4 h-4 shrink-0" />
                  <span>{NGWATANO_YOUTUBE_CHANNEL.handle}</span>
                  <ExternalLink className="w-3.5 h-3.5 shrink-0" />
                </a>
              </div>
            </div>

            <div className="lg:col-span-6">
              <VideoPlayer
                video={COMMUNITY_VIDEOS[0]}
                headingAs="h2"
                badgeLabel={COMMUNITY_VIDEOS[0].speakerOrGroup}
              />
            </div>
          </div>
        </div>
      </section>

      <div ref={gallerySpy.groupRef}>
        <MobileSectionSubmenu
          sticky
          fullBleed
          suppressed={isPhotoBarInView}
          surface="cream"
          ariaLabel="Jump to gallery section"
          items={submenuSections}
          activeIndex={gallerySpy.activeIndex}
          subscribeProgress={gallerySpy.subscribeProgress}
          onMeasureTabs={gallerySpy.setTabRanges}
          onSelect={gallerySpy.jumpToSection}
        />

        {/* 2. All Embedded Community YouTube Videos */}
        <section
          id="videos"
          ref={gallerySpy.getItemRef(0)}
          aria-labelledby="videos-heading"
          className="scroll-mt-28 lg:scroll-mt-24 max-w-6xl mx-auto px-4 sm:px-6 py-6 sm:py-14 space-y-5 sm:space-y-7"
        >
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 border-b border-[#CBD5E1] pb-4">
            <div className="space-y-1">
              <p className="text-xs font-semibold text-[#5B3D00]">
                Embedded YouTube Recordings
              </p>
              <h2
                id="videos-heading"
                className="font-display text-2xl sm:text-3xl font-bold text-[#0B111C]"
              >
                Ceremony, Leadership &amp; Cultural Videos
              </h2>
              <p className="text-xs sm:text-sm text-[#1F2735]">
                Tap any video below to play it right inside this page.
              </p>
            </div>

            <div
              ref={videoTablistRef}
              role="tablist"
              aria-label="Filter videos by topic"
              className="flex flex-nowrap items-center justify-between sm:justify-start gap-0.5 sm:gap-1.5 bg-[#EEF2F6] border border-[#5E697B] p-1 rounded-lg w-full lg:w-fit shrink-0 overflow-x-auto no-scrollbar"
            >
              {VIDEO_FILTERS.map((cat) => {
                const count =
                  cat === 'All'
                    ? COMMUNITY_VIDEOS.length
                    : COMMUNITY_VIDEOS.filter((v) => v.category === cat).length;
                const isSelected = videoFilter === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    role="tab"
                    onClick={() => setVideoFilter(cat)}
                    aria-selected={isSelected}
                    className={`px-1.5 min-[380px]:px-2 sm:px-3.5 py-2 min-h-[40px] rounded-md text-[11px] min-[380px]:text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                      isSelected
                        ? 'bg-[#0D1524] text-[#F7D154]'
                        : 'text-[#1F2735] hover:text-[#0B111C] hover:bg-white'
                    }`}
                  >
                    {cat} ({count})
                  </button>
                );
              })}
            </div>
          </div>

          <div
            key={videoFilter}
            className="ngwatano-panel-enter grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6"
          >
            {filteredVideos.map((video) => (
              <VideoPlayer
                key={video.id}
                video={video}
                compact
                headingAs="h3"
                badgeLabel={video.speakerOrGroup}
              />
            ))}
          </div>
        </section>

        {/* 3. Real Community & Per-Aspirant Photography Grid + Accessible Lightbox */}
        <section
          id="photos"
          ref={gallerySpy.getItemRef(1)}
          aria-labelledby="photos-heading"
          className="scroll-mt-28 lg:scroll-mt-24 bg-white border-y border-[#CBD5E1]"
        >
          <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 sm:py-14 space-y-4 sm:space-y-6">
            <div className="space-y-1 border-b border-[#CBD5E1] pb-4">
              <p className="text-xs font-semibold text-[#5B3D00]">
                Photo Archive
              </p>
              <h2
                id="photos-heading"
                className="font-display text-2xl sm:text-3xl font-bold text-[#0B111C]"
              >
                Community &amp; Candidate Photographs
              </h2>
              <p className="text-xs sm:text-sm text-[#1F2735]">
                Organized by candidate, community gatherings, and the Malindi
                installation ceremony. Tap any photo to view full size.
              </p>
            </div>

            <div ref={bindPhotoGroupRef} className="space-y-6 sm:space-y-8">
              <div
                ref={photoStickyBarRef}
                className="sticky top-12 md:top-16 z-30 -mx-4 px-4 sm:-mx-6 sm:px-6 py-1.5 bg-white/98 backdrop-blur-md border-b border-[#CBD5E1] shadow-[0_6px_14px_-10px_rgba(13,21,36,0.18)]"
              >
                <div
                  ref={photoTablistRef}
                  role="tablist"
                  aria-label="Filter photos by album"
                  className="flex flex-nowrap items-center justify-between sm:justify-start gap-0.5 min-[380px]:gap-1 sm:gap-1.5 overflow-x-auto no-scrollbar"
                >
                  {PHOTO_FILTERS.map((cat, idx) => {
                    const count =
                      cat === 'All'
                        ? allPhotos.length
                        : allPhotos.filter((p) => p.category === cat).length;
                    const isSelected = photoFilter === cat;
                    const isInViewSection =
                      isContinuousPhotoTube && photoSpy.activeIndex === idx && idx > 0;
                    const mobileLabel =
                      cat === 'Group Photos'
                        ? 'Group'
                        : cat === 'Ceremony & Identity'
                        ? 'Ceremony'
                        : cat;
                    return (
                      <button
                        key={cat}
                        type="button"
                        role="tab"
                        onClick={() => handlePhotoSubmenuSelect(cat)}
                        aria-selected={isSelected}
                        className={`px-2 min-[380px]:px-2.5 sm:px-3 py-1.5 min-h-[40px] rounded-md text-[11px] min-[380px]:text-xs font-semibold transition-colors whitespace-nowrap shrink-0 border ${
                          isSelected
                            ? 'bg-[#0D1524] border-[#0D1524] text-[#F7D154]'
                            : isInViewSection
                            ? 'bg-[#EEF2F6] border-[#5E697B] text-[#0B111C]'
                            : 'bg-transparent border-transparent text-[#1F2735] hover:text-[#0B111C] hover:bg-[#EEF2F6]'
                        }`}
                      >
                        {mobileLabel === cat ? (
                          <span>
                            {cat} ({count})
                          </span>
                        ) : (
                          <>
                            <span className="sm:hidden">
                              {mobileLabel} ({count})
                            </span>
                            <span className="hidden sm:inline">
                              {cat} ({count})
                            </span>
                          </>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div
                ref={photoAlbumsAnchorRef}
                key={photoFilter}
                className="ngwatano-panel-enter space-y-10"
              >
                {/* Per-Aspirant Individual Albums */}
                {showAspirantGalleries && (
                  <div
                    ref={isContinuousPhotoTube ? photoSpy.getItemRef(1) : undefined}
                    className="space-y-6"
                  >
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <div className="space-y-0.5">
                      <h3 className="font-display text-lg sm:text-xl font-bold text-[#0B111C]">
                        Aspirant Photo Galleries
                      </h3>
                      <p className="text-xs text-[#1F2735]">
                        Official portraits submitted for Kilifi County aspirants.
                      </p>
                    </div>
                    <span className="text-xs font-semibold text-[#5B3D00] tabular-nums">
                      {aspirantPhotoGroups.length}{' '}
                      {aspirantPhotoGroups.length === 1 ? 'aspirant' : 'aspirants'} ·{' '}
                      {aspirantPhotos.length}{' '}
                      {aspirantPhotos.length === 1 ? 'photo' : 'photos'}
                    </span>
                  </div>

                  <div className="space-y-8 sm:space-y-10">
                    {aspirantPhotoGroups.map((group) => (
                      <article
                        key={group.aspirant.id}
                        aria-label={`${group.aspirant.fullName} photo gallery`}
                        className="border-t border-[#CBD5E1] pt-5 sm:pt-6 space-y-4"
                      >
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                          <div className="space-y-0.5">
                            <p className="text-xs font-semibold text-[#5B3D00]">
                              {group.aspirant.seat} · {group.areaLabel}
                            </p>
                            <h4 className="font-display text-lg sm:text-xl font-bold text-[#0B111C]">
                              {group.aspirant.fullName}
                            </h4>
                          </div>

                          <div className="flex items-center gap-3 shrink-0">
                            <span className="font-mono tabular-nums text-xs font-semibold text-[#363F4F]">
                              {group.photos.length}{' '}
                              {group.photos.length === 1 ? 'photo' : 'photos'}
                            </span>
                            <Link
                              to={`/aspirants/${group.aspirant.slug}`}
                              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0D3456] hover:text-[#0B111C] whitespace-nowrap min-h-[36px]"
                            >
                              <span>View Profile</span>
                              <ArrowRight className="w-3.5 h-3.5" />
                            </Link>
                          </div>
                        </div>

                        {group.photos.length === 0 ? (
                          <div className="bg-[#F8FAFC] border border-dashed border-[#CBD5E1] rounded-md p-6 text-center space-y-1.5">
                            <User className="w-8 h-8 text-[#5B3D00] mx-auto" />
                            <p className="text-sm font-medium text-[#0B111C]">
                              No personal photographs uploaded for{' '}
                              {group.aspirant.fullName} yet.
                            </p>
                            <p className="text-xs text-[#363F4F]">
                              Add this aspirant&apos;s own portrait URLs from the Admin panel
                              to display them here.
                            </p>
                          </div>
                        ) : (() => {
                          const albumHasTallPortrait =
                            group.photos.length > 1 &&
                            group.photos.some(
                              (p) => p.height > p.width && p.height / p.width >= 1.3
                            );
                          return (
                          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6 items-start">
                            {group.photos.map((photo, idx) => {
                              const globalIdx = photoIndexById.get(photo.id) ?? 0;
                              const isWebp = photo.src.toLowerCase().endsWith('.webp');
                              const ratioClass =
                                photo.width > photo.height
                                  ? 'aspect-[3/2]'
                                  : albumHasTallPortrait || photo.height / photo.width >= 1.3
                                  ? 'aspect-[3/4]'
                                  : 'aspect-[4/5]';
                              return (
                                <figure
                                  key={photo.id}
                                  className="space-y-2"
                                >
                                  <button
                                    type="button"
                                    onClick={() => setLightboxIndex(globalIdx)}
                                    aria-label={`Open full photograph: ${photo.title}`}
                                    className={`group relative block w-full text-left rounded-md bg-[#EEF2F6] overflow-hidden cursor-pointer ${ratioClass}`}
                                  >
                                    <picture className="block w-full h-full">
                                      {isWebp && (
                                        <source
                                          srcSet={photo.webpSrcSet ?? photo.src}
                                          sizes="(max-width: 639px) calc(100vw - 2rem), (max-width: 1023px) 46vw, 350px"
                                          type="image/webp"
                                        />
                                      )}
                                      <img
                                        src={photo.fallbackSrc}
                                        alt={photo.alt}
                                        width={photo.width}
                                        height={photo.height}
                                        loading="lazy"
                                        decoding="async"
                                        referrerPolicy="no-referrer"
                                        style={{
                                          objectPosition: photo.objectPosition ?? '50% 16%',
                                        }}
                                        className="w-full h-full object-cover transition-transform duration-300 ease-out group-hover:scale-[1.02]"
                                      />
                                    </picture>
                                    <span
                                      aria-hidden="true"
                                      className="absolute right-2.5 bottom-2.5 inline-flex items-center justify-center p-1.5 rounded bg-[#0D1524]/70 text-white opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100 transition-opacity"
                                    >
                                      <Maximize2 className="w-3.5 h-3.5" />
                                    </span>
                                  </button>

                                  <figcaption className="flex items-center justify-between gap-2 text-xs">
                                    <span className="font-semibold text-[#0B111C] truncate">
                                      {group.aspirant.fullName}
                                    </span>
                                    <span className="font-mono tabular-nums text-[#5B3D00] shrink-0">
                                      {idx + 1} / {group.photos.length}
                                    </span>
                                  </figcaption>
                                </figure>
                              );
                            })}
                          </div>
                          );
                        })()}
                      </article>
                    ))}
                  </div>
                </div>
              )}

              {/* Curated Community Group Photographs */}
              {groupPhotos.length > 0 && (
                <div
                  ref={isContinuousPhotoTube ? photoSpy.getItemRef(2) : undefined}
                  className="space-y-4 sm:space-y-5"
                >
                  {photoFilter === 'All' && (
                    <div className="flex items-baseline justify-between gap-2 pt-4 border-t border-[#CBD5E1]">
                      <h3 className="font-display text-lg sm:text-xl font-bold text-[#0B111C]">
                        Community Group Photographs
                      </h3>
                      <span className="text-xs font-semibold text-[#5B3D00] tabular-nums">
                        {groupPhotos.length} photos
                      </span>
                    </div>
                  )}

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8">
                    {groupPhotos.map((photo) => {
                      const globalIdx = photoIndexById.get(photo.id) ?? 0;
                      const isWebp = photo.src.toLowerCase().endsWith('.webp');
                      return (
                        <figure
                          key={photo.id}
                          className="space-y-2.5"
                        >
                          <button
                            type="button"
                            onClick={() => setLightboxIndex(globalIdx)}
                            aria-label={`Open full photograph: ${photo.title}`}
                            className="group relative block w-full text-left rounded-md bg-[#EEF2F6] overflow-hidden aspect-[4/3] cursor-pointer"
                          >
                            <picture className="block w-full h-full">
                              {isWebp && (
                                <source
                                  srcSet={photo.webpSrcSet ?? photo.src}
                                  sizes="(max-width: 767px) calc(100vw - 2rem), 540px"
                                  type="image/webp"
                                />
                              )}
                              <img
                                src={photo.fallbackSrc}
                                alt={photo.alt}
                                width={photo.width}
                                height={photo.height}
                                loading="lazy"
                                decoding="async"
                                referrerPolicy="no-referrer"
                                style={{ objectPosition: photo.objectPosition ?? 'center' }}
                                className="w-full h-full object-cover transition-transform duration-300 ease-out group-hover:scale-[1.02]"
                              />
                            </picture>
                            <span
                              aria-hidden="true"
                              className="absolute right-2.5 bottom-2.5 inline-flex items-center justify-center p-1.5 rounded bg-[#0D1524]/70 text-white opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100 transition-opacity"
                            >
                              <Maximize2 className="w-3.5 h-3.5" />
                            </span>
                          </button>

                          <figcaption className="space-y-0.5">
                            <p className="text-xs font-semibold text-[#5B3D00]">
                              {photo.category}
                            </p>
                            <h4 className="font-display text-base sm:text-lg font-bold text-[#0B111C] leading-snug">
                              {photo.title}
                            </h4>
                            <p className="text-xs sm:text-sm text-[#1F2735] leading-relaxed">
                              {photo.caption}
                            </p>
                          </figcaption>
                        </figure>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Ceremony & Identity Photography */}
              {ceremonyPhotos.length > 0 && (
                <div
                  ref={isContinuousPhotoTube ? photoSpy.getItemRef(3) : undefined}
                  className="space-y-6 sm:space-y-8"
                >
                  {photoFilter === 'All' && (
                    <div className="flex items-baseline justify-between gap-2 pt-4 border-t border-[#CBD5E1]">
                      <div className="space-y-0.5">
                        <h3 className="font-display text-lg sm:text-xl font-bold text-[#0B111C]">
                          Ceremony &amp; Community Identity
                        </h3>
                        <p className="text-xs text-[#1F2735]">
                          Barani Secondary School, Malindi installation ceremony and community items.
                        </p>
                      </div>
                      <span className="text-xs font-semibold text-[#5B3D00] tabular-nums shrink-0">
                        {ceremonyPhotos.length} photos
                      </span>
                    </div>
                  )}

                  {landscapeCeremonyPhotos.length > 0 && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-7">
                      {landscapeCeremonyPhotos.map((photo) => {
                        const globalIdx = photoIndexById.get(photo.id) ?? 0;
                        const isWebp = photo.src.toLowerCase().endsWith('.webp');
                        return (
                          <figure
                            key={photo.id}
                            className="space-y-2.5"
                          >
                            <button
                              type="button"
                              onClick={() => setLightboxIndex(globalIdx)}
                              aria-label={`Open full photograph: ${photo.title}`}
                              className="group relative block w-full text-left rounded-md bg-[#EEF2F6] overflow-hidden aspect-[3/2] cursor-pointer"
                            >
                              <picture className="block w-full h-full">
                                {isWebp && (
                                  <source
                                    srcSet={photo.webpSrcSet ?? photo.src}
                                    sizes="(max-width: 639px) calc(100vw - 2rem), (max-width: 1023px) 46vw, 360px"
                                    type="image/webp"
                                  />
                                )}
                                <img
                                  src={photo.fallbackSrc}
                                  alt={photo.alt}
                                  width={photo.width}
                                  height={photo.height}
                                  loading="lazy"
                                  decoding="async"
                                  referrerPolicy="no-referrer"
                                  style={{ objectPosition: photo.objectPosition ?? 'center' }}
                                  className="w-full h-full object-cover transition-transform duration-300 ease-out group-hover:scale-[1.02]"
                                />
                              </picture>
                              <span
                                aria-hidden="true"
                                className="absolute right-2.5 bottom-2.5 inline-flex items-center justify-center p-1.5 rounded bg-[#0D1524]/70 text-white opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100 transition-opacity"
                              >
                                <Maximize2 className="w-3.5 h-3.5" />
                              </span>
                            </button>

                            <figcaption className="space-y-0.5">
                              <p className="font-mono text-xs font-semibold text-[#5B3D00]">
                                {photo.ceremonyMoment ?? photo.category}
                              </p>
                              <h4 className="font-display text-base font-bold text-[#0B111C] leading-snug">
                                {photo.title}
                              </h4>
                              <p className="text-xs sm:text-sm text-[#1F2735] leading-relaxed">
                                {photo.caption}
                              </p>
                            </figcaption>
                          </figure>
                        );
                      })}
                    </div>
                  )}

                  {portraitIdentityPhotos.length > 0 && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-7">
                      {portraitIdentityPhotos.map((photo) => {
                        const globalIdx = photoIndexById.get(photo.id) ?? 0;
                        const isWebp = photo.src.toLowerCase().endsWith('.webp');
                        return (
                          <figure
                            key={photo.id}
                            className="space-y-2.5"
                          >
                            <button
                              type="button"
                              onClick={() => setLightboxIndex(globalIdx)}
                              aria-label={`Open full photograph: ${photo.title}`}
                              className="group relative block w-full text-left rounded-md bg-[#EEF2F6] overflow-hidden aspect-[4/5] cursor-pointer"
                            >
                              <picture className="block w-full h-full">
                                {isWebp && (
                                  <source
                                    srcSet={photo.webpSrcSet ?? photo.src}
                                    sizes="(max-width: 639px) calc(100vw - 2rem), (max-width: 1023px) 46vw, 360px"
                                    type="image/webp"
                                  />
                                )}
                                <img
                                  src={photo.fallbackSrc}
                                  alt={photo.alt}
                                  width={photo.width}
                                  height={photo.height}
                                  loading="lazy"
                                  decoding="async"
                                  referrerPolicy="no-referrer"
                                  style={{ objectPosition: photo.objectPosition ?? 'center' }}
                                  className={`w-full h-full transition-transform duration-300 ease-out group-hover:scale-[1.02] ${
                                    photo.objectFit === 'contain'
                                      ? 'object-contain p-2'
                                      : 'object-cover'
                                  }`}
                                />
                              </picture>
                              <span
                                aria-hidden="true"
                                className="absolute right-2.5 bottom-2.5 inline-flex items-center justify-center p-1.5 rounded bg-[#0D1524]/70 text-white opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100 transition-opacity"
                              >
                                <Maximize2 className="w-3.5 h-3.5" />
                              </span>
                            </button>

                            <figcaption className="space-y-0.5">
                              <p className="text-xs font-semibold text-[#5B3D00]">
                                {photo.category}
                              </p>
                              <h4 className="font-display text-base font-bold text-[#0B111C] leading-snug">
                                {photo.title}
                              </h4>
                              <p className="text-xs sm:text-sm text-[#1F2735] leading-relaxed">
                                {photo.caption}
                              </p>
                            </figcaption>
                          </figure>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}
              </div>
            </div>
          </div>
        </section>

        {/* 4. Edge-to-Edge Bottom Action Band */}
        <section
          id="join"
          ref={gallerySpy.getItemRef(2)}
          className="scroll-mt-28 lg:scroll-mt-24 bg-[#0D1524] text-white"
        >
          <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 sm:py-12 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1 max-w-xl">
              <p className="text-xs font-semibold tracking-[0.06em] text-[#F7D154]">
                {OFFICIAL_TAGLINE}
              </p>
              <h2 className="font-display text-xl sm:text-2xl font-bold text-white">
                Join your Kilifi ward chapter or subscribe on YouTube
              </h2>
            </div>

            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <Link
                to="/join"
                className="inline-flex items-center justify-center px-5 py-2.5 min-h-[44px] rounded-md bg-[#E2AD24] text-[#0B111C] text-xs sm:text-sm font-bold hover:bg-[#F0C042] transition-colors whitespace-nowrap"
              >
                Join Ngwatano
              </Link>
              <a
                href={NGWATANO_YOUTUBE_CHANNEL.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 px-4 py-2.5 min-h-[44px] rounded-md border border-white/55 text-[#F8FAFC] text-xs sm:text-sm font-semibold hover:bg-white/10 transition-colors whitespace-nowrap"
              >
                <YouTubeIcon className="w-4 h-4 shrink-0" />
                <span>YouTube Channel</span>
                <ExternalLink className="w-3.5 h-3.5 shrink-0" />
              </a>
            </div>
          </div>
        </section>
      </div>

      {/* Accessible Fullscreen Photo Lightbox */}
      {activePhoto && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="lightbox-title"
          className="fixed inset-0 z-50 bg-[#0B111C]/92 flex items-center justify-center p-4 sm:p-6"
          onClick={() => setLightboxIndex(null)}
        >
          <div
            className="bg-white border border-[#CBD5E1] rounded-lg max-w-4xl w-full overflow-hidden shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-3 px-4 py-3 bg-[#0D1524] text-white">
              <div className="min-w-0">
                <p className="text-xs text-[#F7D154] font-semibold">
                  {activePhoto.aspirantSeat
                    ? `${activePhoto.aspirantSeat} · ${activePhoto.aspirantArea}`
                    : activePhoto.category}{' '}
                  · {(lightboxIndex ?? 0) + 1} / {filteredPhotos.length}
                </p>
                <h2
                  id="lightbox-title"
                  className="font-display text-sm sm:text-base font-bold text-white truncate"
                >
                  {activePhoto.title}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setLightboxIndex(null)}
                aria-label="Close photograph viewer"
                className="inline-flex items-center justify-center w-11 h-11 rounded-md border border-white/40 text-white hover:bg-white/15 shrink-0"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="bg-[#0B111C] flex items-center justify-center max-h-[65dvh] overflow-hidden p-2 sm:p-4">
              <picture>
                {activePhoto.src.toLowerCase().endsWith('.webp') && (
                  <source srcSet={activePhoto.src} type="image/webp" />
                )}
                <img
                  src={activePhoto.fallbackSrc}
                  alt={activePhoto.alt}
                  width={activePhoto.width}
                  height={activePhoto.height}
                  referrerPolicy="no-referrer"
                  className="max-h-[60dvh] w-auto h-auto object-contain rounded"
                />
              </picture>
            </div>

            <div className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white border-t border-[#CBD5E1]">
              <div className="space-y-1 min-w-0">
                <p className="text-xs sm:text-sm text-[#1F2735] leading-relaxed">
                  {activePhoto.caption}
                </p>
                {activePhoto.aspirantSlug && (
                  <Link
                    to={`/aspirants/${activePhoto.aspirantSlug}`}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0D3456] hover:text-[#0B111C]"
                  >
                    <span>Open {activePhoto.aspirantName} Profile</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                )}
              </div>

              <div className="flex items-center gap-2 shrink-0 self-end sm:self-auto">
                <button
                  type="button"
                  onClick={() =>
                    setLightboxIndex((prev) =>
                      prev === null
                        ? 0
                        : (prev - 1 + filteredPhotos.length) %
                          filteredPhotos.length
                    )
                  }
                  aria-label="Previous photograph"
                  className="inline-flex items-center justify-center w-11 h-11 rounded-md border border-[#5E697B] text-[#0B111C] hover:bg-[#EEF2F6]"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setLightboxIndex((prev) =>
                      prev === null ? 0 : (prev + 1) % filteredPhotos.length
                    )
                  }
                  aria-label="Next photograph"
                  className="inline-flex items-center justify-center w-11 h-11 rounded-md border border-[#5E697B] text-[#0B111C] hover:bg-[#EEF2F6]"
                >
                  <ChevronRight className="w-5 h-5" />
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
