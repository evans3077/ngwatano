import express, { type NextFunction, type Request, type Response } from 'express';
import { SEED_DATABASE } from '../src/data/seedData.ts';
import {
  generateRecordId,
  isValidAspirantSlug,
  isValidInquiryStatus,
  isValidRecordId,
} from '../src/services/validation.ts';
import {
  claimInitialAdminPasscode,
  clearAdminSessionCookie,
  extractAuthToken,
  isAdminSetupRequired,
  isEnvPasscodeConfigured,
  isRequestAuthenticated,
  isRequestHttps,
  issueSessionToken,
  requireAdmin,
  revokeSessionToken,
  setAdminSessionCookie,
  verifyAdminPasscode,
} from './auth.ts';
import {
  checkDbConnection,
  DatabaseUnavailableError,
  isDbConfigured,
} from './db.ts';
import { createRateLimiter, isHoneypotTriggered } from './rateLimit.ts';
import {
  createInquiry,
  createRegistration,
  createVideo,
  deleteAspirant,
  deleteCommitteeMember,
  deleteEvent,
  deleteInquiry,
  deleteRegistration,
  deleteVideo,
  getAnnouncement,
  getAspirantByIdOrSlug,
  getFullDatabaseSnapshot,
  getPublicSnapshot,
  hasSeedMetadata,
  HttpError,
  listAdminInquiries,
  listAspirants,
  listCommittee,
  listEvents,
  listPublicInquiries,
  listRegistrations,
  listVideos,
  reorderCommittee,
  saveAnnouncement,
  syncDatabaseSnapshot,
  toggleInquiryCoSign,
  updateInquiryStatus,
  updateVideo,
  upsertAspirant,
  upsertCommitteeMember,
  upsertEvent,
} from './repository.ts';

function paramString(value: string | string[] | undefined): string {
  if (Array.isArray(value)) return String(value[0] ?? '').trim();
  return String(value ?? '').trim();
}

export function createApiApp(): express.Express {
  const app = express();
  app.set('trust proxy', 1);
  app.disable('x-powered-by');

  app.use((req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    res.setHeader(
      'Permissions-Policy',
      'camera=(), microphone=(), geolocation=(), payment=(), usb=()'
    );

    const https = isRequestHttps(req);
    if (https) {
      res.setHeader(
        'Strict-Transport-Security',
        'max-age=31536000; includeSubDomains'
      );
    }

    const allowIframe =
      process.env.NODE_ENV !== 'production' ||
      process.env.ALLOW_IFRAME_PREVIEW === 'true';

    if (!allowIframe) {
      res.setHeader('X-Frame-Options', 'DENY');
      const cspDirectives = [
        "default-src 'self'",
        "script-src 'self'",
        "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
        "font-src 'self' https://fonts.gstatic.com data:",
        "img-src 'self' data: https: blob:",
        "frame-src 'self' https://www.youtube.com https://www.youtube-nocookie.com https://player.vimeo.com",
        "connect-src 'self'",
        "object-src 'none'",
        "base-uri 'self'",
        "form-action 'self'",
        "frame-ancestors 'none'",
      ];
      if (https) {
        cspDirectives.push('upgrade-insecure-requests');
      }
      res.setHeader('Content-Security-Policy', cspDirectives.join('; '));
    }
    next();
  });

  app.use('/api', (_req, res, next) => {
    res.setHeader('Cache-Control', 'no-store');
    next();
  });

  app.use('/api', express.json({ limit: '2mb' }));

  const loginLimiter = createRateLimiter({
    name: 'admin-login',
    windowMs: 15 * 60 * 1000,
    max: 12,
    message: 'Too many sign-in attempts. Please wait 15 minutes and try again.',
  });

  const setupLimiter = createRateLimiter({
    name: 'admin-setup',
    windowMs: 15 * 60 * 1000,
    max: 10,
    message: 'Too many setup attempts. Please wait 15 minutes and try again.',
  });

  const registrationLimiter = createRateLimiter({
    name: 'public-registration',
    windowMs: 15 * 60 * 1000,
    max: 10,
    message: 'Too many registration submissions. Please wait a few minutes and try again.',
  });

  const inquiryLimiter = createRateLimiter({
    name: 'public-inquiry',
    windowMs: 15 * 60 * 1000,
    max: 12,
    message: 'Too many messages submitted. Please wait a few minutes and try again.',
  });

  const coSignLimiter = createRateLimiter({
    name: 'public-cosign',
    windowMs: 10 * 60 * 1000,
    max: 40,
    message: 'Too many support toggles. Please wait a moment and try again.',
  });

  // ---------------------------------------------------------------------------
  // Health & Public Bootstrap
  // ---------------------------------------------------------------------------
  app.get('/api/health', async (_req, res) => {
    const dbConfigured = isDbConfigured();
    const dbConnected = await checkDbConnection();
    res.json({
      ok: true,
      dbConfigured,
      dbConnected,
      timestamp: new Date().toISOString(),
    });
  });

  app.get('/api/bootstrap', async (_req, res) => {
    const snapshot = await getPublicSnapshot();
    res.json(snapshot);
  });

  // ---------------------------------------------------------------------------
  // Admin Auth & Session
  // ---------------------------------------------------------------------------
  app.get('/api/admin/session', async (req, res) => {
    const authenticated = isRequestAuthenticated(req);
    const dbConfigured = isDbConfigured();
    const dbConnected = await checkDbConnection();
    const setupRequired = await isAdminSetupRequired();
    const hasSeedMeta = authenticated && dbConnected ? await hasSeedMetadata() : false;

    res.json({
      authenticated,
      setupRequired,
      passcodeConfiguredByEnv: isEnvPasscodeConfigured(),
      dbConfigured,
      dbConnected,
      hasSeedMeta,
    });
  });

  app.post('/api/admin/setup', setupLimiter, async (req, res) => {
    const rawPasscode =
      req.body && typeof req.body === 'object'
        ? (req.body as { passcode?: unknown }).passcode
        : undefined;
    const passcode = typeof rawPasscode === 'string' ? rawPasscode : '';
    const result = await claimInitialAdminPasscode(passcode);
    if (!result.ok) {
      res.status(result.status).json({ error: result.error });
      return;
    }

    const { token, expiresAt } = issueSessionToken();
    setAdminSessionCookie(req, res, token);
    res.status(201).json({
      authenticated: true,
      token,
      expiresAt,
      setupRequired: false,
    });
  });

  app.post('/api/admin/login', loginLimiter, async (req, res) => {
    const rawPasscode =
      req.body && typeof req.body === 'object'
        ? (req.body as { passcode?: unknown }).passcode
        : undefined;
    const passcode = typeof rawPasscode === 'string' ? rawPasscode : '';

    const setupRequired = await isAdminSetupRequired();
    if (setupRequired) {
      res.status(409).json({
        error: 'No admin passcode has been set yet. Create one using the setup form.',
        setupRequired: true,
      });
      return;
    }

    const valid = await verifyAdminPasscode(passcode);
    if (!valid) {
      await new Promise((r) => setTimeout(r, 250));
      res.status(401).json({ error: 'Incorrect admin passcode.' });
      return;
    }

    const { token, expiresAt } = issueSessionToken();
    setAdminSessionCookie(req, res, token);
    res.json({
      authenticated: true,
      token,
      expiresAt,
    });
  });

  app.post('/api/admin/logout', (req, res) => {
    const { token } = extractAuthToken(req);
    revokeSessionToken(token);
    clearAdminSessionCookie(req, res);
    res.json({ ok: true });
  });

  // ---------------------------------------------------------------------------
  // Admin Protected Data, Backup, Restore & Seeding
  // ---------------------------------------------------------------------------
  app.get('/api/admin/data', requireAdmin, async (_req, res) => {
    const [members, inquiries, hasSeedMeta] = await Promise.all([
      listRegistrations(),
      listAdminInquiries(),
      hasSeedMetadata(),
    ]);
    res.json({ members, inquiries, hasSeedMeta });
  });

  app.get('/api/admin/registrations', requireAdmin, async (_req, res) => {
    const registrations = await listRegistrations();
    res.json({ registrations });
  });

  app.delete('/api/admin/registrations/:id', requireAdmin, async (req, res) => {
    const id = paramString(req.params.id);
    if (!isValidRecordId(id)) {
      res.status(400).json({ error: 'Invalid registration ID.' });
      return;
    }
    const deleted = await deleteRegistration(id);
    if (!deleted) {
      res.status(404).json({ error: 'Registration not found.' });
      return;
    }
    res.json({ ok: true });
  });

  app.get('/api/admin/inquiries', requireAdmin, async (_req, res) => {
    const inquiries = await listAdminInquiries();
    res.json({ inquiries });
  });

  app.patch('/api/admin/inquiries/:id', requireAdmin, async (req, res) => {
    const id = paramString(req.params.id);
    if (!isValidRecordId(id)) {
      res.status(400).json({ error: 'Invalid inquiry ID.' });
      return;
    }
    const body =
      req.body && typeof req.body === 'object'
        ? (req.body as { status?: unknown; fallback?: unknown })
        : {};
    if (!isValidInquiryStatus(body.status)) {
      res.status(400).json({ error: 'Invalid inquiry status.' });
      return;
    }
    const updated = await updateInquiryStatus(id, body.status, body.fallback);
    if (!updated) {
      res.status(404).json({ error: 'Inquiry not found.' });
      return;
    }
    res.json({ ok: true, id, status: body.status });
  });

  app.delete('/api/admin/inquiries/:id', requireAdmin, async (req, res) => {
    const id = paramString(req.params.id);
    if (!isValidRecordId(id)) {
      res.status(400).json({ error: 'Invalid inquiry ID.' });
      return;
    }
    const deleted = await deleteInquiry(id);
    if (!deleted) {
      res.status(404).json({ error: 'Inquiry not found.' });
      return;
    }
    res.json({ ok: true });
  });

  app.get('/api/admin/backup', requireAdmin, async (_req, res) => {
    const snapshot = await getFullDatabaseSnapshot();
    res.json(snapshot);
  });

  app.post('/api/admin/restore', requireAdmin, async (req, res) => {
    await syncDatabaseSnapshot(req.body, {
      replaceMissingOnly: false,
      pruneRemovedCatalogDocs: false,
    });
    res.json({ ok: true });
  });

  app.post('/api/admin/seed', requireAdmin, async (req, res) => {
    const mode =
      req.body && typeof req.body === 'object'
        ? (req.body as { mode?: unknown }).mode
        : 'missing';
    const isReset = mode === 'reset';
    await syncDatabaseSnapshot(SEED_DATABASE, {
      replaceMissingOnly: !isReset,
      pruneRemovedCatalogDocs: isReset,
    });
    res.json({ ok: true, mode: isReset ? 'reset' : 'missing' });
  });

  // ---------------------------------------------------------------------------
  // Aspirants (/api/aspirants)
  // ---------------------------------------------------------------------------
  app.get('/api/aspirants', async (_req, res) => {
    const aspirants = await listAspirants();
    res.json({ aspirants });
  });

  app.get('/api/aspirants/:idOrSlug', async (req, res) => {
    const idOrSlug = paramString(req.params.idOrSlug);
    if (!isValidRecordId(idOrSlug) && !isValidAspirantSlug(idOrSlug)) {
      res.status(400).json({ error: 'Invalid aspirant identifier.' });
      return;
    }
    const aspirant = await getAspirantByIdOrSlug(idOrSlug);
    if (!aspirant) {
      res.status(404).json({ error: 'Aspirant not found.' });
      return;
    }
    res.json({ aspirant });
  });

  app.post('/api/aspirants', requireAdmin, async (req, res) => {
    const body =
      req.body && typeof req.body === 'object'
        ? (req.body as Record<string, unknown>)
        : {};
    const saved = await upsertAspirant(
      body,
      typeof body.createdAt === 'string' ? body.createdAt : undefined
    );
    res.status(201).json({ aspirant: saved });
  });

  app.put('/api/aspirants/:id', requireAdmin, async (req, res) => {
    const id = paramString(req.params.id);
    if (!isValidRecordId(id)) {
      res.status(400).json({ error: 'Invalid aspirant ID.' });
      return;
    }
    const body =
      req.body && typeof req.body === 'object'
        ? (req.body as Record<string, unknown>)
        : {};
    const saved = await upsertAspirant(
      { ...body, id },
      typeof body.createdAt === 'string' ? body.createdAt : undefined
    );
    res.json({ aspirant: saved });
  });

  app.delete('/api/aspirants/:id', requireAdmin, async (req, res) => {
    const id = paramString(req.params.id);
    if (!isValidRecordId(id)) {
      res.status(400).json({ error: 'Invalid aspirant ID.' });
      return;
    }
    const deleted = await deleteAspirant(id);
    if (!deleted) {
      res.status(404).json({ error: 'Aspirant not found.' });
      return;
    }
    res.json({ ok: true });
  });

  // ---------------------------------------------------------------------------
  // Videos (/api/videos)
  // ---------------------------------------------------------------------------
  app.get('/api/videos', async (req, res) => {
    const aspirantId =
      typeof req.query.aspirantId === 'string' ? req.query.aspirantId.trim() : '';
    if (aspirantId && !isValidRecordId(aspirantId)) {
      res.status(400).json({ error: 'Invalid aspirant ID.' });
      return;
    }
    const videos = await listVideos(aspirantId || undefined);
    res.json({ videos });
  });

  app.post('/api/videos', requireAdmin, async (req, res) => {
    const body =
      req.body && typeof req.body === 'object'
        ? (req.body as Record<string, unknown>)
        : {};
    const aspirantId =
      typeof body.aspirantId === 'string' ? body.aspirantId.trim() : '';
    if (!isValidRecordId(aspirantId)) {
      res.status(400).json({ error: 'A valid aspirantId is required.' });
      return;
    }
    const video = await createVideo(aspirantId, body);
    res.status(201).json({ video });
  });

  app.put('/api/videos/:id', requireAdmin, async (req, res) => {
    const id = paramString(req.params.id);
    if (!isValidRecordId(id)) {
      res.status(400).json({ error: 'Invalid video ID.' });
      return;
    }
    const body =
      req.body && typeof req.body === 'object'
        ? (req.body as Record<string, unknown>)
        : {};
    const aspirantId =
      typeof body.aspirantId === 'string' && body.aspirantId.trim()
        ? body.aspirantId.trim()
        : undefined;
    if (aspirantId && !isValidRecordId(aspirantId)) {
      res.status(400).json({ error: 'Invalid aspirantId.' });
      return;
    }
    const video = await updateVideo(id, body, aspirantId);
    res.json({ video });
  });

  app.delete('/api/videos/:id', requireAdmin, async (req, res) => {
    const id = paramString(req.params.id);
    if (!isValidRecordId(id)) {
      res.status(400).json({ error: 'Invalid video ID.' });
      return;
    }
    const deleted = await deleteVideo(id);
    if (!deleted) {
      res.status(404).json({ error: 'Video not found.' });
      return;
    }
    res.json({ ok: true });
  });

  // ---------------------------------------------------------------------------
  // Events (/api/events)
  // ---------------------------------------------------------------------------
  app.get('/api/events', async (_req, res) => {
    const events = await listEvents();
    res.json({ events });
  });

  app.post('/api/events', requireAdmin, async (req, res) => {
    const event = await upsertEvent(req.body);
    res.status(201).json({ event });
  });

  app.put('/api/events/:id', requireAdmin, async (req, res) => {
    const id = paramString(req.params.id);
    if (!isValidRecordId(id)) {
      res.status(400).json({ error: 'Invalid event ID.' });
      return;
    }
    const body =
      req.body && typeof req.body === 'object'
        ? (req.body as Record<string, unknown>)
        : {};
    const event = await upsertEvent({ ...body, id });
    res.json({ event });
  });

  app.delete('/api/events/:id', requireAdmin, async (req, res) => {
    const id = paramString(req.params.id);
    if (!isValidRecordId(id)) {
      res.status(400).json({ error: 'Invalid event ID.' });
      return;
    }
    const deleted = await deleteEvent(id);
    if (!deleted) {
      res.status(404).json({ error: 'Event not found.' });
      return;
    }
    res.json({ ok: true });
  });

  // ---------------------------------------------------------------------------
  // Announcements (/api/announcements)
  // ---------------------------------------------------------------------------
  app.get('/api/announcements', async (_req, res) => {
    const announcement = await getAnnouncement();
    res.json({ announcement });
  });

  app.put('/api/announcements', requireAdmin, async (req, res) => {
    const announcement = await saveAnnouncement(req.body);
    res.json({ announcement });
  });

  app.post('/api/announcements', requireAdmin, async (req, res) => {
    const announcement = await saveAnnouncement(req.body);
    res.json({ announcement });
  });

  // ---------------------------------------------------------------------------
  // Committee (/api/committee)
  // ---------------------------------------------------------------------------
  app.get('/api/committee', async (_req, res) => {
    const committee = await listCommittee();
    res.json({ committee });
  });

  app.put('/api/committee/reorder', requireAdmin, async (req, res) => {
    const ids =
      req.body &&
      typeof req.body === 'object' &&
      Array.isArray((req.body as { orderedIds?: unknown }).orderedIds)
        ? ((req.body as { orderedIds: unknown[] }).orderedIds)
        : null;
    if (!ids || ids.length > 500 || !ids.every((id) => isValidRecordId(id))) {
      res.status(400).json({ error: 'orderedIds must be an array of valid IDs.' });
      return;
    }
    const committee = await reorderCommittee(ids);
    res.json({ committee });
  });

  app.post('/api/committee', requireAdmin, async (req, res) => {
    const body =
      req.body && typeof req.body === 'object'
        ? (req.body as Record<string, unknown>)
        : {};
    const order = typeof body.order === 'number' ? body.order : undefined;
    const member = await upsertCommitteeMember(body, order);
    res.status(201).json({ member });
  });

  app.put('/api/committee/:id', requireAdmin, async (req, res) => {
    const id = paramString(req.params.id);
    if (!isValidRecordId(id)) {
      res.status(400).json({ error: 'Invalid committee member ID.' });
      return;
    }
    const body =
      req.body && typeof req.body === 'object'
        ? (req.body as Record<string, unknown>)
        : {};
    const order = typeof body.order === 'number' ? body.order : undefined;
    const member = await upsertCommitteeMember({ ...body, id }, order);
    res.json({ member });
  });

  app.delete('/api/committee/:id', requireAdmin, async (req, res) => {
    const id = paramString(req.params.id);
    if (!isValidRecordId(id)) {
      res.status(400).json({ error: 'Invalid committee member ID.' });
      return;
    }
    const deleted = await deleteCommitteeMember(id);
    if (!deleted) {
      res.status(404).json({ error: 'Committee member not found.' });
      return;
    }
    res.json({ ok: true });
  });

  // ---------------------------------------------------------------------------
  // Ward Registrations (/api/registrations)
  // ---------------------------------------------------------------------------
  app.get('/api/registrations', requireAdmin, async (_req, res) => {
    const registrations = await listRegistrations();
    res.json({ registrations });
  });

  app.post('/api/registrations', registrationLimiter, async (req, res) => {
    if (isHoneypotTriggered(req.body)) {
      // Silently accept spam submissions without persisting them
      const body =
        req.body && typeof req.body === 'object'
          ? (req.body as Record<string, unknown>)
          : {};
      res.status(201).json({
        registration: {
          id: generateRecordId('mem'),
          fullName: String(body.fullName ?? 'Member').slice(0, 120),
          phone: '',
          constituency: String(body.constituency ?? 'Kilifi').slice(0, 80),
          ward: String(body.ward ?? '').slice(0, 80),
          interest: 'General Member',
          createdAt: new Date().toISOString(),
        },
      });
      return;
    }

    const body =
      req.body && typeof req.body === 'object'
        ? { ...(req.body as Record<string, unknown>), id: undefined }
        : {};
    const registration = await createRegistration(body);
    res.status(201).json({ registration });
  });

  app.delete('/api/registrations/:id', requireAdmin, async (req, res) => {
    const id = paramString(req.params.id);
    if (!isValidRecordId(id)) {
      res.status(400).json({ error: 'Invalid registration ID.' });
      return;
    }
    const deleted = await deleteRegistration(id);
    if (!deleted) {
      res.status(404).json({ error: 'Registration not found.' });
      return;
    }
    res.json({ ok: true });
  });

  // ---------------------------------------------------------------------------
  // Resident Inquiries & Endorsement Notes (/api/inquiries)
  // ---------------------------------------------------------------------------
  app.get('/api/inquiries', async (_req, res) => {
    const inquiries = await listPublicInquiries();
    res.json({ inquiries });
  });

  app.post('/api/inquiries', inquiryLimiter, async (req, res) => {
    if (isHoneypotTriggered(req.body)) {
      const body =
        req.body && typeof req.body === 'object'
          ? (req.body as Record<string, unknown>)
          : {};
      res.status(201).json({
        inquiry: {
          id: generateRecordId('inq'),
          aspirantId: String(body.aspirantId ?? '').slice(0, 128),
          aspirantName: String(body.aspirantName ?? 'Candidate').slice(0, 140),
          inquiryType:
            body.inquiryType === 'Endorsement Note'
              ? 'Endorsement Note'
              : 'Question',
          senderName: String(body.senderName ?? 'Resident').slice(0, 120),
          senderPhone: '',
          senderWard: String(body.senderWard ?? '').slice(0, 80),
          question: String(body.question ?? '').slice(0, 1000),
          coSignCount: body.inquiryType === 'Endorsement Note' ? 1 : 0,
          status: 'New',
          createdAt: new Date().toISOString(),
        },
      });
      return;
    }

    const body =
      req.body && typeof req.body === 'object'
        ? {
            ...(req.body as Record<string, unknown>),
            id: undefined,
            status: 'New',
          }
        : {};
    const inquiry = await createInquiry(body);
    res.status(201).json({
      inquiry: {
        ...inquiry,
        senderPhone: '',
        senderEmail: undefined,
      },
    });
  });

  app.post('/api/inquiries/:id/cosign', coSignLimiter, async (req, res) => {
    const id = paramString(req.params.id);
    if (!isValidRecordId(id)) {
      res.status(400).json({ error: 'Invalid inquiry ID.' });
      return;
    }
    const delta =
      req.body && typeof req.body === 'object'
        ? (req.body as { delta?: unknown }).delta
        : null;
    if (delta !== 1 && delta !== -1) {
      res.status(400).json({ error: 'delta must be 1 or -1.' });
      return;
    }
    const result = await toggleInquiryCoSign(id, delta);
    if (!result.found) {
      res.status(404).json({ error: 'Endorsement note not found.' });
      return;
    }
    res.json({ ok: true, id, coSignCount: result.coSignCount });
  });

  app.patch('/api/inquiries/:id', requireAdmin, async (req, res) => {
    const id = paramString(req.params.id);
    if (!isValidRecordId(id)) {
      res.status(400).json({ error: 'Invalid inquiry ID.' });
      return;
    }
    const body =
      req.body && typeof req.body === 'object'
        ? (req.body as { status?: unknown; fallback?: unknown })
        : {};
    if (!isValidInquiryStatus(body.status)) {
      res.status(400).json({ error: 'Invalid inquiry status.' });
      return;
    }
    const updated = await updateInquiryStatus(id, body.status, body.fallback);
    if (!updated) {
      res.status(404).json({ error: 'Inquiry not found.' });
      return;
    }
    res.json({ ok: true, id, status: body.status });
  });

  app.delete('/api/inquiries/:id', requireAdmin, async (req, res) => {
    const id = paramString(req.params.id);
    if (!isValidRecordId(id)) {
      res.status(400).json({ error: 'Invalid inquiry ID.' });
      return;
    }
    const deleted = await deleteInquiry(id);
    if (!deleted) {
      res.status(404).json({ error: 'Inquiry not found.' });
      return;
    }
    res.json({ ok: true });
  });

  // Unknown /api/* routes return JSON 404 instead of SPA HTML
  app.use('/api', (_req, res) => {
    res.status(404).json({ error: 'API endpoint not found.' });
  });

  // Global error handler — never expose SQL internals or stack traces
  app.use((err: unknown, req: Request, res: Response, next: NextFunction) => {
    if (res.headersSent) {
      next(err);
      return;
    }
    if (err instanceof DatabaseUnavailableError) {
      res.status(503).json({ error: err.message, code: err.code });
      return;
    }
    if (err instanceof HttpError) {
      res.status(err.status).json({ error: err.message });
      return;
    }
    const syntaxErr = err as { type?: string; status?: number } | null;
    if (syntaxErr?.type === 'entity.parse.failed') {
      res.status(400).json({ error: 'Invalid JSON request body.' });
      return;
    }
    if (syntaxErr?.type === 'entity.too.large') {
      res.status(413).json({ error: 'Request payload is too large.' });
      return;
    }

    console.error(`[API Error] ${req.method} ${req.originalUrl}:`, err instanceof Error ? err.message : 'Unknown error');
    res.status(500).json({ error: 'Internal server error.' });
  });

  return app;
}
