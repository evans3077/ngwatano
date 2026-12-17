import { useEffect, useMemo, useRef, useState, type FormEvent, type ReactNode } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  MapPin,
  MessageSquarePlus,
  Send,
  User,
  X,
} from 'lucide-react';
import { buildWhatsAppShareUrl } from '../components/AspirantCard';
import {
  FacebookIcon,
  ShareIcon,
  WhatsAppIcon,
  YouTubeIcon,
} from '../components/BrandIcons';
import { CommunityEndorsementFeed } from '../components/CommunityEndorsementFeed';
import { MobileSectionSubmenu } from '../components/MobileSectionSubmenu';
import { PolicyAlignmentMatrix } from '../components/PolicyAlignmentMatrix';
import { VideoPlayer } from '../components/VideoPlayer';
import { useNgwatanoData } from '../context/NgwatanoDataContext';
import {
  FEATURED_COMMUNITY_VIDEO,
  NGWATANO_YOUTUBE_CHANNEL,
  getAspirantImages,
  resolveAspirantVideos,
  resolveOptimizedMediaSrc,
} from '../data/communityMedia';
import { getAllWards } from '../data/kilifiGeography';
import {
  useRevealOnce,
  useSplitScrollProgress,
  useStickySectionSpy,
} from '../hooks/useScrollEditorial';
import { hasDistinctHomeRoots } from '../utils/areaNavigation';
import { buildFacebookShareUrl } from '../utils/videoUtils';
import {
  buildAspirantJsonLd,
  getSiteOrigin,
  usePageSeo,
} from '../utils/seo';

const PROFILE_CHAPTERS = [
  { id: 'biography', label: 'About' },
  { id: 'priorities', label: 'Main Goals' },
  { id: 'matrix', label: '5 Promises' },
  { id: 'endorsements', label: 'Support' },
  { id: 'videos', label: 'Videos' },
] as const;

const MOBILE_DETAIL_TABS = [
  { id: 'biography', label: 'About' },
  { id: 'priorities', label: 'Goals' },
  { id: 'matrix', label: 'Promises' },
  { id: 'endorsements', label: 'Support' },
  { id: 'videos', label: 'Videos' },
  { id: 'desk', label: 'Message' },
] as const;

function ChapterReveal({
  children,
  threshold = 0.08,
}: {
  children: (visible: boolean) => ReactNode;
  threshold?: number;
}) {
  const revealRef = useRef<HTMLDivElement | null>(null);
  const isVisible = useRevealOnce(revealRef, threshold);
  return (
    <div
      ref={revealRef}
      data-visible={isVisible}
      className="ngwatano-reveal"
    >
      {children(isVisible)}
    </div>
  );
}

export function AspirantDetail() {
  const { slug } = useParams<{ slug: string }>();
  const {
    database,
    coSignedIds,
    submitPublicInquiry,
    toggleCoSign,
  } = useNgwatanoData();

  const aspirant = useMemo(
    () => (slug ? database.aspirants.find((a) => a.slug === slug) : undefined),
    [database.aspirants, slug]
  );

  const seoOrigin = getSiteOrigin();
  const seoAreaLabel = aspirant
    ? aspirant.ward
      ? `${aspirant.ward} Ward, ${aspirant.constituency}`
      : aspirant.constituency
    : '';
  const seoPortraitRaw = aspirant ? getAspirantImages(aspirant)[0] ?? '' : '';
  const seoPortraitFallback = seoPortraitRaw
    ? resolveOptimizedMediaSrc(seoPortraitRaw).fallbackSrc
    : undefined;
  const aspirantJsonLd = useMemo(
    () =>
      aspirant
        ? buildAspirantJsonLd(seoOrigin, aspirant, seoPortraitFallback)
        : undefined,
    [seoOrigin, aspirant, seoPortraitFallback]
  );

  usePageSeo(
    aspirant
      ? {
          title: `${aspirant.fullName} — ${aspirant.seat} | NGWATANO Kilifi`,
          description: `${aspirant.fullName}, ${aspirant.seat} aspirant (${seoAreaLabel}) on NGWATANO — ${aspirant.tagline}`.slice(
            0,
            160
          ),
          path: `/aspirants/${aspirant.slug}`,
          image: seoPortraitFallback,
          imageAlt: `${aspirant.fullName} — ${aspirant.seat} (${seoAreaLabel})`,
          ogType: 'profile',
          robots: 'index, follow',
          jsonLd: aspirantJsonLd,
        }
      : {
          title: 'Candidate Profile Not Found — NGWATANO',
          description:
            'This candidate profile could not be found in the NGWATANO Kilifi Kamba Community directory.',
          path: slug ? `/aspirants/${slug}` : '/aspirants',
          robots: 'noindex, nofollow',
        }
  );

  const allContenders = useMemo(() => {
    if (!aspirant) return [];
    return database.aspirants.filter(
      (a) => a.endorsedStatus !== 'Archived' && a.id !== aspirant.id
    );
  }, [aspirant, database.aspirants]);

  const sameSeatContenders = useMemo(() => {
    if (!aspirant) return [];
    return allContenders.filter((a) => a.seat === aspirant.seat);
  }, [allContenders, aspirant]);

  const inquiries = database.inquiries;

  const [imageError, setImageError] = useState(false);
  const [activePortraitIdx, setActivePortraitIdx] = useState(0);
  const [portraitLightboxOpen, setPortraitLightboxOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const [activeVideoIdx, setActiveVideoIdx] = useState(0);
  const [submittingInquiry, setSubmittingInquiry] = useState(false);

  // Inquiry / Endorsement form state
  const [inquiryType, setInquiryType] = useState<'Question' | 'Endorsement Note'>(
    'Question'
  );
  const [senderName, setSenderName] = useState('');
  const [senderRole, setSenderRole] = useState('');
  const [senderPhone, setSenderPhone] = useState('');
  const [senderEmail, setSenderEmail] = useState('');
  const [senderWard, setSenderWard] = useState('');
  const [question, setQuestion] = useState('');
  const [websiteHoneypot, setWebsiteHoneypot] = useState('');
  const [deskTopicHint, setDeskTopicHint] = useState('');
  const [deskHighlight, setDeskHighlight] = useState(false);
  const [formError, setFormError] = useState('');
  const [submittedType, setSubmittedType] = useState<
    'Question' | 'Endorsement Note' | null
  >(null);

  const heroPortraitRef = useRef<HTMLDivElement | null>(null);
  const heroPortraitVisible = useRevealOnce(heroPortraitRef, 0.08);
  const chapterScroll = useSplitScrollProgress(
    PROFILE_CHAPTERS.length,
    aspirant?.id
  );
  const mobileSpy = useStickySectionSpy(
    MOBILE_DETAIL_TABS.length,
    106,
    aspirant?.id
  );

  const deskCardRef = useRef<HTMLDivElement | null>(null);
  const nameInputRef = useRef<HTMLInputElement | null>(null);
  const questionInputRef = useRef<HTMLTextAreaElement | null>(null);

  const chapterRefCache = useRef<Map<number, (el: HTMLElement | null) => void>>(
    new Map()
  );
  const bindChapterRef = (idx: number) => {
    let cb = chapterRefCache.current.get(idx);
    if (!cb) {
      cb = (el: HTMLElement | null) => {
        if (idx < PROFILE_CHAPTERS.length) {
          chapterScroll.itemRefs.current[idx] = el;
        }
        mobileSpy.getItemRef(idx)(el);
      };
      chapterRefCache.current.set(idx, cb);
    }
    return cb;
  };

  const { setActiveIndex: resetMobileSpyIndex } = mobileSpy;

  useEffect(() => {
    setImageError(false);
    setSubmittedType(null);
    setFormError('');
    setDeskTopicHint('');
    setActiveVideoIdx(0);
    setActivePortraitIdx(0);
    setPortraitLightboxOpen(false);
    resetMobileSpyIndex(0);
  }, [slug, resetMobileSpyIndex]);

  useEffect(() => {
    if (!portraitLightboxOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setPortraitLightboxOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [portraitLightboxOpen]);

  const handleShareProfile = async () => {
    const shareUrl = window.location.href;
    if (aspirant && typeof navigator !== 'undefined' && navigator.share) {
      try {
        await navigator.share({
          title: `${aspirant.fullName} — ${aspirant.seat}`,
          text: aspirant.tagline,
          url: shareUrl,
        });
        return;
      } catch (err) {
        if (err instanceof Error && err.name === 'AbortError') return;
      }
    }
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  const handleToggleCoSign = async (inquiryId: string) => {
    try {
      await toggleCoSign(inquiryId);
    } catch {
      setFormError('Could not update support vote right now. Please try again.');
    }
  };

  const pulseDeskCard = () => {
    setDeskHighlight(false);
    window.requestAnimationFrame(() => setDeskHighlight(true));
    window.setTimeout(() => setDeskHighlight(false), 1150);
  };

  const handleHeroChapterJump = (chapterIdx: number) => {
    if (window.innerWidth < 1024) {
      mobileSpy.jumpToSection(chapterIdx);
    } else {
      chapterScroll.scrollToStep(chapterIdx);
    }
  };

  const scrollToDeskAndFocus = (focusTarget: 'name' | 'question') => {
    pulseDeskCard();
    if (window.innerWidth < 1024) {
      mobileSpy.jumpToSection(5);
      window.setTimeout(() => {
        if (focusTarget === 'name') {
          nameInputRef.current?.focus({ preventScroll: true });
        } else {
          questionInputRef.current?.focus({ preventScroll: true });
        }
      }, 420);
      return;
    }
    window.setTimeout(() => {
      if (focusTarget === 'name') {
        nameInputRef.current?.focus();
      } else {
        questionInputRef.current?.focus();
      }
    }, 180);
  };

  const handleStartEndorsement = () => {
    setInquiryType('Endorsement Note');
    setSubmittedType(null);
    setFormError('');
    setDeskTopicHint('');
    scrollToDeskAndFocus('name');
  };

  const handleAskAboutTopic = (topicTitle: string) => {
    setInquiryType('Question');
    setSubmittedType(null);
    setFormError('');
    setDeskTopicHint(topicTitle);
    setQuestion((prev) =>
      prev.trim() && !prev.startsWith('Regarding ')
        ? prev
        : `Regarding ${topicTitle}: `
    );
    scrollToDeskAndFocus('question');
  };

  const handleInquirySubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!aspirant || submittingInquiry) return;

    if (!senderName.trim() || !senderWard.trim() || !question.trim()) {
      setFormError('Please provide your name, Kilifi ward, and message.');
      return;
    }

    if (!senderPhone.trim() && !senderEmail.trim()) {
      setFormError('Please enter either a Phone/WhatsApp number or an Email address.');
      return;
    }

    setFormError('');
    setSubmittingInquiry(true);
    try {
      await submitPublicInquiry(
        {
          aspirantId: aspirant.id,
          aspirantName: aspirant.fullName,
          inquiryType,
          senderName: senderName.trim(),
          senderRole:
            inquiryType === 'Endorsement Note' && senderRole.trim()
              ? senderRole.trim()
              : undefined,
          senderPhone: senderPhone.trim() || 'Not provided',
          senderEmail: senderEmail.trim() || undefined,
          senderWard: senderWard.trim(),
          question: question.trim(),
        },
        websiteHoneypot
      );

      setSenderName('');
      setSenderRole('');
      setSenderPhone('');
      setSenderEmail('');
      setSenderWard('');
      setQuestion('');
      setWebsiteHoneypot('');
      setDeskTopicHint('');
      setSubmittedType(inquiryType);
    } catch (err) {
      setFormError(
        err instanceof Error && err.message
          ? err.message
          : 'Could not send your message right now. Please try again.'
      );
    } finally {
      setSubmittingInquiry(false);
    }
  };

  if (!aspirant) {
    return (
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-14 text-center space-y-4">
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#0B111C]">
          Candidate Profile Not Found
        </h1>
        <p className="text-sm text-[#1F2735]">
          This profile may have been updated or removed from the candidate list.
        </p>
        <Link
          to="/aspirants"
          className="inline-flex items-center gap-2 px-4 py-2.5 min-h-[44px] rounded-lg bg-[#0D1524] text-[#F7D154] text-sm font-semibold hover:bg-[#152033] transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Aspirants</span>
        </Link>
      </div>
    );
  }

  const locationLabel = aspirant.ward
    ? `${aspirant.ward} Ward, ${aspirant.constituency}`
    : aspirant.constituency;
  const showHomeRoots = hasDistinctHomeRoots(
    aspirant.constituency,
    aspirant.ward,
    aspirant.homeRoots
  );

  const backToDirectoryHref =
    aspirant.constituency !== 'Countywide'
      ? `/aspirants?seat=${encodeURIComponent(
          aspirant.seat
        )}&constituency=${encodeURIComponent(aspirant.constituency)}`
      : `/aspirants?seat=${encodeURIComponent(aspirant.seat)}`;

  const allWards = getAllWards();
  const showDecisionStatus =
    aspirant.endorsedStatus === 'Official Flagbearer' ||
    aspirant.endorsedStatus === 'Endorsed';

  const endorsementCount = inquiries.filter(
    (i) => i.aspirantId === aspirant.id && i.inquiryType === 'Endorsement Note'
  ).length;

  const resolvedVideos = resolveAspirantVideos(
    aspirant.slug,
    aspirant.seat,
    aspirant.videos
  );
  const safeVideoIdx =
    resolvedVideos.length > 0
      ? Math.min(activeVideoIdx, resolvedVideos.length - 1)
      : 0;
  const activeVideo = resolvedVideos[safeVideoIdx];

  const portraitGallery = getAspirantImages(aspirant);
  const safePortraitIdx =
    portraitGallery.length > 0
      ? Math.min(activePortraitIdx, portraitGallery.length - 1)
      : 0;
  const activePortraitUrl = portraitGallery[safePortraitIdx] ?? '';
  const activePortraitAsset = activePortraitUrl
    ? resolveOptimizedMediaSrc(activePortraitUrl)
    : null;
  const isLandscapePortrait = Boolean(
    activePortraitAsset &&
      activePortraitAsset.width &&
      activePortraitAsset.height &&
      activePortraitAsset.width > activePortraitAsset.height
  );
  const isTallPortrait = Boolean(
    activePortraitAsset &&
      activePortraitAsset.width &&
      activePortraitAsset.height &&
      activePortraitAsset.height / activePortraitAsset.width >= 1.3
  );
  const portraitAspectClass = isLandscapePortrait
    ? 'aspect-[3/2] w-full'
    : isTallPortrait
    ? 'aspect-[3/4] w-full max-w-[340px] mx-auto md:max-w-none'
    : 'aspect-[4/5] w-full max-w-[340px] mx-auto md:max-w-none';
  const bioParagraphs = aspirant.bio
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean);

  return (
    <div className="bg-[#F8FAFC]">
      {/* Daylight Broadsheet Profile Hero */}
      <section className="bg-white border-b border-[#CBD5E1]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-3.5 lg:py-9 space-y-3 lg:space-y-6">
          {/* Breadcrumb & Back Navigation */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <nav
              aria-label="Breadcrumb"
              className="hidden sm:flex flex-wrap items-center gap-1.5 text-xs text-[#363F4F]"
            >
              <Link to="/aspirants" className="hover:text-[#0D3456] transition-colors">
                Aspirants
              </Link>
              <ChevronRight className="w-3.5 h-3.5 text-[#5E697B]" />
              <Link
                to={`/aspirants?seat=${encodeURIComponent(aspirant.seat)}`}
                className="hover:text-[#0D3456] transition-colors"
              >
                {aspirant.seat}
              </Link>
              {aspirant.constituency !== 'Countywide' && (
                <>
                  <ChevronRight className="w-3.5 h-3.5 text-[#5E697B]" />
                  <Link
                    to={`/aspirants?constituency=${encodeURIComponent(
                      aspirant.constituency
                    )}`}
                    className="hover:text-[#0D3456] transition-colors"
                  >
                    {aspirant.constituency}
                  </Link>
                </>
              )}
              <ChevronRight className="w-3.5 h-3.5 text-[#5E697B]" />
              <span className="text-[#0B111C] font-semibold">{aspirant.fullName}</span>
            </nav>

            <Link
              to={backToDirectoryHref}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0D3456] hover:text-[#0B111C] hover:underline min-h-[34px]"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to {aspirant.seat}</span>
            </Link>
          </div>

          {/* Mobile Full-Width Portrait + Header (<md) & Editorial Split (>=md) */}
          <div className="flex flex-col md:grid md:grid-cols-12 gap-4 md:gap-7 lg:gap-9 md:items-start">
            {/* Mobile Featured Portrait & Switcher */}
            <div className="md:hidden space-y-2.5">
              <div
                className={`${portraitAspectClass} rounded-md overflow-hidden bg-[#EEF2F6]`}
                style={{ viewTransitionName: `aspirant-portrait-${aspirant.id}-mobile` }}
              >
                {!imageError && activePortraitAsset ? (
                  <button
                    type="button"
                    onClick={() => setPortraitLightboxOpen(true)}
                    aria-label={`View full portrait of ${aspirant.fullName}`}
                    className="w-full h-full block cursor-zoom-in focus-visible:outline-2 focus-visible:outline-[#8E6300]"
                  >
                    <picture className="block w-full h-full">
                      {activePortraitAsset.webpSrc && (
                        <source
                          srcSet={activePortraitAsset.webpSrcSet ?? activePortraitAsset.webpSrc}
                          sizes="(max-width: 639px) calc(100vw - 2rem), 480px"
                          type="image/webp"
                        />
                      )}
                      <img
                        src={activePortraitAsset.fallbackSrc}
                        alt={`${aspirant.fullName} portrait ${safePortraitIdx + 1}`}
                        width={activePortraitAsset.width}
                        height={activePortraitAsset.height}
                        referrerPolicy="no-referrer"
                        decoding="async"
                        onError={() => setImageError(true)}
                        style={{
                          objectPosition:
                            activePortraitAsset.objectPosition ?? '50% 10%',
                        }}
                        className="w-full h-full object-cover"
                      />
                    </picture>
                  </button>
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center p-4 text-center">
                    <User className="w-10 h-10 text-[#5B3D00]" />
                  </div>
                )}
              </div>

              {portraitGallery.length > 1 && (
                <div className="flex items-center gap-2">
                  {portraitGallery.map((imgUrl, idx) => {
                    const selected = idx === safePortraitIdx;
                    const thumbAsset = resolveOptimizedMediaSrc(imgUrl);
                    return (
                      <button
                        key={imgUrl}
                        type="button"
                        onClick={() => {
                          setImageError(false);
                          setActivePortraitIdx(idx);
                        }}
                        aria-label={`View portrait ${idx + 1} of ${portraitGallery.length}`}
                        aria-pressed={selected}
                        className={`w-14 h-16 rounded-md overflow-hidden bg-[#EEF2F6] shrink-0 transition-[border-color,opacity] ${
                          selected
                            ? 'border-2 border-[#8E6300] opacity-100'
                            : 'border border-[#CBD5E1] opacity-80 hover:opacity-100'
                        }`}
                      >
                        <picture className="block w-full h-full">
                          {thumbAsset.webpSrc && (
                            <source
                              srcSet={thumbAsset.webpSrcSet ?? thumbAsset.webpSrc}
                              sizes="56px"
                              type="image/webp"
                            />
                          )}
                          <img
                            src={thumbAsset.fallbackSrc}
                            alt=""
                            width={thumbAsset.width}
                            height={thumbAsset.height}
                            style={{
                              objectPosition: thumbAsset.objectPosition ?? '50% 10%',
                            }}
                            className="w-full h-full object-cover"
                          />
                        </picture>
                      </button>
                    );
                  })}
                  <span className="font-mono tabular-nums text-xs text-[#363F4F] ml-1 whitespace-nowrap shrink-0">
                    {safePortraitIdx + 1} / {portraitGallery.length}
                  </span>
                </div>
              )}
            </div>

            {/* Tablet & Desktop Portrait + Optional Gallery Switcher */}
            <div className="hidden md:flex md:flex-col md:col-span-5 gap-2.5">
              <div
                ref={heroPortraitRef}
                className={`${portraitAspectClass} rounded-md overflow-hidden bg-[#EEF2F6]`}
                style={{ viewTransitionName: `aspirant-portrait-${aspirant.id}` }}
              >
                {!imageError && activePortraitAsset ? (
                  <button
                    type="button"
                    onClick={() => setPortraitLightboxOpen(true)}
                    aria-label={`View full portrait of ${aspirant.fullName}`}
                    className="w-full h-full block cursor-zoom-in focus-visible:outline-2 focus-visible:outline-[#8E6300]"
                  >
                    <picture className="block w-full h-full">
                      {activePortraitAsset.webpSrc && (
                        <source
                          srcSet={activePortraitAsset.webpSrcSet ?? activePortraitAsset.webpSrc}
                          sizes="(max-width: 1023px) 42vw, 460px"
                          type="image/webp"
                        />
                      )}
                      <img
                        src={activePortraitAsset.fallbackSrc}
                        alt={`${aspirant.fullName} portrait ${safePortraitIdx + 1}`}
                        width={activePortraitAsset.width}
                        height={activePortraitAsset.height}
                        referrerPolicy="no-referrer"
                        decoding="async"
                        data-visible={heroPortraitVisible}
                        onError={() => setImageError(true)}
                        style={{
                          objectPosition:
                            activePortraitAsset.objectPosition ?? '50% 10%',
                        }}
                        className="ngwatano-media-settle w-full h-full object-cover"
                      />
                    </picture>
                  </button>
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center p-8 text-center">
                    <User className="w-12 h-12 text-[#5B3D00] mb-3" />
                    <span className="text-base font-semibold text-[#0B111C]">
                      {aspirant.fullName}
                    </span>
                  </div>
                )}
              </div>

              {portraitGallery.length > 1 && (
                <div className="flex items-center gap-2">
                  {portraitGallery.map((imgUrl, idx) => {
                    const selected = idx === safePortraitIdx;
                    const thumbAsset = resolveOptimizedMediaSrc(imgUrl);
                    return (
                      <button
                        key={imgUrl}
                        type="button"
                        onClick={() => {
                          setImageError(false);
                          setActivePortraitIdx(idx);
                        }}
                        aria-label={`View portrait ${idx + 1} of ${portraitGallery.length}`}
                        aria-pressed={selected}
                        className={`w-[72px] h-[88px] lg:w-20 lg:h-24 rounded-md overflow-hidden bg-[#EEF2F6] shrink-0 transition-[border-color,opacity] ${
                          selected
                            ? 'border-2 border-[#8E6300] opacity-100'
                            : 'border border-[#CBD5E1] opacity-80 hover:opacity-100'
                        }`}
                      >
                        <picture className="block w-full h-full">
                          {thumbAsset.webpSrc && (
                            <source
                              srcSet={thumbAsset.webpSrcSet ?? thumbAsset.webpSrc}
                              sizes="80px"
                              type="image/webp"
                            />
                          )}
                          <img
                            src={thumbAsset.fallbackSrc}
                            alt=""
                            width={thumbAsset.width}
                            height={thumbAsset.height}
                            style={{
                              objectPosition: thumbAsset.objectPosition ?? '50% 10%',
                            }}
                            className="w-full h-full object-cover"
                          />
                        </picture>
                      </button>
                    );
                  })}
                  <span className="font-mono tabular-nums text-xs text-[#363F4F] ml-1 whitespace-nowrap shrink-0">
                    {safePortraitIdx + 1} / {portraitGallery.length}
                  </span>
                </div>
              )}
            </div>

            <div className="md:col-span-7 flex flex-col justify-between space-y-2.5 md:space-y-5">
              <div className="ngwatano-panel-enter space-y-1.5 md:space-y-3.5">
                {(showDecisionStatus || aspirant.partyOrCoalition) && (
                  <div className="flex flex-wrap items-center gap-1.5 md:gap-2 text-xs md:text-sm">
                    {showDecisionStatus && (
                      <>
                        <span className="font-semibold text-[#5B3D00]">
                          {aspirant.endorsedStatus}
                        </span>
                        {aspirant.partyOrCoalition && (
                          <span aria-hidden="true" className="text-[#5E697B]">
                            ·
                          </span>
                        )}
                      </>
                    )}
                    {aspirant.partyOrCoalition && (
                      <span className="font-medium text-[#1F2735]">
                        {aspirant.partyOrCoalition}
                      </span>
                    )}
                  </div>
                )}

                <h1 className="font-display text-2xl md:text-4xl font-bold text-[#0B111C] leading-tight [text-wrap:balance]">
                  {aspirant.fullName}
                </h1>

                <div className="flex flex-wrap items-center gap-x-1.5 md:gap-2 gap-y-0.5 text-xs md:text-sm font-medium text-[#1F2735]">
                  <span>{aspirant.seat}</span>
                  <span aria-hidden="true" className="text-[#5E697B]">
                    ·
                  </span>
                  <span className="inline-flex items-center gap-1 md:gap-1.5">
                    <MapPin className="w-3 h-3 md:w-4 md:h-4 text-[#5B3D00] shrink-0" />
                    <span className="md:hidden">
                      {showHomeRoots && aspirant.homeRoots
                        ? `${locationLabel} · ${aspirant.homeRoots}`
                        : locationLabel}
                    </span>
                    <span className="hidden md:inline">{locationLabel}</span>
                  </span>
                </div>
              </div>

              <p className="text-xs sm:text-lg text-[#1F2735] leading-relaxed max-w-2xl">
                &ldquo;{aspirant.tagline}&rdquo;
              </p>

              <div className="flex flex-wrap items-center gap-2 sm:gap-2.5 pt-0.5">
                <a
                  href={buildWhatsAppShareUrl(aspirant)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-1.5 sm:gap-2 px-3 sm:px-4 py-2 min-h-[40px] sm:min-h-[44px] rounded-lg bg-[#0D1524] text-white text-xs sm:text-sm font-bold hover:bg-[#152033] transition-[background-color,transform] duration-150 active:scale-[0.98] whitespace-nowrap"
                >
                  <WhatsAppIcon className="w-4 h-4 text-[#F7D154]" />
                  <span className="sm:hidden">WhatsApp</span>
                  <span className="hidden sm:inline">Share on WhatsApp</span>
                </a>

                <a
                  href={buildFacebookShareUrl(
                    typeof window !== 'undefined' ? window.location.href : ''
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`Share ${aspirant.fullName} on Facebook`}
                  className="inline-flex items-center justify-center gap-1.5 px-3 sm:px-4 py-2 min-h-[40px] sm:min-h-[44px] rounded-lg border border-[#0D1524] bg-[#F8FAFC] text-[#0B111C] text-xs sm:text-sm font-semibold hover:bg-[#EEF2F6] transition-[background-color,transform] duration-150 active:scale-[0.98] whitespace-nowrap"
                >
                  <FacebookIcon className="w-4 h-4" />
                  <span>Facebook</span>
                </a>

                <button
                  type="button"
                  onClick={handleShareProfile}
                  className="inline-flex items-center justify-center gap-1.5 px-3 sm:px-4 py-2 min-h-[40px] sm:min-h-[44px] rounded-lg border border-[#0D1524] bg-[#F8FAFC] text-[#0B111C] text-xs sm:text-sm font-semibold hover:bg-[#EEF2F6] transition-[background-color,transform] duration-150 active:scale-[0.98] whitespace-nowrap"
                >
                  {copied ? (
                    <>
                      <Check className="w-4 h-4 text-[#5B3D00]" />
                      <span>Link Copied</span>
                    </>
                  ) : (
                    <>
                      <ShareIcon className="w-4 h-4" />
                      <span>Share</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>

          {/* Civic Record Strip */}
          <dl className="grid grid-cols-2 sm:grid-cols-4 border-t border-[#CBD5E1] pt-2.5 sm:pt-5 gap-x-4 sm:gap-x-6 gap-y-2 sm:gap-y-4 lg:gap-x-0">
            <div className="lg:pr-4 lg:border-r lg:border-[#CBD5E1]">
              <dt className="text-xs text-[#363F4F]">Seat</dt>
              <dd className="font-display text-sm sm:text-lg font-semibold text-[#0B111C] mt-0.5">
                {aspirant.seat}
              </dd>
            </div>
            <div className="lg:px-6 lg:border-r lg:border-[#CBD5E1]">
              <dt className="text-xs text-[#363F4F]">Area</dt>
              <dd className="font-display text-sm sm:text-lg font-semibold text-[#0B111C] mt-0.5">
                {locationLabel}
              </dd>
              {showHomeRoots && aspirant.homeRoots && (
                <p className="text-xs text-[#5B3D00] font-medium mt-0.5">
                  Roots: {aspirant.homeRoots}
                </p>
              )}
            </div>
            <div className="lg:px-6 lg:border-r lg:border-[#CBD5E1]">
              <dt className="text-xs text-[#363F4F]">5 Main Promises</dt>
              <dd className="mt-0.5">
                <button
                  type="button"
                  onClick={() => handleHeroChapterJump(2)}
                  className="inline-flex items-center min-h-[32px] lg:min-h-0 px-1.5 -ml-1.5 lg:px-0 lg:ml-0 font-mono tabular-nums text-sm sm:text-xl font-bold text-[#0D3456] hover:text-[#0B111C] transition-colors rounded"
                >
                  5 →
                </button>
              </dd>
            </div>
            <div className="lg:pl-6">
              <dt className="text-xs text-[#363F4F]">Words of Support</dt>
              <dd className="mt-0.5">
                <button
                  type="button"
                  onClick={() => handleHeroChapterJump(3)}
                  className="inline-flex items-center min-h-[32px] lg:min-h-0 px-1.5 -ml-1.5 lg:px-0 lg:ml-0 font-mono tabular-nums text-sm sm:text-xl font-bold text-[#0D3456] hover:text-[#0B111C] transition-colors rounded"
                >
                  {endorsementCount} →
                </button>
              </dd>
            </div>
          </dl>
        </div>
      </section>

      {/* Quick Switcher for Contenders in the Same Seat */}
      {sameSeatContenders.length > 0 && (
        <section className="bg-[#EEF2F6] border-b border-[#CBD5E1]">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 py-2 sm:py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-1.5 sm:gap-3">
            <p className="text-xs sm:text-xs font-semibold tracking-wide text-[#0D3456] shrink-0">
              Others Running for {aspirant.seat}:
            </p>
            <div className="flex sm:flex-wrap items-center gap-2 overflow-x-auto no-scrollbar pb-0.5 sm:pb-0">
              {sameSeatContenders.map((other) => {
                const otherImg = getAspirantImages(other)[0] ?? '';
                const otherAsset = otherImg
                  ? resolveOptimizedMediaSrc(otherImg)
                  : null;
                return (
                  <Link
                    key={other.id}
                    to={`/aspirants/${other.slug}`}
                    viewTransition
                    className="group inline-flex items-center gap-2 pl-1.5 pr-2.5 py-1 min-h-[38px] shrink-0 rounded-lg border border-[#CBD5E1] bg-white hover:border-[#8E6300] text-xs font-semibold text-[#0B111C] transition-[border-color,transform] duration-150 active:scale-[0.98]"
                  >
                    {otherAsset ? (
                      <picture className="shrink-0">
                        {otherAsset.webpSrc && (
                          <source
                            srcSet={otherAsset.webpSrcSet ?? otherAsset.webpSrc}
                            sizes="32px"
                            type="image/webp"
                          />
                        )}
                        <img
                          src={otherAsset.fallbackSrc}
                          alt=""
                          width={28}
                          height={28}
                          referrerPolicy="no-referrer"
                          style={{
                            objectPosition: otherAsset.objectPosition ?? '50% 10%',
                          }}
                          className="w-6 h-6 sm:w-7 sm:h-7 rounded-md object-cover shrink-0 border border-[#CBD5E1]"
                        />
                      </picture>
                    ) : (
                      <span className="w-6 h-6 sm:w-7 sm:h-7 rounded-md bg-[#EEF2F6] flex items-center justify-center shrink-0">
                        <User className="w-3.5 h-3.5 text-[#0D3456]" />
                      </span>
                    )}
                  <span className="whitespace-nowrap">
                    {other.fullName}{' '}
                    <span className="text-[#363F4F] font-normal">
                      ({other.ward ? `${other.ward}, ${other.constituency}` : other.constituency})
                    </span>
                  </span>
                  <ChevronRight className="w-3.5 h-3.5 text-[#363F4F] group-hover:text-[#5B3D00] group-hover:translate-x-0.5 transition-[transform,color] duration-150 shrink-0" />
                </Link>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* Main Broadsheet Reading Spread */}
      <section
        ref={mobileSpy.groupRef}
        className="max-w-6xl mx-auto px-4 sm:px-6 pt-0 pb-6 sm:py-9"
      >
        {/* Mobile & Tablet Filling-Tube Section Submenu */}
        <MobileSectionSubmenu
          sticky
          surface="cream"
          ariaLabel="Profile sections"
          items={MOBILE_DETAIL_TABS.map((t) => ({
            id: t.id,
            label: t.label,
          }))}
          activeIndex={mobileSpy.activeIndex}
          subscribeProgress={mobileSpy.subscribeProgress}
          onMeasureTabs={mobileSpy.setTabRanges}
          onSelect={mobileSpy.jumpToSection}
        />

        <div className="pt-4 lg:pt-2 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
          {/* Left 7 Cols: Unified Broadsheet Dossier Chapters (01..05) */}
          <div
            ref={chapterScroll.containerRef}
            className="lg:col-span-7 space-y-8 sm:space-y-10"
          >
            {/* 01. Biography & Message */}
            <div ref={bindChapterRef(0)}>
              <ChapterReveal>
                {(visible) => (
                  <article className="space-y-4 sm:space-y-5">
                    <div className="space-y-0.5 sm:space-y-1">
                      <div className="flex items-center gap-2 text-xs">
                        <span className="font-mono tabular-nums font-semibold text-[#5B3D00]">
                          01
                        </span>
                        <span aria-hidden="true" className="text-[#5E697B]">
                          ·
                        </span>
                        <span className="font-semibold text-[#5B3D00]">
                          Life &amp; Work
                        </span>
                      </div>
                      <h2 className="font-display text-xl sm:text-2xl font-bold text-[#0B111C]">
                        About &amp; Work History
                      </h2>
                    </div>

                    <div className="space-y-3.5">
                      {bioParagraphs.map((paragraph, pIdx) => (
                        <p
                          key={pIdx}
                          className={`text-sm sm:text-base text-[#1F2735] leading-[1.68] sm:leading-[1.72] max-w-prose ${
                            pIdx === 0
                              ? 'first-letter:font-display first-letter:text-[2.75rem] sm:first-letter:text-[3.25rem] first-letter:font-bold first-letter:float-left first-letter:mr-1.5 sm:first-letter:mr-2.5 first-letter:mt-0.5 sm:first-letter:mt-1 first-letter:leading-none first-letter:text-[#0B111C]'
                              : ''
                          }`}
                        >
                          {paragraph}
                        </p>
                      ))}
                    </div>

                    {aspirant.credentials && aspirant.credentials.length > 0 && (
                      <dl className="border-t border-[#CBD5E1] divide-y divide-[#CBD5E1] pt-1">
                        {aspirant.credentials.map((cred) => (
                          <div
                            key={cred.label}
                            className="py-2.5 sm:grid sm:grid-cols-12 sm:gap-4 items-baseline"
                          >
                            <dt className="sm:col-span-4 text-xs font-semibold text-[#5B3D00]">
                              {cred.label}
                            </dt>
                            <dd className="sm:col-span-8 text-xs sm:text-sm text-[#0B111C] leading-relaxed mt-0.5 sm:mt-0">
                              {cred.value}
                            </dd>
                          </div>
                        ))}
                      </dl>
                    )}

                    <div className="border-y border-[#CBD5E1] py-4 sm:py-5 space-y-1.5 sm:space-y-2">
                      <div className="flex items-center gap-2.5 sm:gap-3">
                        <span
                          aria-hidden="true"
                          data-visible={visible}
                          className="ngwatano-rule-draw h-[2px] w-8 sm:w-10 bg-[#8E6300] shrink-0"
                        />
                        <p className="text-xs font-semibold tracking-wide text-[#5B3D00]">
                          Message to the People of Kilifi
                        </p>
                      </div>
                      <blockquote className="font-display italic text-base sm:text-xl font-medium text-[#0B111C] leading-relaxed">
                        &ldquo;{aspirant.messageToKilifi}&rdquo;
                      </blockquote>
                    </div>
                  </article>
                )}
              </ChapterReveal>
            </div>

            {/* 02. Key Priorities */}
            <div ref={bindChapterRef(1)}>
              <ChapterReveal>
                {() => (
                  <section
                    className={`border-t-2 pt-6 sm:pt-8 space-y-3.5 sm:space-y-5 transition-colors duration-200 ${
                      chapterScroll.activeIndex === 1 || mobileSpy.activeIndex === 1
                        ? 'border-[#8E6300]'
                        : 'border-[#CBD5E1]'
                    }`}
                  >
                    <div className="flex flex-wrap items-end justify-between gap-2 sm:gap-3">
                      <div className="space-y-0.5 sm:space-y-1">
                        <div className="flex items-center gap-2 text-xs">
                          <span className="font-mono tabular-nums font-semibold text-[#5B3D00]">
                            02
                          </span>
                          <span aria-hidden="true" className="text-[#5E697B]">
                            ·
                          </span>
                          <span className="font-semibold text-[#5B3D00]">
                            Local Plans
                          </span>
                        </div>
                        <h2 className="font-display text-xl sm:text-2xl font-bold text-[#0B111C]">
                          Main Goals
                        </h2>
                      </div>
                      <span className="font-mono tabular-nums text-xs text-[#363F4F]">
                        {aspirant.manifestoPillars.length}{' '}
                        {aspirant.manifestoPillars.length === 1 ? 'goal' : 'goals'}
                      </span>
                    </div>

                    {aspirant.manifestoPillars.length === 0 ? (
                      <p className="text-sm text-[#1F2735] py-3 border-t border-[#CBD5E1]">
                        Goals are being updated for this candidate.
                      </p>
                    ) : (
                      <ol className="divide-y divide-[#CBD5E1] border-y border-[#CBD5E1]">
                        {aspirant.manifestoPillars.map((pillar, idx) => (
                          <li
                            key={pillar.id}
                            className="py-3 sm:py-4 px-2 sm:px-3 -mx-2 sm:-mx-3 rounded-md hover:bg-[#EEF2F6] transition-colors duration-150 group"
                          >
                            <div className="flex items-start justify-between gap-2.5 sm:gap-4">
                              <div className="flex items-start gap-2.5 sm:gap-3.5 min-w-0">
                                <span className="font-mono tabular-nums text-xs font-semibold text-[#5B3D00] pt-0.5 sm:pt-1 shrink-0">
                                  {String(idx + 1).padStart(2, '0')}
                                </span>
                                <div className="space-y-0.5 sm:space-y-1 min-w-0">
                                  <h3 className="font-display text-base sm:text-lg font-bold text-[#0B111C]">
                                    {pillar.title}
                                  </h3>
                                  <p className="text-xs sm:text-sm text-[#1F2735] leading-relaxed">
                                    {pillar.summary}
                                  </p>
                                </div>
                              </div>

                              <button
                                type="button"
                                onClick={() => handleAskAboutTopic(pillar.title)}
                                title={`Ask ${aspirant.fullName} about ${pillar.title}`}
                                className="shrink-0 inline-flex items-center gap-1.5 px-2.5 py-1.5 min-h-[38px] lg:min-h-[36px] rounded-md border border-[#CBD5E1] bg-[#F8FAFC] text-xs lg:text-xs font-semibold text-[#0D3456] hover:border-[#8E6300] hover:bg-white hover:text-[#0B111C] transition-[color,background-color,border-color,transform] duration-150 active:scale-[0.97] whitespace-nowrap"
                              >
                                <MessageSquarePlus className="w-3.5 h-3.5 shrink-0" />
                                <span>Ask</span>
                              </button>
                            </div>
                          </li>
                        ))}
                      </ol>
                    )}
                  </section>
                )}
              </ChapterReveal>
            </div>

            {/* 03. Interactive Policy Alignment Matrix */}
            <div ref={bindChapterRef(2)}>
              <ChapterReveal>
                {() => (
                  <PolicyAlignmentMatrix
                    aspirant={aspirant}
                    contenders={allContenders}
                    onAskAboutDomain={handleAskAboutTopic}
                    isActiveChapter={
                      chapterScroll.activeIndex === 2 || mobileSpy.activeIndex === 2
                    }
                    chapterNumber="03"
                  />
                )}
              </ChapterReveal>
            </div>

            {/* 04. Community Endorsement Feed */}
            <div ref={bindChapterRef(3)}>
              <ChapterReveal>
                {() => (
                  <CommunityEndorsementFeed
                    aspirant={aspirant}
                    inquiries={inquiries}
                    coSignedIds={coSignedIds}
                    onToggleCoSign={handleToggleCoSign}
                    onStartEndorsement={handleStartEndorsement}
                    isActiveChapter={
                      chapterScroll.activeIndex === 3 || mobileSpy.activeIndex === 3
                    }
                    chapterNumber="04"
                  />
                )}
              </ChapterReveal>
            </div>

            {/* 05. Campaign Video Hub (Low-Data External YouTube Links) */}
            <div ref={bindChapterRef(4)}>
              <ChapterReveal>
                {() => (
                  <section
                    className={`border-t-2 pt-6 sm:pt-8 space-y-3.5 sm:space-y-5 transition-colors duration-200 ${
                      chapterScroll.activeIndex === 4 || mobileSpy.activeIndex === 4
                        ? 'border-[#8E6300]'
                        : 'border-[#CBD5E1]'
                    }`}
                  >
                    <div className="flex flex-wrap items-end justify-between gap-3">
                      <div className="space-y-0.5 sm:space-y-1">
                        <div className="flex items-center gap-2 text-xs">
                          <span className="font-mono tabular-nums font-semibold text-[#5B3D00]">
                            05
                          </span>
                          <span aria-hidden="true" className="text-[#5E697B]">
                            ·
                          </span>
                          <span className="font-semibold text-[#5B3D00]">
                            Talks &amp; Meetings
                          </span>
                        </div>
                        <h2 className="font-display text-xl sm:text-2xl font-bold text-[#0B111C]">
                          Videos &amp; Talks
                        </h2>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="text-xs font-mono tabular-nums text-[#363F4F]">
                          {resolvedVideos.length}{' '}
                          {resolvedVideos.length === 1 ? 'video' : 'videos'}
                        </span>
                        <a
                          href={NGWATANO_YOUTUBE_CHANNEL.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0D3456] hover:text-[#0B111C] whitespace-nowrap"
                        >
                          <YouTubeIcon className="w-3.5 h-3.5 shrink-0" />
                          <span>YouTube Channel</span>
                          <ExternalLink className="w-3 h-3 shrink-0" />
                        </a>
                      </div>
                    </div>

                    {resolvedVideos.length === 0 ? (
                      <div className="space-y-3 pt-2 border-t border-[#CBD5E1]">
                        <p className="text-xs sm:text-sm text-[#1F2735] leading-relaxed">
                          No individual video clip has been linked for {aspirant.fullName}{' '}
                          yet. Watch official community addresses on the{' '}
                          <a
                            href={NGWATANO_YOUTUBE_CHANNEL.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="font-semibold text-[#0D3456] underline hover:text-[#0B111C]"
                          >
                            {NGWATANO_YOUTUBE_CHANNEL.name}
                          </a>{' '}
                          YouTube channel.
                        </p>
                        <VideoPlayer
                          video={FEATURED_COMMUNITY_VIDEO}
                          compact
                          framed={false}
                        />
                      </div>
                    ) : (
                      <div className="space-y-3">
                        {resolvedVideos.length > 1 && (
                          <div
                            role="tablist"
                            aria-label="Select campaign video"
                            className="grid grid-cols-1 sm:grid-cols-2 gap-2"
                          >
                            {resolvedVideos.map((vid, idx) => {
                              const selected = idx === safeVideoIdx;
                              return (
                                <button
                                  key={vid.id}
                                  type="button"
                                  role="tab"
                                  aria-selected={selected}
                                  onClick={() => setActiveVideoIdx(idx)}
                                  className={`text-left px-3 py-2 min-h-[40px] rounded-md border transition-[background-color,border-color,color,transform] duration-150 active:scale-[0.99] space-y-0.5 ${
                                    selected
                                      ? 'bg-[#0D1524] text-white border-[#0D1524]'
                                      : 'bg-[#F8FAFC] text-[#0B111C] border-[#CBD5E1] hover:border-[#8E6300]'
                                  }`}
                                >
                                  <div className="flex items-center justify-between gap-2 text-xs font-mono tabular-nums">
                                    <span
                                      className={
                                        selected ? 'text-[#F7D154]' : 'text-[#5B3D00]'
                                      }
                                    >
                                      Video {String(idx + 1).padStart(2, '0')}
                                    </span>
                                    <span
                                      className={
                                        selected ? 'text-[#E2E8F0]' : 'text-[#363F4F]'
                                      }
                                    >
                                      {vid.duration || vid.publishedAt}
                                    </span>
                                  </div>
                                  <p className="text-xs font-semibold leading-snug">
                                    {vid.title}
                                  </p>
                                </button>
                              );
                            })}
                          </div>
                        )}

                        {activeVideo && (
                          <div key={activeVideo.id} className="ngwatano-panel-enter">
                            <VideoPlayer video={activeVideo} compact framed={false} />
                          </div>
                        )}
                      </div>
                    )}
                  </section>
                )}
              </ChapterReveal>
            </div>
          </div>

          {/* Right 5 Cols: Always-Sticky Reading Tracker + Interactive Candidate Desk (06 on Mobile) */}
          <aside
            ref={bindChapterRef(5)}
            className="lg:col-span-5 lg:sticky lg:top-[76px] lg:max-h-[calc(100dvh-88px)] lg:overflow-y-auto lg:border-l lg:border-[#CBD5E1] lg:pl-7 space-y-4"
          >
            <nav
              aria-label="Profile reading sections"
              className="hidden lg:block pb-3 border-b border-[#CBD5E1] space-y-2"
            >
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-[#0B111C]">
                  {PROFILE_CHAPTERS[chapterScroll.activeIndex]?.label ?? 'Profile Sections'}
                </span>
                <span className="font-mono tabular-nums text-[#5B3D00]">
                  {String(chapterScroll.activeIndex + 1).padStart(2, '0')} /{' '}
                  {String(PROFILE_CHAPTERS.length).padStart(2, '0')}
                </span>
              </div>
              <div className="relative h-[3px] w-full bg-[#CBD5E1] overflow-hidden rounded-full">
                <div
                  ref={chapterScroll.filamentRef}
                  data-axis="x"
                  className="h-full w-full bg-[#8E6300] origin-left will-change-transform"
                  style={{ transform: 'scaleX(0.2)' }}
                />
              </div>
              <div className="flex flex-wrap items-center gap-1">
                {PROFILE_CHAPTERS.map((chapter, idx) => {
                  const isActive = chapterScroll.activeIndex === idx;
                  return (
                    <button
                      key={chapter.id}
                      type="button"
                      onClick={() => chapterScroll.scrollToStep(idx)}
                      aria-current={isActive ? 'step' : undefined}
                      className={`py-0.5 px-2 rounded text-xs font-medium transition-colors whitespace-nowrap ${
                        isActive
                          ? 'bg-[#0D1524] text-[#F7D154] font-semibold'
                          : 'text-[#1F2735] hover:bg-[#EEF2F6] hover:text-[#0B111C]'
                      }`}
                    >
                      {chapter.label}
                    </button>
                  );
                })}
              </div>
            </nav>

            <div
              ref={deskCardRef}
              className={`border-t border-[#CBD5E1] pt-5 lg:bg-white lg:border lg:rounded-md lg:p-5 space-y-2.5 transition-colors duration-200 ${
                mobileSpy.activeIndex === 5 ? 'lg:border-[#8E6300]' : 'lg:border-[#CBD5E1]'
              } ${deskHighlight ? 'ngwatano-desk-ring' : ''}`}
            >
              <div className="space-y-0.5">
                <div className="lg:hidden flex items-center gap-2 text-xs mb-0.5">
                  <span className="font-mono tabular-nums font-semibold text-[#5B3D00]">
                    06
                  </span>
                  <span aria-hidden="true" className="text-[#5E697B]">
                    ·
                  </span>
                  <span className="font-semibold text-[#5B3D00]">
                    Send a Note
                  </span>
                </div>
                <h2 className="font-display text-lg font-bold text-[#0B111C] leading-snug">
                  Ask {aspirant.fullName} or Show Support
                </h2>
                <p className="text-xs text-[#1F2735] leading-snug">
                  Send a question about your ward or leave a short note of support.
                </p>
              </div>

              {/* Inquiry Type Segmented Control */}
              <div className="grid grid-cols-2 gap-1 p-1 bg-[#EEF2F6] rounded-lg">
                {(['Question', 'Endorsement Note'] as const).map((mode) => (
                  <button
                    key={mode}
                    type="button"
                    onClick={() => {
                      setInquiryType(mode);
                      if (mode === 'Endorsement Note') setDeskTopicHint('');
                    }}
                    className={`px-2.5 sm:px-3 py-1.5 min-h-[44px] lg:min-h-[34px] rounded-md text-xs font-semibold transition-colors whitespace-nowrap ${
                      inquiryType === mode
                        ? 'bg-[#0D1524] text-[#F7D154]'
                        : 'text-[#1F2735] hover:text-[#0B111C]'
                    }`}
                  >
                    {mode === 'Question' ? 'Ask a Question' : 'Leave Support'}
                  </button>
                ))}
              </div>

              {deskTopicHint && inquiryType === 'Question' && (
                <div className="ngwatano-panel-enter flex items-center justify-between gap-2 px-3 py-1.5 rounded-md bg-[#F8FAFC] border border-[#CBD5E1] text-xs">
                  <span className="text-[#1F2735] truncate">
                    Topic: <strong className="text-[#0B111C]">{deskTopicHint}</strong>
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setDeskTopicHint('');
                      setQuestion('');
                    }}
                    className="text-xs font-semibold text-[#0D3456] hover:underline shrink-0"
                  >
                    Clear
                  </button>
                </div>
              )}

              {submittedType && (
                <div
                  role="status"
                  className="ngwatano-panel-enter p-2.5 rounded-lg bg-emerald-50 border border-emerald-700 text-emerald-950 flex items-start gap-2"
                >
                  <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
                  <div className="text-xs space-y-0.5">
                    <p className="font-semibold">
                      {submittedType === 'Endorsement Note'
                        ? 'Support Note Added'
                        : 'Question Sent'}
                    </p>
                    <p className="text-emerald-950">
                      {submittedType === 'Endorsement Note'
                        ? `Asante! Your support note now shows in Words of Support.`
                        : `Asante! Your question for ${aspirant.fullName} has been saved.`}
                    </p>
                  </div>
                </div>
              )}

              {formError && (
                <div
                  role="alert"
                  className="p-2.5 rounded-lg bg-red-50 border border-red-700 text-xs text-red-900"
                >
                  {formError}
                </div>
              )}

              <form onSubmit={handleInquirySubmit} className="space-y-2.5 lg:space-y-2">
                <div className="sr-only" aria-hidden="true">
                  <label htmlFor="inq-website">Leave this field empty</label>
                  <input
                    id="inq-website"
                    name="website"
                    type="text"
                    tabIndex={-1}
                    autoComplete="off"
                    value={websiteHoneypot}
                    onChange={(e) => setWebsiteHoneypot(e.target.value)}
                  />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 lg:gap-2">
                  <div>
                    <label
                      htmlFor="inq-name"
                      className="block text-xs font-semibold text-[#0B111C] mb-1"
                    >
                      Your Full Name
                    </label>
                    <input
                      ref={nameInputRef}
                      id="inq-name"
                      type="text"
                      value={senderName}
                      onChange={(e) => setSenderName(e.target.value)}
                      placeholder="e.g. Samuel Nzau"
                      required
                      className="w-full px-3 lg:px-2.5 py-2 lg:py-1.5 min-h-[44px] lg:min-h-[36px] rounded-md border border-[#5E697B] bg-white text-base lg:text-sm text-[#0B111C] focus:border-[#0B111C]"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="inq-ward"
                      className="block text-xs font-semibold text-[#0B111C] mb-1"
                    >
                      Your Kilifi Ward
                    </label>
                    <select
                      id="inq-ward"
                      value={senderWard}
                      onChange={(e) => setSenderWard(e.target.value)}
                      required
                      className="w-full px-3 lg:px-2.5 py-2 lg:py-1.5 min-h-[44px] lg:min-h-[36px] rounded-md border border-[#5E697B] bg-white text-base lg:text-sm text-[#0B111C] focus:border-[#0B111C]"
                    >
                      <option value="">Select Kilifi Ward</option>
                      {allWards.map((w) => (
                        <option key={w} value={w}>
                          {w}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Smooth accordion row for Endorsement Note attribution */}
                <div
                  className="ngwatano-accordion-body"
                  data-open={inquiryType === 'Endorsement Note'}
                >
                  <div className="ngwatano-accordion-inner -mx-0.5 px-0.5">
                    <div className="pt-0.5 pb-1">
                      <label
                        htmlFor="inq-role"
                        className="block text-xs font-semibold text-[#0B111C] mb-1"
                      >
                        Your Group or Role (Optional)
                      </label>
                      <input
                        id="inq-role"
                        type="text"
                        tabIndex={inquiryType === 'Endorsement Note' ? 0 : -1}
                        value={senderRole}
                        onChange={(e) => setSenderRole(e.target.value)}
                        placeholder="e.g. Trader, Elder, Youth Representative"
                        className="w-full px-3 lg:px-2.5 py-2 lg:py-1.5 min-h-[44px] lg:min-h-[36px] rounded-md border border-[#5E697B] bg-white text-base lg:text-sm text-[#0B111C] focus:border-[#0B111C]"
                      />
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 lg:gap-2">
                  <div>
                    <label
                      htmlFor="inq-phone"
                      className="block text-xs font-semibold text-[#0B111C] mb-1"
                    >
                      Phone / WhatsApp
                    </label>
                    <input
                      id="inq-phone"
                      type="tel"
                      value={senderPhone}
                      onChange={(e) => setSenderPhone(e.target.value)}
                      placeholder="07XX XXX XXX"
                      className="w-full px-3 lg:px-2.5 py-2 lg:py-1.5 min-h-[44px] lg:min-h-[36px] rounded-md border border-[#5E697B] bg-white text-base lg:text-sm text-[#0B111C] focus:border-[#0B111C]"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="inq-email"
                      className="block text-xs font-semibold text-[#0B111C] mb-1"
                    >
                      Email (Optional)
                    </label>
                    <input
                      id="inq-email"
                      type="email"
                      value={senderEmail}
                      onChange={(e) => setSenderEmail(e.target.value)}
                      placeholder="Optional email"
                      className="w-full px-3 lg:px-2.5 py-2 lg:py-1.5 min-h-[44px] lg:min-h-[36px] rounded-md border border-[#5E697B] bg-white text-base lg:text-sm text-[#0B111C] focus:border-[#0B111C]"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="inq-question"
                    className="block text-xs font-semibold text-[#0B111C] mb-1"
                  >
                    {inquiryType === 'Endorsement Note'
                      ? 'Your Support Note'
                      : 'Your Question'}
                  </label>
                  <textarea
                    ref={questionInputRef}
                    id="inq-question"
                    rows={2}
                    value={question}
                    onChange={(e) => setQuestion(e.target.value)}
                    placeholder={
                      inquiryType === 'Endorsement Note'
                        ? 'Share why you or your group support this candidate...'
                        : 'Ask about school bursaries, water, market stalls, or local plans...'
                    }
                    required
                    className="w-full px-3 lg:px-2.5 py-2 lg:py-1.5 rounded-md border border-[#5E697B] bg-white text-base lg:text-sm text-[#0B111C] focus:border-[#0B111C]"
                  />
                </div>

                <button
                  type="submit"
                  disabled={submittingInquiry}
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-2 min-h-[44px] lg:min-h-[40px] rounded-md bg-[#0D1524] text-white text-sm font-bold hover:bg-[#152033] transition-[background-color,transform] duration-150 active:scale-[0.98] disabled:opacity-60"
                >
                  <Send className="w-4 h-4 text-[#F7D154]" />
                  <span>
                    {submittingInquiry
                      ? 'Saving...'
                      : inquiryType === 'Endorsement Note'
                      ? 'Post Support Note'
                      : 'Send Question'}
                  </span>
                </button>
              </form>
            </div>
          </aside>
        </div>
      </section>

      {/* Uncropped Full-Portrait Lightbox Viewer */}
      {portraitLightboxOpen && activePortraitAsset && !imageError && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`${aspirant.fullName} portrait viewer`}
          onClick={() => setPortraitLightboxOpen(false)}
          className="fixed inset-0 z-50 bg-[#0B111C]/90 flex items-center justify-center p-3 sm:p-6"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative max-w-2xl w-full bg-white border border-[#CBD5E1] rounded-lg p-3 sm:p-4 space-y-3"
          >
            <div className="flex items-center justify-between gap-3">
              <div className="min-w-0">
                <p className="text-xs font-semibold text-[#5B3D00]">
                  {aspirant.seat}
                  {portraitGallery.length > 1
                    ? ` · Portrait ${safePortraitIdx + 1} of ${portraitGallery.length}`
                    : ''}
                </p>
                <p className="font-display text-sm sm:text-base font-bold text-[#0B111C] truncate">
                  {aspirant.fullName}
                </p>
              </div>
              <button
                type="button"
                aria-label="Close portrait viewer"
                onClick={() => setPortraitLightboxOpen(false)}
                className="w-10 h-10 rounded-md border border-[#CBD5E1] inline-flex items-center justify-center text-[#0B111C] hover:bg-[#EEF2F6] shrink-0"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="bg-[#F8FAFC] rounded-md p-2 flex items-center justify-center">
              <picture>
                {activePortraitAsset.webpSrc && (
                  <source srcSet={activePortraitAsset.webpSrc} type="image/webp" />
                )}
                <img
                  src={activePortraitAsset.fallbackSrc}
                  alt={`${aspirant.fullName} full portrait ${safePortraitIdx + 1}`}
                  width={activePortraitAsset.width}
                  height={activePortraitAsset.height}
                  referrerPolicy="no-referrer"
                  className="max-h-[72dvh] w-auto max-w-full object-contain rounded"
                />
              </picture>
            </div>

            {portraitGallery.length > 1 && (
              <div className="flex items-center justify-between gap-2 pt-1">
                <button
                  type="button"
                  onClick={() =>
                    setActivePortraitIdx(
                      (prev) => (prev - 1 + portraitGallery.length) % portraitGallery.length
                    )
                  }
                  className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[40px] rounded-md border border-[#5E697B] text-xs font-semibold text-[#0B111C] hover:bg-[#EEF2F6]"
                >
                  <ChevronLeft className="w-4 h-4" />
                  <span>Previous</span>
                </button>
                <span className="font-mono tabular-nums text-xs text-[#363F4F]">
                  {safePortraitIdx + 1} / {portraitGallery.length}
                </span>
                <button
                  type="button"
                  onClick={() =>
                    setActivePortraitIdx((prev) => (prev + 1) % portraitGallery.length)
                  }
                  className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[40px] rounded-md border border-[#5E697B] text-xs font-semibold text-[#0B111C] hover:bg-[#EEF2F6]"
                >
                  <span>Next</span>
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
