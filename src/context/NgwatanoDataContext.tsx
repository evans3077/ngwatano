import {
  createContext,
  startTransition,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { SEED_DATABASE } from '../data/seedData';
import {
  getCoSignedInquiryIds,
  toggleLocalCoSignList,
} from '../services/storageService';
import type {
  Aspirant,
  AspirantInquiry,
  CampaignVideo,
  CommitteeMember,
  CommunityAnnouncement,
  CommunityEvent,
  EventStatus,
  MemberRegistration,
  NgwatanoDatabase,
} from '../types/ngwatano';

const loadApiClient = () => import('../services/apiClient');

function createInitialDatabase(): NgwatanoDatabase {
  return {
    version: SEED_DATABASE.version,
    announcement: { ...SEED_DATABASE.announcement },
    aspirants: [...SEED_DATABASE.aspirants],
    events: [...SEED_DATABASE.events],
    members: [],
    inquiries: [...SEED_DATABASE.inquiries],
    committee: [...SEED_DATABASE.committee],
  };
}

interface NgwatanoDataContextValue {
  database: NgwatanoDatabase;
  authReady: boolean;
  isAdmin: boolean;
  authChecking: boolean;
  setupRequired: boolean;
  passcodeConfiguredByEnv: boolean;
  dbConfigured: boolean;
  dbConnected: boolean;
  isReadOnlyFallback: boolean;
  cloudLoaded: boolean;
  cloudSyncing: boolean;
  cloudError: string;
  isCatalogSeeded: boolean;
  hasSeedMeta: boolean;
  coSignedIds: string[];
  enableAdminAuth: () => void;
  signInWithPasscode: (passcode: string) => Promise<void>;
  setupInitialPasscode: (passcode: string) => Promise<void>;
  signOutAdmin: () => Promise<void>;
  refreshPublicData: () => Promise<void>;
  refreshAdminData: () => Promise<void>;
  submitMemberRegistration: (
    member: Omit<MemberRegistration, 'id' | 'createdAt'>,
    honeypot?: string
  ) => Promise<MemberRegistration>;
  submitPublicInquiry: (
    inquiry: Omit<AspirantInquiry, 'id' | 'status' | 'createdAt'>,
    honeypot?: string
  ) => Promise<AspirantInquiry>;
  toggleCoSign: (
    inquiryId: string
  ) => Promise<{ coSigned: boolean; coSignedIds: string[] }>;
  saveAnnouncement: (announcement: CommunityAnnouncement) => Promise<void>;
  upsertAspirant: (aspirant: Aspirant) => Promise<void>;
  deleteAspirant: (aspirantId: string) => Promise<void>;
  addVideoToAspirant: (
    aspirantId: string,
    video: CampaignVideo
  ) => Promise<void>;
  updateVideoOnAspirant: (
    aspirantId: string,
    video: CampaignVideo
  ) => Promise<void>;
  removeVideoFromAspirant: (
    aspirantId: string,
    videoId: string
  ) => Promise<void>;
  upsertEvent: (event: CommunityEvent) => Promise<void>;
  deleteEvent: (eventId: string) => Promise<void>;
  toggleEventMajorAnnouncement: (eventId: string) => Promise<void>;
  setEventStatus: (eventId: string, status: EventStatus) => Promise<void>;
  upsertCommitteeMember: (member: CommitteeMember) => Promise<void>;
  deleteCommitteeMember: (memberId: string) => Promise<void>;
  moveCommitteeMember: (
    memberId: string,
    direction: 'up' | 'down'
  ) => Promise<void>;
  setInquiryStatus: (
    inquiryId: string,
    status: AspirantInquiry['status']
  ) => Promise<void>;
  seedInitialCatalog: () => Promise<void>;
  resetCatalogToSeed: () => Promise<void>;
  importDatabaseJsonToCloud: (jsonText: string) => Promise<void>;
  exportFullSnapshotJson: () => string;
}

const NgwatanoDataContext = createContext<NgwatanoDataContextValue | null>(null);

export function NgwatanoDataProvider({ children }: { children: ReactNode }) {
  const [database, setDatabase] = useState<NgwatanoDatabase>(() =>
    createInitialDatabase()
  );
  const [authReady, setAuthReady] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [authChecking, setAuthChecking] = useState(false);
  const [setupRequired, setSetupRequired] = useState(false);
  const [passcodeConfiguredByEnv, setPasscodeConfiguredByEnv] = useState(false);
  const [dbConfigured, setDbConfigured] = useState(false);
  const [dbConnected, setDbConnected] = useState(false);
  const [isReadOnlyFallback, setIsReadOnlyFallback] = useState(false);

  const [cloudLoaded, setCloudLoaded] = useState(false);
  const [cloudSyncing, setCloudSyncing] = useState(false);
  const [cloudError, setCloudError] = useState('');
  const [isCatalogSeeded, setIsCatalogSeeded] = useState(false);
  const [hasSeedMeta, setHasSeedMeta] = useState(false);
  const [coSignedIds, setCoSignedIds] = useState<string[]>(() =>
    getCoSignedInquiryIds()
  );

  const persistedInquiryIdsRef = useRef<Set<string>>(new Set());
  const adminSessionCheckedRef = useRef(false);
  const bootstrapAbortRef = useRef<AbortController | null>(null);
  const isAdminRef = useRef(false);
  isAdminRef.current = isAdmin;
  const databaseRef = useRef(database);
  databaseRef.current = database;

  const refreshPublicData = useCallback(async (allowRetry = false) => {
    bootstrapAbortRef.current?.abort();
    const controller =
      typeof AbortController !== 'undefined' ? new AbortController() : null;
    bootstrapAbortRef.current = controller;

    setCloudSyncing(true);
    try {
      const [
        { fetchPublicBootstrap },
        { buildPublicDatabaseSnapshot },
        { isTransientApiError },
      ] = await Promise.all([
        loadApiClient(),
        import('../services/publicSnapshotNormalizer'),
        import('../utils/routeResilience'),
      ]);

      let payload;
      try {
        payload = await fetchPublicBootstrap(controller?.signal);
      } catch (firstErr) {
        if (controller?.signal.aborted) return;
        if (allowRetry && isTransientApiError(firstErr)) {
          await new Promise<void>((resolve) => {
            const t = window.setTimeout(resolve, 1200);
            controller?.signal.addEventListener(
              'abort',
              () => {
                window.clearTimeout(t);
                resolve();
              },
              { once: true }
            );
          });
          if (controller?.signal.aborted) return;
          payload = await fetchPublicBootstrap(controller?.signal);
        } else {
          throw firstErr;
        }
      }

      if (controller?.signal.aborted) return;

      const snap = buildPublicDatabaseSnapshot({
        hasSeedMeta: Boolean(payload.hasSeedMeta),
        announcementData: payload.announcement
          ? (payload.announcement as unknown as Record<string, unknown>)
          : null,
        aspirantsDocs: payload.aspirants.map((a) => ({
          id: a.id,
          data: a as unknown as Record<string, unknown>,
        })),
        eventsDocs: payload.events.map((e) => ({
          id: e.id,
          data: e as unknown as Record<string, unknown>,
        })),
        committeeDocs: payload.committee.map((c) => ({
          id: c.id,
          data: c as unknown as Record<string, unknown>,
        })),
        inquiriesDocs: payload.inquiries.map((i) => ({
          id: i.id,
          data: i as unknown as Record<string, unknown>,
        })),
      });

      persistedInquiryIdsRef.current = snap.persistedInquiryIds;
      startTransition(() => {
        setIsCatalogSeeded(snap.isCatalogSeeded);
        setHasSeedMeta(Boolean(payload.hasSeedMeta));
        setDbConfigured(true);
        setDbConnected(true);
        setIsReadOnlyFallback(false);
        setDatabase((prev) => ({
          ...snap.database,
          members: isAdminRef.current ? prev.members : [],
          inquiries: isAdminRef.current ? prev.inquiries : snap.database.inquiries,
        }));
        setCloudError('');
        setCloudLoaded(true);
      });
    } catch (err) {
      if (controller?.signal.aborted) return;
      const apiCode =
        err && typeof err === 'object' && 'code' in err
          ? (err as { code?: unknown }).code
          : undefined;
      if (apiCode === 'ABORTED') return;
      startTransition(() => {
        setIsReadOnlyFallback(true);
        setDbConnected(false);
        if (apiCode === 'DB_UNAVAILABLE' && err instanceof Error) {
          setCloudError(err.message);
        } else {
          setCloudError(
            err instanceof Error
              ? err.message
              : 'Unable to reach the server API. Showing bundled read-only data.'
          );
        }
        setCloudLoaded(true);
      });
    } finally {
      if (bootstrapAbortRef.current === controller) {
        bootstrapAbortRef.current = null;
        startTransition(() => {
          setCloudSyncing(false);
        });
      }
    }
  }, []);

  const refreshAdminData = useCallback(async () => {
    setCloudSyncing(true);
    try {
      const { fetchAdminData } = await loadApiClient();
      const adminSnap = await fetchAdminData();
      setHasSeedMeta(adminSnap.hasSeedMeta);
      setDbConfigured(true);
      setDbConnected(true);
      setIsReadOnlyFallback(false);
      setDatabase((prev) => ({
        ...prev,
        members: adminSnap.members,
        inquiries: adminSnap.inquiries,
      }));
      setCloudError('');
    } catch (err) {
      const status =
        err && typeof err === 'object' && 'status' in err
          ? (err as { status?: unknown }).status
          : undefined;
      const code =
        err && typeof err === 'object' && 'code' in err
          ? (err as { code?: unknown }).code
          : undefined;
      if (status === 401) {
        setIsAdmin(false);
        setDatabase((prev) => ({ ...prev, members: [] }));
        return;
      }
      if (code === 'DB_UNAVAILABLE') {
        setDbConnected(false);
        setIsReadOnlyFallback(true);
      }
      setCloudError(
        err instanceof Error
          ? err.message
          : 'Unable to load protected admin records.'
      );
    } finally {
      setCloudSyncing(false);
    }
  }, []);

  // Load initial public catalog from API lazily after first paint, with 1 automatic cold-start retry
  useEffect(() => {
    if (typeof window === 'undefined') return;
    let idleHandle: number | null = null;
    let timerHandle: number | null = null;
    const win = window as Window & {
      requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
      cancelIdleCallback?: (id: number) => void;
    };

    const runSync = () => {
      void refreshPublicData(true);
    };

    if (typeof win.requestIdleCallback === 'function') {
      idleHandle = win.requestIdleCallback(runSync, { timeout: 1200 });
    } else {
      timerHandle = window.setTimeout(runSync, 450);
    }

    return () => {
      if (idleHandle !== null && typeof win.cancelIdleCallback === 'function') {
        win.cancelIdleCallback(idleHandle);
      }
      if (timerHandle !== null) {
        window.clearTimeout(timerHandle);
      }
      bootstrapAbortRef.current?.abort();
    };
  }, [refreshPublicData]);

  const checkAdminSession = useCallback(async () => {
    setAuthChecking(true);
    try {
      const { fetchAdminSession } = await loadApiClient();
      const session = await fetchAdminSession();
      setSetupRequired(session.setupRequired);
      setPasscodeConfiguredByEnv(session.passcodeConfiguredByEnv);
      setDbConfigured(session.dbConfigured);
      setDbConnected(session.dbConnected);
      setHasSeedMeta(session.hasSeedMeta);
      setIsAdmin(session.authenticated);
      if (session.authenticated && session.dbConnected) {
        await refreshPublicData();
        await refreshAdminData();
      } else if (!session.dbConnected) {
        setIsReadOnlyFallback(true);
      }
    } catch {
      setIsAdmin(false);
      setDbConnected(false);
      setIsReadOnlyFallback(true);
    } finally {
      setAuthChecking(false);
      setAuthReady(true);
    }
  }, [refreshAdminData, refreshPublicData]);

  const enableAdminAuth = useCallback(() => {
    if (adminSessionCheckedRef.current || typeof window === 'undefined') return;
    adminSessionCheckedRef.current = true;
    void checkAdminSession();
  }, [checkAdminSession]);

  const signInWithPasscode = useCallback(
    async (passcode: string) => {
      const { loginAdmin, fetchAdminSession } = await loadApiClient();
      await loginAdmin(passcode);
      isAdminRef.current = true;
      setIsAdmin(true);
      setSetupRequired(false);
      setAuthReady(true);
      const session = await fetchAdminSession().catch(() => null);
      if (session) {
        setDbConfigured(session.dbConfigured);
        setDbConnected(session.dbConnected);
        setPasscodeConfiguredByEnv(session.passcodeConfiguredByEnv);
        setHasSeedMeta(session.hasSeedMeta);
      }
      if (!session || session.dbConnected) {
        await refreshPublicData();
        await refreshAdminData();
      }
    },
    [refreshAdminData, refreshPublicData]
  );

  const setupInitialPasscode = useCallback(
    async (passcode: string) => {
      const { setupAdminPasscode, fetchAdminSession } = await loadApiClient();
      await setupAdminPasscode(passcode);
      isAdminRef.current = true;
      setIsAdmin(true);
      setSetupRequired(false);
      setAuthReady(true);
      const session = await fetchAdminSession().catch(() => null);
      if (session) {
        setDbConfigured(session.dbConfigured);
        setDbConnected(session.dbConnected);
        setPasscodeConfiguredByEnv(session.passcodeConfiguredByEnv);
        setHasSeedMeta(session.hasSeedMeta);
      }
      if (!session || session.dbConnected) {
        await refreshPublicData();
        await refreshAdminData();
      }
    },
    [refreshAdminData, refreshPublicData]
  );

  const signOutAdmin = useCallback(async () => {
    try {
      const { logoutAdmin } = await loadApiClient();
      await logoutAdmin();
    } finally {
      setIsAdmin(false);
      setDatabase((prev) => ({
        ...prev,
        members: [],
        inquiries: prev.inquiries
          .filter((i) => i.inquiryType === 'Endorsement Note')
          .map((i) => ({ ...i, senderPhone: '', senderEmail: undefined })),
      }));
    }
  }, []);

  const submitMemberRegistration = useCallback(
    async (
      member: Omit<MemberRegistration, 'id' | 'createdAt'>,
      honeypot = ''
    ) => {
      const { submitRegistrationApi } = await loadApiClient();
      const saved = await submitRegistrationApi(member, honeypot);
      if (isAdminRef.current) {
        setDatabase((prev) => ({
          ...prev,
          members: [saved, ...prev.members],
        }));
      }
      return saved;
    },
    []
  );

  const submitPublicInquiry = useCallback(
    async (
      inquiry: Omit<AspirantInquiry, 'id' | 'status' | 'createdAt'>,
      honeypot = ''
    ) => {
      const { submitInquiryApi } = await loadApiClient();
      const saved = await submitInquiryApi(inquiry, honeypot);
      if (!honeypot.trim()) {
        persistedInquiryIdsRef.current.add(saved.id);
      }
      if (saved.inquiryType === 'Endorsement Note' || isAdminRef.current) {
        setDatabase((prev) => ({
          ...prev,
          inquiries: [saved, ...prev.inquiries],
        }));
      }
      return saved;
    },
    []
  );

  const toggleCoSign = useCallback(async (inquiryId: string) => {
    const target = databaseRef.current.inquiries.find((i) => i.id === inquiryId);
    if (target && target.inquiryType !== 'Endorsement Note') {
      throw new Error('Only public endorsement notes can be agreed to.');
    }

    const result = toggleLocalCoSignList(inquiryId);
    const existsInDb = persistedInquiryIdsRef.current.has(inquiryId);
    const delta: 1 | -1 = result.coSigned ? 1 : -1;
    let serverCount: number | undefined;

    if (existsInDb) {
      try {
        const { coSignInquiryApi } = await loadApiClient();
        const res = await coSignInquiryApi(inquiryId, delta);
        serverCount = res.coSignCount;
      } catch (err) {
        toggleLocalCoSignList(inquiryId);
        throw err;
      }
    }

    setCoSignedIds(result.coSignedIds);
    setDatabase((prev) => ({
      ...prev,
      inquiries: prev.inquiries.map((inq) => {
        if (inq.id !== inquiryId) return inq;
        const base = inq.coSignCount ?? 0;
        return {
          ...inq,
          coSignCount:
            typeof serverCount === 'number'
              ? serverCount
              : Math.max(0, base + delta),
        };
      }),
    }));
    return result;
  }, []);

  const saveAnnouncement = useCallback(
    async (announcement: CommunityAnnouncement) => {
      const { saveAnnouncementApi } = await loadApiClient();
      const saved = await saveAnnouncementApi(announcement);
      setDatabase((prev) => ({
        ...prev,
        announcement: saved,
      }));
    },
    []
  );

  const upsertAspirant = useCallback(async (aspirant: Aspirant) => {
    const { upsertAspirantApi } = await loadApiClient();
    const saved = await upsertAspirantApi(aspirant);
    setDatabase((prev) => {
      const exists = prev.aspirants.some((a) => a.id === saved.id);
      return {
        ...prev,
        aspirants: exists
          ? prev.aspirants.map((a) => (a.id === saved.id ? saved : a))
          : [saved, ...prev.aspirants],
      };
    });
    setIsCatalogSeeded(true);
    setHasSeedMeta(true);
  }, []);

  const deleteAspirant = useCallback(async (aspirantId: string) => {
    const { deleteAspirantApi } = await loadApiClient();
    await deleteAspirantApi(aspirantId);
    setDatabase((prev) => ({
      ...prev,
      aspirants: prev.aspirants.filter((a) => a.id !== aspirantId),
    }));
    setHasSeedMeta(true);
  }, []);

  const addVideoToAspirant = useCallback(
    async (aspirantId: string, video: CampaignVideo) => {
      const { createVideoApi } = await loadApiClient();
      const saved = await createVideoApi(aspirantId, video);
      setDatabase((prev) => ({
        ...prev,
        aspirants: prev.aspirants.map((a) =>
          a.id === aspirantId ? { ...a, videos: [saved, ...a.videos] } : a
        ),
      }));
    },
    []
  );

  const updateVideoOnAspirant = useCallback(
    async (aspirantId: string, video: CampaignVideo) => {
      const { updateVideoApi } = await loadApiClient();
      const saved = await updateVideoApi(aspirantId, video);
      setDatabase((prev) => ({
        ...prev,
        aspirants: prev.aspirants.map((a) => {
          const without = a.videos.filter((v) => v.id !== saved.id);
          if (a.id !== aspirantId) return { ...a, videos: without };
          const hadVideo = a.videos.some((v) => v.id === saved.id);
          return {
            ...a,
            videos: hadVideo
              ? a.videos.map((v) => (v.id === saved.id ? saved : v))
              : [saved, ...without],
          };
        }),
      }));
    },
    []
  );

  const removeVideoFromAspirant = useCallback(
    async (aspirantId: string, videoId: string) => {
      const { deleteVideoApi } = await loadApiClient();
      await deleteVideoApi(videoId);
      setDatabase((prev) => ({
        ...prev,
        aspirants: prev.aspirants.map((a) =>
          a.id === aspirantId
            ? { ...a, videos: a.videos.filter((v) => v.id !== videoId) }
            : a
        ),
      }));
    },
    []
  );

  const upsertEvent = useCallback(async (event: CommunityEvent) => {
    const { upsertEventApi } = await loadApiClient();
    const saved = await upsertEventApi(event);
    setDatabase((prev) => {
      const exists = prev.events.some((e) => e.id === saved.id);
      return {
        ...prev,
        events: exists
          ? prev.events.map((e) => (e.id === saved.id ? saved : e))
          : [saved, ...prev.events],
      };
    });
    setIsCatalogSeeded(true);
    setHasSeedMeta(true);
  }, []);

  const deleteEvent = useCallback(async (eventId: string) => {
    const { deleteEventApi } = await loadApiClient();
    await deleteEventApi(eventId);
    setDatabase((prev) => ({
      ...prev,
      events: prev.events.filter((e) => e.id !== eventId),
    }));
    setHasSeedMeta(true);
  }, []);

  const toggleEventMajorAnnouncement = useCallback(
    async (eventId: string) => {
      const target = databaseRef.current.events.find((e) => e.id === eventId);
      if (!target) return;
      await upsertEvent({
        ...target,
        isMajorAnnouncement: !target.isMajorAnnouncement,
      });
    },
    [upsertEvent]
  );

  const setEventStatus = useCallback(
    async (eventId: string, status: EventStatus) => {
      const target = databaseRef.current.events.find((e) => e.id === eventId);
      if (!target) return;
      await upsertEvent({
        ...target,
        status,
      });
    },
    [upsertEvent]
  );

  const upsertCommitteeMember = useCallback(async (member: CommitteeMember) => {
    const { upsertCommitteeApi } = await loadApiClient();
    const currentCommittee = databaseRef.current.committee;
    const existingIdx = currentCommittee.findIndex((c) => c.id === member.id);
    const order = existingIdx >= 0 ? existingIdx : currentCommittee.length;
    const saved = await upsertCommitteeApi(member, order);
    setDatabase((prev) => ({
      ...prev,
      committee: prev.committee.some((c) => c.id === saved.id)
        ? prev.committee.map((c) => (c.id === saved.id ? saved : c))
        : [...prev.committee, saved],
    }));
    setIsCatalogSeeded(true);
    setHasSeedMeta(true);
  }, []);

  const deleteCommitteeMember = useCallback(async (memberId: string) => {
    const { deleteCommitteeApi } = await loadApiClient();
    await deleteCommitteeApi(memberId);
    setDatabase((prev) => ({
      ...prev,
      committee: prev.committee.filter((c) => c.id !== memberId),
    }));
    setHasSeedMeta(true);
  }, []);

  const moveCommitteeMember = useCallback(
    async (memberId: string, direction: 'up' | 'down') => {
      const { reorderCommitteeApi } = await loadApiClient();
      const currentCommittee = databaseRef.current.committee;
      const idx = currentCommittee.findIndex((c) => c.id === memberId);
      if (idx < 0) return;
      const targetIdx = direction === 'up' ? idx - 1 : idx + 1;
      if (targetIdx < 0 || targetIdx >= currentCommittee.length) return;
      const nextList = [...currentCommittee];
      const [moved] = nextList.splice(idx, 1);
      if (!moved) return;
      nextList.splice(targetIdx, 0, moved);
      const ordered = await reorderCommitteeApi(nextList.map((c) => c.id));
      setDatabase((prev) => ({
        ...prev,
        committee: ordered.length > 0 ? ordered : nextList,
      }));
      setHasSeedMeta(true);
    },
    []
  );

  const setInquiryStatus = useCallback(
    async (inquiryId: string, status: AspirantInquiry['status']) => {
      const { updateInquiryStatusApi } = await loadApiClient();
      const target = databaseRef.current.inquiries.find((i) => i.id === inquiryId);
      await updateInquiryStatusApi(inquiryId, status, target);
      persistedInquiryIdsRef.current.add(inquiryId);
      setDatabase((prev) => ({
        ...prev,
        inquiries: prev.inquiries.map((inq) =>
          inq.id === inquiryId ? { ...inq, status } : inq
        ),
      }));
    },
    []
  );

  const seedInitialCatalog = useCallback(async () => {
    const { seedCatalogApi } = await loadApiClient();
    await seedCatalogApi('missing');
    await refreshPublicData();
    await refreshAdminData();
  }, [refreshAdminData, refreshPublicData]);

  const resetCatalogToSeed = useCallback(async () => {
    const { seedCatalogApi } = await loadApiClient();
    await seedCatalogApi('reset');
    await refreshPublicData();
    await refreshAdminData();
  }, [refreshAdminData, refreshPublicData]);

  const importDatabaseJsonToCloud = useCallback(
    async (jsonText: string) => {
      const parsed = JSON.parse(jsonText) as Partial<NgwatanoDatabase>;
      if (
        !parsed ||
        typeof parsed !== 'object' ||
        !Array.isArray(parsed.aspirants) ||
        !Array.isArray(parsed.events)
      ) {
        throw new Error(
          'Invalid Ngwatano backup JSON: missing aspirants or events array.'
        );
      }
      if (parsed.committee !== undefined && !Array.isArray(parsed.committee)) {
        throw new Error('Invalid Ngwatano backup JSON: committee must be an array.');
      }
      if (parsed.members !== undefined && !Array.isArray(parsed.members)) {
        throw new Error('Invalid Ngwatano backup JSON: members must be an array.');
      }
      if (parsed.inquiries !== undefined && !Array.isArray(parsed.inquiries)) {
        throw new Error('Invalid Ngwatano backup JSON: inquiries must be an array.');
      }
      const normalized: NgwatanoDatabase = {
        version: parsed.version ?? SEED_DATABASE.version,
        announcement:
          parsed.announcement && typeof parsed.announcement.text === 'string'
            ? parsed.announcement
            : SEED_DATABASE.announcement,
        aspirants: parsed.aspirants,
        events: parsed.events,
        members: Array.isArray(parsed.members) ? parsed.members : [],
        inquiries: Array.isArray(parsed.inquiries) ? parsed.inquiries : [],
        committee: Array.isArray(parsed.committee)
          ? parsed.committee
          : SEED_DATABASE.committee,
      };
      const { restoreBackupApi } = await loadApiClient();
      await restoreBackupApi(normalized);
      await refreshPublicData();
      await refreshAdminData();
    },
    [refreshAdminData, refreshPublicData]
  );

  const exportFullSnapshotJson = useCallback(() => {
    return JSON.stringify(databaseRef.current, null, 2);
  }, []);

  const value = useMemo<NgwatanoDataContextValue>(
    () => ({
      database,
      authReady,
      isAdmin,
      authChecking,
      setupRequired,
      passcodeConfiguredByEnv,
      dbConfigured,
      dbConnected,
      isReadOnlyFallback,
      cloudLoaded,
      cloudSyncing,
      cloudError,
      isCatalogSeeded,
      hasSeedMeta,
      coSignedIds,
      enableAdminAuth,
      signInWithPasscode,
      setupInitialPasscode,
      signOutAdmin,
      refreshPublicData,
      refreshAdminData,
      submitMemberRegistration,
      submitPublicInquiry,
      toggleCoSign,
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
    }),
    [
      database,
      authReady,
      isAdmin,
      authChecking,
      setupRequired,
      passcodeConfiguredByEnv,
      dbConfigured,
      dbConnected,
      isReadOnlyFallback,
      cloudLoaded,
      cloudSyncing,
      cloudError,
      isCatalogSeeded,
      hasSeedMeta,
      coSignedIds,
      enableAdminAuth,
      signInWithPasscode,
      setupInitialPasscode,
      signOutAdmin,
      refreshPublicData,
      refreshAdminData,
      submitMemberRegistration,
      submitPublicInquiry,
      toggleCoSign,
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
    ]
  );

  return (
    <NgwatanoDataContext.Provider value={value}>
      {children}
    </NgwatanoDataContext.Provider>
  );
}

export function useNgwatanoData(): NgwatanoDataContextValue {
  const ctx = useContext(NgwatanoDataContext);
  if (!ctx) {
    throw new Error('useNgwatanoData must be used inside NgwatanoDataProvider');
  }
  return ctx;
}
