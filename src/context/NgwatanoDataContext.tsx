import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import type { User } from 'firebase/auth';
import { SEED_DATABASE } from '../data/seedData';
import type { SanitizedInquiryContact } from '../services/firestoreValidation';
import { getCoSignedInquiryIds } from '../services/storageService';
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

function cloneSeed(): NgwatanoDatabase {
  return JSON.parse(JSON.stringify(SEED_DATABASE)) as NgwatanoDatabase;
}

interface NgwatanoDataContextValue {
  database: NgwatanoDatabase;
  user: User | null;
  authReady: boolean;
  isAdmin: boolean;
  authChecking: boolean;
  cloudLoaded: boolean;
  cloudSyncing: boolean;
  cloudError: string;
  isCatalogSeeded: boolean;
  hasSeedMeta: boolean;
  rejectedAdminEmail: string;
  coSignedIds: string[];
  enableAdminAuth: () => void;
  signInWithGoogle: () => Promise<User>;
  signOutAdmin: () => Promise<void>;
  refreshPublicData: () => Promise<void>;
  refreshAdminData: () => Promise<void>;
  submitMemberRegistration: (
    member: Omit<MemberRegistration, 'id' | 'createdAt'>
  ) => Promise<MemberRegistration>;
  submitPublicInquiry: (
    inquiry: Omit<AspirantInquiry, 'id' | 'status' | 'createdAt'>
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
  const [database, setDatabase] = useState<NgwatanoDatabase>(() => cloneSeed());
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [authChecking, setAuthChecking] = useState(false);
  const [rejectedAdminEmail, setRejectedAdminEmail] = useState('');

  const [cloudLoaded, setCloudLoaded] = useState(false);
  const [cloudSyncing, setCloudSyncing] = useState(false);
  const [cloudError, setCloudError] = useState('');
  const [isCatalogSeeded, setIsCatalogSeeded] = useState(false);
  const [hasSeedMeta, setHasSeedMeta] = useState(false);
  const [coSignedIds, setCoSignedIds] = useState<string[]>(() =>
    getCoSignedInquiryIds()
  );

  const firestoreInquiryIdsRef = useRef<Set<string>>(new Set());
  const contactsMapRef = useRef<Map<string, SanitizedInquiryContact>>(
    new Map()
  );
  const adminAuthStartedRef = useRef(false);
  const authUnsubRef = useRef<(() => void) | null>(null);
  const isAdminRef = useRef(false);
  isAdminRef.current = isAdmin;

  const mergeContactsIntoInquiries = useCallback(
    (inquiries: AspirantInquiry[]): AspirantInquiry[] => {
      const contacts = contactsMapRef.current;
      return inquiries.map((inq) => {
        const contact = contacts.get(inq.id);
        if (!contact) return inq;
        return {
          ...inq,
          senderPhone: contact.senderPhone || inq.senderPhone,
          senderEmail: contact.senderEmail ?? inq.senderEmail,
        };
      });
    },
    []
  );

  const refreshPublicData = useCallback(async () => {
    setCloudSyncing(true);
    try {
      const snap = isAdminRef.current
        ? await (await import('../services/firebaseDatabase')).fetchPublicDatabase()
        : await (
            await import('../services/firestoreRestClient')
          ).fetchPublicDatabaseViaRest();

      firestoreInquiryIdsRef.current = snap.firestoreInquiryIds;
      setIsCatalogSeeded(snap.isCatalogSeeded);
      setDatabase((prev) => ({
        ...snap.database,
        members: prev.members,
        inquiries: mergeContactsIntoInquiries(snap.database.inquiries),
      }));
      setCloudError('');
      setCloudLoaded(true);
    } catch (err) {
      setCloudError(
        err instanceof Error
          ? err.message
          : 'Unable to sync community updates from cloud storage.'
      );
    } finally {
      setCloudSyncing(false);
    }
  }, [mergeContactsIntoInquiries]);

  const refreshAdminData = useCallback(async () => {
    setCloudSyncing(true);
    try {
      const { fetchAdminDatabase } = await import('../services/firebaseDatabase');
      const adminSnap = await fetchAdminDatabase();
      contactsMapRef.current = adminSnap.contactsMap;
      setHasSeedMeta(adminSnap.hasSeedMeta);
      setDatabase((prev) => ({
        ...prev,
        members: adminSnap.members,
        inquiries: mergeContactsIntoInquiries(prev.inquiries),
      }));
      setCloudError('');
    } catch (err) {
      setCloudError(
        err instanceof Error
          ? err.message
          : 'Unable to load protected admin records.'
      );
    } finally {
      setCloudSyncing(false);
    }
  }, [mergeContactsIntoInquiries]);

  // Schedule initial public cloud sync without blocking first paint / LCP
  useEffect(() => {
    if (typeof window === 'undefined') return;
    let idleHandle: number | null = null;
    let timerHandle: number | null = null;
    const win = window as Window & {
      requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
      cancelIdleCallback?: (id: number) => void;
    };

    const runSync = () => {
      void refreshPublicData();
    };

    if (typeof win.requestIdleCallback === 'function') {
      idleHandle = win.requestIdleCallback(runSync, { timeout: 1200 });
    } else {
      timerHandle = window.setTimeout(runSync, 120);
    }

    return () => {
      if (idleHandle !== null && typeof win.cancelIdleCallback === 'function') {
        win.cancelIdleCallback(idleHandle);
      }
      if (timerHandle !== null) {
        window.clearTimeout(timerHandle);
      }
    };
  }, [refreshPublicData]);

  // Only initialize Firebase Auth SDK + WebChannel when /admin mounts (or sign-in runs)
  const enableAdminAuth = useCallback(() => {
    if (adminAuthStartedRef.current || typeof window === 'undefined') return;
    adminAuthStartedRef.current = true;
    setAuthChecking(true);

    void (async () => {
      try {
        const [{ onAuthStateChanged }, fb] = await Promise.all([
          import('firebase/auth'),
          import('../firebase'),
        ]);

        const unsubscribe = onAuthStateChanged(fb.auth, (nextUser) => {
          if (!nextUser) {
            setUser(null);
            setIsAdmin(false);
            contactsMapRef.current = new Map();
            setDatabase((prev) => ({ ...prev, members: [] }));
            setAuthChecking(false);
            setAuthReady(true);
            return;
          }

          if (fb.isAllowedAdminUser(nextUser)) {
            setRejectedAdminEmail('');
            setUser(nextUser);
            setIsAdmin(true);
            setAuthChecking(false);
            setAuthReady(true);
            void refreshAdminData();
            return;
          }

          // Immediately revoke any non-authorized Google session so only verified kilifingwatano@gmail.com stays connected
          setRejectedAdminEmail(
            nextUser.email ?? 'unauthorized Google account'
          );
          setUser(null);
          setIsAdmin(false);
          contactsMapRef.current = new Map();
          setDatabase((prev) => ({ ...prev, members: [] }));
          setAuthChecking(false);
          setAuthReady(true);
          void fb.signOutFirebaseUser();
        });

        authUnsubRef.current = unsubscribe;
      } catch {
        setAuthChecking(false);
        setAuthReady(true);
      }
    })();
  }, [refreshAdminData]);

  useEffect(() => {
    return () => {
      authUnsubRef.current?.();
      authUnsubRef.current = null;
    };
  }, []);

  const signInWithGoogle = useCallback(async () => {
    setRejectedAdminEmail('');
    enableAdminAuth();
    const fb = await import('../firebase');
    return fb.signInAdminWithGoogle();
  }, [enableAdminAuth]);

  const signOutAdmin = useCallback(async () => {
    setRejectedAdminEmail('');
    const fb = await import('../firebase');
    await fb.signOutFirebaseUser();
  }, []);

  const submitMemberRegistration = useCallback(
    async (member: Omit<MemberRegistration, 'id' | 'createdAt'>) => {
      const { registerMemberInFirestore } = await import(
        '../services/firebaseDatabase'
      );
      const saved = await registerMemberInFirestore(member);
      setDatabase((prev) => ({
        ...prev,
        members: [saved, ...prev.members],
      }));
      return saved;
    },
    []
  );

  const submitPublicInquiry = useCallback(
    async (inquiry: Omit<AspirantInquiry, 'id' | 'status' | 'createdAt'>) => {
      const { submitPublicInquiryInFirestore } = await import(
        '../services/firebaseDatabase'
      );
      const saved = await submitPublicInquiryInFirestore(inquiry);
      firestoreInquiryIdsRef.current.add(saved.id);
      setDatabase((prev) => ({
        ...prev,
        inquiries: [saved, ...prev.inquiries],
      }));
      return saved;
    },
    []
  );

  const toggleCoSign = useCallback(async (inquiryId: string) => {
    const existsInFirestore = firestoreInquiryIdsRef.current.has(inquiryId);
    const { toggleCoSignInFirestore } = await import(
      '../services/firebaseDatabase'
    );
    const result = await toggleCoSignInFirestore(inquiryId, existsInFirestore);
    setCoSignedIds(result.coSignedIds);
    setDatabase((prev) => ({
      ...prev,
      inquiries: prev.inquiries.map((inq) => {
        if (inq.id !== inquiryId) return inq;
        const base = inq.coSignCount ?? 0;
        return {
          ...inq,
          coSignCount: Math.max(0, base + (result.coSigned ? 1 : -1)),
        };
      }),
    }));
    return result;
  }, []);

  const saveAnnouncement = useCallback(
    async (announcement: CommunityAnnouncement) => {
      const { saveAnnouncementInFirestore } = await import(
        '../services/firebaseDatabase'
      );
      const saved = await saveAnnouncementInFirestore(announcement);
      setDatabase((prev) => ({
        ...prev,
        announcement: saved,
      }));
    },
    []
  );

  const upsertAspirant = useCallback(async (aspirant: Aspirant) => {
    const { upsertAspirantInFirestore } = await import(
      '../services/firebaseDatabase'
    );
    const saved = await upsertAspirantInFirestore(aspirant);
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
  }, []);

  const deleteAspirant = useCallback(async (aspirantId: string) => {
    const { deleteAspirantInFirestore } = await import(
      '../services/firebaseDatabase'
    );
    await deleteAspirantInFirestore(aspirantId);
    setDatabase((prev) => ({
      ...prev,
      aspirants: prev.aspirants.filter((a) => a.id !== aspirantId),
    }));
  }, []);

  const addVideoToAspirant = useCallback(
    async (aspirantId: string, video: CampaignVideo) => {
      const target = database.aspirants.find((a) => a.id === aspirantId);
      if (!target) return;
      const updated: Aspirant = {
        ...target,
        videos: [video, ...target.videos],
      };
      await upsertAspirant(updated);
    },
    [database.aspirants, upsertAspirant]
  );

  const updateVideoOnAspirant = useCallback(
    async (aspirantId: string, video: CampaignVideo) => {
      const target = database.aspirants.find((a) => a.id === aspirantId);
      if (!target) return;
      const updated: Aspirant = {
        ...target,
        videos: target.videos.map((v) => (v.id === video.id ? video : v)),
      };
      await upsertAspirant(updated);
    },
    [database.aspirants, upsertAspirant]
  );

  const removeVideoFromAspirant = useCallback(
    async (aspirantId: string, videoId: string) => {
      const target = database.aspirants.find((a) => a.id === aspirantId);
      if (!target) return;
      const updated: Aspirant = {
        ...target,
        videos: target.videos.filter((v) => v.id !== videoId),
      };
      await upsertAspirant(updated);
    },
    [database.aspirants, upsertAspirant]
  );

  const upsertEvent = useCallback(async (event: CommunityEvent) => {
    const { upsertEventInFirestore } = await import(
      '../services/firebaseDatabase'
    );
    const saved = await upsertEventInFirestore(event);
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
  }, []);

  const deleteEvent = useCallback(async (eventId: string) => {
    const { deleteEventInFirestore } = await import(
      '../services/firebaseDatabase'
    );
    await deleteEventInFirestore(eventId);
    setDatabase((prev) => ({
      ...prev,
      events: prev.events.filter((e) => e.id !== eventId),
    }));
  }, []);

  const toggleEventMajorAnnouncement = useCallback(
    async (eventId: string) => {
      const target = database.events.find((e) => e.id === eventId);
      if (!target) return;
      await upsertEvent({
        ...target,
        isMajorAnnouncement: !target.isMajorAnnouncement,
      });
    },
    [database.events, upsertEvent]
  );

  const setEventStatus = useCallback(
    async (eventId: string, status: EventStatus) => {
      const target = database.events.find((e) => e.id === eventId);
      if (!target) return;
      await upsertEvent({
        ...target,
        status,
      });
    },
    [database.events, upsertEvent]
  );

  const upsertCommitteeMember = useCallback(
    async (member: CommitteeMember) => {
      const existingIdx = database.committee.findIndex(
        (c) => c.id === member.id
      );
      const order = existingIdx >= 0 ? existingIdx : database.committee.length;
      const { upsertCommitteeMemberInFirestore } = await import(
        '../services/firebaseDatabase'
      );
      const saved = await upsertCommitteeMemberInFirestore(member, order);
      setDatabase((prev) => ({
        ...prev,
        committee:
          existingIdx >= 0
            ? prev.committee.map((c) => (c.id === saved.id ? saved : c))
            : [...prev.committee, saved],
      }));
      setIsCatalogSeeded(true);
    },
    [database.committee]
  );

  const deleteCommitteeMember = useCallback(async (memberId: string) => {
    const { deleteCommitteeMemberInFirestore } = await import(
      '../services/firebaseDatabase'
    );
    await deleteCommitteeMemberInFirestore(memberId);
    setDatabase((prev) => ({
      ...prev,
      committee: prev.committee.filter((c) => c.id !== memberId),
    }));
  }, []);

  const moveCommitteeMember = useCallback(
    async (memberId: string, direction: 'up' | 'down') => {
      const idx = database.committee.findIndex((c) => c.id === memberId);
      if (idx < 0) return;
      const targetIdx = direction === 'up' ? idx - 1 : idx + 1;
      if (targetIdx < 0 || targetIdx >= database.committee.length) return;
      const nextList = [...database.committee];
      const [moved] = nextList.splice(idx, 1);
      nextList.splice(targetIdx, 0, moved);
      const { reorderCommitteeInFirestore } = await import(
        '../services/firebaseDatabase'
      );
      await reorderCommitteeInFirestore(nextList);
      setDatabase((prev) => ({
        ...prev,
        committee: nextList,
      }));
    },
    [database.committee]
  );

  const setInquiryStatus = useCallback(
    async (inquiryId: string, status: AspirantInquiry['status']) => {
      const target = database.inquiries.find((i) => i.id === inquiryId);
      const { setInquiryStatusInFirestore } = await import(
        '../services/firebaseDatabase'
      );
      await setInquiryStatusInFirestore(inquiryId, status, target);
      firestoreInquiryIdsRef.current.add(inquiryId);
      setDatabase((prev) => ({
        ...prev,
        inquiries: prev.inquiries.map((inq) =>
          inq.id === inquiryId ? { ...inq, status } : inq
        ),
      }));
    },
    [database.inquiries]
  );

  const seedInitialCatalog = useCallback(async () => {
    const { seedInitialCatalogToFirestore } = await import(
      '../services/firebaseDatabase'
    );
    await seedInitialCatalogToFirestore();
    await refreshPublicData();
    await refreshAdminData();
  }, [refreshAdminData, refreshPublicData]);

  const resetCatalogToSeed = useCallback(async () => {
    const { resetFirestoreCatalogToSeed } = await import(
      '../services/firebaseDatabase'
    );
    await resetFirestoreCatalogToSeed();
    await refreshPublicData();
    await refreshAdminData();
  }, [refreshAdminData, refreshPublicData]);

  const importDatabaseJsonToCloud = useCallback(
    async (jsonText: string) => {
      const parsed = JSON.parse(jsonText) as Partial<NgwatanoDatabase>;
      if (
        !parsed ||
        !Array.isArray(parsed.aspirants) ||
        !Array.isArray(parsed.events)
      ) {
        throw new Error(
          'Invalid Ngwatano backup JSON: missing aspirants or events array.'
        );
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
      const { syncDatabaseSnapshotToFirestore } = await import(
        '../services/firebaseDatabase'
      );
      await syncDatabaseSnapshotToFirestore(normalized, {
        replaceMissingOnly: false,
      });
      await refreshPublicData();
      await refreshAdminData();
    },
    [refreshAdminData, refreshPublicData]
  );

  const exportFullSnapshotJson = useCallback(() => {
    return JSON.stringify(database, null, 2);
  }, [database]);

  const value = useMemo<NgwatanoDataContextValue>(
    () => ({
      database,
      user,
      authReady,
      isAdmin,
      authChecking,
      cloudLoaded,
      cloudSyncing,
      cloudError,
      isCatalogSeeded,
      hasSeedMeta,
      rejectedAdminEmail,
      coSignedIds,
      enableAdminAuth,
      signInWithGoogle,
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
      user,
      authReady,
      isAdmin,
      authChecking,
      cloudLoaded,
      cloudSyncing,
      cloudError,
      isCatalogSeeded,
      hasSeedMeta,
      rejectedAdminEmail,
      coSignedIds,
      enableAdminAuth,
      signInWithGoogle,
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
