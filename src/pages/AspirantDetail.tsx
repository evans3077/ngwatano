import { useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Check,
  CheckCircle2,
  ChevronRight,
  ExternalLink,
  MapPin,
  MessageSquarePlus,
  Send,
  User,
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
import {
  FEATURED_COMMUNITY_VIDEO,
  NGWATANO_YOUTUBE_CHANNEL,
  resolveAspirantVideos,
} from '../data/communityMedia';
import { getAllWards } from '../data/kilifiGeography';
import {
  useRevealOnce,
  useSplitScrollProgress,
  useStickySectionSpy,
} from '../hooks/useScrollEditorial';
import {
  addAspirantInquiry,
  getAspirantBySlug,
  getCoSignedInquiryIds,
  loadDatabase,
  toggleCoSignInquiry,
} from '../services/storageService';
import type { Aspirant, AspirantInquiry } from '../types/ngwatano';
import { buildFacebookShareUrl } from '../utils/videoUtils';

const PROFILE_CHAPTERS = [
  { id: 'biography', label: 'Biography' },
  { id: 'priorities', label: 'Priorities' },
  { id: 'matrix', label: 'Policy Matrix' },
  { id: 'endorsements', label: 'Endorsements' },
  { id: 'videos', label: 'Videos' },
] as const;

const MOBILE_DETAIL_TABS = [
  { id: 'biography', label: 'Bio' },
  { id: 'priorities', label: 'Priorities' },
  { id: 'matrix', label: 'Matrix' },
  { id: 'endorsements', label: 'Voices' },
  { id: 'videos', label: 'Videos' },
  { id: 'desk', label: 'Desk' },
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
  const [aspirant, setAspirant] = useState<Aspirant | undefined>(undefined);
  const [sameSeatContenders, setSameSeatContenders] = useState<Aspirant[]>([]);
  const [allContenders, setAllContenders] = useState<Aspirant[]>([]);
  const [inquiries, setInquiries] = useState<AspirantInquiry[]>([]);
  const [coSignedIds, setCoSignedIds] = useState<string[]>(() =>
    getCoSignedInquiryIds()
  );
  const [loading, setLoading] = useState(true);
  const [imageError, setImageError] = useState(false);
  const [copied, setCopied] = useState(false);
  const [activeVideoIdx, setActiveVideoIdx] = useState(0);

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

  useEffect(() => {
    const loadProfile = () => {
      setLoading(true);
      setImageError(false);
      if (slug) {
        const current = getAspirantBySlug(slug);
        setAspirant(current);
        if (current) {
          const db = loadDatabase();
          const activeOthers = db.aspirants.filter(
            (a) => a.endorsedStatus !== 'Archived' && a.id !== current.id
          );
          setAllContenders(activeOthers);
          setSameSeatContenders(
            activeOthers.filter((a) => a.seat === current.seat)
          );
          setInquiries(db.inquiries);
          setCoSignedIds(getCoSignedInquiryIds());
        } else {
          setSameSeatContenders([]);
          setAllContenders([]);
          setInquiries([]);
        }
      } else {
        setAspirant(undefined);
        setSameSeatContenders([]);
        setAllContenders([]);
        setInquiries([]);
      }
      setLoading(false);
    };

    setSubmittedType(null);
    setFormError('');
    setDeskTopicHint('');
    setActiveVideoIdx(0);
    mobileSpy.setActiveIndex(0);
    loadProfile();
    window.addEventListener('ngwatano-db-updated', loadProfile);
    return () => window.removeEventListener('ngwatano-db-updated', loadProfile);
  }, [slug]);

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

  const handleToggleCoSign = (inquiryId: string) => {
    const result = toggleCoSignInquiry(inquiryId);
    setCoSignedIds(result.coSignedIds);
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

  const handleInquirySubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!aspirant) return;

    if (!senderName.trim() || !senderWard.trim() || !question.trim()) {
      setFormError('Please provide your name, Kilifi ward, and message.');
      return;
    }

    if (!senderPhone.trim() && !senderEmail.trim()) {
      setFormError('Please enter either a Phone/WhatsApp number or an Email address.');
      return;
    }

    addAspirantInquiry({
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
    });

    setSenderName('');
    setSenderRole('');
    setSenderPhone('');
    setSenderEmail('');
    setSenderWard('');
    setQuestion('');
    setDeskTopicHint('');
    setFormError('');
    setSubmittedType(inquiryType);
  };

  if (loading) {
    return (
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-14 text-center text-[#4A505C]">
        Loading aspirant profile...
      </div>
    );
  }

  if (!aspirant) {
    return (
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-14 text-center space-y-4">
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#141C2B]">
          Aspirant Profile Not Found
        </h1>
        <p className="text-sm text-[#4A505C]">
          This profile may have been updated or removed from the directory.
        </p>
        <Link
          to="/aspirants"
          className="inline-flex items-center gap-2 px-4 py-2.5 min-h-[44px] rounded-lg bg-[#141C2B] text-[#F0C75E] text-sm font-semibold hover:bg-[#1C2638] transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Aspirants Directory</span>
        </Link>
      </div>
    );
  }

  const locationLabel = aspirant.ward
    ? `${aspirant.ward} Ward, ${aspirant.constituency}`
    : aspirant.constituency;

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

  return (
    <div className="bg-[#FAF6EE]">
      {/* Warm Coastal Indigo Profile Hero */}
      <section className="bg-gradient-to-b from-[#141C2B] to-[#1C2638] text-white border-b border-white/10">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-3.5 lg:py-9 space-y-3 lg:space-y-6">
          {/* Breadcrumb & Back Navigation */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <nav
              aria-label="Breadcrumb"
              className="hidden sm:flex flex-wrap items-center gap-1.5 text-xs text-[#CFC7B7]"
            >
              <Link to="/aspirants" className="hover:text-[#F0C75E] transition-colors">
                Aspirants
              </Link>
              <ChevronRight className="w-3.5 h-3.5 text-[#8E897C]" />
              <Link
                to={`/aspirants?seat=${encodeURIComponent(aspirant.seat)}`}
                className="hover:text-[#F0C75E] transition-colors"
              >
                {aspirant.seat}
              </Link>
              {aspirant.constituency !== 'Countywide' && (
                <>
                  <ChevronRight className="w-3.5 h-3.5 text-[#8E897C]" />
                  <Link
                    to={`/aspirants?constituency=${encodeURIComponent(
                      aspirant.constituency
                    )}`}
                    className="hover:text-[#F0C75E] transition-colors"
                  >
                    {aspirant.constituency}
                  </Link>
                </>
              )}
              <ChevronRight className="w-3.5 h-3.5 text-[#8E897C]" />
              <span className="text-[#FAF6EE] font-medium">{aspirant.fullName}</span>
            </nav>

            <Link
              to={backToDirectoryHref}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#F0C75E] hover:underline min-h-[34px]"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to {aspirant.seat} List</span>
            </Link>
          </div>

          {/* Mobile Compact Side-by-Side Lockup (<md) & Editorial Split (>=md) */}
          <div className="flex flex-col md:grid md:grid-cols-12 gap-3 md:gap-6 lg:gap-8 md:items-stretch">
            {/* Mobile Compact Top Lockup */}
            <div className="flex items-start gap-3 md:hidden">
              <div
                className="w-20 h-24 rounded-lg overflow-hidden border border-white/15 bg-[#1C2638] shrink-0"
                style={{ viewTransitionName: `aspirant-portrait-${aspirant.id}-mobile` }}
              >
                {!imageError && aspirant.portraitUrl ? (
                  <img
                    src={aspirant.portraitUrl}
                    alt={`${aspirant.fullName} portrait`}
                    referrerPolicy="no-referrer"
                    decoding="async"
                    onError={() => setImageError(true)}
                    className="w-full h-full object-cover object-top"
                  />
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center p-2 text-center">
                    <User className="w-6 h-6 text-[#D4A12A]" />
                  </div>
                )}
              </div>

              <div className="min-w-0 flex-1 space-y-1">
                {(showDecisionStatus || aspirant.partyOrCoalition) && (
                  <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
                    {showDecisionStatus && (
                      <span className="font-semibold text-[#F0C75E]">
                        {aspirant.endorsedStatus}
                      </span>
                    )}
                    {showDecisionStatus && aspirant.partyOrCoalition && (
                      <span aria-hidden="true" className="text-[#B8B0A0]">
                        ·
                      </span>
                    )}
                    {aspirant.partyOrCoalition && (
                      <span className="font-medium text-[#DFD8C8] truncate">
                        {aspirant.partyOrCoalition}
                      </span>
                    )}
                  </div>
                )}

                <h1 className="font-display text-xl font-bold text-white leading-tight [text-wrap:balance]">
                  {aspirant.fullName}
                </h1>

                <div className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-xs font-medium text-[#EDE6D8]">
                  <span>{aspirant.seat}</span>
                  <span aria-hidden="true" className="text-[#B8B0A0]">
                    ·
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="w-3 h-3 text-[#D4A12A] shrink-0" />
                    <span>{locationLabel}</span>
                  </span>
                </div>
              </div>
            </div>

            {/* Desktop Portrait */}
            <div className="hidden md:block md:col-span-5">
              <div
                ref={heroPortraitRef}
                className="rounded-lg overflow-hidden border border-white/15 bg-[#1C2638] min-h-[290px] h-full"
                style={{ viewTransitionName: `aspirant-portrait-${aspirant.id}` }}
              >
                {!imageError && aspirant.portraitUrl ? (
                  <img
                    src={aspirant.portraitUrl}
                    alt={`${aspirant.fullName} portrait`}
                    referrerPolicy="no-referrer"
                    decoding="async"
                    data-visible={heroPortraitVisible}
                    onError={() => setImageError(true)}
                    className="ngwatano-media-settle w-full h-full object-cover object-top"
                  />
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center p-8 text-center">
                    <User className="w-12 h-12 text-[#D4A12A] mb-3" />
                    <span className="text-base font-semibold text-white">
                      {aspirant.fullName}
                    </span>
                  </div>
                )}
              </div>
            </div>

            <div className="md:col-span-7 flex flex-col justify-between space-y-2.5 md:space-y-5">
              <div className="hidden md:block ngwatano-panel-enter space-y-3.5">
                {(showDecisionStatus || aspirant.partyOrCoalition) && (
                  <div className="flex flex-wrap items-center gap-2 text-sm">
                    {showDecisionStatus && (
                      <>
                        <span className="font-semibold text-[#F0C75E]">
                          {aspirant.endorsedStatus}
                        </span>
                        {aspirant.partyOrCoalition && (
                          <span aria-hidden="true" className="text-[#B8B0A0]">
                            ·
                          </span>
                        )}
                      </>
                    )}
                    {aspirant.partyOrCoalition && (
                      <span className="font-medium text-[#DFD8C8]">
                        {aspirant.partyOrCoalition}
                      </span>
                    )}
                  </div>
                )}

                <div className="flex flex-wrap items-center gap-2 text-sm font-medium text-[#EDE6D8]">
                  <span>{aspirant.seat}</span>
                  <span aria-hidden="true" className="text-[#B8B0A0]">
                    ·
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <MapPin className="w-4 h-4 text-[#D4A12A] shrink-0" />
                    <span>{locationLabel}</span>
                  </span>
                </div>

                <h1 className="font-display text-4xl font-bold text-white [text-wrap:balance]">
                  {aspirant.fullName}
                </h1>
              </div>

              <p className="text-xs sm:text-lg text-[#EDE6D8] leading-relaxed max-w-2xl">
                &ldquo;{aspirant.tagline}&rdquo;
              </p>

              <div className="flex flex-wrap items-center gap-2 sm:gap-2.5 pt-0.5">
                <a
                  href={buildWhatsAppShareUrl(aspirant)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-1.5 sm:gap-2 px-3 sm:px-4 py-2 min-h-[40px] sm:min-h-[44px] rounded-lg bg-[#D4A12A] text-[#141C2B] text-xs sm:text-sm font-bold hover:bg-[#B8881B] transition-[background-color,transform] duration-150 active:scale-[0.98] whitespace-nowrap"
                >
                  <WhatsAppIcon className="w-4 h-4" />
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
                  className="inline-flex items-center justify-center gap-1.5 px-3 sm:px-4 py-2 min-h-[40px] sm:min-h-[44px] rounded-lg border border-white/30 text-[#FAF6EE] text-xs sm:text-sm font-semibold hover:bg-white/10 transition-[background-color,transform] duration-150 active:scale-[0.98] whitespace-nowrap"
                >
                  <FacebookIcon className="w-4 h-4" />
                  <span>Facebook</span>
                </a>

                <button
                  type="button"
                  onClick={handleShareProfile}
                  className="inline-flex items-center justify-center gap-1.5 px-3 sm:px-4 py-2 min-h-[40px] sm:min-h-[44px] rounded-lg border border-white/30 text-[#FAF6EE] text-xs sm:text-sm font-semibold hover:bg-white/10 transition-[background-color,transform] duration-150 active:scale-[0.98] whitespace-nowrap"
                >
                  {copied ? (
                    <>
                      <Check className="w-4 h-4 text-[#F0C75E]" />
                      <span>Link Copied</span>
                    </>
                  ) : (
                    <>
                      <ShareIcon className="w-4 h-4" inverted />
                      <span>Share</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>

          {/* Civic Record Strip */}
          <dl className="grid grid-cols-2 sm:grid-cols-4 border-t border-white/15 pt-2.5 sm:pt-5 gap-x-4 sm:gap-x-6 gap-y-2 sm:gap-y-4 lg:gap-x-0">
            <div className="lg:pr-4 lg:border-r lg:border-white/10">
              <dt className="text-[11px] sm:text-xs text-[#CFC7B7]">Seat Contested</dt>
              <dd className="font-display text-sm sm:text-lg font-semibold text-white mt-0.5">
                {aspirant.seat}
              </dd>
            </div>
            <div className="lg:px-6 lg:border-r lg:border-white/10">
              <dt className="text-[11px] sm:text-xs text-[#CFC7B7]">Jurisdiction</dt>
              <dd className="font-display text-sm sm:text-lg font-semibold text-white mt-0.5">
                {locationLabel}
              </dd>
            </div>
            <div className="lg:px-6 lg:border-r lg:border-white/10">
              <dt className="text-[11px] sm:text-xs text-[#CFC7B7]">Charter Domains</dt>
              <dd className="mt-0.5">
                <button
                  type="button"
                  onClick={() => handleHeroChapterJump(2)}
                  className="inline-flex items-center min-h-[32px] lg:min-h-0 px-1.5 -ml-1.5 lg:px-0 lg:ml-0 font-mono tabular-nums text-sm sm:text-xl font-semibold text-[#F0C75E] hover:text-white transition-colors focus-visible:outline-2 focus-visible:outline-[#D4A12A] rounded"
                >
                  5 →
                </button>
              </dd>
            </div>
            <div className="lg:pl-6">
              <dt className="text-[11px] sm:text-xs text-[#CFC7B7]">Community Endorsements</dt>
              <dd className="mt-0.5">
                <button
                  type="button"
                  onClick={() => handleHeroChapterJump(3)}
                  className="inline-flex items-center min-h-[32px] lg:min-h-0 px-1.5 -ml-1.5 lg:px-0 lg:ml-0 font-mono tabular-nums text-sm sm:text-xl font-semibold text-[#F0C75E] hover:text-white transition-colors focus-visible:outline-2 focus-visible:outline-[#D4A12A] rounded"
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
        <section className="bg-[#F1EAD9] border-b border-[#E2D9C7]">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 py-2 sm:py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-1.5 sm:gap-3">
            <p className="text-[11px] sm:text-xs font-semibold tracking-wide text-[#214866] shrink-0">
              Other {aspirant.seat} Contenders:
            </p>
            <div className="flex sm:flex-wrap items-center gap-2 overflow-x-auto no-scrollbar pb-0.5 sm:pb-0">
              {sameSeatContenders.map((other) => (
                <Link
                  key={other.id}
                  to={`/aspirants/${other.slug}`}
                  viewTransition
                  className="group inline-flex items-center gap-2 pl-1.5 pr-2.5 py-1 min-h-[38px] shrink-0 rounded-lg border border-[#E2D9C7] bg-white hover:border-[#D4A12A] text-xs font-semibold text-[#141C2B] transition-[border-color,transform] duration-150 active:scale-[0.98]"
                >
                  {other.portraitUrl ? (
                    <img
                      src={other.portraitUrl}
                      alt=""
                      referrerPolicy="no-referrer"
                      className="w-6 h-6 sm:w-7 sm:h-7 rounded-md object-cover object-top shrink-0 border border-[#E2D9C7]"
                    />
                  ) : (
                    <span className="w-6 h-6 sm:w-7 sm:h-7 rounded-md bg-[#F1EAD9] flex items-center justify-center shrink-0">
                      <User className="w-3.5 h-3.5 text-[#214866]" />
                    </span>
                  )}
                  <span className="whitespace-nowrap">
                    {other.fullName}{' '}
                    <span className="text-[#525866] font-normal">
                      ({other.ward ? `${other.ward}, ${other.constituency}` : other.constituency})
                    </span>
                  </span>
                  <ChevronRight className="w-3.5 h-3.5 text-[#687080] group-hover:text-[#825B08] group-hover:translate-x-0.5 transition-[transform,color] duration-150 shrink-0" />
                </Link>
              ))}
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

        <div className="pt-3 lg:pt-0 grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-7 items-start">
          {/* Left 7 Cols: Unified Broadsheet Dossier Chapters (01..05) */}
          <div
            ref={chapterScroll.containerRef}
            className="lg:col-span-7 space-y-3.5 sm:space-y-6"
          >
            {/* 01. Biography & Message */}
            <div ref={bindChapterRef(0)}>
              <ChapterReveal>
                {(visible) => (
                  <article
                    className={`bg-white border rounded-lg p-3.5 sm:p-7 space-y-3.5 sm:space-y-5 transition-colors duration-200 ${
                      chapterScroll.activeIndex === 0 || mobileSpy.activeIndex === 0
                        ? 'border-[#D4A12A]/80'
                        : 'border-[#E2D9C7]'
                    }`}
                  >
                    <div className="space-y-0.5 sm:space-y-1">
                      <div className="flex items-center gap-2 text-xs">
                        <span className="font-mono tabular-nums font-semibold text-[#825B08]">
                          01
                        </span>
                        <span aria-hidden="true" className="text-[#CFC6B4]">
                          ·
                        </span>
                        <span className="font-semibold text-[#825B08]">
                          Background &amp; Public Service
                        </span>
                      </div>
                      <h2 className="font-display text-xl sm:text-2xl font-bold text-[#141C2B]">
                        Biography &amp; Track Record
                      </h2>
                    </div>

                    <p className="text-sm sm:text-base text-[#3B4250] leading-[1.68] sm:leading-[1.72] max-w-prose first-letter:font-display first-letter:text-[2.75rem] sm:first-letter:text-[3.25rem] first-letter:font-bold first-letter:float-left first-letter:mr-2.5 sm:first-letter:mr-3 first-letter:mt-0.5 sm:first-letter:mt-1 first-letter:leading-none first-letter:text-[#141C2B]">
                      {aspirant.bio}
                    </p>

                    <div className="bg-[#FAF6EE] border border-[#E2D9C7] rounded-md px-3.5 py-3 sm:px-5 sm:py-4 space-y-1.5 sm:space-y-2">
                      <div className="flex items-center gap-2.5 sm:gap-3">
                        <span
                          aria-hidden="true"
                          data-visible={visible}
                          className="ngwatano-rule-draw h-[2px] w-8 sm:w-10 bg-[#D4A12A] shrink-0"
                        />
                        <p className="text-xs font-semibold tracking-wide text-[#825B08]">
                          Message to the People of Kilifi
                        </p>
                      </div>
                      <blockquote className="font-display italic text-base sm:text-xl font-medium text-[#141C2B] leading-relaxed">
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
                    className={`bg-white border rounded-lg p-3.5 sm:p-7 space-y-3 sm:space-y-4 transition-colors duration-200 ${
                      chapterScroll.activeIndex === 1 || mobileSpy.activeIndex === 1
                        ? 'border-[#D4A12A]/80'
                        : 'border-[#E2D9C7]'
                    }`}
                  >
                    <div className="flex flex-wrap items-end justify-between gap-2 sm:gap-3">
                      <div className="space-y-0.5 sm:space-y-1">
                        <div className="flex items-center gap-2 text-xs">
                          <span className="font-mono tabular-nums font-semibold text-[#825B08]">
                            02
                          </span>
                          <span aria-hidden="true" className="text-[#CFC6B4]">
                            ·
                          </span>
                          <span className="font-semibold text-[#825B08]">
                            Ward Agenda
                          </span>
                        </div>
                        <h2 className="font-display text-xl sm:text-2xl font-bold text-[#141C2B]">
                          Key Priorities
                        </h2>
                      </div>
                      <span className="font-mono tabular-nums text-xs text-[#525866]">
                        {aspirant.manifestoPillars.length}{' '}
                        {aspirant.manifestoPillars.length === 1 ? 'priority' : 'priorities'}
                      </span>
                    </div>

                    {aspirant.manifestoPillars.length === 0 ? (
                      <p className="text-sm text-[#4A505C] py-3 border-t border-[#E2D9C7]">
                        Priorities are being updated by the candidate&apos;s desk.
                      </p>
                    ) : (
                      <ol className="divide-y divide-[#E2D9C7] border-y border-[#E2D9C7]">
                        {aspirant.manifestoPillars.map((pillar, idx) => (
                          <li
                            key={pillar.id}
                            className="py-3 sm:py-4 px-2 sm:px-3 -mx-2 sm:-mx-3 rounded-md hover:bg-[#FAF6EE]/75 transition-colors duration-150 group"
                          >
                            <div className="flex items-start justify-between gap-2.5 sm:gap-4">
                              <div className="flex items-start gap-2.5 sm:gap-3.5 min-w-0">
                                <span className="font-mono tabular-nums text-xs font-semibold text-[#825B08] pt-0.5 sm:pt-1 shrink-0">
                                  {String(idx + 1).padStart(2, '0')}
                                </span>
                                <div className="space-y-0.5 sm:space-y-1 min-w-0">
                                  <h3 className="font-display text-base sm:text-lg font-bold text-[#141C2B]">
                                    {pillar.title}
                                  </h3>
                                  <p className="text-xs sm:text-sm text-[#4A505C] leading-relaxed">
                                    {pillar.summary}
                                  </p>
                                </div>
                              </div>

                              <button
                                type="button"
                                onClick={() => handleAskAboutTopic(pillar.title)}
                                title={`Ask ${aspirant.fullName} about ${pillar.title}`}
                                className="shrink-0 inline-flex items-center gap-1.5 px-2.5 py-1.5 min-h-[38px] lg:min-h-[36px] rounded-md border border-[#E2D9C7] bg-[#FAF6EE] text-xs lg:text-[11px] font-semibold text-[#214866] hover:border-[#D4A12A] hover:bg-white hover:text-[#141C2B] transition-[color,background-color,border-color,transform] duration-150 active:scale-[0.97] whitespace-nowrap"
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
                    className={`bg-white border rounded-lg p-3.5 sm:p-7 space-y-3 sm:space-y-4 transition-colors duration-200 ${
                      chapterScroll.activeIndex === 4 || mobileSpy.activeIndex === 4
                        ? 'border-[#D4A12A]/80'
                        : 'border-[#E2D9C7]'
                    }`}
                  >
                    <div className="flex flex-wrap items-end justify-between gap-3">
                      <div className="space-y-0.5 sm:space-y-1">
                        <div className="flex items-center gap-2 text-xs">
                          <span className="font-mono tabular-nums font-semibold text-[#825B08]">
                            05
                          </span>
                          <span aria-hidden="true" className="text-[#CFC6B4]">
                            ·
                          </span>
                          <span className="font-semibold text-[#825B08]">
                            Kilifi Town Hall Addresses
                          </span>
                        </div>
                        <h2 className="font-display text-xl sm:text-2xl font-bold text-[#141C2B]">
                          Campaign Videos
                        </h2>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="text-xs font-mono tabular-nums text-[#525866]">
                          {resolvedVideos.length}{' '}
                          {resolvedVideos.length === 1 ? 'video' : 'videos'}
                        </span>
                        <a
                          href={NGWATANO_YOUTUBE_CHANNEL.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#214866] hover:text-[#141C2B] whitespace-nowrap"
                        >
                          <YouTubeIcon className="w-3.5 h-3.5 shrink-0" />
                          <span>YouTube Channel</span>
                          <ExternalLink className="w-3 h-3 shrink-0" />
                        </a>
                      </div>
                    </div>

                    {resolvedVideos.length === 0 ? (
                      <div className="space-y-3 pt-2 border-t border-[#E2D9C7]">
                        <p className="text-xs sm:text-sm text-[#4A505C] leading-relaxed">
                          No individual video clip has been linked for {aspirant.fullName}{' '}
                          yet. Watch official community addresses on the{' '}
                          <a
                            href={NGWATANO_YOUTUBE_CHANNEL.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="font-semibold text-[#214866] underline hover:text-[#141C2B]"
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
                                      ? 'bg-[#141C2B] text-white border-[#141C2B]'
                                      : 'bg-[#FAF6EE] text-[#141C2B] border-[#E2D9C7] hover:border-[#D4A12A]'
                                  }`}
                                >
                                  <div className="flex items-center justify-between gap-2 text-[11px] font-mono tabular-nums">
                                    <span
                                      className={
                                        selected ? 'text-[#F0C75E]' : 'text-[#825B08]'
                                      }
                                    >
                                      Video {String(idx + 1).padStart(2, '0')}
                                    </span>
                                    <span
                                      className={
                                        selected ? 'text-[#DFD8C8]' : 'text-[#525866]'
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
            className="lg:col-span-5 lg:sticky lg:top-[76px] lg:max-h-[calc(100dvh-88px)] lg:overflow-y-auto space-y-2"
          >
            <nav
              aria-label="Profile reading sections"
              className="hidden lg:block bg-white border border-[#E2D9C7] rounded-lg px-3.5 py-2 space-y-1.5"
            >
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-[#141C2B]">
                  {PROFILE_CHAPTERS[chapterScroll.activeIndex]?.label ?? 'Profile Sections'}
                </span>
                <span className="font-mono tabular-nums text-[#825B08]">
                  {String(chapterScroll.activeIndex + 1).padStart(2, '0')} /{' '}
                  {String(PROFILE_CHAPTERS.length).padStart(2, '0')}
                </span>
              </div>
              <div className="relative h-[2px] w-full bg-[#E2D9C7] overflow-hidden rounded-full">
                <div
                  ref={chapterScroll.filamentRef}
                  data-axis="x"
                  className="h-full w-full bg-[#D4A12A] origin-left will-change-transform"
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
                      className={`py-0.5 px-2 rounded text-[11px] font-medium transition-colors whitespace-nowrap ${
                        isActive
                          ? 'bg-[#141C2B] text-[#F0C75E] font-semibold'
                          : 'text-[#4A505C] hover:bg-[#F1EAD9] hover:text-[#141C2B]'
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
              className={`bg-white border rounded-lg p-3.5 sm:p-4 space-y-2.5 transition-colors duration-200 ${
                mobileSpy.activeIndex === 5 ? 'border-[#D4A12A]/80' : 'border-[#E2D9C7]'
              } ${deskHighlight ? 'ngwatano-desk-ring' : ''}`}
            >
              <div className="space-y-0.5">
                <div className="lg:hidden flex items-center gap-2 text-xs mb-0.5">
                  <span className="font-mono tabular-nums font-semibold text-[#825B08]">
                    06
                  </span>
                  <span aria-hidden="true" className="text-[#CFC6B4]">
                    ·
                  </span>
                  <span className="font-semibold text-[#825B08]">
                    Direct Ward Channel
                  </span>
                </div>
                <h2 className="font-display text-lg font-bold text-[#141C2B] leading-snug">
                  Write to {aspirant.fullName}&apos;s Desk
                </h2>
                <p className="text-xs text-[#4A505C] leading-snug">
                  Ask about ward priorities or publish an endorsement note from your
                  Kilifi chapter.
                </p>
              </div>

              {/* Inquiry Type Segmented Control */}
              <div className="grid grid-cols-2 gap-1 p-1 bg-[#F1EAD9] rounded-lg">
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
                        ? 'bg-[#141C2B] text-[#F0C75E]'
                        : 'text-[#3B4250] hover:text-[#141C2B]'
                    }`}
                  >
                    {mode}
                  </button>
                ))}
              </div>

              {deskTopicHint && inquiryType === 'Question' && (
                <div className="ngwatano-panel-enter flex items-center justify-between gap-2 px-3 py-1.5 rounded-md bg-[#FAF6EE] border border-[#E2D9C7] text-xs">
                  <span className="text-[#3B4250] truncate">
                    Topic: <strong className="text-[#141C2B]">{deskTopicHint}</strong>
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setDeskTopicHint('');
                      setQuestion('');
                    }}
                    className="text-[11px] font-semibold text-[#214866] hover:underline shrink-0"
                  >
                    Clear
                  </button>
                </div>
              )}

              {submittedType && (
                <div
                  role="status"
                  className="ngwatano-panel-enter p-2.5 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-950 flex items-start gap-2"
                >
                  <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
                  <div className="text-xs space-y-0.5">
                    <p className="font-semibold">
                      {submittedType === 'Endorsement Note'
                        ? 'Endorsement Note Published'
                        : 'Question Recorded'}
                    </p>
                    <p className="text-emerald-800">
                      {submittedType === 'Endorsement Note'
                        ? `Asante! Your endorsement is now visible in ${aspirant.fullName}'s Community Endorsement Feed.`
                        : `Asante! Your question for ${aspirant.fullName} has been recorded for chapter review.`}
                    </p>
                  </div>
                </div>
              )}

              {formError && (
                <div
                  role="alert"
                  className="p-2.5 rounded-lg bg-red-50 border border-red-200 text-xs text-red-900"
                >
                  {formError}
                </div>
              )}

              <form onSubmit={handleInquirySubmit} className="space-y-2.5 lg:space-y-2">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 lg:gap-2">
                  <div>
                    <label
                      htmlFor="inq-name"
                      className="block text-[11px] font-semibold text-[#141C2B] mb-0.5"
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
                      className="w-full px-3 lg:px-2.5 py-2 lg:py-1.5 min-h-[44px] lg:min-h-[36px] rounded-md border border-[#D4C9B4] bg-white text-base lg:text-sm text-[#141C2B] focus:outline-none focus:ring-2 focus:ring-[#D4A12A] focus:border-[#141C2B]"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="inq-ward"
                      className="block text-[11px] font-semibold text-[#141C2B] mb-0.5"
                    >
                      Your Kilifi Ward / Area
                    </label>
                    <select
                      id="inq-ward"
                      value={senderWard}
                      onChange={(e) => setSenderWard(e.target.value)}
                      required
                      className="w-full px-3 lg:px-2.5 py-2 lg:py-1.5 min-h-[44px] lg:min-h-[36px] rounded-md border border-[#D4C9B4] bg-white text-base lg:text-sm text-[#141C2B] focus:outline-none focus:ring-2 focus:ring-[#D4A12A] focus:border-[#141C2B]"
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
                  <div className="ngwatano-accordion-inner">
                    <div className="pt-0.5">
                      <label
                        htmlFor="inq-role"
                        className="block text-[11px] font-semibold text-[#141C2B] mb-0.5"
                      >
                        Chama / Role (Optional)
                      </label>
                      <input
                        id="inq-role"
                        type="text"
                        tabIndex={inquiryType === 'Endorsement Note' ? 0 : -1}
                        value={senderRole}
                        onChange={(e) => setSenderRole(e.target.value)}
                        placeholder="e.g. Trader, Elder, Youth Representative"
                        className="w-full px-3 lg:px-2.5 py-2 lg:py-1.5 min-h-[44px] lg:min-h-[36px] rounded-md border border-[#D4C9B4] bg-white text-base lg:text-sm text-[#141C2B] focus:outline-none focus:ring-2 focus:ring-[#D4A12A] focus:border-[#141C2B]"
                      />
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 lg:gap-2">
                  <div>
                    <label
                      htmlFor="inq-phone"
                      className="block text-[11px] font-semibold text-[#141C2B] mb-0.5"
                    >
                      Phone / WhatsApp
                    </label>
                    <input
                      id="inq-phone"
                      type="tel"
                      value={senderPhone}
                      onChange={(e) => setSenderPhone(e.target.value)}
                      placeholder="07XX XXX XXX"
                      className="w-full px-3 lg:px-2.5 py-2 lg:py-1.5 min-h-[44px] lg:min-h-[36px] rounded-md border border-[#D4C9B4] bg-white text-base lg:text-sm text-[#141C2B] focus:outline-none focus:ring-2 focus:ring-[#D4A12A] focus:border-[#141C2B]"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="inq-email"
                      className="block text-[11px] font-semibold text-[#141C2B] mb-0.5"
                    >
                      Email (Optional)
                    </label>
                    <input
                      id="inq-email"
                      type="email"
                      value={senderEmail}
                      onChange={(e) => setSenderEmail(e.target.value)}
                      placeholder="Optional email"
                      className="w-full px-3 lg:px-2.5 py-2 lg:py-1.5 min-h-[44px] lg:min-h-[36px] rounded-md border border-[#D4C9B4] bg-white text-base lg:text-sm text-[#141C2B] focus:outline-none focus:ring-2 focus:ring-[#D4A12A] focus:border-[#141C2B]"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="inq-question"
                    className="block text-[11px] font-semibold text-[#141C2B] mb-0.5"
                  >
                    {inquiryType === 'Endorsement Note'
                      ? 'Your Endorsement Message'
                      : 'Your Question or Ward Feedback'}
                  </label>
                  <textarea
                    ref={questionInputRef}
                    id="inq-question"
                    rows={2}
                    value={question}
                    onChange={(e) => setQuestion(e.target.value)}
                    placeholder={
                      inquiryType === 'Endorsement Note'
                        ? 'Share why your ward or chama supports this candidate...'
                        : 'Ask about bursaries, water projects, market licensing, or ward priorities...'
                    }
                    required
                    className="w-full px-3 lg:px-2.5 py-2 lg:py-1.5 rounded-md border border-[#D4C9B4] bg-white text-base lg:text-sm text-[#141C2B] focus:outline-none focus:ring-2 focus:ring-[#D4A12A] focus:border-[#141C2B]"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-2 min-h-[44px] lg:min-h-[40px] rounded-md bg-[#D4A12A] text-[#141C2B] text-sm font-bold hover:bg-[#B8881B] transition-[background-color,transform] duration-150 active:scale-[0.98]"
                >
                  <Send className="w-4 h-4" />
                  <span>
                    {inquiryType === 'Endorsement Note'
                      ? 'Publish Endorsement Note'
                      : 'Submit Question'}
                  </span>
                </button>
              </form>
            </div>
          </aside>
        </div>
      </section>
    </div>
  );
}
