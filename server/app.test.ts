import assert from 'node:assert/strict';
import type { AddressInfo } from 'node:net';
import test from 'node:test';
import { SEED_DATABASE } from '../src/data/seedData.ts';
import {
  sanitizeAnnouncement,
  sanitizeAspirantPayload,
  sanitizeCommitteePayload,
  sanitizeEventPayload,
  sanitizeInquiryPayload,
  sanitizeMemberRegistration,
  sanitizeVideoPayload,
} from '../src/services/validation.ts';
import { createApiApp } from './app.ts';
import { ADMIN_COOKIE_NAME, resetAuthStateForTest } from './auth.ts';
import { closePool } from './db.ts';
import { resetRateLimitsForTest } from './rateLimit.ts';

async function withServer(
  fn: (baseUrl: string) => Promise<void>
): Promise<void> {
  const prevDbHost = process.env.DB_HOST;
  const prevDbName = process.env.DB_NAME;
  const prevDbUser = process.env.DB_USER;
  const prevAdminPasscode = process.env.ADMIN_PASSCODE;

  delete process.env.DB_HOST;
  delete process.env.DB_NAME;
  delete process.env.DB_USER;
  delete process.env.ADMIN_PASSCODE;
  resetAuthStateForTest();
  resetRateLimitsForTest();

  const app = createApiApp();
  const server = await new Promise<ReturnType<typeof app.listen>>((resolve) => {
    const s = app.listen(0, '127.0.0.1', () => resolve(s));
  });
  const addr = server.address() as AddressInfo;
  const baseUrl = `http://127.0.0.1:${addr.port}`;

  try {
    await fn(baseUrl);
  } finally {
    await new Promise<void>((resolve, reject) => {
      server.close((err) => (err ? reject(err) : resolve()));
    });
    if (prevDbHost !== undefined) process.env.DB_HOST = prevDbHost;
    else delete process.env.DB_HOST;
    if (prevDbName !== undefined) process.env.DB_NAME = prevDbName;
    else delete process.env.DB_NAME;
    if (prevDbUser !== undefined) process.env.DB_USER = prevDbUser;
    else delete process.env.DB_USER;
    if (prevAdminPasscode !== undefined) {
      process.env.ADMIN_PASSCODE = prevAdminPasscode;
    } else {
      delete process.env.ADMIN_PASSCODE;
    }
    resetAuthStateForTest();
    resetRateLimitsForTest();
  }
}

test('health reports unconfigured DB and bootstrap returns 503 JSON', async () => {
  await withServer(async (baseUrl) => {
    const healthRes = await fetch(`${baseUrl}/api/health`);
    assert.equal(healthRes.status, 200);
    const health = (await healthRes.json()) as {
      ok: boolean;
      dbConfigured: boolean;
      dbConnected: boolean;
    };
    assert.equal(health.ok, true);
    assert.equal(health.dbConfigured, false);
    assert.equal(health.dbConnected, false);

    const bootRes = await fetch(`${baseUrl}/api/bootstrap`);
    assert.equal(bootRes.status, 503);
    const boot = (await bootRes.json()) as { code: string };
    assert.equal(boot.code, 'DB_UNAVAILABLE');

    const missingRes = await fetch(`${baseUrl}/api/does-not-exist`);
    assert.equal(missingRes.status, 404);
    const missing = (await missingRes.json()) as { error: string };
    assert.ok(missing.error.length > 0);
  });
});

test('protected admin routes reject unauthenticated requests', async () => {
  await withServer(async (baseUrl) => {
    const endpoints: Array<[string, string]> = [
      ['GET', '/api/registrations'],
      ['GET', '/api/admin/data'],
      ['GET', '/api/admin/backup'],
      ['POST', '/api/aspirants'],
      ['DELETE', '/api/events/evt-1'],
    ];
    for (const [method, path] of endpoints) {
      const res = await fetch(`${baseUrl}${path}`, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: method === 'POST' ? '{}' : undefined,
      });
      assert.equal(res.status, 401, `${method} ${path} should return 401`);
    }
  });
});

test('first-run setup, login, env override, CSRF check, and logout revocation', async () => {
  await withServer(async (baseUrl) => {
    const sessionBefore = (await (
      await fetch(`${baseUrl}/api/admin/session`)
    ).json()) as { authenticated: boolean; setupRequired: boolean };
    assert.equal(sessionBefore.authenticated, false);
    assert.equal(sessionBefore.setupRequired, true);

    // Reject short passcode
    const shortRes = await fetch(`${baseUrl}/api/admin/setup`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ passcode: 'short' }),
    });
    assert.equal(shortRes.status, 400);

    // Reject non-string passcode
    const badTypeRes = await fetch(`${baseUrl}/api/admin/setup`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ passcode: ['1234567890'] }),
    });
    assert.equal(badTypeRes.status, 400);

    // Claim initial passcode (plain HTTP -> HttpOnly, SameSite=Lax, no Secure, no-store)
    const setupRes = await fetch(`${baseUrl}/api/admin/setup`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ passcode: 'KilifiUnity#2027' }),
    });
    assert.equal(setupRes.status, 201);
    assert.equal(setupRes.headers.get('cache-control'), 'no-store');
    const setCookie = setupRes.headers.get('set-cookie') ?? '';
    assert.ok(setCookie.includes(`${ADMIN_COOKIE_NAME}=`));
    assert.ok(setCookie.includes('HttpOnly'));
    assert.ok(setCookie.includes('SameSite=Lax'));
    assert.equal(setCookie.includes('Secure'), false);
    const setupBody = (await setupRes.json()) as {
      token: string;
      authenticated: boolean;
    };
    assert.equal(setupBody.authenticated, true);
    assert.ok(setupBody.token.length > 20);

    // Second claim must be rejected
    const secondSetup = await fetch(`${baseUrl}/api/admin/setup`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ passcode: 'AnotherPass#2027' }),
    });
    assert.equal(secondSetup.status, 409);

    // Cookie-authenticated mutating request without X-Requested-With / Origin -> 403
    const cookiePair = setCookie.split(';')[0];
    const csrfBlocked = await fetch(`${baseUrl}/api/announcements`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Cookie: cookiePair,
      },
      body: JSON.stringify({ enabled: true, text: 'Hello' }),
    });
    assert.equal(csrfBlocked.status, 403);

    // Mismatched Origin is blocked even when X-Requested-With header is present
    const badOriginBlocked = await fetch(`${baseUrl}/api/announcements`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Cookie: cookiePair,
        Origin: 'https://evil.example',
        'X-Requested-With': 'XMLHttpRequest',
      },
      body: JSON.stringify({ enabled: true, text: 'Hello' }),
    });
    assert.equal(badOriginBlocked.status, 403);

    // Same request with X-Requested-With passes auth & hits 503 (DB unavailable)
    const csrfAllowed = await fetch(`${baseUrl}/api/announcements`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Cookie: cookiePair,
        'X-Requested-With': 'XMLHttpRequest',
      },
      body: JSON.stringify({ enabled: true, text: 'Hello' }),
    });
    assert.equal(csrfAllowed.status, 503);

    // Wrong passcode rejected
    const wrongLogin = await fetch(`${baseUrl}/api/admin/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ passcode: 'wrong-passcode' }),
    });
    assert.equal(wrongLogin.status, 401);

    // Correct passcode works & adapts cookies for HTTPS and iframe contexts
    const okLogin = await fetch(`${baseUrl}/api/admin/login`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Forwarded-Proto': 'https',
      },
      body: JSON.stringify({ passcode: 'KilifiUnity#2027' }),
    });
    assert.equal(okLogin.status, 200);
    assert.ok(okLogin.headers.get('strict-transport-security')?.includes('max-age='));
    const httpsCookie = okLogin.headers.get('set-cookie') ?? '';
    assert.ok(httpsCookie.includes('Secure'));
    assert.ok(httpsCookie.includes('SameSite=Lax'));
    assert.equal(httpsCookie.includes('Partitioned'), false);
    const { token } = (await okLogin.json()) as { token: string };

    const iframeLogin = await fetch(`${baseUrl}/api/admin/login`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Forwarded-Proto': 'https',
        'Sec-Fetch-Dest': 'iframe',
      },
      body: JSON.stringify({ passcode: 'KilifiUnity#2027' }),
    });
    assert.equal(iframeLogin.status, 200);
    const iframeCookie = iframeLogin.headers.get('set-cookie') ?? '';
    assert.ok(iframeCookie.includes('Secure'));
    assert.ok(iframeCookie.includes('SameSite=None'));
    assert.ok(iframeCookie.includes('Partitioned'));

    // Token authenticates session
    const sessionAuthed = (await (
      await fetch(`${baseUrl}/api/admin/session`, {
        headers: { Authorization: `Bearer ${token}` },
      })
    ).json()) as { authenticated: boolean };
    assert.equal(sessionAuthed.authenticated, true);

    // Logout revokes token
    const logoutRes = await fetch(`${baseUrl}/api/admin/logout`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
    });
    assert.equal(logoutRes.status, 200);

    const sessionAfterLogout = (await (
      await fetch(`${baseUrl}/api/admin/session`, {
        headers: { Authorization: `Bearer ${token}` },
      })
    ).json()) as { authenticated: boolean };
    assert.equal(sessionAfterLogout.authenticated, false);

    // ADMIN_PASSCODE env var overrides claimed hash
    process.env.ADMIN_PASSCODE = 'EnvOverride#999';
    const oldDenied = await fetch(`${baseUrl}/api/admin/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ passcode: 'KilifiUnity#2027' }),
    });
    assert.equal(oldDenied.status, 401);

    const envAllowed = await fetch(`${baseUrl}/api/admin/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ passcode: 'EnvOverride#999' }),
    });
    assert.equal(envAllowed.status, 200);
  });
});

test('honeypot silently accepts spam submissions without touching DB', async () => {
  await withServer(async (baseUrl) => {
    const regSpam = await fetch(`${baseUrl}/api/registrations`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        fullName: 'Bot User',
        phone: '0700000000',
        constituency: 'Kilifi North',
        ward: 'Sokoni',
        interest: 'General Member',
        website: 'https://spam.example',
      }),
    });
    assert.equal(regSpam.status, 201);

    const inqSpam = await fetch(`${baseUrl}/api/inquiries`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        aspirantId: 'asp-1',
        senderName: 'Bot Sender',
        senderPhone: '0700000000',
        senderWard: 'Sokoni',
        question: 'Buy cheap links',
        website: 'http://evil.example',
      }),
    });
    assert.equal(inqSpam.status, 201);
  });
});

test('login rate limiter returns 429 after threshold', async () => {
  await withServer(async (baseUrl) => {
    process.env.ADMIN_PASSCODE = 'RealPasscode#2027';
    let lastStatus = 0;
    for (let i = 0; i < 13; i += 1) {
      const res = await fetch(`${baseUrl}/api/admin/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ passcode: `bad-${i}` }),
      });
      lastStatus = res.status;
    }
    assert.equal(lastStatus, 429);
  });
});

test('validation rejects unsafe URLs, open redirects, and non-string payloads', () => {
  const ann = sanitizeAnnouncement({
    enabled: true,
    text: 'Notice',
    linkLabel: 'Open',
    linkTo: '//evil.example/phish',
  });
  assert.equal(ann.ok, true);
  if (ann.ok) assert.equal(ann.data.linkTo, '/events');

  const vid = sanitizeVideoPayload({
    title: 'Bad video',
    url: 'javascript:alert(1)',
  });
  assert.equal(vid.ok, false);

  const asp = sanitizeAspirantPayload({
    fullName: 'Jane Mutua',
    tagline: 'Unity for Kilifi',
    portraitUrl: 'javascript:void(0)',
    galleryUrls: ['//evil.example/a.png', '/images/ok.webp', 'https://example.com/b.jpg'],
    videos: [
      { title: 'Good', url: 'https://youtube.com/watch?v=abc' },
      { title: 'Bad', url: 'data:text/html,<script>' },
    ],
  });
  assert.equal(asp.ok, true);
  if (asp.ok) {
    assert.equal(asp.data.portraitUrl, '');
    assert.deepEqual(asp.data.galleryUrls, [
      '/images/ok.webp',
      'https://example.com/b.jpg',
    ]);
    assert.equal(asp.data.videos.length, 1);
  }

  const badReg = sanitizeMemberRegistration({
    fullName: { $ne: '' },
    phone: '0712345678',
    constituency: 'Kilifi North',
    ward: 'Sokoni',
    interest: 'General Member',
  });
  assert.equal(badReg.ok, false);

  const inq = sanitizeInquiryPayload({
    aspirantId: 'asp-1',
    senderName: 'Peter Musyoka',
    senderPhone: '0712345678',
    senderWard: 'Mnarani',
    question: 'What is the water plan?',
    status: 'Replied/Resolved',
    coSignCount: 9999,
  });
  assert.equal(inq.ok, true);
  if (inq.ok) {
    assert.equal(inq.data.status, 'New');
    assert.equal(inq.data.coSignCount, 0);
  }
});

test('bundled SEED_DATABASE passes strict server-side payload validation', () => {
  const ann = sanitizeAnnouncement(SEED_DATABASE.announcement);
  assert.equal(ann.ok, true);

  for (const asp of SEED_DATABASE.aspirants) {
    const res = sanitizeAspirantPayload(asp);
    assert.equal(res.ok, true, `Seed aspirant failed validation: ${asp.id}`);
  }
  for (const evt of SEED_DATABASE.events) {
    const res = sanitizeEventPayload(evt);
    assert.equal(res.ok, true, `Seed event failed validation: ${evt.id}`);
  }
  for (let i = 0; i < SEED_DATABASE.committee.length; i += 1) {
    const res = sanitizeCommitteePayload(SEED_DATABASE.committee[i], i);
    assert.equal(res.ok, true, `Seed committee failed validation at ${i}`);
  }
  for (const inq of SEED_DATABASE.inquiries) {
    const res = sanitizeInquiryPayload(inq, { allowStatusOverride: true });
    assert.equal(res.ok, true, `Seed inquiry failed validation: ${inq.id}`);
  }
});

test('login returns 503 instead of 401 when MySQL is configured but unreachable', async () => {
  const prevHost = process.env.DB_HOST;
  const prevPort = process.env.DB_PORT;
  const prevName = process.env.DB_NAME;
  const prevUser = process.env.DB_USER;
  const prevPasscode = process.env.ADMIN_PASSCODE;

  delete process.env.ADMIN_PASSCODE;
  process.env.DB_HOST = '127.0.0.1';
  process.env.DB_PORT = '19';
  process.env.DB_NAME = 'ngwatano_test';
  process.env.DB_USER = 'ngwatano_user';
  resetAuthStateForTest();
  resetRateLimitsForTest();

  const app = createApiApp();
  const server = await new Promise<ReturnType<typeof app.listen>>((resolve) => {
    const s = app.listen(0, '127.0.0.1', () => resolve(s));
  });
  const addr = server.address() as AddressInfo;
  const baseUrl = `http://127.0.0.1:${addr.port}`;

  try {
    const loginRes = await fetch(`${baseUrl}/api/admin/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ passcode: 'KilifiUnity#2027' }),
    });
    assert.equal(loginRes.status, 503);
    const body = (await loginRes.json()) as { code?: string };
    assert.equal(body.code, 'DB_UNAVAILABLE');
  } finally {
    await new Promise<void>((resolve, reject) => {
      server.close((err) => (err ? reject(err) : resolve()));
    });
    await closePool();
    if (prevHost !== undefined) process.env.DB_HOST = prevHost;
    else delete process.env.DB_HOST;
    if (prevPort !== undefined) process.env.DB_PORT = prevPort;
    else delete process.env.DB_PORT;
    if (prevName !== undefined) process.env.DB_NAME = prevName;
    else delete process.env.DB_NAME;
    if (prevUser !== undefined) process.env.DB_USER = prevUser;
    else delete process.env.DB_USER;
    if (prevPasscode !== undefined) process.env.ADMIN_PASSCODE = prevPasscode;
    else delete process.env.ADMIN_PASSCODE;
    resetAuthStateForTest();
    resetRateLimitsForTest();
  }
});
