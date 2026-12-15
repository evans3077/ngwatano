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
import { onAuthStateChanged, type User } from 'firebase/auth';
import { SEED_DATABASE } from '../data/seedData';
import {
  auth,
  isBootstrappedAdminUser,
  signInAdminWithGoogle,
  signOutFirebaseUser,
  testConnection,
} from '../firebase';
import {
  checkIsAdminRecord,
  deleteAspirantInFirestore,
  deleteCommitteeMemberInFirestore,
  deleteEventInFirestore,
  fetchAdminDatabase,
  fetchPublicDatabase,
  getCoSignedInquiryIds,
  grantAdminAccessInFirestore,
  registerMemberInFirestore,
  reorderCommitteeInFirestore,
  resetFirestoreCatalogToSeed,
  revokeAdminAccessInFirestore,
  saveAnnouncementInFirestore,
  seedInitialCatalogToFirestore,
  setInquiryStatusInFirestore,
  submitPublicInquiryInFirestore,
  syncDatabaseSnapshotToFirestore,
  toggleCoSignInFirestore,
  upsertAspirantInFirestore,
  upsertCommitteeMemberInFirestore,
  upsertEventInFirestore,
  type AdminUserRecord,
} from '../services/firebaseDatabase';
import type { SanitizedInquiryContact } from '../services/firestoreValidation';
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
  adminUsers: AdminUserRecord[];
  coSignedIds: string[];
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
  grantAdminAccess: (input: {
    uid: string;
    email: string;
    displayName: string;
  }) => Promise<void>;
  revokeAdminAccess: (uid: string) => Promise<void>;
}

const NgwatanoDataContext = createContext<NgwatanoDataContextValue | null>(null);

export function NgwatanoDataProvider({ children }: { children: ReactNode }) {
  const [database, setDatabase] = useState<NgwatanoDatabase>(() => cloneSeed());
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [authChecking, setAuthChecking] = useState(false);

  const [cloudLoaded, setCloudLoaded] = useState(false);
  const [cloudSyncing, setCloudSyncing] = useState(false);
  const [cloudError, setCloudError] = useState('');
  const [isCatalogSeeded, setIsCatalogSeeded] = useState(false);
  const [hasSeedMeta, setHasSeedMeta] = useState(false);
  const [adminUsers, setAdminUsers] = useState<AdminUserRecord[]>([]);
  const [coSignedIds, setCoSignedIds] = useState<string[]>(() =>
    getCoSignedInquiryIds()
  );

  const firestoreInquiryIdsRef = useRef<Set<string>>(new Set());
  const contactsMapRef = useRef<Map<string, SanitizedInquiryContact>>(
    new Map()
  );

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
      const snap = await fetchPublicDatabase();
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
      const adminSnap = await fetchAdminDatabase();
      contactsMapRef.current = adminSnap.contactsMap;
      setAdminUsers(adminSnap.adminUsers);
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

  useEffect(() => {
    void testConnection();
    void refreshPublicData();
  }, [refreshPublicData]);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (nextUser) => {
      setUser(nextUser);
      if (!nextUser || !nextUser.emailVerified) {
        setIsAdmin(false);
        setAdminUsers([]);
        contactsMapRef.current = new Map();
        setDatabase((prev) => ({ ...prev, members: [] }));
        setAuthChecking(false);
        setAuthReady(true);
        return;
      }

      if (isBootstrappedAdminUser(nextUser)) {
        setIsAdmin(true);
        setAuthChecking(false);
        setAuthReady(true);
        void refreshAdminData();
        return;
      }

      setAuthChecking(true);
      try {
        const listed = await checkIsAdminRecord(nextUser.uid);
        setIsAdmin(listed);
        if (listed) {
          void refreshAdminData();
        } else {
          setAdminUsers([]);
          contactsMapRef.current = new Map();
        }
      } catch {
        setIsAdmin(false);
      } finally {
        setAuthChecking(false);
        setAuthReady(true);
      }
    });

    return () => unsubscribe();
  }, [refreshAdminData]);

  const signInWithGoogle = useCallback(async () => {
    return signInAdminWithGoogle();
  }, []);

  const signOutAdmin = useCallback(async () => {
    await signOutFirebaseUser();
  }, []);

  const submitMemberRegistration = useCallback(
    async (member: Omit<MemberRegistration, 'id' | 'createdAt'>) => {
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
      const saved = await saveAnnouncementInFirestore(announcement);
      setDatabase((prev) => ({
        ...prev,
        announcement: saved,
      }));
    },
    []
  );

  const upsertAspirant = useCallback(async (aspirant: Aspirant) => {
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
    await seedInitialCatalogToFirestore();
    await refreshPublicData();
    await refreshAdminData();
  }, [refreshAdminData, refreshPublicData]);

  const resetCatalogToSeed = useCallback(async () => {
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

  const grantAdminAccess = useCallback(
    async (input: { uid: string; email: string; displayName: string }) => {
      const created = await grantAdminAccessInFirestore(input);
      setAdminUsers((prev) => {
        const filtered = prev.filter((a) => a.uid !== created.uid);
        return [created, ...filtered];
      });
    },
    []
  );

  const revokeAdminAccess = useCallback(async (uid: string) => {
    await revokeAdminAccessInFirestore(uid);
    setAdminUsers((prev) => prev.filter((a) => a.uid !== uid));
  }, []);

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
      adminUsers,
      coSignedIds,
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
      grantAdminAccess,
      revokeAdminAccess,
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
      adminUsers,
      coSignedIds,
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
      grantAdminAccess,
      revokeAdminAccess,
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
