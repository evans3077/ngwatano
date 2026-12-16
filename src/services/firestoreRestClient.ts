import firebaseConfig from '../../firebase-applet-config.json';
import {
  buildPublicDatabaseSnapshot,
  type PublicDatabaseSnapshot,
  type RawDocumentRecord,
} from './publicSnapshotNormalizer';

export interface FirestoreRestValue {
  nullValue?: null;
  booleanValue?: boolean;
  integerValue?: string;
  doubleValue?: number | string;
  timestampValue?: string;
  stringValue?: string;
  referenceValue?: string;
  arrayValue?: { values?: FirestoreRestValue[] };
  mapValue?: { fields?: Record<string, FirestoreRestValue> };
}

export interface FirestoreRestDocument {
  name: string;
  fields?: Record<string, FirestoreRestValue>;
}

const FIRESTORE_DOCUMENTS_BASE = `https://firestore.googleapis.com/v1/projects/${firebaseConfig.projectId}/databases/${firebaseConfig.firestoreDatabaseId}/documents`;

export function decodeFirestoreValue(value: FirestoreRestValue | undefined): unknown {
  if (!value || typeof value !== 'object') return undefined;
  if ('nullValue' in value) return undefined;
  if ('booleanValue' in value) return Boolean(value.booleanValue);
  if ('integerValue' in value) return Number(value.integerValue);
  if ('doubleValue' in value) return Number(value.doubleValue);
  if ('timestampValue' in value) return value.timestampValue ?? '';
  if ('stringValue' in value) return value.stringValue ?? '';
  if ('referenceValue' in value) return value.referenceValue ?? '';
  if ('arrayValue' in value) {
    const values = value.arrayValue?.values ?? [];
    return values.map((item) => decodeFirestoreValue(item));
  }
  if ('mapValue' in value) {
    return decodeFirestoreFields(value.mapValue?.fields);
  }
  return undefined;
}

export function decodeFirestoreFields(
  fields?: Record<string, FirestoreRestValue>
): Record<string, unknown> {
  const result: Record<string, unknown> = {};
  if (!fields) return result;
  for (const [key, val] of Object.entries(fields)) {
    const decoded = decodeFirestoreValue(val);
    if (decoded !== undefined) {
      result[key] = decoded;
    }
  }
  return result;
}

export function extractDocIdFromResourceName(name: string): string {
  const parts = name.split('/');
  return parts[parts.length - 1] ?? '';
}

function createRequestSignal(timeoutMs = 8000): AbortSignal | undefined {
  if (typeof AbortSignal !== 'undefined' && typeof AbortSignal.timeout === 'function') {
    return AbortSignal.timeout(timeoutMs);
  }
  return undefined;
}

async function runCollectionQuery(
  collectionId: string,
  limitCount: number,
  fetchImpl: typeof fetch
): Promise<RawDocumentRecord[]> {
  const res = await fetchImpl(`${FIRESTORE_DOCUMENTS_BASE}:runQuery`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      structuredQuery: {
        from: [{ collectionId }],
        limit: limitCount,
      },
    }),
    signal: createRequestSignal(),
  });

  if (!res.ok) {
    throw new Error(`Cloud query failed for ${collectionId} (${res.status}).`);
  }

  const rows = (await res.json()) as Array<{ document?: FirestoreRestDocument }>;
  if (!Array.isArray(rows)) return [];

  const records: RawDocumentRecord[] = [];
  for (const row of rows) {
    if (!row.document?.name) continue;
    const id = extractDocIdFromResourceName(row.document.name);
    if (!id) continue;
    records.push({
      id,
      data: decodeFirestoreFields(row.document.fields),
    });
  }
  return records;
}

async function batchGetAnnouncement(
  fetchImpl: typeof fetch
): Promise<Record<string, unknown> | null> {
  const docPath = `projects/${firebaseConfig.projectId}/databases/${firebaseConfig.firestoreDatabaseId}/documents/settings/announcement`;
  const res = await fetchImpl(`${FIRESTORE_DOCUMENTS_BASE}:batchGet`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      documents: [docPath],
    }),
    signal: createRequestSignal(),
  });

  if (!res.ok) {
    return null;
  }

  const rows = (await res.json()) as Array<{
    found?: FirestoreRestDocument;
    missing?: string;
  }>;
  if (!Array.isArray(rows)) return null;
  const foundDoc = rows[0]?.found;
  if (!foundDoc?.fields) return null;
  return decodeFirestoreFields(foundDoc.fields);
}

/**
 * Fetches all public read-only collections over Firestore REST without loading
 * Firebase Auth / WebChannel SDK (~500 KB savings + zero Listen/channel timeouts).
 */
export async function fetchPublicDatabaseViaRest(
  fetchImpl: typeof fetch = fetch
): Promise<PublicDatabaseSnapshot> {
  const [announcementData, aspirantsDocs, eventsDocs, committeeDocs, inquiriesDocs] =
    await Promise.all([
      batchGetAnnouncement(fetchImpl),
      runCollectionQuery('aspirants', 200, fetchImpl),
      runCollectionQuery('events', 200, fetchImpl),
      runCollectionQuery('committee', 200, fetchImpl),
      runCollectionQuery('inquiries', 250, fetchImpl),
    ]);

  return buildPublicDatabaseSnapshot({
    announcementData,
    aspirantsDocs,
    eventsDocs,
    committeeDocs,
    inquiriesDocs,
  });
}
