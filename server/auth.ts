import crypto from 'node:crypto';
import type { NextFunction, Request, Response } from 'express';
import { VALIDATION_LIMITS } from '../src/services/validation.ts';
import { DatabaseUnavailableError, getPool, isDbConfigured, mapDatabaseError } from './db.ts';

export const ADMIN_COOKIE_NAME = 'ngwatano_admin';
const SESSION_TTL_SECONDS = 60 * 60 * 12; // 12 hours
const CLAIM_SETTING_KEY = 'admin_passcode_hash';

const EPHEMERAL_SIGNING_SECRET = crypto.randomBytes(32);
const revokedJtis = new Map<string, number>(); // jti -> expiresAtMs
let inMemoryClaimedHash: string | null = null;
let claimInFlight = false;
let warnedWeakSessionSecret = false;

function getSigningSecret(): Buffer {
  const configured = (process.env.SESSION_SECRET ?? '').trim();
  if (configured.length >= 16) {
    return crypto.createHash('sha256').update(configured).digest();
  }
  if (process.env.NODE_ENV === 'production' && !warnedWeakSessionSecret) {
    warnedWeakSessionSecret = true;
    console.error(
      '[Ngwatano Security Warning] SESSION_SECRET is missing or shorter than 16 characters. Admin sessions will reset whenever Passenger restarts workers.'
    );
  }
  return EPHEMERAL_SIGNING_SECRET;
}

function getEnvPasscode(): string {
  return (process.env.ADMIN_PASSCODE ?? '').trim();
}

export function isEnvPasscodeConfigured(): boolean {
  return getEnvPasscode().length > 0;
}

function sha256(value: string): Buffer {
  return crypto.createHash('sha256').update(value, 'utf8').digest();
}

function timingSafeStringEqual(a: string, b: string): boolean {
  return crypto.timingSafeEqual(sha256(a), sha256(b));
}

export function hashPasscode(passcode: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(passcode, salt, 64).toString('hex');
  return `scrypt$${salt}$${derived}`;
}

export function verifyPasscodeHash(passcode: string, encoded: string): boolean {
  const parts = encoded.split('$');
  if (parts.length !== 3 || parts[0] !== 'scrypt') return false;
  const [, salt, expectedHex] = parts;
  if (!salt || !expectedHex) return false;
  try {
    const expected = Buffer.from(expectedHex, 'hex');
    const actual = crypto.scryptSync(passcode, salt, expected.length);
    return crypto.timingSafeEqual(actual, expected);
  } catch {
    return false;
  }
}

async function readStoredPasscodeHash(): Promise<{
  hash: string | null;
  dbError: boolean;
}> {
  if (isDbConfigured()) {
    try {
      const [rows] = await getPool().execute(
        'SELECT setting_value FROM app_settings WHERE setting_key = ? LIMIT 1',
        [CLAIM_SETTING_KEY]
      );
      const list = rows as Array<{ setting_value?: string }>;
      const value = list[0]?.setting_value;
      if (typeof value === 'string' && value.startsWith('scrypt$')) {
        inMemoryClaimedHash = value;
        return { hash: value, dbError: false };
      }
      return { hash: null, dbError: false };
    } catch {
      return { hash: null, dbError: true };
    }
  }
  return { hash: inMemoryClaimedHash, dbError: false };
}

export async function isAdminSetupRequired(): Promise<boolean> {
  if (isEnvPasscodeConfigured()) return false;
  if (!isDbConfigured() && process.env.NODE_ENV === 'production') {
    return false;
  }
  const { hash, dbError } = await readStoredPasscodeHash();
  if (dbError) return false;
  return !hash;
}

export async function claimInitialAdminPasscode(
  passcode: string
): Promise<{ ok: true } | { ok: false; status: number; error: string }> {
  if (isEnvPasscodeConfigured()) {
    return {
      ok: false,
      status: 409,
      error: 'Admin passcode is already configured on the server.',
    };
  }
  if (!isDbConfigured() && process.env.NODE_ENV === 'production') {
    return {
      ok: false,
      status: 503,
      error:
        'Configure MySQL database settings or set ADMIN_PASSCODE in HostAfrica environment variables before claiming admin access.',
    };
  }
  if (
    typeof passcode !== 'string' ||
    passcode.length < VALIDATION_LIMITS.minPasscodeLength ||
    passcode.length > VALIDATION_LIMITS.maxPasscodeLength
  ) {
    return {
      ok: false,
      status: 400,
      error: `Choose an admin passcode between ${VALIDATION_LIMITS.minPasscodeLength} and ${VALIDATION_LIMITS.maxPasscodeLength} characters.`,
    };
  }
  if (claimInFlight) {
    return {
      ok: false,
      status: 409,
      error: 'Admin setup is already in progress.',
    };
  }

  claimInFlight = true;
  try {
    const { hash: existing, dbError } = await readStoredPasscodeHash();
    if (existing) {
      return {
        ok: false,
        status: 409,
        error: 'An admin passcode has already been claimed. Please sign in.',
      };
    }
    if (dbError) {
      return {
        ok: false,
        status: 503,
        error:
          'Database is currently unreachable. Please try setting up the admin passcode again once connected.',
      };
    }

    const encoded = hashPasscode(passcode);
    if (isDbConfigured()) {
      try {
        const [result] = await getPool().execute(
          'INSERT IGNORE INTO app_settings (setting_key, setting_value) VALUES (?, ?)',
          [CLAIM_SETTING_KEY, encoded]
        );
        const affected = (result as { affectedRows?: number }).affectedRows ?? 0;
        if (affected === 0) {
          return {
            ok: false,
            status: 409,
            error: 'An admin passcode has already been claimed. Please sign in.',
          };
        }
        inMemoryClaimedHash = encoded;
        return { ok: true };
      } catch (err) {
        const mapped = mapDatabaseError(err);
        return {
          ok: false,
          status: 503,
          error:
            mapped instanceof DatabaseUnavailableError
              ? mapped.message
              : 'Could not save the admin passcode because the database is unavailable.',
        };
      }
    }

    if (inMemoryClaimedHash) {
      return {
        ok: false,
        status: 409,
        error: 'An admin passcode has already been claimed. Please sign in.',
      };
    }
    inMemoryClaimedHash = encoded;
    return { ok: true };
  } finally {
    claimInFlight = false;
  }
}

export async function verifyAdminPasscode(passcode: string): Promise<boolean> {
  if (typeof passcode !== 'string' || passcode.length === 0) return false;
  const envPasscode = getEnvPasscode();
  if (envPasscode.length > 0) {
    return timingSafeStringEqual(passcode, envPasscode);
  }
  const { hash: stored, dbError } = await readStoredPasscodeHash();
  if (dbError) {
    throw new DatabaseUnavailableError(
      'Unable to verify admin passcode because the MySQL database is unreachable.'
    );
  }
  if (!stored) return false;
  return verifyPasscodeHash(passcode, stored);
}

interface SessionPayload {
  role: 'admin';
  jti: string;
  iat: number;
  exp: number;
}

function base64UrlEncode(input: Buffer | string): string {
  return Buffer.from(input)
    .toString('base64')
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/g, '');
}

function base64UrlDecode(input: string): Buffer {
  const padded = input.replace(/-/g, '+').replace(/_/g, '/');
  const padLen = (4 - (padded.length % 4)) % 4;
  return Buffer.from(padded + '='.repeat(padLen), 'base64');
}

function pruneRevokedTokens(): void {
  const now = Date.now();
  for (const [jti, expMs] of revokedJtis.entries()) {
    if (expMs <= now) revokedJtis.delete(jti);
  }
}

export function issueSessionToken(): { token: string; expiresAt: string } {
  const nowSec = Math.floor(Date.now() / 1000);
  const payload: SessionPayload = {
    role: 'admin',
    jti: crypto.randomBytes(16).toString('hex'),
    iat: nowSec,
    exp: nowSec + SESSION_TTL_SECONDS,
  };
  const headerB64 = base64UrlEncode(JSON.stringify({ alg: 'HS256', typ: 'JWT' }));
  const payloadB64 = base64UrlEncode(JSON.stringify(payload));
  const signingInput = `${headerB64}.${payloadB64}`;
  const sig = crypto
    .createHmac('sha256', getSigningSecret())
    .update(signingInput)
    .digest();
  return {
    token: `${signingInput}.${base64UrlEncode(sig)}`,
    expiresAt: new Date(payload.exp * 1000).toISOString(),
  };
}

export function verifySessionToken(token: string | null | undefined): SessionPayload | null {
  if (!token || typeof token !== 'string') return null;
  const parts = token.split('.');
  if (parts.length !== 3) return null;
  const [headerB64, payloadB64, sigB64] = parts;
  if (!headerB64 || !payloadB64 || !sigB64) return null;

  try {
    const signingInput = `${headerB64}.${payloadB64}`;
    const expectedSig = crypto
      .createHmac('sha256', getSigningSecret())
      .update(signingInput)
      .digest();
    const actualSig = base64UrlDecode(sigB64);
    if (
      expectedSig.length !== actualSig.length ||
      !crypto.timingSafeEqual(expectedSig, actualSig)
    ) {
      return null;
    }

    const header = JSON.parse(
      base64UrlDecode(headerB64).toString('utf8')
    ) as { alg?: unknown; typ?: unknown };
    if (header.alg !== 'HS256' || header.typ !== 'JWT') {
      return null;
    }

    const payload = JSON.parse(
      base64UrlDecode(payloadB64).toString('utf8')
    ) as Partial<SessionPayload>;
    if (
      payload.role !== 'admin' ||
      typeof payload.jti !== 'string' ||
      typeof payload.exp !== 'number'
    ) {
      return null;
    }

    pruneRevokedTokens();
    if (revokedJtis.has(payload.jti)) return null;
    if (payload.exp * 1000 <= Date.now()) return null;

    return payload as SessionPayload;
  } catch {
    return null;
  }
}

export function revokeSessionToken(token: string | null | undefined): void {
  const payload = verifySessionToken(token);
  if (!payload) return;
  revokedJtis.set(payload.jti, payload.exp * 1000);
}

function parseCookieHeader(header: string | undefined): Record<string, string> {
  const out: Record<string, string> = {};
  if (!header) return out;
  for (const part of header.split(';')) {
    const idx = part.indexOf('=');
    if (idx <= 0) continue;
    const key = part.slice(0, idx).trim();
    const val = part.slice(idx + 1).trim();
    if (!key) continue;
    try {
      out[key] = decodeURIComponent(val);
    } catch {
      // Ignore malformed percent-encoding
    }
  }
  return out;
}

export function extractAuthToken(req: Request): {
  token: string | null;
  source: 'bearer' | 'cookie' | null;
} {
  const authHeader = req.get('authorization');
  if (authHeader && authHeader.toLowerCase().startsWith('bearer ')) {
    const token = authHeader.slice(7).trim();
    if (token) return { token, source: 'bearer' };
  }
  const cookies = parseCookieHeader(req.get('cookie'));
  if (cookies[ADMIN_COOKIE_NAME]) {
    return { token: cookies[ADMIN_COOKIE_NAME], source: 'cookie' };
  }
  return { token: null, source: null };
}

export function isRequestHttps(req: Request): boolean {
  if (req.secure) return true;
  const forwardedProto = (req.get('x-forwarded-proto') ?? '')
    .split(',')[0]
    ?.trim()
    .toLowerCase();
  return forwardedProto === 'https';
}

function buildCookieAttributes(req: Request, maxAge: number): string {
  const isHttps = isRequestHttps(req);
  const isIframe = (req.get('sec-fetch-dest') ?? '').toLowerCase() === 'iframe';
  if (isHttps && isIframe) {
    return `Path=/; Max-Age=${maxAge}; HttpOnly; Secure; SameSite=None; Partitioned`;
  }
  if (isHttps) {
    return `Path=/; Max-Age=${maxAge}; HttpOnly; Secure; SameSite=Lax`;
  }
  return `Path=/; Max-Age=${maxAge}; HttpOnly; SameSite=Lax`;
}

export function setAdminSessionCookie(req: Request, res: Response, token: string): void {
  res.append(
    'Set-Cookie',
    `${ADMIN_COOKIE_NAME}=${encodeURIComponent(token)}; ${buildCookieAttributes(
      req,
      SESSION_TTL_SECONDS
    )}`
  );
}

export function clearAdminSessionCookie(req: Request, res: Response): void {
  res.append(
    'Set-Cookie',
    `${ADMIN_COOKIE_NAME}=; ${buildCookieAttributes(req, 0)}`
  );
}

function isSafeCookieMutationOrigin(req: Request): boolean {
  const origin = req.get('origin');
  const directHost = (req.get('host') ?? '').trim().toLowerCase();
  const forwardedHost = (req.get('x-forwarded-host') ?? '')
    .split(',')[0]
    ?.trim()
    .toLowerCase();

  if (origin) {
    try {
      const originHost = new URL(origin).host.toLowerCase();
      if (directHost && originHost === directHost) return true;
      if (forwardedHost && originHost === forwardedHost) return true;
      return false;
    } catch {
      return false;
    }
  }

  return Boolean(req.get('x-requested-with'));
}

export function isRequestAuthenticated(req: Request): boolean {
  const { token } = extractAuthToken(req);
  return verifySessionToken(token) !== null;
}

export function requireAdmin(
  req: Request,
  res: Response,
  next: NextFunction
): void {
  const { token, source } = extractAuthToken(req);
  const payload = verifySessionToken(token);
  if (!payload) {
    res.status(401).json({ error: 'Admin sign-in is required.' });
    return;
  }

  const isMutating = !['GET', 'HEAD', 'OPTIONS'].includes(req.method.toUpperCase());
  if (source === 'cookie' && isMutating && !isSafeCookieMutationOrigin(req)) {
    res.status(403).json({ error: 'Cross-site request blocked.' });
    return;
  }

  next();
}

export function resetAuthStateForTest(): void {
  inMemoryClaimedHash = null;
  revokedJtis.clear();
  claimInFlight = false;
  warnedWeakSessionSecret = false;
}
