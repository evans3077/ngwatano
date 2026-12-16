import { initializeApp } from 'firebase/app';
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  signOut,
  type User,
} from 'firebase/auth';
import {
  doc,
  getDocFromServer,
  getFirestore,
} from 'firebase/firestore';
import firebaseConfig from '../firebase-applet-config.json';

const app = initializeApp(firebaseConfig);

export function getConfiguredRecaptchaSiteKey(): string {
  const envKey =
    typeof import.meta !== 'undefined' && import.meta.env
      ? (import.meta.env as Record<string, string | undefined>)
          .VITE_FIREBASE_RECAPTCHA_SITE_KEY
      : undefined;
  return (envKey || firebaseConfig.recaptchaSiteKey || '').trim();
}

let appCheckInitialized = false;
if (typeof window !== 'undefined') {
  const siteKey = getConfiguredRecaptchaSiteKey();
  if (siteKey && !appCheckInitialized) {
    appCheckInitialized = true;
    void import('firebase/app-check').then(
      ({ initializeAppCheck, ReCaptchaV3Provider }) => {
        initializeAppCheck(app, {
          provider: new ReCaptchaV3Provider(siteKey),
          isTokenAutoRefreshEnabled: true,
        });
      }
    );
  }
}

// CRITICAL: Pass the named Enterprise Firestore database ID explicitly.
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({
  prompt: 'select_account',
  login_hint: 'kilifingwatano@gmail.com',
});

export const ALLOWED_ADMIN_EMAIL = 'kilifingwatano@gmail.com';
export const BOOTSTRAPPED_ADMIN_EMAIL = ALLOWED_ADMIN_EMAIL;

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const currentUser = auth.currentUser;
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: currentUser?.uid ?? null,
      email: currentUser?.email ?? null,
      emailVerified: currentUser?.emailVerified ?? null,
      isAnonymous: currentUser?.isAnonymous ?? null,
      tenantId: currentUser?.tenantId ?? null,
      providerInfo:
        currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  const serialized = JSON.stringify(errInfo);
  console.error('Firestore Error: ', serialized);
  throw new Error(serialized);
}

let connectionProbeStarted = false;

export async function testConnection(): Promise<void> {
  if (connectionProbeStarted || typeof window === 'undefined') return;
  connectionProbeStarted = true;
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (
      error instanceof Error &&
      error.message.includes('the client is offline')
    ) {
      console.error('Please check your Firebase configuration.');
    }
  }
}

export function isAllowedAdminUser(user: User | null | undefined): boolean {
  if (!user || !user.emailVerified || !user.email) return false;
  return user.email.trim().toLowerCase() === ALLOWED_ADMIN_EMAIL;
}

export const isBootstrappedAdminUser = isAllowedAdminUser;

export async function signInAdminWithGoogle(): Promise<User> {
  const credential = await signInWithPopup(auth, googleProvider);
  if (!isAllowedAdminUser(credential.user)) {
    await signOut(auth);
    throw new Error(
      `Access denied: only ${ALLOWED_ADMIN_EMAIL} is authorized to sign in to Ngwatano Admin.`
    );
  }
  return credential.user;
}

export async function signOutFirebaseUser(): Promise<void> {
  await signOut(auth);
}
