import { useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Copy,
  MapPin,
  MessageCircle,
  MessageSquarePlus,
  Send,
  User,
} from 'lucide-react';
import { buildWhatsAppShareUrl } from '../components/AspirantCard';
import { CommunityEndorsementFeed } from '../components/CommunityEndorsementFeed';
import { MobileSectionSubmenu } from '../components/MobileSectionSubmenu';
import { PolicyAlignmentMatrix } from '../components/PolicyAlignmentMatrix';
import { VideoPlayer } from '../components/VideoPlayer';
import { getAllWards } from '../data/kilifiGeography';
import {
  useRevealOnce,
  useSplitScrollProgress,
} from '../hooks/useScrollEditorial';
import {
  addAspirantInquiry,
  getAspirantBySlug,
  getCoSignedInquiryIds,
  loadDatabase,
  toggleCoSignInquiry,
} from '../services/storageService';
import type { Aspirant, AspirantInquiry } from '../types/ngwatano';

const PROFILE_CHAPTERS = [
  { id: 'biography', label: 'Biography' },
  { id: 'priorities', label: 'Priorities' },
  { id: 'matrix', label: 'Policy Matrix' },
  { id: 'endorsements', label: 'Endorsements' },
  { id: 'videos', label: 'Videos' },
] as const;

const MOBILE_DETAIL_TABS = [
  { id: 'biography', indexLabel: '01', label: 'Bio' },
  { id: 'priorities', indexLabel: '02', label: 'Priorities' },
  { id: 'matrix', indexLabel: '03', label: 'Matrix' },
  { id: 'endorsements', indexLabel: '04', label: 'Voices' },
  { id: 'videos', indexLabel: '05', label: 'Videos' },
  { id: 'desk', indexLabel: '06', label: 'Write Desk' },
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
  const [mobileChapterIdx, setMobileChapterIdx] = useState(0);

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

  const mobileSubmenuRef = useRef<HTMLDivElement | null>(null);
  const deskCardRef = useRef<HTMLDivElement | null>(null);
  const nameInputRef = useRef<HTMLInputElement | null>(null);
  const questionInputRef = useRef<HTMLTextAreaElement | null>(null);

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
    setMobileChapterIdx(0);
    loadProfile();
    window.addEventListener('ngwatano-db-updated', loadProfile);
    return () => window.removeEventListener('ngwatano-db-updated', loadProfile);
  }, [slug]);

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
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

  const scrollToMobileSpreadTop = () => {
    const node = mobileSubmenuRef.current;
    if (!node) return;
    const top = node.getBoundingClientRect().top + window.scrollY - 68;
    window.scrollTo({ top: Math.max(0, top), behavior: 'smooth' });
  };

  const handleHeroChapterJump = (chapterIdx: number) => {
    if (window.innerWidth < 1024) {
      setMobileChapterIdx(chapterIdx);
      scrollToMobileSpreadTop();
    } else {
      chapterScroll.scrollToStep(chapterIdx);
    }
  };

  const scrollToDeskAndFocus = (focusTarget: 'name' | 'question') => {
    pulseDeskCard();
    if (window.innerWidth < 1024) {
      setMobileChapterIdx(5);
      window.setTimeout(() => {
        scrollToMobileSpreadTop();
        if (focusTarget === 'name') {
          nameInputRef.current?.focus({ preventScroll: true });
        } else {
          questionInputRef.current?.focus({ preventScroll: true });
        }
      }, 90);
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
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-14 text-center text-slate-600">
        Loading aspirant profile...
      </div>
    );
  }

  if (!aspirant) {
    return (
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-14 text-center space-y-4">
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#0B1220]">
          Aspirant Profile Not Found
        </h1>
        <p className="text-sm text-slate-600">
          This profile may have been updated or removed from the directory.
        </p>
        <Link
          to="/aspirants"
          className="inline-flex items-center gap-2 px-4 py-2.5 min-h-[44px] rounded-lg bg-[#0B1220] text-[#E3B84F] text-sm font-semibold hover:bg-[#10192D] transition-colors"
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

  const safeVideoIdx =
    aspirant.videos.length > 0
      ? Math.min(activeVideoIdx, aspirant.videos.length - 1)
      : 0;
  const activeVideo = aspirant.videos[safeVideoIdx];

  return (
    <div className="bg-[#F8F6F1]">
      {/* Coastal Navy Profile Hero */}
      <section className="bg-gradient-to-b from-[#0B1220] to-[#10192D] text-white border-b border-white/10">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-5 lg:py-9 space-y-4 lg:space-y-6">
          {/* Breadcrumb & Back Navigation */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <nav
              aria-label="Breadcrumb"
              className="hidden sm:flex flex-wrap items-center gap-1.5 text-xs text-slate-400"
            >
              <Link to="/aspirants" className="hover:text-[#E3B84F] transition-colors">
                Aspirants
              </Link>
              <ChevronRight className="w-3.5 h-3.5 text-slate-600" />
              <Link
                to={`/aspirants?seat=${encodeURIComponent(aspirant.seat)}`}
                className="hover:text-[#E3B84F] transition-colors"
              >
                {aspirant.seat}
              </Link>
              {aspirant.constituency !== 'Countywide' && (
                <>
                  <ChevronRight className="w-3.5 h-3.5 text-slate-600" />
                  <Link
                    to={`/aspirants?constituency=${encodeURIComponent(
                      aspirant.constituency
                    )}`}
                    className="hover:text-[#E3B84F] transition-colors"
                  >
                    {aspirant.constituency}
                  </Link>
                </>
              )}
              <ChevronRight className="w-3.5 h-3.5 text-slate-600" />
              <span className="text-slate-200 font-medium">{aspirant.fullName}</span>
            </nav>

            <Link
              to={backToDirectoryHref}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#E3B84F] hover:underline min-h-[36px] lg:min-h-[34px]"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to {aspirant.seat} List</span>
            </Link>
          </div>

          {/* Mobile Compact Side-by-Side Lockup (<md) & Editorial Split (>=md) */}
          <div className="flex flex-col md:grid md:grid-cols-12 gap-4 md:gap-6 lg:gap-8 md:items-stretch">
            {/* Mobile Compact Top Lockup */}
            <div className="flex items-start gap-3.5 md:hidden">
              <div
                className="w-24 h-28 rounded-lg overflow-hidden border border-white/15 bg-[#10192D] shrink-0"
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
                    <User className="w-7 h-7 text-[#C69722]" />
                  </div>
                )}
              </div>

              <div className="min-w-0 flex-1 space-y-1.5">
                {(showDecisionStatus || aspirant.partyOrCoalition) && (
                  <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
                    {showDecisionStatus && (
                      <span className="font-semibold text-[#E3B84F]">
                        {aspirant.endorsedStatus}
                      </span>
                    )}
                    {showDecisionStatus && aspirant.partyOrCoalition && (
                      <span aria-hidden="true" className="text-slate-500">
                        ·
                      </span>
                    )}
                    {aspirant.partyOrCoalition && (
                      <span className="font-medium text-slate-300 truncate">
                        {aspirant.partyOrCoalition}
                      </span>
                    )}
                  </div>
                )}

                <h1 className="font-display text-2xl font-bold text-white leading-tight [text-wrap:balance]">
                  {aspirant.fullName}
                </h1>

                <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs font-medium text-slate-200">
                  <span>{aspirant.seat}</span>
                  <span aria-hidden="true" className="text-slate-500">
                    ·
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5 text-[#C69722] shrink-0" />
                    <span>{locationLabel}</span>
                  </span>
                </div>
              </div>
            </div>

            {/* Desktop Portrait */}
            <div className="hidden md:block md:col-span-5">
              <div
                ref={heroPortraitRef}
                className="rounded-lg overflow-hidden border border-white/15 bg-[#10192D] min-h-[290px] h-full"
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
                    <User className="w-12 h-12 text-[#C69722] mb-3" />
                    <span className="text-base font-semibold text-white">
                      {aspirant.fullName}
                    </span>
                  </div>
                )}
              </div>
            </div>

            <div className="md:col-span-7 flex flex-col justify-between space-y-3.5 md:space-y-5">
              <div className="hidden md:block ngwatano-panel-enter space-y-3.5">
                {(showDecisionStatus || aspirant.partyOrCoalition) && (
                  <div className="flex flex-wrap items-center gap-2 text-sm">
                    {showDecisionStatus && (
                      <>
                        <span className="font-semibold text-[#E3B84F]">
                          {aspirant.endorsedStatus}
                        </span>
                        {aspirant.partyOrCoalition && (
                          <span aria-hidden="true" className="text-slate-500">
                            ·
                          </span>
                        )}
                      </>
                    )}
                    {aspirant.partyOrCoalition && (
                      <span className="font-medium text-slate-300">
                        {aspirant.partyOrCoalition}
                      </span>
                    )}
                  </div>
                )}

                <div className="flex flex-wrap items-center gap-2 text-sm font-medium text-slate-200">
                  <span>{aspirant.seat}</span>
                  <span aria-hidden="true" className="text-slate-500">
                    ·
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <MapPin className="w-4 h-4 text-[#C69722] shrink-0" />
                    <span>{locationLabel}</span>
                  </span>
                </div>

                <h1 className="font-display text-4xl font-bold text-white [text-wrap:balance]">
                  {aspirant.fullName}
                </h1>
              </div>

              <p className="text-sm sm:text-lg text-slate-200 leading-relaxed max-w-2xl">
                &ldquo;{aspirant.tagline}&rdquo;
              </p>

              <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-2.5 sm:gap-3 pt-0.5">
                <a
                  href={buildWhatsAppShareUrl(aspirant)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-1.5 sm:gap-2 px-3 sm:px-5 py-2.5 min-h-[42px] sm:min-h-[44px] rounded-lg bg-[#C69722] text-[#0B1220] text-xs sm:text-sm font-bold hover:bg-[#AD8218] transition-[background-color,transform] duration-150 active:scale-[0.98] whitespace-nowrap"
                >
                  <MessageCircle className="w-4 h-4 shrink-0" />
                  <span className="sm:hidden">WhatsApp</span>
                  <span className="hidden sm:inline">Share on WhatsApp</span>
                </a>

                <button
                  type="button"
                  onClick={handleCopyLink}
                  className="inline-flex items-center justify-center gap-1.5 sm:gap-2 px-3 sm:px-4 py-2.5 min-h-[42px] sm:min-h-[44px] rounded-lg border border-white/25 text-white text-xs sm:text-sm font-semibold hover:bg-white/10 transition-[background-color,transform] duration-150 active:scale-[0.98] whitespace-nowrap"
                >
                  {copied ? (
                    <>
                      <Check className="w-4 h-4 text-[#E3B84F]" />
                      <span>Link Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-4 h-4" />
                      <span>Copy Link</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>

          {/* Civic Record Strip */}
          <dl className="grid grid-cols-2 sm:grid-cols-4 border-t border-white/15 pt-3.5 sm:pt-5 gap-x-4 sm:gap-x-6 gap-y-2.5 sm:gap-y-4 lg:gap-x-0">
            <div className="lg:pr-4 lg:border-r lg:border-white/10">
              <dt className="text-[11px] sm:text-xs text-slate-400">Seat Contested</dt>
              <dd className="font-display text-sm sm:text-lg font-semibold text-white mt-0.5">
                {aspirant.seat}
              </dd>
            </div>
            <div className="lg:px-6 lg:border-r lg:border-white/10">
              <dt className="text-[11px] sm:text-xs text-slate-400">Jurisdiction</dt>
              <dd className="font-display text-sm sm:text-lg font-semibold text-white mt-0.5">
                {locationLabel}
              </dd>
            </div>
            <div className="lg:px-6 lg:border-r lg:border-white/10">
              <dt className="text-[11px] sm:text-xs text-slate-400">Charter Domains</dt>
              <dd className="mt-0.5">
                <button
                  type="button"
                  onClick={() => handleHeroChapterJump(2)}
                  className="inline-flex items-center min-h-[36px] lg:min-h-0 px-1.5 -ml-1.5 lg:px-0 lg:ml-0 font-mono tabular-nums text-base sm:text-xl font-semibold text-[#E3B84F] hover:text-white transition-colors focus-visible:outline-2 focus-visible:outline-[#C69722] rounded"
                >
                  5 →
                </button>
              </dd>
            </div>
            <div className="lg:pl-6">
              <dt className="text-[11px] sm:text-xs text-slate-400">Community Endorsements</dt>
              <dd className="mt-0.5">
                <button
                  type="button"
                  onClick={() => handleHeroChapterJump(3)}
                  className="inline-flex items-center min-h-[36px] lg:min-h-0 px-1.5 -ml-1.5 lg:px-0 lg:ml-0 font-mono tabular-nums text-base sm:text-xl font-semibold text-[#E3B84F] hover:text-white transition-colors focus-visible:outline-2 focus-visible:outline-[#C69722] rounded"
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
        <section className="bg-[#F2EFE9] border-b border-[#E2DDD2]">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 py-2.5 sm:py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 sm:gap-3">
            <p className="text-xs font-semibold tracking-wide text-[#1E3A5F] shrink-0">
              Other {aspirant.seat} Contenders:
            </p>
            <div className="flex sm:flex-wrap items-center gap-2 overflow-x-auto no-scrollbar pb-0.5 sm:pb-0">
              {sameSeatContenders.map((other) => (
                <Link
                  key={other.id}
                  to={`/aspirants/${other.slug}`}
                  viewTransition
                  className="group inline-flex items-center gap-2 pl-1.5 pr-2.5 py-1.5 min-h-[40px] sm:min-h-[38px] shrink-0 rounded-lg border border-[#E2DDD2] bg-white hover:border-[#C69722] text-xs font-semibold text-[#0B1220] transition-[border-color,transform] duration-150 active:scale-[0.98]"
                >
                  {other.portraitUrl ? (
                    <img
                      src={other.portraitUrl}
                      alt=""
                      referrerPolicy="no-referrer"
                      className="w-6 h-6 sm:w-7 sm:h-7 rounded-md object-cover object-top shrink-0 border border-[#E2DDD2]"
                    />
                  ) : (
                    <span className="w-6 h-6 sm:w-7 sm:h-7 rounded-md bg-[#F2EFE9] flex items-center justify-center shrink-0">
                      <User className="w-3.5 h-3.5 text-[#1E3A5F]" />
                    </span>
                  )}
                  <span className="whitespace-nowrap">
                    {other.fullName}{' '}
                    <span className="text-slate-500 font-normal">
                      ({other.ward ? `${other.ward}, ${other.constituency}` : other.constituency})
                    </span>
                  </span>
                  <ChevronRight className="w-3.5 h-3.5 text-slate-400 group-hover:text-[#8C660D] group-hover:translate-x-0.5 transition-[transform,color] duration-150 shrink-0" />
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Main Broadsheet Reading Spread */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 py-5 sm:py-9">
        {/* Mobile & Tablet Eased Section Submenu */}
        <div ref={mobileSubmenuRef} className="lg:hidden mb-4 space-y-2">
          <MobileSectionSubmenu
            surface="stone"
            ariaLabel="Profile sections"
            items={MOBILE_DETAIL_TABS.map((t) => ({
              id: t.id,
              indexLabel: t.indexLabel,
              label:
                t.id === 'endorsements' && endorsementCount > 0
                  ? `${t.label} (${endorsementCount})`
                  : t.label,
            }))}
            activeIndex={mobileChapterIdx}
            onSelect={setMobileChapterIdx}
          />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-7 items-start">
          {/* Left 7 Cols: Unified Broadsheet Dossier Chapters (01..05) */}
          <div
            ref={chapterScroll.containerRef}
            className="lg:col-span-7 space-y-5 sm:space-y-6"
          >
            {/* 01. Biography & Message */}
            <div
              ref={(el) => {
                chapterScroll.itemRefs.current[0] = el;
              }}
              className={
                mobileChapterIdx === 0
                  ? 'ngwatano-mobile-ease block'
                  : 'hidden lg:block'
              }
            >
              <ChapterReveal>
                {(visible) => (
                  <article
                    className={`bg-white border rounded-lg p-4 sm:p-7 space-y-5 transition-colors duration-200 ${
                      chapterScroll.activeIndex === 0
                        ? 'border-[#C69722]/75'
                        : 'border-[#E2DDD2]'
                    }`}
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-2 text-xs">
                        <span className="font-mono tabular-nums font-semibold text-[#8C660D]">
                          01
                        </span>
                        <span aria-hidden="true" className="text-slate-300">
                          ·
                        </span>
                        <span className="font-semibold text-[#8C660D]">
                          Background &amp; Public Service
                        </span>
                      </div>
                      <h2 className="font-display text-2xl font-bold text-[#0B1220]">
                        Biography &amp; Track Record
                      </h2>
                    </div>

                    <p className="text-[15px] sm:text-base text-slate-700 leading-[1.72] max-w-prose first-letter:font-display first-letter:text-[3.25rem] first-letter:font-bold first-letter:float-left first-letter:mr-3 first-letter:mt-1 first-letter:leading-none first-letter:text-[#0B1220]">
                      {aspirant.bio}
                    </p>

                    <div className="bg-[#F8F6F1] border border-[#E2DDD2] rounded-md px-5 py-4 space-y-2">
                      <div className="flex items-center gap-3">
                        <span
                          aria-hidden="true"
                          data-visible={visible}
                          className="ngwatano-rule-draw h-[2px] w-10 bg-[#C69722] shrink-0"
                        />
                        <p className="text-xs font-semibold tracking-wide text-[#8C660D]">
                          Message to the People of Kilifi
                        </p>
                      </div>
                      <blockquote className="font-display italic text-lg sm:text-xl font-medium text-[#0B1220] leading-relaxed">
                        &ldquo;{aspirant.messageToKilifi}&rdquo;
                      </blockquote>
                    </div>
                  </article>
                )}
              </ChapterReveal>
            </div>

            {/* 02. Key Priorities */}
            <div
              ref={(el) => {
                chapterScroll.itemRefs.current[1] = el;
              }}
              className={
                mobileChapterIdx === 1
                  ? 'ngwatano-mobile-ease block'
                  : 'hidden lg:block'
              }
            >
              <ChapterReveal>
                {() => (
                  <section
                    className={`bg-white border rounded-lg p-4 sm:p-7 space-y-4 transition-colors duration-200 ${
                      chapterScroll.activeIndex === 1
                        ? 'border-[#C69722]/75'
                        : 'border-[#E2DDD2]'
                    }`}
                  >
                    <div className="flex flex-wrap items-end justify-between gap-3">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2 text-xs">
                          <span className="font-mono tabular-nums font-semibold text-[#8C660D]">
                            02
                          </span>
                          <span aria-hidden="true" className="text-slate-300">
                            ·
                          </span>
                          <span className="font-semibold text-[#8C660D]">
                            Ward Agenda
                          </span>
                        </div>
                        <h2 className="font-display text-2xl font-bold text-[#0B1220]">
                          Key Priorities
                        </h2>
                      </div>
                      <span className="font-mono tabular-nums text-xs text-slate-500">
                        {aspirant.manifestoPillars.length}{' '}
                        {aspirant.manifestoPillars.length === 1 ? 'priority' : 'priorities'}
                      </span>
                    </div>

                    {aspirant.manifestoPillars.length === 0 ? (
                      <p className="text-sm text-slate-600 py-3 border-t border-[#E2DDD2]">
                        Priorities are being updated by the candidate&apos;s desk.
                      </p>
                    ) : (
                      <ol className="divide-y divide-[#E2DDD2] border-y border-[#E2DDD2]">
                        {aspirant.manifestoPillars.map((pillar, idx) => (
                          <li
                            key={pillar.id}
                            className="py-4 px-2 sm:px-3 -mx-2 sm:-mx-3 rounded-md hover:bg-[#F8F6F1]/75 transition-colors duration-150 group"
                          >
                            <div className="flex items-start justify-between gap-3 sm:gap-4">
                              <div className="flex items-start gap-3 sm:gap-3.5 min-w-0">
                                <span className="font-mono tabular-nums text-xs font-semibold text-[#8C660D] pt-1 shrink-0">
                                  {String(idx + 1).padStart(2, '0')}
                                </span>
                                <div className="space-y-1 min-w-0">
                                  <h3 className="font-display text-base sm:text-lg font-bold text-[#0B1220]">
                                    {pillar.title}
                                  </h3>
                                  <p className="text-sm text-slate-600 leading-relaxed">
                                    {pillar.summary}
                                  </p>
                                </div>
                              </div>

                              <button
                                type="button"
                                onClick={() => handleAskAboutTopic(pillar.title)}
                                title={`Ask ${aspirant.fullName} about ${pillar.title}`}
                                className="shrink-0 inline-flex items-center gap-1.5 px-3 py-2 lg:px-2.5 lg:py-1.5 min-h-[40px] lg:min-h-[36px] rounded-md border border-[#E2DDD2] bg-[#F8F6F1] text-xs lg:text-[11px] font-semibold text-[#1E3A5F] hover:border-[#C69722] hover:bg-white hover:text-[#0B1220] transition-[color,background-color,border-color,transform] duration-150 active:scale-[0.97] whitespace-nowrap"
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
            <div
              ref={(el) => {
                chapterScroll.itemRefs.current[2] = el;
              }}
              className={
                mobileChapterIdx === 2
                  ? 'ngwatano-mobile-ease block'
                  : 'hidden lg:block'
              }
            >
              <ChapterReveal>
                {() => (
                  <PolicyAlignmentMatrix
                    aspirant={aspirant}
                    contenders={allContenders}
                    onAskAboutDomain={handleAskAboutTopic}
                    isActiveChapter={chapterScroll.activeIndex === 2}
                    chapterNumber="03"
                  />
                )}
              </ChapterReveal>
            </div>

            {/* 04. Community Endorsement Feed */}
            <div
              ref={(el) => {
                chapterScroll.itemRefs.current[3] = el;
              }}
              className={
                mobileChapterIdx === 3
                  ? 'ngwatano-mobile-ease block'
                  : 'hidden lg:block'
              }
            >
              <ChapterReveal>
                {() => (
                  <CommunityEndorsementFeed
                    aspirant={aspirant}
                    inquiries={inquiries}
                    coSignedIds={coSignedIds}
                    onToggleCoSign={handleToggleCoSign}
                    onStartEndorsement={handleStartEndorsement}
                    isActiveChapter={chapterScroll.activeIndex === 3}
                    chapterNumber="04"
                  />
                )}
              </ChapterReveal>
            </div>

            {/* 05. Campaign Video Hub */}
            <div
              ref={(el) => {
                chapterScroll.itemRefs.current[4] = el;
              }}
              className={
                mobileChapterIdx === 4
                  ? 'ngwatano-mobile-ease block'
                  : 'hidden lg:block'
              }
            >
              <ChapterReveal>
                {() => (
                  <section
                    className={`bg-white border rounded-lg p-4 sm:p-7 space-y-4 transition-colors duration-200 ${
                      chapterScroll.activeIndex === 4
                        ? 'border-[#C69722]/75'
                        : 'border-[#E2DDD2]'
                    }`}
                  >
                    <div className="flex items-end justify-between gap-4">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2 text-xs">
                          <span className="font-mono tabular-nums font-semibold text-[#8C660D]">
                            05
                          </span>
                          <span aria-hidden="true" className="text-slate-300">
                            ·
                          </span>
                          <span className="font-semibold text-[#8C660D]">
                            Kilifi Town Hall Addresses
                          </span>
                        </div>
                        <h2 className="font-display text-2xl font-bold text-[#0B1220]">
                          Campaign Videos
                        </h2>
                      </div>
                      <span className="text-xs font-mono tabular-nums text-slate-500">
                        {aspirant.videos.length}{' '}
                        {aspirant.videos.length === 1 ? 'video' : 'videos'}
                      </span>
                    </div>

                    {aspirant.videos.length === 0 ? (
                      <p className="text-sm text-slate-600 py-4 border-t border-[#E2DDD2]">
                        No town-hall videos posted yet.
                      </p>
                    ) : (
                      <div className="space-y-3.5">
                        {aspirant.videos.length > 1 && (
                          <div
                            role="tablist"
                            aria-label="Select campaign video"
                            className="grid grid-cols-1 sm:grid-cols-2 gap-2"
                          >
                            {aspirant.videos.map((vid, idx) => {
                              const selected = idx === safeVideoIdx;
                              return (
                                <button
                                  key={vid.id}
                                  type="button"
                                  role="tab"
                                  aria-selected={selected}
                                  onClick={() => setActiveVideoIdx(idx)}
                                  className={`text-left px-3.5 py-2.5 min-h-[44px] rounded-md border transition-[background-color,border-color,color,transform] duration-150 active:scale-[0.99] space-y-0.5 ${
                                    selected
                                      ? 'bg-[#0B1220] text-white border-[#0B1220]'
                                      : 'bg-[#F8F6F1] text-[#0B1220] border-[#E2DDD2] hover:border-[#C69722]'
                                  }`}
                                >
                                  <div className="flex items-center justify-between gap-2 text-[11px] font-mono tabular-nums">
                                    <span
                                      className={
                                        selected ? 'text-[#E3B84F]' : 'text-[#8C660D]'
                                      }
                                    >
                                      Video {String(idx + 1).padStart(2, '0')}
                                    </span>
                                    <span
                                      className={
                                        selected ? 'text-slate-300' : 'text-slate-500'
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
                            <VideoPlayer video={activeVideo} framed={false} />
                          </div>
                        )}
                      </div>
                    )}
                  </section>
                )}
              </ChapterReveal>
            </div>
          </div>

          {/* Right 5 Cols: Always-Sticky Reading Tracker + Interactive Candidate Desk (Tab 06 on Mobile) */}
          <aside
            className={`lg:col-span-5 lg:sticky lg:top-[76px] lg:max-h-[calc(100dvh-88px)] lg:overflow-y-auto space-y-2 ${
              mobileChapterIdx === 5
                ? 'ngwatano-mobile-ease block'
                : 'hidden lg:block'
            }`}
          >
            <nav
              aria-label="Profile reading sections"
              className="hidden lg:block bg-white border border-[#E2DDD2] rounded-lg px-3.5 py-2 space-y-1.5"
            >
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-[#0B1220]">
                  {PROFILE_CHAPTERS[chapterScroll.activeIndex]?.label ?? 'Profile Sections'}
                </span>
                <span className="font-mono tabular-nums text-[#8C660D]">
                  {String(chapterScroll.activeIndex + 1).padStart(2, '0')} /{' '}
                  {String(PROFILE_CHAPTERS.length).padStart(2, '0')}
                </span>
              </div>
              <div className="relative h-[2px] w-full bg-[#E2DDD2] overflow-hidden rounded-full">
                <div
                  ref={chapterScroll.filamentRef}
                  data-axis="x"
                  className="h-full w-full bg-[#C69722] origin-left will-change-transform"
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
                          ? 'bg-[#0B1220] text-[#E3B84F] font-semibold'
                          : 'text-slate-600 hover:bg-[#F2EFE9] hover:text-[#0B1220]'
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
              className={`bg-white border border-[#E2DDD2] rounded-lg p-4 space-y-2.5 ${
                deskHighlight ? 'ngwatano-desk-ring' : ''
              }`}
            >
              <div className="space-y-0.5">
                <h2 className="font-display text-lg font-bold text-[#0B1220] leading-snug">
                  Write to {aspirant.fullName}&apos;s Desk
                </h2>
                <p className="text-xs text-slate-600 leading-snug">
                  Ask about ward priorities or publish an endorsement note from your
                  Kilifi chapter.
                </p>
              </div>

              {/* Inquiry Type Segmented Control */}
              <div className="grid grid-cols-2 gap-1 p-1 bg-[#F2EFE9] rounded-lg">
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
                        ? 'bg-[#0B1220] text-[#E3B84F]'
                        : 'text-slate-700 hover:text-[#0B1220]'
                    }`}
                  >
                    {mode}
                  </button>
                ))}
              </div>

              {deskTopicHint && inquiryType === 'Question' && (
                <div className="ngwatano-panel-enter flex items-center justify-between gap-2 px-3 py-1.5 rounded-md bg-[#F8F6F1] border border-[#E2DDD2] text-xs">
                  <span className="text-slate-700 truncate">
                    Topic: <strong className="text-[#0B1220]">{deskTopicHint}</strong>
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setDeskTopicHint('');
                      setQuestion('');
                    }}
                    className="text-[11px] font-semibold text-[#1E3A5F] hover:underline shrink-0"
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
                      className="block text-[11px] font-semibold text-[#0B1220] mb-0.5"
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
                      className="w-full px-3 lg:px-2.5 py-2 lg:py-1.5 min-h-[44px] lg:min-h-[36px] rounded-md border border-[#D5CFC2] text-base lg:text-sm text-[#0B1220] focus:outline-none focus:ring-2 focus:ring-[#C69722] focus:border-[#0B1220]"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="inq-ward"
                      className="block text-[11px] font-semibold text-[#0B1220] mb-0.5"
                    >
                      Your Kilifi Ward / Area
                    </label>
                    <select
                      id="inq-ward"
                      value={senderWard}
                      onChange={(e) => setSenderWard(e.target.value)}
                      required
                      className="w-full px-3 lg:px-2.5 py-2 lg:py-1.5 min-h-[44px] lg:min-h-[36px] rounded-md border border-[#D5CFC2] bg-white text-base lg:text-sm text-[#0B1220] focus:outline-none focus:ring-2 focus:ring-[#C69722] focus:border-[#0B1220]"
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
                        className="block text-[11px] font-semibold text-[#0B1220] mb-0.5"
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
                        className="w-full px-3 lg:px-2.5 py-2 lg:py-1.5 min-h-[44px] lg:min-h-[36px] rounded-md border border-[#D5CFC2] text-base lg:text-sm text-[#0B1220] focus:outline-none focus:ring-2 focus:ring-[#C69722] focus:border-[#0B1220]"
                      />
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 lg:gap-2">
                  <div>
                    <label
                      htmlFor="inq-phone"
                      className="block text-[11px] font-semibold text-[#0B1220] mb-0.5"
                    >
                      Phone / WhatsApp
                    </label>
                    <input
                      id="inq-phone"
                      type="tel"
                      value={senderPhone}
                      onChange={(e) => setSenderPhone(e.target.value)}
                      placeholder="07XX XXX XXX"
                      className="w-full px-3 lg:px-2.5 py-2 lg:py-1.5 min-h-[44px] lg:min-h-[36px] rounded-md border border-[#D5CFC2] text-base lg:text-sm text-[#0B1220] focus:outline-none focus:ring-2 focus:ring-[#C69722] focus:border-[#0B1220]"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="inq-email"
                      className="block text-[11px] font-semibold text-[#0B1220] mb-0.5"
                    >
                      Email (Optional)
                    </label>
                    <input
                      id="inq-email"
                      type="email"
                      value={senderEmail}
                      onChange={(e) => setSenderEmail(e.target.value)}
                      placeholder="Optional email"
                      className="w-full px-3 lg:px-2.5 py-2 lg:py-1.5 min-h-[44px] lg:min-h-[36px] rounded-md border border-[#D5CFC2] text-base lg:text-sm text-[#0B1220] focus:outline-none focus:ring-2 focus:ring-[#C69722] focus:border-[#0B1220]"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="inq-question"
                    className="block text-[11px] font-semibold text-[#0B1220] mb-0.5"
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
                    className="w-full px-3 lg:px-2.5 py-2 lg:py-1.5 rounded-md border border-[#D5CFC2] text-base lg:text-sm text-[#0B1220] focus:outline-none focus:ring-2 focus:ring-[#C69722] focus:border-[#0B1220]"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-2 min-h-[44px] lg:min-h-[40px] rounded-md bg-[#C69722] text-[#0B1220] text-sm font-bold hover:bg-[#AD8218] transition-[background-color,transform] duration-150 active:scale-[0.98]"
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

        {/* Mobile Chapter Prev / Next Bar */}
        <div className="lg:hidden mt-5 pt-4 border-t border-[#E2DDD2] flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => {
              setMobileChapterIdx((prev) =>
                prev === 0 ? MOBILE_DETAIL_TABS.length - 1 : prev - 1
              );
              scrollToMobileSpreadTop();
            }}
            className="inline-flex items-center gap-1 px-3 py-2 min-h-[40px] rounded-md border border-[#D5CFC2] bg-white text-xs font-semibold text-[#0B1220]"
          >
            <ChevronLeft className="w-4 h-4" />
            <span>
              {
                MOBILE_DETAIL_TABS[
                  mobileChapterIdx === 0
                    ? MOBILE_DETAIL_TABS.length - 1
                    : mobileChapterIdx - 1
                ].label
              }
            </span>
          </button>

          <span className="font-mono tabular-nums text-[11px] text-slate-500">
            {String(mobileChapterIdx + 1).padStart(2, '0')} /{' '}
            {String(MOBILE_DETAIL_TABS.length).padStart(2, '0')}
          </span>

          <button
            type="button"
            onClick={() => {
              setMobileChapterIdx((prev) => (prev + 1) % MOBILE_DETAIL_TABS.length);
              scrollToMobileSpreadTop();
            }}
            className="inline-flex items-center gap-1 px-3 py-2 min-h-[40px] rounded-md bg-[#0B1220] text-[#E3B84F] text-xs font-semibold"
          >
            <span>
              {
                MOBILE_DETAIL_TABS[
                  (mobileChapterIdx + 1) % MOBILE_DETAIL_TABS.length
                ].label
              }
            </span>
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </section>
    </div>
  );
}
