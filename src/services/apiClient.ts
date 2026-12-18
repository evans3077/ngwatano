import type {
  Aspirant,
  AspirantInquiry,
  CampaignVideo,
  CommitteeMember,
  CommunityAnnouncement,
  CommunityEvent,
  MemberRegistration,
  NgwatanoDatabase,
} from '../types/ngwatano';

export class ApiError extends Error {
  readonly status: number;
  readonly code?: string;

  constructor(status: number, message: string, code?: string) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
  }
}

export interface PublicBootstrapResponse {
  announcement: CommunityAnnouncement | null;
  aspirants: Aspirant[];
  events: CommunityEvent[];
  committee: CommitteeMember[];
  inquiries: AspirantInquiry[];
  isCatalogSeeded: boolean;
  hasSeedMeta?: boolean;
  persistedInquiryIds: string[];
}

export interface AdminSessionResponse {
  authenticated: boolean;
  setupRequired: boolean;
  passcodeConfiguredByEnv: boolean;
  dbConfigured: boolean;
  dbConnected: boolean;
  hasSeedMeta: boolean;
}

export interface AdminLoginResponse {
  authenticated: boolean;
  token: string;
  expiresAt: string;
  setupRequired?: boolean;
}

export interface AdminDataResponse {
  members: MemberRegistration[];
  inquiries: AspirantInquiry[];
  hasSeedMeta: boolean;
}

// Keep admin session token strictly in JS memory (never localStorage/sessionStorage).
let inMemoryAdminToken: string | null = null;

export function setAdminToken(token: string | null): void {
  inMemoryAdminToken = token && token.trim() ? token.trim() : null;
}

export function clearAdminToken(): void {
  inMemoryAdminToken = null;
}

function createManagedAbort(
  timeoutMs = 10000,
  externalSignal?: AbortSignal
): { signal?: AbortSignal; didTimeout: () => boolean; cleanup: () => void } {
  if (typeof AbortController === 'undefined') {
    return {
      signal: externalSignal,
      didTimeout: () => false,
      cleanup: () => {},
    };
  }

  const controller = new AbortController();
  let timedOut = false;

  const onExternalAbort = () => {
    controller.abort();
  };

  if (externalSignal) {
    if (externalSignal.aborted) {
      controller.abort();
    } else {
      externalSignal.addEventListener('abort', onExternalAbort, { once: true });
    }
  }

  const timer =
    typeof globalThis.setTimeout === 'function'
      ? globalThis.setTimeout(() => {
          timedOut = true;
          controller.abort();
        }, timeoutMs)
      : null;

  return {
    signal: controller.signal,
    didTimeout: () => timedOut,
    cleanup: () => {
      if (timer !== null) {
        globalThis.clearTimeout(timer);
      }
      externalSignal?.removeEventListener('abort', onExternalAbort);
    },
  };
}

async function apiRequest<T>(
  path: string,
  options: {
    method?: string;
    body?: unknown;
    timeoutMs?: number;
    signal?: AbortSignal;
  } = {}
): Promise<T> {
  const headers: Record<string, string> = {
    'X-Requested-With': 'XMLHttpRequest',
  };
  if (options.body !== undefined) {
    headers['Content-Type'] = 'application/json';
  }
  if (inMemoryAdminToken) {
    headers['Authorization'] = `Bearer ${inMemoryAdminToken}`;
  }

  const managed = createManagedAbort(options.timeoutMs ?? 10000, options.signal);

  let response: Response;
  try {
    response = await fetch(path, {
      method: options.method ?? 'GET',
      headers,
      credentials: 'include',
      body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
      signal: managed.signal,
    });
  } catch (err) {
    const isAbort =
      err instanceof Error &&
      (err.name === 'AbortError' || err.name === 'TimeoutError');
    if (managed.didTimeout()) {
      throw new ApiError(
        408,
        'The Ngwatano server took too long to respond. Showing bundled data.',
        'TIMEOUT_ERROR'
      );
    }
    if (isAbort && options.signal?.aborted) {
      throw new ApiError(0, 'Request was cancelled.', 'ABORTED');
    }
    throw new ApiError(
      0,
      'Could not reach the Ngwatano API server. Showing bundled read-only data.',
      'NETWORK_ERROR'
    );
  } finally {
    managed.cleanup();
  }

  const contentType = response.headers.get('content-type') ?? '';
  let parsed: unknown = null;
  if (contentType.includes('application/json')) {
    try {
      parsed = await response.json();
    } catch {
      parsed = null;
    }
  }

  if (!response.ok) {
    const errObj =
      parsed && typeof parsed === 'object'
        ? (parsed as { error?: unknown; code?: unknown })
        : {};
    const message =
      typeof errObj.error === 'string' && errObj.error.trim()
        ? errObj.error.trim()
        : `Request failed with status ${response.status}.`;
    const code = typeof errObj.code === 'string' ? errObj.code : undefined;
    throw new ApiError(response.status, message, code);
  }

  if (!parsed || typeof parsed !== 'object') {
    throw new ApiError(
      502,
      'API returned an unexpected response format.',
      'INVALID_RESPONSE'
    );
  }

  return parsed as T;
}

export async function fetchPublicBootstrap(
  signal?: AbortSignal
): Promise<PublicBootstrapResponse> {
  return apiRequest<PublicBootstrapResponse>('/api/bootstrap', {
    timeoutMs: 8000,
    signal,
  });
}

export async function fetchAdminSession(): Promise<AdminSessionResponse> {
  return apiRequest<AdminSessionResponse>('/api/admin/session', {
    timeoutMs: 8000,
  });
}

export async function setupAdminPasscode(
  passcode: string
): Promise<AdminLoginResponse> {
  const res = await apiRequest<AdminLoginResponse>('/api/admin/setup', {
    method: 'POST',
    body: { passcode },
  });
  setAdminToken(res.token);
  return res;
}

export async function loginAdmin(passcode: string): Promise<AdminLoginResponse> {
  const res = await apiRequest<AdminLoginResponse>('/api/admin/login', {
    method: 'POST',
    body: { passcode },
  });
  setAdminToken(res.token);
  return res;
}

export async function logoutAdmin(): Promise<void> {
  try {
    await apiRequest<{ ok: boolean }>('/api/admin/logout', { method: 'POST' });
  } finally {
    clearAdminToken();
  }
}

export async function fetchAdminData(): Promise<AdminDataResponse> {
  return apiRequest<AdminDataResponse>('/api/admin/data');
}

export async function submitRegistrationApi(
  member: Omit<MemberRegistration, 'id' | 'createdAt'>,
  honeypot = ''
): Promise<MemberRegistration> {
  const res = await apiRequest<{ registration: MemberRegistration }>(
    '/api/registrations',
    {
      method: 'POST',
      body: { ...member, ...(honeypot ? { website: honeypot } : {}) },
    }
  );
  return res.registration;
}

export async function submitInquiryApi(
  inquiry: Omit<AspirantInquiry, 'id' | 'status' | 'createdAt'>,
  honeypot = ''
): Promise<AspirantInquiry> {
  const res = await apiRequest<{ inquiry: AspirantInquiry }>('/api/inquiries', {
    method: 'POST',
    body: { ...inquiry, ...(honeypot ? { website: honeypot } : {}) },
  });
  return res.inquiry;
}

export async function coSignInquiryApi(
  inquiryId: string,
  delta: 1 | -1
): Promise<{ ok: boolean; coSignCount?: number }> {
  return apiRequest<{ ok: boolean; coSignCount?: number }>(
    `/api/inquiries/${encodeURIComponent(inquiryId)}/cosign`,
    {
      method: 'POST',
      body: { delta },
    }
  );
}

export async function saveAnnouncementApi(
  announcement: CommunityAnnouncement
): Promise<CommunityAnnouncement> {
  const res = await apiRequest<{ announcement: CommunityAnnouncement }>(
    '/api/announcements',
    {
      method: 'PUT',
      body: announcement,
    }
  );
  return res.announcement;
}

export async function upsertAspirantApi(aspirant: Aspirant): Promise<Aspirant> {
  const res = await apiRequest<{ aspirant: Aspirant }>(
    `/api/aspirants/${encodeURIComponent(aspirant.id)}`,
    {
      method: 'PUT',
      body: aspirant,
    }
  );
  return res.aspirant;
}

export async function deleteAspirantApi(aspirantId: string): Promise<void> {
  await apiRequest<{ ok: boolean }>(
    `/api/aspirants/${encodeURIComponent(aspirantId)}`,
    { method: 'DELETE' }
  );
}

export async function createVideoApi(
  aspirantId: string,
  video: CampaignVideo
): Promise<CampaignVideo> {
  const res = await apiRequest<{ video: CampaignVideo & { aspirantId?: string } }>(
    '/api/videos',
    {
      method: 'POST',
      body: { ...video, aspirantId },
    }
  );
  const { aspirantId: _aid, ...plain } = res.video;
  return plain;
}

export async function updateVideoApi(
  aspirantId: string,
  video: CampaignVideo
): Promise<CampaignVideo> {
  const res = await apiRequest<{ video: CampaignVideo & { aspirantId?: string } }>(
    `/api/videos/${encodeURIComponent(video.id)}`,
    {
      method: 'PUT',
      body: { ...video, aspirantId },
    }
  );
  const { aspirantId: _aid, ...plain } = res.video;
  return plain;
}

export async function deleteVideoApi(videoId: string): Promise<void> {
  await apiRequest<{ ok: boolean }>(
    `/api/videos/${encodeURIComponent(videoId)}`,
    { method: 'DELETE' }
  );
}

export async function upsertEventApi(
  event: CommunityEvent
): Promise<CommunityEvent> {
  const res = await apiRequest<{ event: CommunityEvent }>(
    `/api/events/${encodeURIComponent(event.id)}`,
    {
      method: 'PUT',
      body: event,
    }
  );
  return res.event;
}

export async function deleteEventApi(eventId: string): Promise<void> {
  await apiRequest<{ ok: boolean }>(
    `/api/events/${encodeURIComponent(eventId)}`,
    { method: 'DELETE' }
  );
}

export async function upsertCommitteeApi(
  member: CommitteeMember,
  order: number
): Promise<CommitteeMember> {
  const res = await apiRequest<{ member: CommitteeMember }>(
    `/api/committee/${encodeURIComponent(member.id)}`,
    {
      method: 'PUT',
      body: { ...member, order },
    }
  );
  return res.member;
}

export async function reorderCommitteeApi(
  orderedIds: string[]
): Promise<CommitteeMember[]> {
  const res = await apiRequest<{ committee: CommitteeMember[] }>(
    '/api/committee/reorder',
    {
      method: 'PUT',
      body: { orderedIds },
    }
  );
  return res.committee;
}

export async function deleteCommitteeApi(memberId: string): Promise<void> {
  await apiRequest<{ ok: boolean }>(
    `/api/committee/${encodeURIComponent(memberId)}`,
    { method: 'DELETE' }
  );
}

export async function updateInquiryStatusApi(
  inquiryId: string,
  status: AspirantInquiry['status'],
  fallback?: AspirantInquiry
): Promise<void> {
  await apiRequest<{ ok: boolean }>(
    `/api/admin/inquiries/${encodeURIComponent(inquiryId)}`,
    {
      method: 'PATCH',
      body: { status, ...(fallback ? { fallback } : {}) },
    }
  );
}

export async function seedCatalogApi(mode: 'missing' | 'reset'): Promise<void> {
  await apiRequest<{ ok: boolean }>('/api/admin/seed', {
    method: 'POST',
    body: { mode },
  });
}

export async function restoreBackupApi(
  snapshot: NgwatanoDatabase
): Promise<void> {
  await apiRequest<{ ok: boolean }>('/api/admin/restore', {
    method: 'POST',
    body: snapshot,
    timeoutMs: 25000,
  });
}

export async function fetchBackupApi(): Promise<NgwatanoDatabase> {
  return apiRequest<NgwatanoDatabase>('/api/admin/backup', {
    timeoutMs: 20000,
  });
}
