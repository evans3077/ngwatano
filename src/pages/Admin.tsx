import { useEffect, useMemo, useRef, useState, type ChangeEvent, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  ArrowDown,
  ArrowUp,
  Check,
  Cloud,
  Copy,
  Database,
  Download,
  ExternalLink,
  KeyRound,
  LogIn,
  LogOut,
  Megaphone,
  Pencil,
  Plus,
  RefreshCw,
  RotateCcw,
  Search,
  ShieldCheck,
  Trash2,
  Upload,
  Video,
} from 'lucide-react';
import { MobileSectionSubmenu } from '../components/MobileSectionSubmenu';
import {
  ALL_CONSTITUENCY_NAMES,
  getWardsForConstituency,
} from '../data/kilifiGeography';
import { useNgwatanoData } from '../context/NgwatanoDataContext';
import {
  downloadTextFile,
  exportInquiriesCsv,
  exportMembersCsv,
  slugifyName,
} from '../services/storageService';
import {
  EVENT_CATEGORIES,
  EVENT_STATUSES,
  SEAT_TYPES,
  type Aspirant,
  type AspirantInquiry,
  type CampaignVideo,
  type CommitteeMember,
  type CommunityEvent,
  type EventCategory,
  type EventStatus,
  type SeatType,
} from '../types/ngwatano';
import {
  prefersReducedMotion,
  useHorizontalTabCenter,
} from '../hooks/useScrollEditorial';
import { formatLocationLabel, formatShortDateRange } from '../utils/calendarUtils';
import { usePageSeo } from '../utils/seo';

type AdminTab =
  | 'aspirants'
  | 'events'
  | 'committee'
  | 'members'
  | 'inquiries'
  | 'backup';

const ADMIN_TABS: { id: AdminTab; label: string; mobileLabel: string }[] = [
  { id: 'aspirants', label: 'Aspirants & Videos', mobileLabel: 'Aspirants' },
  { id: 'events', label: 'Events & Notices', mobileLabel: 'Events' },
  { id: 'committee', label: 'Committee', mobileLabel: 'Committee' },
  { id: 'members', label: 'Members', mobileLabel: 'Members' },
  { id: 'inquiries', label: 'Voter Inquiries', mobileLabel: 'Inquiries' },
  { id: 'backup', label: 'Backup & Settings', mobileLabel: 'Backup' },
];

export function Admin() {
  usePageSeo({
    title: 'Ngwatano Admin — Internal Secretariat Portal',
    description:
      'Protected administrative console for NGWATANO — The Kilifi Kamba Community.',
    path: '/admin',
    robots: 'noindex, nofollow',
  });

  const {
    database: db,
    authReady,
    isAdmin,
    authChecking,
    setupRequired,
    passcodeConfiguredByEnv,
    dbConnected,
    cloudSyncing,
    cloudError,
    isCatalogSeeded,
    hasSeedMeta,
    enableAdminAuth,
    signInWithPasscode,
    setupInitialPasscode,
    signOutAdmin,
    refreshPublicData,
    refreshAdminData,
    saveAnnouncement,
    upsertAspirant,
    deleteAspirant,
    addVideoToAspirant,
    updateVideoOnAspirant,
    removeVideoFromAspirant,
    upsertEvent,
    deleteEvent,
    toggleEventMajorAnnouncement,
    setEventStatus,
    upsertCommitteeMember,
    deleteCommitteeMember,
    moveCommitteeMember,
    setInquiryStatus,
    seedInitialCatalog,
    resetCatalogToSeed,
    importDatabaseJsonToCloud,
    exportFullSnapshotJson,
  } = useNgwatanoData();

  useEffect(() => {
    enableAdminAuth();
  }, [enableAdminAuth]);

  const [passcodeInput, setPasscodeInput] = useState('');
  const [confirmPasscodeInput, setConfirmPasscodeInput] = useState('');
  const [authError, setAuthError] = useState('');
  const [signingIn, setSigningIn] = useState(false);
  const [actionBusy, setActionBusy] = useState(false);
  const [actionError, setActionError] = useState('');

  const [activeTab, setActiveTab] = useState<AdminTab>('aspirants');
  const adminTablistRef = useRef<HTMLDivElement | null>(null);
  const adminWorkspaceRef = useRef<HTMLElement | null>(null);
  const toastTimerRef = useRef<number | null>(null);
  useHorizontalTabCenter(adminTablistRef, activeTab);
  const [toast, setToast] = useState<string>('');

  // Aspirant Editor State
  const [editingAspirantId, setEditingAspirantId] = useState<string | null>(null);
  const [showAspirantForm, setShowAspirantForm] = useState(false);
  const [aspName, setAspName] = useState('');
  const [aspSeat, setAspSeat] = useState<SeatType>('MP');
  const [aspConstituency, setAspConstituency] = useState('Malindi');
  const [aspWard, setAspWard] = useState('');
  const [aspParty, setAspParty] = useState('Ngwatano Unity Slate');
  const [aspStatus, setAspStatus] =
    useState<Aspirant['endorsedStatus']>('Endorsed');
  const [aspFeatured, setAspFeatured] = useState(false);
  const [aspTagline, setAspTagline] = useState('');
  const [aspBio, setAspBio] = useState('');
  const [aspMessage, setAspMessage] = useState('');
  const [aspPortrait, setAspPortrait] = useState('');
  const [aspGalleryUrlsText, setAspGalleryUrlsText] = useState('');
  const [aspWhatsapp, setAspWhatsapp] = useState('');
  const [aspPillarsText, setAspPillarsText] = useState('');
  const [confirmDeleteAspId, setConfirmDeleteAspId] = useState<string | null>(null);

  // Campaign Video Publisher State (Add & Edit)
  const [videoTargetId, setVideoTargetId] = useState<string>('');
  const [editingVideoId, setEditingVideoId] = useState<string | null>(null);
  const [videoTitle, setVideoTitle] = useState('');
  const [videoUrl, setVideoUrl] = useState('');
  const [videoDate, setVideoDate] = useState(() =>
    new Date().toISOString().slice(0, 10)
  );
  const [videoDuration, setVideoDuration] = useState('');
  const [videoDesc, setVideoDesc] = useState('');

  // Event Editor State
  const [editingEventId, setEditingEventId] = useState<string | null>(null);
  const [showEventForm, setShowEventForm] = useState(false);
  const [evtTitle, setEvtTitle] = useState('');
  const [evtCategory, setEvtCategory] = useState<EventCategory>('Baraza');
  const [evtStatus, setEvtStatus] = useState<EventStatus>('Upcoming');
  const [evtDate, setEvtDate] = useState('2026-12-20');
  const [evtEndDate, setEvtEndDate] = useState('');
  const [evtTime, setEvtTime] = useState('10:00 A.M.');
  const [evtVenue, setEvtVenue] = useState('');
  const [evtConstituency, setEvtConstituency] = useState('Malindi');
  const [evtWard, setEvtWard] = useState('');
  const [evtHost, setEvtHost] = useState('');
  const [evtPoster, setEvtPoster] = useState('');
  const [evtSummary, setEvtSummary] = useState('');
  const [evtFeatured, setEvtFeatured] = useState(false);
  const [evtIsMajorAnnouncement, setEvtIsMajorAnnouncement] = useState(false);
  const [confirmDeleteEvtId, setConfirmDeleteEvtId] = useState<string | null>(null);

  // Announcement Banner State
  const [annEnabled, setAnnEnabled] = useState<boolean>(
    () => db.announcement.enabled
  );
  const [annText, setAnnText] = useState<string>(() => db.announcement.text);
  const [annLinkLabel, setAnnLinkLabel] = useState<string>(
    () => db.announcement.linkLabel
  );
  const [annLinkTo, setAnnLinkTo] = useState<string>(
    () => db.announcement.linkTo
  );

  // Leadership Committee Editor State
  const [editingComId, setEditingComId] = useState<string | null>(null);
  const [showComForm, setShowComForm] = useState(false);
  const [comName, setComName] = useState('');
  const [comRole, setComRole] = useState('');
  const [comCategory, setComCategory] =
    useState<CommitteeMember['category']>('Executive');
  const [comChapter, setComChapter] = useState('Kilifi Countywide');
  const [comContact, setComContact] = useState('');
  const [comResp, setComResp] = useState('');
  const [confirmDeleteComId, setConfirmDeleteComId] = useState<string | null>(
    null
  );

  // Members Filter State
  const [memberSearch, setMemberSearch] = useState('');
  const [memberConstituencyFilter, setMemberConstituencyFilter] = useState('All');
  const [memberRoleFilter, setMemberRoleFilter] = useState('All');

  // Inquiries Filter State
  const [inquirySearch, setInquirySearch] = useState('');
  const [inquiryStatusFilter, setInquiryStatusFilter] = useState<'All' | AspirantInquiry['status']>('All');

  // Backup State
  const [backupError, setBackupError] = useState('');
  const [confirmReset, setConfirmReset] = useState(false);

  const handleSelectTab = (tab: AdminTab) => {
    setActiveTab(tab);
    if (typeof window !== 'undefined' && adminWorkspaceRef.current) {
      const rect = adminWorkspaceRef.current.getBoundingClientRect();
      if (rect.top < 56) {
        const top = rect.top + window.scrollY - 64;
        window.scrollTo({
          top: Math.max(0, top),
          behavior: prefersReducedMotion() ? 'auto' : 'smooth',
        });
      }
    }
  };

  const notify = (msg: string) => {
    setToast(msg);
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToast('');
      toastTimerRef.current = null;
    }, 3500);
  };

  useEffect(() => {
    return () => {
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  const runAdminAction = async (fn: () => Promise<void>) => {
    setActionError('');
    setActionBusy(true);
    try {
      await fn();
    } catch (err) {
      setActionError(
        err instanceof Error
          ? err.message
          : 'Unable to save update to the database.'
      );
    } finally {
      setActionBusy(false);
    }
  };

  useEffect(() => {
    setAnnEnabled(db.announcement.enabled);
    setAnnText(db.announcement.text);
    setAnnLinkLabel(db.announcement.linkLabel);
    setAnnLinkTo(db.announcement.linkTo);
  }, [db.announcement]);

  useEffect(() => {
    if (db.aspirants.length === 0) return;
    if (!videoTargetId || !db.aspirants.some((a) => a.id === videoTargetId)) {
      setVideoTargetId(db.aspirants[0].id);
    }
  }, [db.aspirants, videoTargetId]);

  const filteredMembers = useMemo(() => {
    const q = memberSearch.trim().toLowerCase();
    return db.members.filter((m) => {
      if (
        memberConstituencyFilter !== 'All' &&
        m.constituency !== memberConstituencyFilter
      ) {
        return false;
      }
      if (memberRoleFilter !== 'All' && m.interest !== memberRoleFilter) {
        return false;
      }
      if (q) {
        const hay = `${m.fullName} ${m.phone} ${m.email ?? ''} ${m.constituency} ${m.ward} ${m.notes ?? ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [db.members, memberSearch, memberConstituencyFilter, memberRoleFilter]);

  const filteredInquiries = useMemo(() => {
    const q = inquirySearch.trim().toLowerCase();
    return db.inquiries.filter((inq) => {
      if (
        inquiryStatusFilter !== 'All' &&
        inq.status !== inquiryStatusFilter
      ) {
        return false;
      }
      if (q) {
        const hay = `${inq.senderName} ${inq.senderPhone} ${inq.senderEmail ?? ''} ${inq.senderWard} ${inq.aspirantName} ${inq.question}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [db.inquiries, inquirySearch, inquiryStatusFilter]);

  const handlePasscodeSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (signingIn) return;
    setAuthError('');

    if (!passcodeInput.trim()) {
      setAuthError('Please enter your admin passcode.');
      return;
    }

    if (setupRequired) {
      if (passcodeInput.length < 8) {
        setAuthError('Please choose a passcode of at least 8 characters.');
        return;
      }
      if (passcodeInput !== confirmPasscodeInput) {
        setAuthError('Passcodes do not match. Please re-enter and confirm.');
        return;
      }
    }

    setSigningIn(true);
    try {
      if (setupRequired) {
        await setupInitialPasscode(passcodeInput);
      } else {
        await signInWithPasscode(passcodeInput);
      }
      setPasscodeInput('');
      setConfirmPasscodeInput('');
    } catch (err) {
      setAuthError(
        err instanceof Error
          ? err.message
          : 'Sign-in could not be completed. Please try again.'
      );
    } finally {
      setSigningIn(false);
    }
  };

  if (!authReady || authChecking) {
    return (
      <div className="bg-[#F8FAFC] py-12 sm:py-16 px-4 sm:px-6">
        <div className="max-w-md mx-auto bg-white border border-[#CBD5E1] rounded-lg p-6 sm:p-8 text-center space-y-3">
          <Cloud className="w-8 h-8 text-[#5B3D00] mx-auto animate-pulse" />
          <h1 className="font-display text-xl font-bold text-[#0B111C]">
            Checking Ngwatano Admin Session
          </h1>
          <p className="text-sm text-[#1F2735]">
            Verifying admin session with the server...
          </p>
        </div>
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className="bg-[#F8FAFC] py-10 sm:py-16 px-4 sm:px-6">
        <div className="max-w-md mx-auto bg-white border border-[#CBD5E1] rounded-lg overflow-hidden">
          <div className="bg-[#EEF2F6] text-[#0B111C] border-b border-[#CBD5E1] p-5 sm:p-8 space-y-3">
            <div className="w-11 h-11 rounded-lg bg-[#0D1524] text-[#F7D154] flex items-center justify-center">
              <KeyRound className="w-5 h-5" />
            </div>
            <p className="text-xs font-semibold text-[#5B3D00]">
              {setupRequired
                ? 'First-Run Admin Setup'
                : 'Server-Verified Secretariat Access'}
            </p>
            <h1 className="font-display text-2xl font-bold text-[#0B111C]">
              {setupRequired
                ? 'Set Ngwatano Admin Passcode'
                : 'Sign in to Ngwatano Admin'}
            </h1>
            <p className="text-sm text-[#1F2735] leading-relaxed">
              {setupRequired
                ? 'No ADMIN_PASSCODE environment variable is configured yet. Create an initial passcode below (minimum 8 characters) to claim admin access for this server.'
                : 'Enter the Ngwatano admin passcode to manage candidate profiles, videos, Kilifi barazas, registered members, and resident inquiries.'}
            </p>
          </div>

          <form onSubmit={(e) => void handlePasscodeSubmit(e)} className="p-5 sm:p-8 space-y-4">
            {authError && (
              <div
                role="alert"
                className="p-3 rounded-lg bg-red-50 border border-red-700 text-xs text-red-900"
              >
                {authError}
              </div>
            )}

            <div>
              <label
                htmlFor="admin-passcode"
                className="block text-xs font-semibold text-[#0B111C] mb-1.5"
              >
                {setupRequired ? 'New Admin Passcode' : 'Admin Passcode'}
              </label>
              <input
                id="admin-passcode"
                type="password"
                autoComplete={setupRequired ? 'new-password' : 'current-password'}
                required
                minLength={setupRequired ? 8 : 1}
                value={passcodeInput}
                onChange={(e) => setPasscodeInput(e.target.value)}
                placeholder={
                  setupRequired
                    ? 'At least 8 characters'
                    : 'Enter server admin passcode'
                }
                className="w-full px-3.5 py-2.5 min-h-[44px] rounded-lg border border-[#5E697B] bg-white text-base sm:text-sm text-[#0B111C] focus:border-[#0B111C]"
              />
            </div>

            {setupRequired && (
              <div>
                <label
                  htmlFor="admin-passcode-confirm"
                  className="block text-xs font-semibold text-[#0B111C] mb-1.5"
                >
                  Confirm Admin Passcode
                </label>
                <input
                  id="admin-passcode-confirm"
                  type="password"
                  autoComplete="new-password"
                  required
                  minLength={8}
                  value={confirmPasscodeInput}
                  onChange={(e) => setConfirmPasscodeInput(e.target.value)}
                  placeholder="Re-enter passcode"
                  className="w-full px-3.5 py-2.5 min-h-[44px] rounded-lg border border-[#5E697B] bg-white text-base sm:text-sm text-[#0B111C] focus:border-[#0B111C]"
                />
              </div>
            )}

            <button
              type="submit"
              disabled={signingIn}
              className="w-full inline-flex items-center justify-center gap-2.5 px-5 py-3 min-h-[44px] rounded-lg bg-[#0D1524] text-white text-sm font-bold hover:bg-[#152033] disabled:opacity-60 transition-colors"
            >
              <LogIn className="w-4 h-4" />
              <span>
                {signingIn
                  ? setupRequired
                    ? 'Saving Passcode...'
                    : 'Verifying Passcode...'
                  : setupRequired
                  ? 'Save Passcode & Open Admin'
                  : 'Sign In to Admin'}
              </span>
            </button>

            <p className="text-xs text-[#363F4F] leading-relaxed">
              {setupRequired
                ? 'For production on HostAfrica, set ADMIN_PASSCODE in your server environment variables — it always takes precedence over this initial setup.'
                : 'Passcodes are verified strictly on the server and unlock a signed HTTP-only admin session.'}
            </p>
          </form>
        </div>
      </div>
    );
  }

  const openNewAspirantForm = () => {
    setEditingAspirantId(null);
    setAspName('');
    setAspSeat('MP');
    setAspConstituency('Malindi');
    setAspWard('');
    setAspParty('Ngwatano Unity Slate');
    setAspStatus('Endorsed');
    setAspFeatured(false);
    setAspTagline('');
    setAspBio('');
    setAspMessage('');
    setAspPortrait('');
    setAspGalleryUrlsText('');
    setAspWhatsapp('');
    setAspPillarsText('Clean Water Access | Expand reliable piped water across wards.');
    setShowAspirantForm(true);
  };

  const openEditAspirantForm = (a: Aspirant) => {
    setEditingAspirantId(a.id);
    setAspName(a.fullName);
    setAspSeat(a.seat);
    setAspConstituency(a.constituency);
    setAspWard(a.ward ?? '');
    setAspParty(a.partyOrCoalition);
    setAspStatus(a.endorsedStatus);
    setAspFeatured(a.featured);
    setAspTagline(a.tagline);
    setAspBio(a.bio);
    setAspMessage(a.messageToKilifi);
    setAspPortrait(a.portraitUrl);
    const extraGalleryUrls = (a.galleryUrls ?? []).filter(
      (u) => u.trim() && u.trim() !== a.portraitUrl.trim()
    );
    setAspGalleryUrlsText(extraGalleryUrls.join('\n'));
    setAspWhatsapp(a.whatsappNumber ?? '');
    setAspPillarsText(
      a.manifestoPillars.map((p) => `${p.title} | ${p.summary}`).join('\n')
    );
    setShowAspirantForm(true);
  };

  const handleDuplicateAspirant = (a: Aspirant) => {
    const duplicate: Aspirant = {
      ...a,
      id: `asp-${Date.now()}`,
      slug: `${slugifyName(a.fullName)}-copy-${Date.now().toString().slice(-4)}`,
      fullName: `${a.fullName} (Copy)`,
      featured: false,
      portraitUrl: '',
      galleryUrls: [],
      createdAt: new Date().toISOString(),
      manifestoPillars: a.manifestoPillars.map((p, idx) => ({
        ...p,
        id: `pil-${Date.now()}-${idx}`,
      })),
      videos: a.videos.map((v, idx) => ({
        ...v,
        id: `vid-${Date.now()}-${idx}`,
      })),
    };
    void runAdminAction(async () => {
      await upsertAspirant(duplicate);
      openEditAspirantForm(duplicate);
      notify(`Duplicated ${a.fullName} — add this candidate's own photo URLs below`);
    });
  };

  const handleSaveAspirant = (e: FormEvent) => {
    e.preventDefault();
    if (!aspName.trim() || !aspTagline.trim()) return;

    const existing = editingAspirantId
      ? db.aspirants.find((a) => a.id === editingAspirantId)
      : undefined;

    const parsedPillars = aspPillarsText
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean)
      .map((line, i) => {
        const [title, ...rest] = line.split('|');
        return {
          id: `pil-${Date.now()}-${i}`,
          title: (title ?? '').trim(),
          summary: rest.join('|').trim() || 'Key community development priority.',
        };
      });

    const isCountywide =
      aspSeat === 'Governor' ||
      aspSeat === 'Senator' ||
      aspSeat === 'Women Representative';

    const parsedExtras = aspGalleryUrlsText
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean);
    const primaryUrl = aspPortrait.trim() || parsedExtras[0] || '';
    const combinedGallery = Array.from(
      new Set([primaryUrl, ...parsedExtras].filter(Boolean))
    ).slice(0, 10);

    const record: Aspirant = {
      id: existing?.id ?? `asp-${Date.now()}`,
      slug: existing?.slug ?? `${slugifyName(aspName)}-${Date.now().toString().slice(-4)}`,
      fullName: aspName.trim(),
      seat: aspSeat,
      constituency: isCountywide ? 'Countywide' : aspConstituency,
      ward: aspSeat === 'MCA' && aspWard ? aspWard : undefined,
      homeRoots: existing?.homeRoots,
      partyOrCoalition: aspParty.trim() || 'Ngwatano Unity Slate',
      endorsedStatus: aspStatus,
      featured: aspFeatured,
      tagline: aspTagline.trim(),
      bio: aspBio.trim() || `${aspName.trim()} is a community leader in Kilifi County.`,
      messageToKilifi:
        aspMessage.trim() || 'Working together for a united and prosperous Kilifi County.',
      portraitUrl: primaryUrl,
      galleryUrls: combinedGallery.length > 0 ? combinedGallery : undefined,
      credentials: existing?.credentials,
      whatsappNumber: aspWhatsapp.trim() || undefined,
      manifestoPillars: parsedPillars,
      policyCommitments: existing?.policyCommitments,
      videos: existing?.videos ?? [],
      createdAt: existing?.createdAt ?? new Date().toISOString(),
    };

    void runAdminAction(async () => {
      await upsertAspirant(record);
      setShowAspirantForm(false);
      notify(existing ? `Updated ${record.fullName}` : `Added ${record.fullName}`);
    });
  };

  const resetVideoForm = () => {
    setEditingVideoId(null);
    setVideoTitle('');
    setVideoUrl('');
    setVideoDate(new Date().toISOString().slice(0, 10));
    setVideoDuration('');
    setVideoDesc('');
  };

  const handleSaveVideo = (e: FormEvent) => {
    e.preventDefault();
    if (!videoTargetId || !videoTitle.trim() || !videoUrl.trim()) return;

    const payload: CampaignVideo = {
      id: editingVideoId ?? `vid-${Date.now()}`,
      title: videoTitle.trim(),
      url: videoUrl.trim(),
      publishedAt: videoDate || new Date().toISOString().slice(0, 10),
      duration: videoDuration.trim() || undefined,
      description: videoDesc.trim() || undefined,
    };

    void runAdminAction(async () => {
      if (editingVideoId) {
        await updateVideoOnAspirant(videoTargetId, payload);
      } else {
        await addVideoToAspirant(videoTargetId, payload);
      }
      resetVideoForm();
      notify(
        editingVideoId
          ? 'Updated campaign video details'
          : 'Campaign video attached to aspirant profile'
      );
    });
  };

  const openNewEventForm = () => {
    setEditingEventId(null);
    setEvtTitle('');
    setEvtCategory('Baraza');
    setEvtStatus('Upcoming');
    setEvtDate(new Date().toISOString().slice(0, 10));
    setEvtEndDate('');
    setEvtTime('10:00 A.M.');
    setEvtVenue('');
    setEvtConstituency('Malindi');
    setEvtWard('');
    setEvtHost('');
    setEvtPoster('');
    setEvtSummary('');
    setEvtFeatured(true);
    setEvtIsMajorAnnouncement(false);
    setShowEventForm(true);
  };

  const openEditEventForm = (evt: CommunityEvent) => {
    setEditingEventId(evt.id);
    setEvtTitle(evt.title);
    setEvtCategory(evt.category);
    setEvtStatus(evt.status);
    setEvtDate(evt.date);
    setEvtEndDate(evt.endDate ?? '');
    setEvtTime(evt.timeLabel);
    setEvtVenue(evt.venue);
    setEvtConstituency(evt.constituency);
    setEvtWard(evt.ward ?? '');
    setEvtHost(evt.chairpersonOrHost ?? '');
    setEvtPoster(evt.posterUrl ?? '');
    setEvtSummary(evt.summary);
    setEvtFeatured(evt.featured);
    setEvtIsMajorAnnouncement(evt.isMajorAnnouncement);
    setShowEventForm(true);
  };

  const handleSaveEvent = (e: FormEvent) => {
    e.preventDefault();
    if (!evtTitle.trim() || !evtVenue.trim()) return;

    const trimmedEnd = evtEndDate.trim();
    const record: CommunityEvent = {
      id: editingEventId ?? `evt-${Date.now()}`,
      title: evtTitle.trim(),
      category: evtCategory,
      status: evtStatus,
      date: evtDate,
      endDate: trimmedEnd && trimmedEnd >= evtDate ? trimmedEnd : undefined,
      timeLabel: evtTime.trim() || '9:00 A.M.',
      venue: evtVenue.trim(),
      constituency: evtConstituency,
      ward: evtWard.trim() || undefined,
      chairpersonOrHost: evtHost.trim() || undefined,
      posterUrl: evtPoster.trim() || undefined,
      summary: evtSummary.trim(),
      featured: evtFeatured,
      isMajorAnnouncement: evtIsMajorAnnouncement,
    };

    void runAdminAction(async () => {
      await upsertEvent(record);
      setShowEventForm(false);
      notify(
        editingEventId
          ? `Updated calendar item "${record.title}"`
          : `Published "${record.title}" to live calendar`
      );
    });
  };

  const handleImportJsonFile = (e: ChangeEvent<HTMLInputElement>) => {
    setBackupError('');
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 1_800_000) {
      setBackupError(
        'Backup file exceeds the 1.8 MB limit supported for browser restore.'
      );
      e.target.value = '';
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const text = String(reader.result ?? '');
      void (async () => {
        try {
          setActionBusy(true);
          await importDatabaseJsonToCloud(text);
          notify('Full JSON backup restored to MySQL database');
        } catch (err) {
          setBackupError(
            err instanceof Error ? err.message : 'Failed to restore JSON backup file.'
          );
        } finally {
          setActionBusy(false);
        }
      })();
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const availableAspirantWards =
    aspConstituency === 'Countywide'
      ? []
      : getWardsForConstituency(aspConstituency);

  const availableEventWards =
    evtConstituency === 'Countywide'
      ? []
      : getWardsForConstituency(evtConstituency);

  return (
    <div className="bg-[#F8FAFC]">
      {/* Admin Daylight Header + Cloud Database Status Strip */}
      <section className="bg-[#F8FAFC] border-b border-[#CBD5E1]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-6">
          <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
            <div className="space-y-1.5">
              <p className="inline-flex items-center gap-2 text-xs font-semibold text-[#5B3D00]">
                <span aria-hidden="true" className="h-[2px] w-4 bg-[#8E6300] shrink-0" />
                <span>Official Secretariat Records &amp; Updates</span>
              </p>
              <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#0B111C]">
                Ngwatano Admin
              </h1>
              <p className="text-sm text-[#1F2735] max-w-2xl">
                Signed in via{' '}
                <span className="font-semibold text-[#0B111C]">
                  server-verified admin session
                </span>
                . Updates save directly to the MySQL database via the Ngwatano API
                and appear across all phones and computers.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
              <button
                type="button"
                disabled={cloudSyncing || actionBusy}
                onClick={() =>
                  void runAdminAction(async () => {
                    await refreshPublicData();
                    await refreshAdminData();
                    notify('Synced latest records from database');
                  })
                }
                className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 min-h-[44px] sm:min-h-[40px] rounded-lg border border-[#5E697B] bg-white text-xs font-semibold text-[#0B111C] hover:border-[#0B111C] hover:bg-[#EEF2F6] disabled:opacity-60 transition-colors whitespace-nowrap"
              >
                <RefreshCw
                  className={`w-3.5 h-3.5 text-[#5B3D00] ${
                    cloudSyncing || actionBusy ? 'animate-spin' : ''
                  }`}
                />
                <span>Refresh Data</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  const date = new Date().toISOString().slice(0, 10);
                  downloadTextFile(
                    `ngwatano-backup-${date}.json`,
                    exportFullSnapshotJson(),
                    'application/json'
                  );
                  notify('Downloaded full JSON backup');
                }}
                className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 min-h-[44px] sm:min-h-[40px] rounded-lg border border-[#5E697B] bg-white text-xs font-semibold text-[#0B111C] hover:border-[#0B111C] hover:bg-[#EEF2F6] transition-colors whitespace-nowrap"
              >
                <Download className="w-3.5 h-3.5 text-[#5B3D00]" />
                <span>Quick JSON Backup</span>
              </button>

              <button
                type="button"
                onClick={() => void signOutAdmin()}
                className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 min-h-[44px] sm:min-h-[40px] rounded-lg bg-white border border-[#0D1524] text-xs font-semibold text-[#0B111C] hover:bg-[#EEF2F6] transition-colors whitespace-nowrap"
              >
                <LogOut className="w-3.5 h-3.5 text-[#5B3D00]" />
                <span>Sign Out</span>
              </button>
            </div>
          </div>

          {/* Data Status Summary Strip */}
          <div className="flex overflow-x-auto no-scrollbar gap-2.5 sm:grid sm:grid-cols-6 lg:grid-cols-5 sm:gap-3">
            <div className="bg-white border border-[#CBD5E1] rounded-lg px-3.5 sm:px-4 py-2.5 sm:py-3 min-w-[120px] sm:min-w-0 shrink-0 sm:col-span-2 lg:col-span-1">
              <p className="text-xs text-[#363F4F]">Aspirants</p>
              <p className="font-mono tabular-nums text-lg sm:text-xl font-bold text-[#0B111C] mt-0.5">
                {db.aspirants.length}
              </p>
            </div>
            <div className="bg-white border border-[#CBD5E1] rounded-lg px-3.5 sm:px-4 py-2.5 sm:py-3 min-w-[125px] sm:min-w-0 shrink-0 sm:col-span-2 lg:col-span-1">
              <p className="text-xs text-[#363F4F]">Events &amp; Barazas</p>
              <p className="font-mono tabular-nums text-lg sm:text-xl font-bold text-[#0B111C] mt-0.5">
                {db.events.length}
              </p>
            </div>
            <div className="bg-white border border-[#CBD5E1] rounded-lg px-3.5 sm:px-4 py-2.5 sm:py-3 min-w-[125px] sm:min-w-0 shrink-0 sm:col-span-2 lg:col-span-1">
              <p className="text-xs text-[#363F4F]">Committee Leads</p>
              <p className="font-mono tabular-nums text-lg sm:text-xl font-bold text-[#0B111C] mt-0.5">
                {db.committee.length}
              </p>
            </div>
            <div className="bg-white border border-[#CBD5E1] rounded-lg px-3.5 sm:px-4 py-2.5 sm:py-3 min-w-[115px] sm:min-w-0 shrink-0 sm:col-span-3 lg:col-span-1">
              <p className="text-xs text-[#363F4F]">Members</p>
              <p className="font-mono tabular-nums text-lg sm:text-xl font-bold text-[#5B3D00] mt-0.5">
                {db.members.length}
              </p>
            </div>
            <div className="bg-white border border-[#CBD5E1] rounded-lg px-3.5 sm:px-4 py-2.5 sm:py-3 min-w-[125px] sm:min-w-0 shrink-0 sm:col-span-3 lg:col-span-1">
              <p className="text-xs text-[#363F4F]">Voter Inquiries</p>
              <p className="font-mono tabular-nums text-lg sm:text-xl font-bold text-[#5B3D00] mt-0.5">
                {db.inquiries.length}
              </p>
            </div>
          </div>

          {(cloudError || actionError) && (
            <div
              role="alert"
              className="flex items-start gap-2.5 text-xs text-red-900 bg-red-50 border border-red-700 rounded-lg px-4 py-3"
            >
              <AlertCircle className="w-4 h-4 text-red-700 shrink-0 mt-0.5" />
              <p>{actionError || cloudError}</p>
            </div>
          )}

          {!dbConnected ? (
            <div className="flex items-start gap-2.5 text-xs text-[#1F2735] bg-[#FFFBEB] border border-[#8E6300] rounded-lg px-4 py-3">
              <Database className="w-4 h-4 text-[#5B3D00] shrink-0 mt-0.5" />
              <p>
                <strong>Read-Only Preview Mode (MySQL Not Connected):</strong> Public
                pages are displaying bundled initial records. Configure{' '}
                <code className="font-mono text-[11px]">DB_HOST</code>,{' '}
                <code className="font-mono text-[11px]">DB_NAME</code>,{' '}
                <code className="font-mono text-[11px]">DB_USER</code>, and{' '}
                <code className="font-mono text-[11px]">DB_PASSWORD</code> on the
                server and import{' '}
                <code className="font-mono text-[11px]">server/schema.sql</code> in
                HostAfrica phpMyAdmin to enable saving changes.
              </p>
            </div>
          ) : (!isCatalogSeeded || !hasSeedMeta) ? (
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-[#F8FAFC] border border-[#8E6300] rounded-lg px-4 py-3">
              <div className="flex items-start gap-2.5 text-xs text-[#1F2735]">
                <Database className="w-4 h-4 text-[#5B3D00] shrink-0 mt-0.5" />
                <p>
                  <strong>Database Catalog Not Initialized Yet:</strong> Public pages
                  are currently showing the built-in Ngwatano starter records. Publish
                  the initial candidates, events, and announcement to MySQL so changes
                  sync everywhere.
                </p>
              </div>
              <button
                type="button"
                disabled={actionBusy}
                onClick={() =>
                  void runAdminAction(async () => {
                    await seedInitialCatalog();
                    notify('Initialized community catalog in MySQL database');
                  })
                }
                className="px-4 py-2.5 min-h-[44px] rounded-lg bg-[#0D1524] text-white text-xs font-bold hover:bg-[#152033] disabled:opacity-60 shrink-0 whitespace-nowrap"
              >
                {actionBusy ? 'Initializing...' : 'Initialize Catalog in MySQL'}
              </button>
            </div>
          ) : (
            <div className="flex items-start gap-2.5 text-xs text-[#1F2735] bg-[#EEF2F6] border border-[#CBD5E1] rounded-lg px-3.5 sm:px-4 py-2">
              <ShieldCheck className="w-4 h-4 text-[#5B3D00] shrink-0 mt-0.5" />
              <p className="text-xs">
                <strong>MySQL Database Connected:</strong> Every update you publish is
                stored on the server and appears live on every visitor&apos;s device.
                Download a <strong>JSON Backup</strong> anytime for offline records.
              </p>
            </div>
          )}
        </div>
      </section>

      {/* Desktop Tabs Bar (Mobile/Tablet uses sticky sitewide MobileSectionSubmenu below) */}
      <section className="hidden lg:block bg-white border-b border-[#CBD5E1]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-3 flex items-center justify-between gap-3">
          <div
            ref={adminTablistRef}
            role="tablist"
            aria-label="Admin workspace sections"
            className="flex flex-wrap items-center gap-1.5 p-1 bg-[#EEF2F6] rounded-lg"
          >
            {ADMIN_TABS.map((tab) => (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={activeTab === tab.id}
                onClick={() => handleSelectTab(tab.id)}
                className={`px-3.5 py-2 min-h-[40px] rounded-md text-sm font-semibold text-center whitespace-nowrap shrink-0 transition-colors ${
                  activeTab === tab.id
                    ? 'bg-[#0D1524] text-[#F7D154]'
                    : 'text-[#1F2735] hover:text-[#0B111C] hover:bg-white'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {toast && (
            <div
              role="status"
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-emerald-50 border border-emerald-700 text-xs font-semibold text-emerald-950"
            >
              <Check className="w-4 h-4 text-emerald-700" />
              <span>{toast}</span>
            </div>
          )}
        </div>
      </section>

      <section
        ref={adminWorkspaceRef}
        className="max-w-6xl mx-auto px-4 sm:px-6 pt-0 pb-8 lg:py-10"
      >
        <MobileSectionSubmenu
          sticky
          surface="cream"
          ariaLabel="Admin workspace sections"
          items={ADMIN_TABS.map((tab) => ({
            id: tab.id,
            label: tab.mobileLabel,
          }))}
          activeIndex={Math.max(
            0,
            ADMIN_TABS.findIndex((tab) => tab.id === activeTab)
          )}
          onSelect={(idx) => {
            const picked = ADMIN_TABS[idx];
            if (picked) handleSelectTab(picked.id);
          }}
        />

        {toast && (
          <div
            role="status"
            className="lg:hidden mt-3 inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-emerald-50 border border-emerald-700 text-xs font-semibold text-emerald-950"
          >
            <Check className="w-4 h-4 text-emerald-700" />
            <span>{toast}</span>
          </div>
        )}

        <div key={activeTab} className="ngwatano-panel-enter pt-4 lg:pt-0 space-y-8">
          {/* TAB 1: ASPIRANTS & VIDEOS */}
          {activeTab === 'aspirants' && (
          <div className="space-y-8">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h2 className="font-display text-xl font-bold text-[#0B111C]">
                  Aspirant Profiles
                </h2>
                <p className="text-sm text-[#1F2735]">
                  Add, edit, duplicate, or delete candidate profiles across all 5 seats
                  and 35 Kilifi wards.
                </p>
              </div>
              <button
                type="button"
                onClick={openNewAspirantForm}
                className="inline-flex items-center gap-2 px-4 py-2.5 min-h-[44px] rounded-lg bg-[#0D1524] text-white text-sm font-bold hover:bg-[#152033] transition-colors whitespace-nowrap"
              >
                <Plus className="w-4 h-4" />
                <span>Add Aspirant</span>
              </button>
            </div>

            {showAspirantForm && (
              <form
                onSubmit={handleSaveAspirant}
                className="bg-white border border-[#CBD5E1] rounded-lg p-5 sm:p-6 space-y-5"
              >
                <div className="flex items-center justify-between gap-4 border-b border-[#CBD5E1] pb-3">
                  <h3 className="font-display text-lg font-bold text-[#0B111C]">
                    {editingAspirantId ? 'Edit Aspirant Profile' : 'New Aspirant Profile'}
                  </h3>
                  <button
                    type="button"
                    onClick={() => setShowAspirantForm(false)}
                    className="inline-flex items-center px-2 py-1 min-h-[44px] sm:min-h-0 text-xs font-semibold text-[#1F2735] hover:text-[#0B111C]"
                  >
                    Cancel
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-[#0B111C] mb-1">
                      Full Name
                    </label>
                    <input
                      type="text"
                      required
                      value={aspName}
                      onChange={(e) => setAspName(e.target.value)}
                      placeholder="e.g. Hon. Mwangi Mutuku"
                      className="w-full px-3 py-2.5 min-h-[44px] rounded-lg border border-[#5E697B] text-base sm:text-sm"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[#0B111C] mb-1">
                      Electoral Seat
                    </label>
                    <select
                      value={aspSeat}
                      onChange={(e) => setAspSeat(e.target.value as SeatType)}
                      className="w-full px-3 py-2.5 min-h-[44px] rounded-lg border border-[#5E697B] bg-white text-base sm:text-sm"
                    >
                      {SEAT_TYPES.map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[#0B111C] mb-1">
                      Endorsement Status
                    </label>
                    <select
                      value={aspStatus}
                      onChange={(e) =>
                        setAspStatus(e.target.value as Aspirant['endorsedStatus'])
                      }
                      className="w-full px-3 py-2.5 min-h-[44px] rounded-lg border border-[#5E697B] bg-white text-base sm:text-sm"
                    >
                      <option value="Official Flagbearer">Official Flagbearer</option>
                      <option value="Endorsed">Endorsed</option>
                      <option value="Community Candidate">Community Candidate</option>
                      <option value="Archived">Archived</option>
                    </select>
                  </div>

                  {(aspSeat === 'MP' || aspSeat === 'MCA') && (
                    <div>
                      <label className="block text-xs font-semibold text-[#0B111C] mb-1">
                        Constituency
                      </label>
                      <select
                        value={
                          aspConstituency === 'Countywide' ? 'Malindi' : aspConstituency
                        }
                        onChange={(e) => {
                          setAspConstituency(e.target.value);
                          setAspWard('');
                        }}
                        className="w-full px-3 py-2.5 min-h-[44px] rounded-lg border border-[#5E697B] bg-white text-base sm:text-sm"
                      >
                        {ALL_CONSTITUENCY_NAMES.map((c) => (
                          <option key={c} value={c}>
                            {c}
                          </option>
                        ))}
                      </select>
                    </div>
                  )}

                  {aspSeat === 'MCA' && (
                    <div>
                      <label className="block text-xs font-semibold text-[#0B111C] mb-1">
                        Ward
                      </label>
                      <select
                        value={aspWard}
                        onChange={(e) => setAspWard(e.target.value)}
                        className="w-full px-3 py-2.5 min-h-[44px] rounded-lg border border-[#5E697B] bg-white text-base sm:text-sm"
                      >
                        <option value="">Select Ward</option>
                        {availableAspirantWards.map((w) => (
                          <option key={w} value={w}>
                            {w}
                          </option>
                        ))}
                      </select>
                    </div>
                  )}

                  <div>
                    <label className="block text-xs font-semibold text-[#0B111C] mb-1">
                      Party / Slate
                    </label>
                    <input
                      type="text"
                      value={aspParty}
                      onChange={(e) => setAspParty(e.target.value)}
                      className="w-full px-3 py-2.5 min-h-[44px] rounded-lg border border-[#5E697B] text-base sm:text-sm"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[#0B111C] mb-1">
                      Primary Portrait URL (This Aspirant Only)
                    </label>
                    <input
                      type="text"
                      value={aspPortrait}
                      onChange={(e) => setAspPortrait(e.target.value)}
                      placeholder="/assets/aistudio/... or https://..."
                      className="w-full px-3 py-2.5 min-h-[44px] rounded-lg border border-[#5E697B] text-base sm:text-sm"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[#0B111C] mb-1">
                      WhatsApp Contact (Optional)
                    </label>
                    <input
                      type="text"
                      value={aspWhatsapp}
                      onChange={(e) => setAspWhatsapp(e.target.value)}
                      placeholder="2547XXXXXXXX"
                      className="w-full px-3 py-2.5 min-h-[44px] rounded-lg border border-[#5E697B] text-base sm:text-sm"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#0B111C] mb-1">
                    Additional Gallery Photo URLs for This Aspirant (Optional — one URL per line)
                  </label>
                  <textarea
                    rows={2}
                    value={aspGalleryUrlsText}
                    onChange={(e) => setAspGalleryUrlsText(e.target.value)}
                    placeholder="https://... (up to 10 own photos displayed on their profile & gallery)"
                    className="w-full px-3 py-2 rounded-lg border border-[#5E697B] text-base sm:text-sm font-mono"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#0B111C] mb-1">
                    Campaign Tagline / Slogan
                  </label>
                  <input
                    type="text"
                    required
                    value={aspTagline}
                    onChange={(e) => setAspTagline(e.target.value)}
                    placeholder="Concise one-line platform summary"
                    className="w-full px-3 py-2.5 min-h-[44px] rounded-lg border border-[#5E697B] text-base sm:text-sm"
                  />
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-[#0B111C] mb-1">
                      Biography
                    </label>
                    <textarea
                      rows={3}
                      value={aspBio}
                      onChange={(e) => setAspBio(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg border border-[#5E697B] text-base sm:text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#0B111C] mb-1">
                      Message to the People of Kilifi
                    </label>
                    <textarea
                      rows={3}
                      value={aspMessage}
                      onChange={(e) => setAspMessage(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg border border-[#5E697B] text-base sm:text-sm"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#0B111C] mb-1">
                    Manifesto Pillars (One per line: Title | Description)
                  </label>
                  <textarea
                    rows={3}
                    value={aspPillarsText}
                    onChange={(e) => setAspPillarsText(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-[#5E697B] text-base sm:text-sm font-mono"
                  />
                </div>

                <label className="inline-flex items-center gap-2.5 min-h-[44px] text-sm text-[#0B111C] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={aspFeatured}
                    onChange={(e) => setAspFeatured(e.target.checked)}
                    className="w-4 h-4 rounded border-[#5E697B]"
                  />
                  <span>Feature on Home spotlight</span>
                </label>

                <div className="flex flex-wrap items-center gap-3 pt-2">
                  <button
                    type="submit"
                    className="px-5 py-2.5 min-h-[44px] rounded-lg bg-[#0D1524] text-[#F7D154] text-sm font-semibold hover:bg-[#152033] transition-colors"
                  >
                    {editingAspirantId ? 'Save Changes' : 'Create Aspirant'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowAspirantForm(false)}
                    className="px-4 py-2.5 min-h-[44px] rounded-lg border border-[#5E697B] text-sm font-semibold text-[#1F2735] hover:bg-[#EEF2F6]"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            )}

            {/* Aspirants List: Mobile/Tablet Stacked Cards + Desktop Table */}
            <div className="bg-white border border-[#CBD5E1] rounded-lg overflow-hidden">
              <div className="lg:hidden divide-y divide-[#CBD5E1]">
                {db.aspirants.map((a) => (
                  <div key={a.id} className="p-4 space-y-3">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0 space-y-0.5">
                        <div className="font-semibold text-[#0B111C]">{a.fullName}</div>
                        <p className="text-xs text-[#1F2735]">
                          {a.seat} ·{' '}
                          {a.ward ? `${a.ward}, ${a.constituency}` : a.constituency}
                        </p>
                      </div>
                      <span className="text-xs font-semibold text-[#0D3456] shrink-0">
                        {a.endorsedStatus}
                      </span>
                    </div>

                    <p className="text-xs text-[#363F4F] line-clamp-2">{a.tagline}</p>

                    <div className="flex items-center justify-between gap-2 pt-2 border-t border-[#CBD5E1]">
                      <span className="font-mono tabular-nums text-xs text-[#363F4F]">
                        {a.videos.length} {a.videos.length === 1 ? 'video' : 'videos'}
                      </span>
                      <div className="flex items-center gap-1">
                        <Link
                          to={`/aspirants/${a.slug}`}
                          aria-label={`View ${a.fullName}`}
                          className="w-11 h-11 inline-flex items-center justify-center rounded-lg text-[#1F2735] hover:bg-[#EEF2F6] hover:text-[#0B111C]"
                        >
                          <ExternalLink className="w-4 h-4" />
                        </Link>
                        <button
                          type="button"
                          onClick={() => openEditAspirantForm(a)}
                          aria-label={`Edit ${a.fullName}`}
                          className="w-11 h-11 inline-flex items-center justify-center rounded-lg text-[#1F2735] hover:bg-[#EEF2F6] hover:text-[#0B111C]"
                        >
                          <Pencil className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDuplicateAspirant(a)}
                          aria-label={`Duplicate ${a.fullName}`}
                          className="w-11 h-11 inline-flex items-center justify-center rounded-lg text-[#1F2735] hover:bg-[#EEF2F6] hover:text-[#0B111C]"
                        >
                          <Copy className="w-4 h-4" />
                        </button>
                        {confirmDeleteAspId === a.id ? (
                          <button
                            type="button"
                            onClick={() =>
                              void runAdminAction(async () => {
                                await deleteAspirant(a.id);
                                setConfirmDeleteAspId(null);
                                notify(`Removed ${a.fullName}`);
                              })
                            }
                            className="px-3 py-2 min-h-[44px] rounded-lg bg-red-700 text-white text-xs font-semibold"
                          >
                            Confirm
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteAspId(a.id)}
                            aria-label={`Delete ${a.fullName}`}
                            className="w-11 h-11 inline-flex items-center justify-center rounded-lg text-red-700 hover:bg-red-50"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              <div className="hidden lg:block overflow-x-auto">
                <table className="w-full text-left border-collapse text-sm">
                  <thead>
                    <tr className="border-b border-[#CBD5E1] bg-[#EEF2F6] text-xs text-[#1F2735]">
                      <th className="py-3 px-4 font-semibold">Candidate</th>
                      <th className="py-3 px-4 font-semibold">Seat &amp; Area</th>
                      <th className="py-3 px-4 font-semibold">Status</th>
                      <th className="py-3 px-4 font-semibold">Videos</th>
                      <th className="py-3 px-4 font-semibold text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#CBD5E1]">
                    {db.aspirants.map((a) => (
                      <tr key={a.id} className="hover:bg-[#F8FAFC]">
                        <td className="py-3.5 px-4">
                          <div className="font-semibold text-[#0B111C]">{a.fullName}</div>
                          <div className="text-xs text-[#363F4F] line-clamp-1">
                            {a.tagline}
                          </div>
                        </td>
                        <td className="py-3.5 px-4 text-[#1F2735] whitespace-nowrap">
                          {a.seat} ·{' '}
                          {a.ward ? `${a.ward}, ${a.constituency}` : a.constituency}
                        </td>
                        <td className="py-3.5 px-4 text-xs font-semibold text-[#1F2735] whitespace-nowrap">
                          {a.endorsedStatus}
                        </td>
                        <td className="py-3.5 px-4 font-mono tabular-nums text-[#1F2735]">
                          {a.videos.length}
                        </td>
                        <td className="py-3.5 px-4 text-right whitespace-nowrap">
                          <div className="inline-flex items-center gap-1">
                            <Link
                              to={`/aspirants/${a.slug}`}
                              className="w-10 h-10 inline-flex items-center justify-center rounded-lg text-[#1F2735] hover:bg-[#EEF2F6] hover:text-[#0B111C]"
                              title="View public profile"
                            >
                              <ExternalLink className="w-4 h-4" />
                            </Link>
                            <button
                              type="button"
                              onClick={() => openEditAspirantForm(a)}
                              className="w-10 h-10 inline-flex items-center justify-center rounded-lg text-[#1F2735] hover:bg-[#EEF2F6] hover:text-[#0B111C]"
                              title="Edit aspirant"
                            >
                              <Pencil className="w-4 h-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDuplicateAspirant(a)}
                              className="w-10 h-10 inline-flex items-center justify-center rounded-lg text-[#1F2735] hover:bg-[#EEF2F6] hover:text-[#0B111C]"
                              title="Duplicate aspirant"
                            >
                              <Copy className="w-4 h-4" />
                            </button>
                            {confirmDeleteAspId === a.id ? (
                              <button
                                type="button"
                                onClick={() =>
                                  void runAdminAction(async () => {
                                    await deleteAspirant(a.id);
                                    setConfirmDeleteAspId(null);
                                    notify(`Removed ${a.fullName}`);
                                  })
                                }
                                className="px-3 py-2 min-h-[40px] rounded-lg bg-red-700 text-white text-xs font-semibold"
                              >
                                Confirm
                              </button>
                            ) : (
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteAspId(a.id)}
                                className="w-10 h-10 inline-flex items-center justify-center rounded-lg text-red-700 hover:bg-red-50"
                                title="Delete aspirant"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Media & Video Publisher (Add / Edit / Remove) */}
            <div className="bg-white border border-[#CBD5E1] rounded-lg p-5 sm:p-6 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="space-y-1">
                  <h3 className="font-display text-lg font-bold text-[#0B111C] flex items-center gap-2">
                    <Video className="w-5 h-5 text-[#5B3D00]" />
                    <span>
                      {editingVideoId
                        ? 'Edit Campaign Video'
                        : 'Campaign Video Publisher'}
                    </span>
                  </h3>
                  <p className="text-sm text-[#1F2735]">
                    Attach, edit, or remove YouTube/Vimeo campaign videos on any
                    aspirant&apos;s page.
                  </p>
                </div>
                {editingVideoId && (
                  <button
                    type="button"
                    onClick={resetVideoForm}
                    className="inline-flex items-center min-h-[44px] sm:min-h-0 px-2 text-xs font-semibold text-[#1F2735] hover:text-[#0B111C]"
                  >
                    Cancel Edit
                  </button>
                )}
              </div>

              <form
                onSubmit={handleSaveVideo}
                className="grid grid-cols-1 md:grid-cols-12 gap-3"
              >
                <div className="md:col-span-4">
                  <label className="block text-xs font-semibold text-[#0B111C] mb-1">
                    Select Aspirant
                  </label>
                  <select
                    value={videoTargetId}
                    disabled={Boolean(editingVideoId)}
                    onChange={(e) => {
                      setVideoTargetId(e.target.value);
                      resetVideoForm();
                    }}
                    className="w-full px-3 py-2.5 min-h-[44px] rounded-lg border border-[#5E697B] bg-white text-base sm:text-sm disabled:bg-[#EEF2F6]"
                  >
                    {db.aspirants.map((a) => (
                      <option key={a.id} value={a.id}>
                        {a.fullName} ({a.seat})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="md:col-span-4">
                  <label className="block text-xs font-semibold text-[#0B111C] mb-1">
                    Video Title
                  </label>
                  <input
                    type="text"
                    required
                    value={videoTitle}
                    onChange={(e) => setVideoTitle(e.target.value)}
                    placeholder="e.g. Malindi Town Hall Remarks"
                    className="w-full px-3 py-2.5 min-h-[44px] rounded-lg border border-[#5E697B] text-base sm:text-sm"
                  />
                </div>

                <div className="md:col-span-4">
                  <label className="block text-xs font-semibold text-[#0B111C] mb-1">
                    YouTube / Vimeo URL
                  </label>
                  <input
                    type="url"
                    required
                    value={videoUrl}
                    onChange={(e) => setVideoUrl(e.target.value)}
                    placeholder="https://www.youtube.com/watch?v=..."
                    className="w-full px-3 py-2.5 min-h-[44px] rounded-lg border border-[#5E697B] text-base sm:text-sm"
                  />
                </div>

                <div className="md:col-span-3">
                  <label className="block text-xs font-semibold text-[#0B111C] mb-1">
                    Publish Date
                  </label>
                  <input
                    type="date"
                    value={videoDate}
                    onChange={(e) => setVideoDate(e.target.value)}
                    className="w-full px-3 py-2.5 min-h-[44px] rounded-lg border border-[#5E697B] text-base sm:text-sm"
                  />
                </div>

                <div className="md:col-span-2">
                  <label className="block text-xs font-semibold text-[#0B111C] mb-1">
                    Duration
                  </label>
                  <input
                    type="text"
                    value={videoDuration}
                    onChange={(e) => setVideoDuration(e.target.value)}
                    placeholder="e.g. 4:30"
                    className="w-full px-3 py-2.5 min-h-[44px] rounded-lg border border-[#5E697B] text-base sm:text-sm"
                  />
                </div>

                <div className="md:col-span-4">
                  <label className="block text-xs font-semibold text-[#0B111C] mb-1">
                    Short Summary (Optional)
                  </label>
                  <input
                    type="text"
                    value={videoDesc}
                    onChange={(e) => setVideoDesc(e.target.value)}
                    placeholder="Brief summary of the speech or ward tour"
                    className="w-full px-3 py-2.5 min-h-[44px] rounded-lg border border-[#5E697B] text-base sm:text-sm"
                  />
                </div>

                <div className="md:col-span-3 flex items-end">
                  <button
                    type="submit"
                    className="w-full px-4 py-2.5 min-h-[44px] rounded-lg bg-[#0D1524] text-white text-sm font-bold hover:bg-[#152033] transition-colors"
                  >
                    {editingVideoId ? 'Save Video Changes' : 'Publish Video'}
                  </button>
                </div>
              </form>

              {videoTargetId && (
                <div className="pt-3 border-t border-[#CBD5E1] space-y-2">
                  <p className="text-xs font-semibold text-[#1F2735]">
                    Published Videos for Selected Aspirant:
                  </p>
                  {(() => {
                    const target = db.aspirants.find((a) => a.id === videoTargetId);
                    if (!target || target.videos.length === 0) {
                      return (
                        <p className="text-xs text-[#363F4F]">
                          No videos attached yet.
                        </p>
                      );
                    }
                    return (
                      <ul className="divide-y divide-[#CBD5E1]">
                        {target.videos.map((v) => (
                          <li
                            key={v.id}
                            className="py-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 sm:gap-3 text-sm"
                          >
                            <div className="min-w-0">
                              <span className="font-medium text-[#0B111C] block truncate">
                                {v.title}
                              </span>
                              <span className="text-xs text-[#363F4F] font-mono block truncate">
                                {v.publishedAt}
                                {v.duration ? ` · ${v.duration}` : ''} · {v.url}
                              </span>
                            </div>
                            <div className="flex items-center gap-2 shrink-0">
                              <button
                                type="button"
                                onClick={() => {
                                  setEditingVideoId(v.id);
                                  setVideoTitle(v.title);
                                  setVideoUrl(v.url);
                                  setVideoDate(v.publishedAt);
                                  setVideoDuration(v.duration ?? '');
                                  setVideoDesc(v.description ?? '');
                                }}
                                className="inline-flex items-center justify-center min-h-[44px] min-w-[44px] lg:min-h-0 lg:min-w-0 px-2.5 lg:px-0 text-xs font-semibold text-[#1F2735] hover:underline"
                              >
                                Edit
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  void runAdminAction(async () => {
                                    await removeVideoFromAspirant(target.id, v.id);
                                    if (editingVideoId === v.id) resetVideoForm();
                                    notify('Removed campaign video');
                                  })
                                }
                                className="inline-flex items-center justify-center min-h-[44px] min-w-[44px] lg:min-h-0 lg:min-w-0 px-2.5 lg:px-0 text-xs font-semibold text-red-700 hover:underline"
                              >
                                Remove
                              </button>
                            </div>
                          </li>
                        ))}
                      </ul>
                    );
                  })()}
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB 2: EVENTS & ANNOUNCEMENT BAR */}
        {activeTab === 'events' && (
          <div className="space-y-8">
            <form
              onSubmit={(e: FormEvent) => {
                e.preventDefault();
                void runAdminAction(async () => {
                  await saveAnnouncement({
                    enabled: annEnabled,
                    text: annText.trim(),
                    linkLabel: annLinkLabel.trim() || 'View Details',
                    linkTo: annLinkTo.trim() || '/events',
                  });
                  notify('Updated top community announcement bar');
                });
              }}
              className="bg-white border border-[#CBD5E1] rounded-lg p-5 sm:p-6 space-y-4"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#CBD5E1] pb-3">
                <div>
                  <h2 className="font-display text-lg font-bold text-[#0B111C]">
                    Top Announcement Bar
                  </h2>
                  <p className="text-xs text-[#1F2735]">
                    Displays urgent community notices at the top of every page.
                  </p>
                </div>
                <label className="inline-flex items-center gap-2.5 min-h-[44px] sm:min-h-0 text-sm font-semibold text-[#0B111C] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={annEnabled}
                    onChange={(e) => setAnnEnabled(e.target.checked)}
                    className="w-4 h-4 rounded border-[#5E697B]"
                  />
                  <span>Show Banner</span>
                </label>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
                <div className="md:col-span-6">
                  <label className="block text-xs font-semibold text-[#0B111C] mb-1">
                    Notice Text
                  </label>
                  <input
                    type="text"
                    value={annText}
                    onChange={(e) => setAnnText(e.target.value)}
                    placeholder="Upcoming Kilifi County Ngwatano Delegates Baraza — Malindi Town Hall"
                    className="w-full px-3 py-2.5 min-h-[44px] rounded-lg border border-[#5E697B] text-base sm:text-sm"
                  />
                </div>
                <div className="md:col-span-3">
                  <label className="block text-xs font-semibold text-[#0B111C] mb-1">
                    Link Label
                  </label>
                  <input
                    type="text"
                    value={annLinkLabel}
                    onChange={(e) => setAnnLinkLabel(e.target.value)}
                    placeholder="View Schedule"
                    className="w-full px-3 py-2.5 min-h-[44px] rounded-lg border border-[#5E697B] text-base sm:text-sm"
                  />
                </div>
                <div className="md:col-span-3">
                  <label className="block text-xs font-semibold text-[#0B111C] mb-1">
                    Destination Page
                  </label>
                  <select
                    value={annLinkTo}
                    onChange={(e) => setAnnLinkTo(e.target.value)}
                    className="w-full px-3 py-2.5 min-h-[44px] rounded-lg border border-[#5E697B] bg-white text-base sm:text-sm"
                  >
                    <option value="/events">Events (/events)</option>
                    <option value="/aspirants">Aspirants (/aspirants)</option>
                    <option value="/gallery">Gallery &amp; Videos (/gallery)</option>
                    <option value="/join">Join Ngwatano (/join)</option>
                    <option value="/about">About (/about)</option>
                  </select>
                </div>
              </div>

              <div className="flex justify-end">
                <button
                  type="submit"
                  className="w-full sm:w-auto px-4 py-2.5 min-h-[44px] rounded-lg bg-[#0D1524] text-[#F7D154] text-sm font-semibold hover:bg-[#152033] transition-colors"
                >
                  Save Announcement
                </button>
              </div>
            </form>

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h2 className="font-display text-xl font-bold text-[#0B111C]">
                  Calendar Events &amp; Major Announcements
                </h2>
                <p className="text-sm text-[#1F2735]">
                  Manage scheduled barazas, welfare forums, ceremonies, and pinned
                  major announcements synced to the Events and Home pages.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-3 shrink-0">
                <Link
                  to="/events"
                  className="inline-flex items-center gap-1.5 px-3.5 py-2.5 min-h-[44px] rounded-lg border border-[#5E697B] bg-white text-xs font-semibold text-[#0D3456] hover:text-[#0B111C] hover:border-[#8E6300] transition-colors whitespace-nowrap"
                >
                  <span>Open Live Calendar</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </Link>
                <button
                  type="button"
                  onClick={openNewEventForm}
                  className="inline-flex items-center gap-2 px-4 py-2.5 min-h-[44px] rounded-lg bg-[#0D1524] text-white text-sm font-bold hover:bg-[#152033] transition-colors whitespace-nowrap"
                >
                  <Plus className="w-4 h-4" />
                  <span>Add Event or Notice</span>
                </button>
              </div>
            </div>

            {showEventForm && (
              <form
                onSubmit={handleSaveEvent}
                className="ngwatano-panel-enter bg-white border border-[#CBD5E1] rounded-lg p-5 sm:p-6 space-y-5"
              >
                <h3 className="font-display text-lg font-bold text-[#0B111C]">
                  {editingEventId
                    ? 'Edit Calendar Event or Notice'
                    : 'New Calendar Event or Major Announcement'}
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  <div className="sm:col-span-2 lg:col-span-1">
                    <label className="block text-xs font-semibold text-[#0B111C] mb-1">
                      Title
                    </label>
                    <input
                      type="text"
                      required
                      value={evtTitle}
                      onChange={(e) => setEvtTitle(e.target.value)}
                      placeholder="e.g. Malindi Ward Delegates Baraza"
                      className="w-full px-3 py-2.5 min-h-[44px] rounded-lg border border-[#5E697B] text-base sm:text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#0B111C] mb-1">
                      Category
                    </label>
                    <select
                      value={evtCategory}
                      onChange={(e) => setEvtCategory(e.target.value as EventCategory)}
                      className="w-full px-3 py-2.5 min-h-[44px] rounded-lg border border-[#5E697B] bg-white text-base sm:text-sm"
                    >
                      {EVENT_CATEGORIES.map((cat) => (
                        <option key={cat} value={cat}>
                          {cat}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#0B111C] mb-1">
                      Status
                    </label>
                    <select
                      value={evtStatus}
                      onChange={(e) => setEvtStatus(e.target.value as EventStatus)}
                      className="w-full px-3 py-2.5 min-h-[44px] rounded-lg border border-[#5E697B] bg-white text-base sm:text-sm"
                    >
                      {EVENT_STATUSES.map((st) => (
                        <option key={st} value={st}>
                          {st}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[#0B111C] mb-1">
                      Start Date
                    </label>
                    <input
                      type="date"
                      required
                      value={evtDate}
                      onChange={(e) => setEvtDate(e.target.value)}
                      className="w-full px-3 py-2.5 min-h-[44px] rounded-lg border border-[#5E697B] text-base sm:text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#0B111C] mb-1">
                      End Date (Optional, Multi-Day)
                    </label>
                    <input
                      type="date"
                      min={evtDate}
                      value={evtEndDate}
                      onChange={(e) => setEvtEndDate(e.target.value)}
                      className="w-full px-3 py-2.5 min-h-[44px] rounded-lg border border-[#5E697B] text-base sm:text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#0B111C] mb-1">
                      Time Label
                    </label>
                    <input
                      type="text"
                      value={evtTime}
                      onChange={(e) => setEvtTime(e.target.value)}
                      placeholder="10:00 A.M."
                      className="w-full px-3 py-2.5 min-h-[44px] rounded-lg border border-[#5E697B] text-base sm:text-sm"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[#0B111C] mb-1">
                      Constituency
                    </label>
                    <select
                      value={evtConstituency}
                      onChange={(e) => {
                        setEvtConstituency(e.target.value);
                        setEvtWard('');
                      }}
                      className="w-full px-3 py-2.5 min-h-[44px] rounded-lg border border-[#5E697B] bg-white text-base sm:text-sm"
                    >
                      <option value="Countywide">Countywide</option>
                      {ALL_CONSTITUENCY_NAMES.map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[#0B111C] mb-1">
                      Ward (Optional)
                    </label>
                    <select
                      value={evtWard}
                      disabled={evtConstituency === 'Countywide'}
                      onChange={(e) => setEvtWard(e.target.value)}
                      className="w-full px-3 py-2.5 min-h-[44px] rounded-lg border border-[#5E697B] bg-white text-base sm:text-sm disabled:bg-[#EEF2F6]"
                    >
                      <option value="">All Wards</option>
                      {availableEventWards.map((w) => (
                        <option key={w} value={w}>
                          {w}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[#0B111C] mb-1">
                      Venue
                    </label>
                    <input
                      type="text"
                      required
                      value={evtVenue}
                      onChange={(e) => setEvtVenue(e.target.value)}
                      placeholder="e.g. Malindi Town Hall"
                      className="w-full px-3 py-2.5 min-h-[44px] rounded-lg border border-[#5E697B] text-base sm:text-sm"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[#0B111C] mb-1">
                      Organizer / Host (Optional)
                    </label>
                    <input
                      type="text"
                      value={evtHost}
                      onChange={(e) => setEvtHost(e.target.value)}
                      placeholder="e.g. Ngwatano Malindi Chapter"
                      className="w-full px-3 py-2.5 min-h-[44px] rounded-lg border border-[#5E697B] text-base sm:text-sm"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label className="block text-xs font-semibold text-[#0B111C] mb-1">
                      Poster Image Path / URL (Optional)
                    </label>
                    <input
                      type="text"
                      value={evtPoster}
                      onChange={(e) => setEvtPoster(e.target.value)}
                      placeholder="/images/installation.jpeg"
                      className="w-full px-3 py-2.5 min-h-[44px] rounded-lg border border-[#5E697B] text-base sm:text-sm"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#0B111C] mb-1">
                    Description / Notice Summary
                  </label>
                  <textarea
                    rows={3}
                    required
                    value={evtSummary}
                    onChange={(e) => setEvtSummary(e.target.value)}
                    placeholder="Concise summary for Kilifi residents..."
                    className="w-full px-3 py-2 rounded-lg border border-[#5E697B] text-base sm:text-sm"
                  />
                </div>

                <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
                  <label className="inline-flex items-center gap-2.5 min-h-[44px] text-sm font-medium text-[#0B111C] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={evtIsMajorAnnouncement}
                      onChange={(e) => setEvtIsMajorAnnouncement(e.target.checked)}
                      className="w-4 h-4 rounded border-[#5E697B]"
                    />
                    <span>Pin as Major Announcement on /events</span>
                  </label>

                  <label className="inline-flex items-center gap-2.5 min-h-[44px] text-sm text-[#0B111C] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={evtFeatured}
                      onChange={(e) => setEvtFeatured(e.target.checked)}
                      className="w-4 h-4 rounded border-[#5E697B]"
                    />
                    <span>Feature in Home page baraza section</span>
                  </label>
                </div>

                {/* Live Calendar Card Preview */}
                <div className="bg-[#F8FAFC] border border-[#CBD5E1] rounded-lg p-4 space-y-2">
                  <p className="text-xs font-semibold text-[#0D3456]">
                    Live Calendar Preview
                  </p>
                  <div className="flex flex-wrap items-center gap-2 text-xs text-[#1F2735]">
                    {evtIsMajorAnnouncement && (
                      <>
                        <span className="font-semibold text-[#5B3D00]">
                          Pinned Major Announcement
                        </span>
                        <span aria-hidden="true">·</span>
                      </>
                    )}
                    <span className="font-semibold text-[#0D3456]">{evtCategory}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono tabular-nums">
                      {formatShortDateRange(
                        evtDate,
                        evtEndDate && evtEndDate >= evtDate ? evtEndDate : undefined
                      )}{' '}
                      · {evtTime || '10:00 A.M.'}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>
                      {evtWard ? `${evtWard} Ward, ${evtConstituency}` : evtConstituency}
                    </span>
                    {evtStatus !== 'Upcoming' && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="font-semibold text-[#5B3D00]">{evtStatus}</span>
                      </>
                    )}
                  </div>
                  <p className="font-display text-base font-bold text-[#0B111C]">
                    {evtTitle.trim() || 'Event or Announcement Title'}
                  </p>
                  <p className="text-xs text-[#1F2735]">
                    {evtVenue.trim() || 'Venue'} —{' '}
                    {evtSummary.trim() || 'Summary appears here once entered.'}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <button
                    type="submit"
                    className="px-5 py-2.5 min-h-[44px] rounded-lg bg-[#0D1524] text-[#F7D154] text-sm font-semibold hover:bg-[#152033]"
                  >
                    {editingEventId ? 'Save Changes' : 'Publish to Calendar'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowEventForm(false)}
                    className="px-4 py-2.5 min-h-[44px] rounded-lg border border-[#5E697B] text-sm font-semibold text-[#1F2735] hover:bg-[#EEF2F6]"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            )}

            <div className="bg-white border border-[#CBD5E1] rounded-lg overflow-hidden">
              {/* Mobile/Tablet Card List */}
              <div className="lg:hidden divide-y divide-[#CBD5E1]">
                {db.events.map((evt) => (
                  <div key={evt.id} className="p-4 space-y-3">
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-1.5 text-xs text-[#363F4F]">
                        <span className="font-semibold text-[#0D3456]">
                          {evt.category}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>{formatLocationLabel(evt)}</span>
                        {evt.isMajorAnnouncement && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="font-semibold text-[#5B3D00]">
                              Pinned Notice
                            </span>
                          </>
                        )}
                      </div>
                      <h3 className="font-semibold text-[#0B111C] leading-snug">
                        {evt.title}
                      </h3>
                      <p className="text-xs text-[#1F2735] font-mono tabular-nums">
                        {formatShortDateRange(evt.date, evt.endDate)} · {evt.timeLabel}
                      </p>
                      <p className="text-xs text-[#363F4F]">{evt.venue}</p>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#CBD5E1]">
                      <select
                        aria-label={`Status for ${evt.title}`}
                        value={evt.status}
                        onChange={(e) => {
                          const nextStatus = e.target.value as EventStatus;
                          void runAdminAction(async () => {
                            await setEventStatus(evt.id, nextStatus);
                            notify(`Marked "${evt.title}" as ${nextStatus}`);
                          });
                        }}
                        className="flex-1 min-w-[140px] px-3 py-2 min-h-[44px] rounded-lg border border-[#5E697B] bg-white text-base sm:text-xs font-medium text-[#0B111C]"
                      >
                        {EVENT_STATUSES.map((st) => (
                          <option key={st} value={st}>
                            {st}
                          </option>
                        ))}
                      </select>

                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          aria-pressed={evt.isMajorAnnouncement}
                          aria-label={
                            evt.isMajorAnnouncement
                              ? `Unpin ${evt.title}`
                              : `Pin ${evt.title} as Major Announcement`
                          }
                          onClick={() =>
                            void runAdminAction(async () => {
                              await toggleEventMajorAnnouncement(evt.id);
                              notify(
                                evt.isMajorAnnouncement
                                  ? `Unpinned "${evt.title}"`
                                  : `Pinned "${evt.title}" as Major Announcement`
                              );
                            })
                          }
                          className={`w-11 h-11 inline-flex items-center justify-center rounded-lg border transition-colors ${
                            evt.isMajorAnnouncement
                              ? 'bg-[#0D1524] text-[#F7D154] border-[#0D1524]'
                              : 'border-[#CBD5E1] text-[#363F4F] hover:bg-[#EEF2F6] hover:text-[#0B111C]'
                          }`}
                        >
                          <Megaphone className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          aria-label={`Edit ${evt.title}`}
                          onClick={() => openEditEventForm(evt)}
                          className="w-11 h-11 inline-flex items-center justify-center rounded-lg text-[#1F2735] hover:bg-[#EEF2F6]"
                        >
                          <Pencil className="w-4 h-4" />
                        </button>
                        {confirmDeleteEvtId === evt.id ? (
                          <button
                            type="button"
                            onClick={() =>
                              void runAdminAction(async () => {
                                await deleteEvent(evt.id);
                                setConfirmDeleteEvtId(null);
                                notify('Event deleted');
                              })
                            }
                            className="px-3 py-2 min-h-[44px] rounded-lg bg-red-700 text-white text-xs font-semibold"
                          >
                            Confirm
                          </button>
                        ) : (
                          <button
                            type="button"
                            aria-label={`Delete ${evt.title}`}
                            onClick={() => setConfirmDeleteEvtId(evt.id)}
                            className="w-11 h-11 inline-flex items-center justify-center rounded-lg text-red-700 hover:bg-red-50"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Desktop Table */}
              <div className="hidden lg:block overflow-x-auto">
                <table className="w-full text-left border-collapse text-sm">
                  <thead>
                    <tr className="border-b border-[#CBD5E1] bg-[#EEF2F6] text-xs text-[#1F2735]">
                      <th className="py-3 px-4 font-semibold">Event / Notice</th>
                      <th className="py-3 px-4 font-semibold">Date &amp; Venue</th>
                      <th className="py-3 px-4 font-semibold">Status</th>
                      <th className="py-3 px-4 font-semibold text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#CBD5E1]">
                    {db.events.map((evt) => (
                      <tr key={evt.id} className="hover:bg-[#F8FAFC]">
                        <td className="py-3.5 px-4">
                          <div className="font-semibold text-[#0B111C]">{evt.title}</div>
                          <div className="text-xs text-[#363F4F] flex flex-wrap items-center gap-1.5 mt-0.5">
                            <span className="font-medium text-[#0D3456]">
                              {evt.category}
                            </span>
                            <span aria-hidden="true">·</span>
                            <span>{formatLocationLabel(evt)}</span>
                            {evt.isMajorAnnouncement && (
                              <>
                                <span aria-hidden="true">·</span>
                                <span className="font-semibold text-[#5B3D00]">
                                  Pinned Notice
                                </span>
                              </>
                            )}
                            {evt.featured && (
                              <>
                                <span aria-hidden="true">·</span>
                                <span>Home Featured</span>
                              </>
                            )}
                          </div>
                        </td>
                        <td className="py-3.5 px-4 text-xs text-[#1F2735]">
                          <div className="font-mono tabular-nums">
                            {formatShortDateRange(evt.date, evt.endDate)} · {evt.timeLabel}
                          </div>
                          <div className="text-[#363F4F] mt-0.5">{evt.venue}</div>
                        </td>
                        <td className="py-3.5 px-4 whitespace-nowrap">
                          <select
                            aria-label={`Status for ${evt.title}`}
                            value={evt.status}
                            onChange={(e) => {
                              const nextStatus = e.target.value as EventStatus;
                              void runAdminAction(async () => {
                                await setEventStatus(evt.id, nextStatus);
                                notify(`Marked "${evt.title}" as ${nextStatus}`);
                              });
                            }}
                            className="px-2.5 py-1.5 min-h-[38px] rounded-lg border border-[#5E697B] bg-white text-xs font-medium text-[#0B111C]"
                          >
                            {EVENT_STATUSES.map((st) => (
                              <option key={st} value={st}>
                                {st}
                              </option>
                            ))}
                          </select>
                        </td>
                        <td className="py-3.5 px-4 text-right whitespace-nowrap">
                          <div className="inline-flex items-center gap-1">
                            <button
                              type="button"
                              aria-pressed={evt.isMajorAnnouncement}
                              onClick={() =>
                                void runAdminAction(async () => {
                                  await toggleEventMajorAnnouncement(evt.id);
                                  notify(
                                    evt.isMajorAnnouncement
                                      ? `Unpinned "${evt.title}"`
                                      : `Pinned "${evt.title}" as Major Announcement`
                                  );
                                })
                              }
                              title={
                                evt.isMajorAnnouncement
                                  ? 'Unpin major announcement'
                                  : 'Pin as major announcement'
                              }
                              className={`w-10 h-10 inline-flex items-center justify-center rounded-lg border transition-colors ${
                                evt.isMajorAnnouncement
                                  ? 'bg-[#0D1524] text-[#F7D154] border-[#0D1524]'
                                  : 'border-transparent text-[#363F4F] hover:bg-[#EEF2F6] hover:text-[#0B111C]'
                              }`}
                            >
                              <Megaphone className="w-4 h-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => openEditEventForm(evt)}
                              className="w-10 h-10 inline-flex items-center justify-center rounded-lg text-[#1F2735] hover:bg-[#EEF2F6]"
                              title="Edit event"
                            >
                              <Pencil className="w-4 h-4" />
                            </button>
                            {confirmDeleteEvtId === evt.id ? (
                              <button
                                type="button"
                                onClick={() =>
                                  void runAdminAction(async () => {
                                    await deleteEvent(evt.id);
                                    setConfirmDeleteEvtId(null);
                                    notify('Event deleted');
                                  })
                                }
                                className="px-3 py-2 min-h-[40px] rounded-lg bg-red-700 text-white text-xs font-semibold"
                              >
                                Confirm
                              </button>
                            ) : (
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteEvtId(evt.id)}
                                className="w-10 h-10 inline-flex items-center justify-center rounded-lg text-red-700 hover:bg-red-50"
                                title="Delete event"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: LEADERSHIP COMMITTEE (WITH REORDER) */}
        {activeTab === 'committee' && (
          <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h2 className="font-display text-xl font-bold text-[#0B111C]">
                  Leadership Committee &amp; Ward Coordinators
                </h2>
                <p className="text-sm text-[#1F2735]">
                  Add, edit, reorder, or remove executive officials and Kilifi
                  coordinators displayed on the About page.
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setEditingComId(null);
                  setComName('');
                  setComRole('');
                  setComCategory('Executive');
                  setComChapter('Kilifi Countywide');
                  setComContact('');
                  setComResp('');
                  setShowComForm(true);
                }}
                className="inline-flex items-center gap-2 px-4 py-2.5 min-h-[44px] rounded-lg bg-[#0D1524] text-white text-sm font-bold hover:bg-[#152033] transition-colors"
              >
                <Plus className="w-4 h-4" />
                <span>Add Committee Leader</span>
              </button>
            </div>

            {showComForm && (
              <form
                onSubmit={(e: FormEvent) => {
                  e.preventDefault();
                  if (!comName.trim() || !comRole.trim()) return;
                  const record: CommitteeMember = {
                    id: editingComId ?? `com-${Date.now()}`,
                    name: comName.trim(),
                    role: comRole.trim(),
                    category: comCategory,
                    chapter: comChapter.trim() || 'Kilifi Countywide',
                    contact: comContact.trim() || undefined,
                    responsibility:
                      comResp.trim() ||
                      'Supports Ngwatano community coordination across Kilifi County.',
                  };
                  void runAdminAction(async () => {
                    await upsertCommitteeMember(record);
                    setShowComForm(false);
                    notify(
                      editingComId
                        ? `Updated ${record.name}`
                        : `Added ${record.name} to Committee`
                    );
                  });
                }}
                className="bg-white border border-[#CBD5E1] rounded-lg p-5 sm:p-6 space-y-4"
              >
                <h3 className="font-display text-lg font-bold text-[#0B111C]">
                  {editingComId ? 'Edit Committee Leader' : 'New Committee Leader'}
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-[#0B111C] mb-1">
                      Full Name
                    </label>
                    <input
                      type="text"
                      required
                      value={comName}
                      onChange={(e) => setComName(e.target.value)}
                      placeholder="e.g. Mr. Augustus Munyoki Mulwa"
                      className="w-full px-3 py-2.5 min-h-[44px] rounded-lg border border-[#5E697B] text-base sm:text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#0B111C] mb-1">
                      Role / Title
                    </label>
                    <input
                      type="text"
                      required
                      value={comRole}
                      onChange={(e) => setComRole(e.target.value)}
                      placeholder="e.g. Chairperson or Malindi Coordinator"
                      className="w-full px-3 py-2.5 min-h-[44px] rounded-lg border border-[#5E697B] text-base sm:text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#0B111C] mb-1">
                      Committee Group
                    </label>
                    <select
                      value={comCategory}
                      onChange={(e) =>
                        setComCategory(
                          e.target.value as CommitteeMember['category']
                        )
                      }
                      className="w-full px-3 py-2.5 min-h-[44px] rounded-lg border border-[#5E697B] bg-white text-base sm:text-sm"
                    >
                      <option value="Executive">Executive</option>
                      <option value="Constituency & Ward Coordinators">
                        Constituency &amp; Ward Coordinators
                      </option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[#0B111C] mb-1">
                      Chapter / Constituency Area
                    </label>
                    <input
                      type="text"
                      value={comChapter}
                      onChange={(e) => setComChapter(e.target.value)}
                      placeholder="e.g. Kilifi North or Kilifi Countywide"
                      className="w-full px-3 py-2.5 min-h-[44px] rounded-lg border border-[#5E697B] text-base sm:text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#0B111C] mb-1">
                      Contact Phone (Optional)
                    </label>
                    <input
                      type="text"
                      value={comContact}
                      onChange={(e) => setComContact(e.target.value)}
                      placeholder="+254 7XX XXX XXX"
                      className="w-full px-3 py-2.5 min-h-[44px] rounded-lg border border-[#5E697B] text-base sm:text-sm"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#0B111C] mb-1">
                    Mandate / Responsibility Summary
                  </label>
                  <textarea
                    rows={3}
                    value={comResp}
                    onChange={(e) => setComResp(e.target.value)}
                    placeholder="Key community welfare or coordination responsibilities..."
                    className="w-full px-3 py-2 rounded-lg border border-[#5E697B] text-base sm:text-sm"
                  />
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <button
                    type="submit"
                    className="px-5 py-2.5 min-h-[44px] rounded-lg bg-[#0D1524] text-[#F7D154] text-sm font-semibold hover:bg-[#152033]"
                  >
                    {editingComId ? 'Save Changes' : 'Add Leader'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowComForm(false)}
                    className="px-4 py-2.5 min-h-[44px] rounded-lg border border-[#5E697B] text-sm font-semibold text-[#1F2735] hover:bg-[#EEF2F6]"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            )}

            <div className="bg-white border border-[#CBD5E1] rounded-lg overflow-hidden">
              {db.committee.length === 0 ? (
                <div className="p-8 text-center space-y-2">
                  <p className="font-display text-base font-bold text-[#0B111C]">
                    No additional committee members added yet
                  </p>
                  <p className="text-sm text-[#1F2735] max-w-md mx-auto">
                    Patron, Spokesperson, and Chairman appear under Community Leaders on the About page. Click &ldquo;Add Committee Leader&rdquo; above to add Executive officials or Ward Coordinators.
                  </p>
                </div>
              ) : (
                <>
              {/* Mobile/Tablet Card List */}
              <div className="lg:hidden divide-y divide-[#CBD5E1]">
                {db.committee.map((c, idx) => (
                  <div key={c.id} className="p-4 space-y-2.5">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <div className="font-semibold text-[#0B111C]">{c.name}</div>
                        <div className="text-xs font-medium text-[#0D3456]">
                          {c.role} · {c.chapter}
                        </div>
                        <div className="text-xs text-[#363F4F]">{c.category}</div>
                        {c.contact && (
                          <div className="text-xs font-mono tabular-nums text-[#1F2735] mt-1">
                            {c.contact}
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center justify-between gap-2 pt-2 border-t border-[#CBD5E1]">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          disabled={idx === 0}
                          onClick={() =>
                            void runAdminAction(() => moveCommitteeMember(c.id, 'up'))
                          }
                          aria-label={`Move ${c.name} up`}
                          className="w-11 h-11 inline-flex items-center justify-center rounded-lg border border-[#CBD5E1] text-[#1F2735] hover:bg-[#EEF2F6] disabled:opacity-50"
                        >
                          <ArrowUp className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          disabled={idx === db.committee.length - 1}
                          onClick={() =>
                            void runAdminAction(() => moveCommitteeMember(c.id, 'down'))
                          }
                          aria-label={`Move ${c.name} down`}
                          className="w-11 h-11 inline-flex items-center justify-center rounded-lg border border-[#CBD5E1] text-[#1F2735] hover:bg-[#EEF2F6] disabled:opacity-50"
                        >
                          <ArrowDown className="w-4 h-4" />
                        </button>
                      </div>

                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => {
                            setEditingComId(c.id);
                            setComName(c.name);
                            setComRole(c.role);
                            setComCategory(c.category);
                            setComChapter(c.chapter);
                            setComContact(c.contact ?? '');
                            setComResp(c.responsibility);
                            setShowComForm(true);
                          }}
                          aria-label={`Edit ${c.name}`}
                          className="w-11 h-11 inline-flex items-center justify-center rounded-lg text-[#1F2735] hover:bg-[#EEF2F6]"
                        >
                          <Pencil className="w-4 h-4" />
                        </button>
                        {confirmDeleteComId === c.id ? (
                          <button
                            type="button"
                            onClick={() =>
                              void runAdminAction(async () => {
                                await deleteCommitteeMember(c.id);
                                setConfirmDeleteComId(null);
                                notify(`Removed ${c.name}`);
                              })
                            }
                            className="px-3 py-2 min-h-[44px] rounded-lg bg-red-700 text-white text-xs font-semibold"
                          >
                            Confirm
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteComId(c.id)}
                            aria-label={`Delete ${c.name}`}
                            className="w-11 h-11 inline-flex items-center justify-center rounded-lg text-red-700 hover:bg-red-50"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Desktop Table */}
              <div className="hidden lg:block overflow-x-auto">
                <table className="w-full text-left border-collapse text-sm">
                  <thead>
                    <tr className="border-b border-[#CBD5E1] bg-[#EEF2F6] text-xs text-[#1F2735]">
                      <th className="py-3 px-4 font-semibold">Order</th>
                      <th className="py-3 px-4 font-semibold">Leader</th>
                      <th className="py-3 px-4 font-semibold">Role &amp; Group</th>
                      <th className="py-3 px-4 font-semibold">Chapter / Area</th>
                      <th className="py-3 px-4 font-semibold text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#CBD5E1]">
                    {db.committee.map((c, idx) => (
                      <tr key={c.id} className="hover:bg-[#F8FAFC]">
                        <td className="py-3.5 px-4 whitespace-nowrap">
                          <div className="inline-flex items-center gap-1">
                            <button
                              type="button"
                              disabled={idx === 0}
                              onClick={() =>
                                void runAdminAction(() => moveCommitteeMember(c.id, 'up'))
                              }
                              title="Move up"
                              className="w-9 h-9 inline-flex items-center justify-center rounded border border-[#CBD5E1] text-[#1F2735] hover:bg-[#EEF2F6] disabled:opacity-50"
                            >
                              <ArrowUp className="w-4 h-4" />
                            </button>
                            <button
                              type="button"
                              disabled={idx === db.committee.length - 1}
                              onClick={() =>
                                void runAdminAction(() =>
                                  moveCommitteeMember(c.id, 'down')
                                )
                              }
                              title="Move down"
                              className="w-9 h-9 inline-flex items-center justify-center rounded border border-[#CBD5E1] text-[#1F2735] hover:bg-[#EEF2F6] disabled:opacity-50"
                            >
                              <ArrowDown className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                        <td className="py-3.5 px-4">
                          <div className="font-semibold text-[#0B111C]">{c.name}</div>
                          {c.contact && (
                            <div className="text-xs font-mono tabular-nums text-[#363F4F]">
                              {c.contact}
                            </div>
                          )}
                        </td>
                        <td className="py-3.5 px-4">
                          <div className="font-medium text-[#0B111C]">{c.role}</div>
                          <div className="text-xs text-[#363F4F]">{c.category}</div>
                        </td>
                        <td className="py-3.5 px-4 text-[#1F2735]">{c.chapter}</td>
                        <td className="py-3.5 px-4 text-right whitespace-nowrap">
                          <div className="inline-flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => {
                                setEditingComId(c.id);
                                setComName(c.name);
                                setComRole(c.role);
                                setComCategory(c.category);
                                setComChapter(c.chapter);
                                setComContact(c.contact ?? '');
                                setComResp(c.responsibility);
                                setShowComForm(true);
                              }}
                              className="w-10 h-10 inline-flex items-center justify-center rounded-lg text-[#1F2735] hover:bg-[#EEF2F6]"
                              title="Edit leader"
                            >
                              <Pencil className="w-4 h-4" />
                            </button>
                            {confirmDeleteComId === c.id ? (
                              <button
                                type="button"
                                onClick={() =>
                                  void runAdminAction(async () => {
                                    await deleteCommitteeMember(c.id);
                                    setConfirmDeleteComId(null);
                                    notify(`Removed ${c.name}`);
                                  })
                                }
                                className="px-3 py-2 min-h-[40px] rounded-lg bg-red-700 text-white text-xs font-semibold"
                              >
                                Confirm
                              </button>
                            ) : (
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteComId(c.id)}
                                className="w-10 h-10 inline-flex items-center justify-center rounded-lg text-red-700 hover:bg-red-50"
                                title="Delete leader"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
                </>
              )}
            </div>
          </div>
        )}

        {/* TAB 4: MEMBERS DIRECTORY (SEARCHABLE + FILTERABLE) */}
        {activeTab === 'members' && (
          <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h2 className="font-display text-xl font-bold text-[#0B111C]">
                  Registered Community Members
                </h2>
                <p className="text-sm text-[#1F2735]">
                  Showing{' '}
                  <span className="font-mono tabular-nums font-semibold">
                    {filteredMembers.length}
                  </span>{' '}
                  of{' '}
                  <span className="font-mono tabular-nums font-semibold">
                    {db.members.length}
                  </span>{' '}
                  registered Kilifi residents.
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  exportMembersCsv(filteredMembers);
                  notify('Exported members CSV');
                }}
                className="inline-flex items-center gap-2 px-4 py-2.5 min-h-[44px] rounded-lg bg-[#0D1524] text-[#F7D154] text-sm font-semibold hover:bg-[#152033] transition-colors"
              >
                <Download className="w-4 h-4" />
                <span>Export Members CSV</span>
              </button>
            </div>

            {/* Member Search & Filters */}
            <div className="bg-white border border-[#CBD5E1] rounded-lg p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              <div className="relative sm:col-span-2 lg:col-span-1">
                <Search className="w-4 h-4 text-[#363F4F] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="search"
                  value={memberSearch}
                  onChange={(e) => setMemberSearch(e.target.value)}
                  placeholder="Search name, phone, ward, chama..."
                  className="w-full pl-9 pr-3 py-2 min-h-[44px] sm:min-h-[40px] rounded-lg border border-[#5E697B] text-base sm:text-sm"
                />
              </div>
              <select
                value={memberConstituencyFilter}
                onChange={(e) => setMemberConstituencyFilter(e.target.value)}
                className="w-full px-3 py-2 min-h-[44px] sm:min-h-[40px] rounded-lg border border-[#5E697B] bg-white text-base sm:text-sm"
              >
                <option value="All">All Constituencies</option>
                {ALL_CONSTITUENCY_NAMES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
              <select
                value={memberRoleFilter}
                onChange={(e) => setMemberRoleFilter(e.target.value)}
                className="w-full px-3 py-2 min-h-[44px] sm:min-h-[40px] rounded-lg border border-[#5E697B] bg-white text-base sm:text-sm"
              >
                <option value="All">All Participation Roles</option>
                <option value="General Member">General Member</option>
                <option value="Ward Volunteer">Ward Volunteer</option>
                <option value="Chama / Group Representative">
                  Chama / Group Representative
                </option>
                <option value="Event & Baraza Updates">Event &amp; Baraza Updates</option>
                <option value="Volunteer Mobilizer">Volunteer Mobilizer</option>
                <option value="Youth Wing">Youth Wing</option>
                <option value="Women League">Women League</option>
                <option value="Elders Council">Elders Council</option>
              </select>
            </div>

            <div className="bg-white border border-[#CBD5E1] rounded-lg overflow-hidden">
              {filteredMembers.length === 0 ? (
                <p className="p-8 text-sm text-[#1F2735] text-center">
                  No matching member registrations found.
                </p>
              ) : (
                <>
                  {/* Mobile/Tablet Card List */}
                  <div className="lg:hidden divide-y divide-[#CBD5E1]">
                    {filteredMembers.map((m) => (
                      <div key={m.id} className="p-4 space-y-1.5">
                        <div className="flex items-baseline justify-between gap-2">
                          <span className="font-semibold text-[#0B111C]">{m.fullName}</span>
                          <span className="font-mono tabular-nums text-xs text-[#363F4F] shrink-0">
                            {m.createdAt.slice(0, 10)}
                          </span>
                        </div>
                        <p className="text-xs font-mono tabular-nums text-[#1F2735]">
                          {m.phone}
                        </p>
                        <p className="text-xs text-[#1F2735]">
                          {m.ward}, {m.constituency} ·{' '}
                          <span className="font-medium text-[#0D3456]">{m.interest}</span>
                        </p>
                        {m.notes && (
                          <p className="text-xs text-[#363F4F] pt-0.5">{m.notes}</p>
                        )}
                      </div>
                    ))}
                  </div>

                  {/* Desktop Table */}
                  <div className="hidden lg:block overflow-x-auto">
                    <table className="w-full text-left border-collapse text-sm">
                      <thead>
                        <tr className="border-b border-[#CBD5E1] bg-[#EEF2F6] text-xs text-[#1F2735]">
                          <th className="py-3 px-4 font-semibold">Member</th>
                          <th className="py-3 px-4 font-semibold">Phone</th>
                          <th className="py-3 px-4 font-semibold">Constituency &amp; Ward</th>
                          <th className="py-3 px-4 font-semibold">Role</th>
                          <th className="py-3 px-4 font-semibold">Registered</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#CBD5E1]">
                        {filteredMembers.map((m) => (
                          <tr key={m.id} className="hover:bg-[#F8FAFC]">
                            <td className="py-3.5 px-4">
                              <div className="font-semibold text-[#0B111C]">{m.fullName}</div>
                              {m.notes && (
                                <div className="text-xs text-[#363F4F]">{m.notes}</div>
                              )}
                            </td>
                            <td className="py-3.5 px-4 font-mono tabular-nums text-xs text-[#1F2735] whitespace-nowrap">
                              {m.phone}
                            </td>
                            <td className="py-3.5 px-4 text-[#1F2735] whitespace-nowrap">
                              {m.ward}, {m.constituency}
                            </td>
                            <td className="py-3.5 px-4 text-[#1F2735] whitespace-nowrap">
                              {m.interest}
                            </td>
                            <td className="py-3.5 px-4 font-mono tabular-nums text-xs text-[#363F4F] whitespace-nowrap">
                              {m.createdAt.slice(0, 10)}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </>
              )}
            </div>
          </div>
        )}

        {/* TAB 5: VOTER INQUIRIES (NEW / REVIEWED / REPLIED/RESOLVED) */}
        {activeTab === 'inquiries' && (
          <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h2 className="font-display text-xl font-bold text-[#0B111C]">
                  Aspirant Voter Inquiries &amp; Endorsement Notes
                </h2>
                <p className="text-sm text-[#1F2735]">
                  Review questions and endorsement messages submitted on candidate
                  profiles.
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  exportInquiriesCsv(filteredInquiries);
                  notify('Exported inquiries CSV');
                }}
                className="inline-flex items-center gap-2 px-4 py-2.5 min-h-[44px] rounded-lg bg-[#0D1524] text-[#F7D154] text-sm font-semibold hover:bg-[#152033] transition-colors"
              >
                <Download className="w-4 h-4" />
                <span>Export Inquiries CSV</span>
              </button>
            </div>

            <div className="bg-white border border-[#CBD5E1] rounded-lg p-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="relative">
                <Search className="w-4 h-4 text-[#363F4F] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="search"
                  value={inquirySearch}
                  onChange={(e) => setInquirySearch(e.target.value)}
                  placeholder="Search sender, aspirant, ward, or message..."
                  className="w-full pl-9 pr-3 py-2 min-h-[44px] sm:min-h-[40px] rounded-lg border border-[#5E697B] text-base sm:text-sm"
                />
              </div>
              <select
                value={inquiryStatusFilter}
                onChange={(e) =>
                  setInquiryStatusFilter(
                    e.target.value as 'All' | AspirantInquiry['status']
                  )
                }
                className="w-full px-3 py-2 min-h-[44px] sm:min-h-[40px] rounded-lg border border-[#5E697B] bg-white text-base sm:text-sm"
              >
                <option value="All">All Inquiry Statuses</option>
                <option value="New">New</option>
                <option value="Reviewed">Reviewed</option>
                <option value="Replied/Resolved">Replied/Resolved</option>
              </select>
            </div>

            <div className="bg-white border border-[#CBD5E1] rounded-lg overflow-hidden">
              {filteredInquiries.length === 0 ? (
                <p className="p-8 text-sm text-[#1F2735] text-center">
                  No matching voter inquiries found.
                </p>
              ) : (
                <>
                  {/* Mobile/Tablet Card List */}
                  <div className="lg:hidden divide-y divide-[#CBD5E1]">
                    {filteredInquiries.map((inq) => (
                      <div key={inq.id} className="p-4 space-y-2.5">
                        <div className="flex items-start justify-between gap-3">
                          <div className="min-w-0">
                            <div className="font-semibold text-[#0B111C]">
                              {inq.senderName}
                            </div>
                            <div className="text-xs text-[#363F4F] font-mono tabular-nums">
                              {inq.senderPhone} · {inq.senderWard}
                            </div>
                            {inq.senderEmail && (
                              <div className="text-xs text-[#363F4F]">
                                {inq.senderEmail}
                              </div>
                            )}
                          </div>
                          <div className="text-right shrink-0">
                            <div className="text-xs font-semibold text-[#0D3456]">
                              {inq.aspirantName}
                            </div>
                            <div className="text-xs font-semibold text-[#5B3D00]">
                              {inq.inquiryType ?? 'Question'}
                            </div>
                          </div>
                        </div>

                        <p className="text-sm text-[#1F2735] leading-relaxed">
                          {inq.question}
                        </p>

                        <div className="pt-2 border-t border-[#CBD5E1]">
                          <select
                            aria-label={`Status for inquiry from ${inq.senderName}`}
                            value={inq.status}
                            onChange={(e) => {
                              const nextStatus = e.target.value as AspirantInquiry['status'];
                              void runAdminAction(async () => {
                                await setInquiryStatus(inq.id, nextStatus);
                                notify(`Inquiry marked ${nextStatus}`);
                              });
                            }}
                            className="w-full px-3 py-2 min-h-[44px] rounded-lg border border-[#5E697B] bg-white text-base sm:text-xs font-semibold text-[#0B111C]"
                          >
                            <option value="New">New</option>
                            <option value="Reviewed">Reviewed</option>
                            <option value="Replied/Resolved">Replied/Resolved</option>
                          </select>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Desktop Table */}
                  <div className="hidden lg:block overflow-x-auto">
                    <table className="w-full text-left border-collapse text-sm">
                      <thead>
                        <tr className="border-b border-[#CBD5E1] bg-[#EEF2F6] text-xs text-[#1F2735]">
                          <th className="py-3 px-4 font-semibold">Voter</th>
                          <th className="py-3 px-4 font-semibold">Aspirant &amp; Type</th>
                          <th className="py-3 px-4 font-semibold">Message</th>
                          <th className="py-3 px-4 font-semibold text-right">Status</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#CBD5E1]">
                        {filteredInquiries.map((inq) => (
                          <tr key={inq.id} className="hover:bg-[#F8FAFC]">
                            <td className="py-3.5 px-4 whitespace-nowrap">
                              <div className="font-semibold text-[#0B111C]">
                                {inq.senderName}
                              </div>
                              <div className="text-xs text-[#363F4F] font-mono tabular-nums">
                                {inq.senderPhone} · {inq.senderWard}
                              </div>
                              {inq.senderEmail && (
                                <div className="text-xs text-[#363F4F]">
                                  {inq.senderEmail}
                                </div>
                              )}
                            </td>
                            <td className="py-3.5 px-4 font-medium text-[#0B111C] whitespace-nowrap">
                              <div>{inq.aspirantName}</div>
                              <div className="text-xs text-[#5B3D00] font-semibold">
                                {inq.inquiryType ?? 'Question'}
                              </div>
                            </td>
                            <td className="py-3.5 px-4 text-[#1F2735] max-w-md">
                              {inq.question}
                            </td>
                            <td className="py-3.5 px-4 text-right whitespace-nowrap">
                              <select
                                aria-label={`Status for inquiry from ${inq.senderName}`}
                                value={inq.status}
                                onChange={(e) => {
                                  const nextStatus = e.target.value as AspirantInquiry['status'];
                                  void runAdminAction(async () => {
                                    await setInquiryStatus(inq.id, nextStatus);
                                    notify(`Inquiry marked ${nextStatus}`);
                                  });
                                }}
                                className="px-2.5 py-1.5 min-h-[38px] rounded-lg border border-[#5E697B] bg-white text-xs font-semibold text-[#0B111C]"
                              >
                                <option value="New">New</option>
                                <option value="Reviewed">Reviewed</option>
                                <option value="Replied/Resolved">Replied/Resolved</option>
                              </select>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </>
              )}
            </div>
          </div>
        )}

        {/* TAB 6: BACKUP, RESTORE & HANDOVER SETTINGS */}
        {activeTab === 'backup' && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-white border border-[#CBD5E1] rounded-lg p-5 sm:p-6 space-y-4">
                <h2 className="font-display text-lg font-bold text-[#0B111C]">
                  Download Full JSON Backup
                </h2>
                <p className="text-sm text-[#1F2735] leading-relaxed">
                  Export a complete JSON snapshot of aspirants, videos, events,
                  committee leads, members, and voter inquiries for handover or
                  backup.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    const date = new Date().toISOString().slice(0, 10);
                    downloadTextFile(
                      `ngwatano-backup-${date}.json`,
                      exportFullSnapshotJson(),
                      'application/json'
                    );
                    notify('Downloaded full JSON backup');
                  }}
                  className="inline-flex items-center gap-2 px-4 py-2.5 min-h-[44px] rounded-lg bg-[#0D1524] text-[#F7D154] text-sm font-semibold hover:bg-[#152033] transition-colors"
                >
                  <Download className="w-4 h-4" />
                  <span>Download Full JSON Backup</span>
                </button>
              </div>

              <div className="bg-white border border-[#CBD5E1] rounded-lg p-5 sm:p-6 space-y-4">
                <h2 className="font-display text-lg font-bold text-[#0B111C]">
                  Restore from JSON File or Reset
                </h2>
                <p className="text-sm text-[#1F2735] leading-relaxed">
                  Upload a previously exported JSON backup file to restore records to
                  the MySQL database, or reset to the initial Ngwatano dataset.
                </p>

                {backupError && (
                  <div
                    role="alert"
                    className="p-3 rounded-lg bg-red-50 border border-red-700 text-xs text-red-900"
                  >
                    {backupError}
                  </div>
                )}

                <div className="flex flex-wrap items-center gap-3">
                  <label className="inline-flex items-center gap-2 px-4 py-2.5 min-h-[44px] rounded-lg bg-[#0D1524] text-white text-sm font-bold hover:bg-[#152033] cursor-pointer transition-colors">
                    <Upload className="w-4 h-4" />
                    <span>Restore from JSON File</span>
                    <input
                      type="file"
                      accept="application/json,.json"
                      onChange={handleImportJsonFile}
                      className="sr-only"
                    />
                  </label>

                  {confirmReset ? (
                    <div className="inline-flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        disabled={actionBusy}
                        onClick={() =>
                          void runAdminAction(async () => {
                            await resetCatalogToSeed();
                            setConfirmReset(false);
                            notify('Restored initial Ngwatano dataset in MySQL');
                          })
                        }
                        className="px-4 py-2.5 min-h-[44px] rounded-lg bg-red-700 text-white text-sm font-semibold hover:bg-red-800 disabled:opacity-60"
                      >
                        Confirm Reset Data
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmReset(false)}
                        className="px-4 py-2.5 min-h-[44px] rounded-lg border border-[#5E697B] text-sm font-semibold text-[#1F2735] hover:bg-[#EEF2F6]"
                      >
                        Cancel
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirmReset(true)}
                      className="inline-flex items-center gap-2 px-4 py-2.5 min-h-[44px] rounded-lg border border-[#5E697B] text-sm font-semibold text-[#1F2735] hover:bg-[#EEF2F6]"
                    >
                      <RotateCcw className="w-4 h-4" />
                      <span>Reset to Seed Data</span>
                    </button>
                  )}
                </div>
              </div>
            </div>

            {/* Server-Side Passcode & Session Policy */}
            <div className="bg-white border border-[#CBD5E1] rounded-lg p-5 sm:p-6 space-y-4">
              <div className="flex items-center gap-2.5">
                <ShieldCheck className="w-5 h-5 text-[#5B3D00]" />
                <h2 className="font-display text-lg font-bold text-[#0B111C]">
                  Admin Access &amp; Database Security
                </h2>
              </div>
              <p className="text-sm text-[#1F2735] max-w-2xl leading-relaxed">
                Database credentials (<code className="font-mono text-xs">DB_HOST</code>,{' '}
                <code className="font-mono text-xs">DB_USER</code>,{' '}
                <code className="font-mono text-xs">DB_PASSWORD</code>) and the admin
                passcode stay strictly on the server and are never bundled into the
                browser app.
              </p>

              <div className="border border-[#CBD5E1] rounded-lg p-3.5 sm:px-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2 bg-[#F8FAFC]">
                <div>
                  <div className="text-sm font-semibold text-[#0B111C]">
                    {passcodeConfiguredByEnv
                      ? 'Configured via ADMIN_PASSCODE environment variable'
                      : 'Claimed via first-run setup (set ADMIN_PASSCODE in production)'}
                  </div>
                  <div className="text-xs text-[#363F4F]">
                    Verified server-side via POST /api/admin/login with signed HTTP-only session
                  </div>
                </div>
                <span className="text-xs font-semibold text-[#5B3D00] bg-[#F8FAFC] border border-[#8E6300] px-2.5 py-1 rounded self-start sm:self-auto">
                  {passcodeConfiguredByEnv ? 'Env Protected' : 'Setup Claimed'}
                </span>
              </div>
            </div>
          </div>
        )}
        </div>
      </section>
    </div>
  );
}
