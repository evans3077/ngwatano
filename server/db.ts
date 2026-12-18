import fs from 'node:fs';
import mysql, { type Pool, type PoolConnection } from 'mysql2/promise';

export class DatabaseUnavailableError extends Error {
  readonly code = 'DB_UNAVAILABLE';
  readonly status = 503;

  constructor(
    message = 'Database connection is not configured or temporarily unreachable.'
  ) {
    super(message);
    this.name = 'DatabaseUnavailableError';
  }
}

let pool: Pool | null = null;
let poolSignature = '';

interface ParsedDbConfig {
  host: string;
  port: number;
  database: string;
  user: string;
  password: string;
  sslEnabled: boolean;
  sslRejectUnauthorized: boolean;
  sslCa?: string;
}

function parseDatabaseUrl(rawUrl: string): Partial<ParsedDbConfig> {
  if (!rawUrl) return {};
  try {
    const parsed = new URL(rawUrl);
    if (!parsed.protocol.startsWith('mysql')) return {};
    const portNum = parsed.port ? Number.parseInt(parsed.port, 10) : 3306;
    const dbName = parsed.pathname.replace(/^\/+/, '').trim();
    const sslMode = (parsed.searchParams.get('ssl-mode') ?? parsed.searchParams.get('ssl') ?? '').toLowerCase();
    return {
      host: parsed.hostname.trim(),
      port: Number.isFinite(portNum) && portNum > 0 && portNum <= 65535 ? portNum : 3306,
      database: decodeURIComponent(dbName),
      user: decodeURIComponent(parsed.username),
      password: decodeURIComponent(parsed.password),
      ...(sslMode ? { sslEnabled: sslMode !== 'disabled' && sslMode !== 'false' } : {}),
    };
  } catch {
    return {};
  }
}

function readSslCa(): string | undefined {
  const raw = (process.env.DB_SSL_CA ?? '').trim();
  if (!raw) return undefined;
  if (raw.includes('BEGIN CERTIFICATE')) return raw;
  try {
    if (fs.existsSync(raw)) {
      return fs.readFileSync(raw, 'utf8');
    }
  } catch {
    // Ignore unreadable path and fall back to default CA store
  }
  return undefined;
}

function readDbConfig(): ParsedDbConfig {
  const urlCfg = parseDatabaseUrl((process.env.DATABASE_URL ?? '').trim());
  const host = (process.env.DB_HOST ?? '').trim() || urlCfg.host || '';
  const portRaw = Number.parseInt(
    (process.env.DB_PORT ?? String(urlCfg.port ?? 3306)).trim(),
    10
  );
  const port =
    Number.isFinite(portRaw) && portRaw > 0 && portRaw <= 65535 ? portRaw : 3306;
  const database = (process.env.DB_NAME ?? '').trim() || urlCfg.database || '';
  const user = (process.env.DB_USER ?? '').trim() || urlCfg.user || '';
  const password = process.env.DB_PASSWORD ?? urlCfg.password ?? '';

  const sslEnv = (process.env.DB_SSL ?? '').trim().toLowerCase();
  const sslEnabled = sslEnv ? sslEnv === 'true' : Boolean(urlCfg.sslEnabled);
  const rejectUnauthEnv = (process.env.DB_SSL_REJECT_UNAUTHORIZED ?? '')
    .trim()
    .toLowerCase();
  const sslRejectUnauthorized = rejectUnauthEnv !== 'false';
  const sslCa = sslEnabled ? readSslCa() : undefined;

  return {
    host,
    port,
    database,
    user,
    password,
    sslEnabled,
    sslRejectUnauthorized,
    sslCa,
  };
}

export function isDbConfigured(): boolean {
  const cfg = readDbConfig();
  return Boolean(cfg.host && cfg.database && cfg.user);
}

export function getPool(): Pool {
  if (!isDbConfigured()) {
    throw new DatabaseUnavailableError(
      'MySQL environment variables (DB_HOST, DB_NAME, DB_USER, DB_PASSWORD or DATABASE_URL) are not configured.'
    );
  }

  const cfg = readDbConfig();
  const nextSignature = `${cfg.host}:${cfg.port}/${cfg.database}@${cfg.user}:${
    cfg.sslEnabled ? `ssl-${cfg.sslRejectUnauthorized}-${Boolean(cfg.sslCa)}` : 'plain'
  }`;

  if (!pool || poolSignature !== nextSignature) {
    if (pool) {
      const previousPool = pool;
      setTimeout(() => {
        void previousPool.end().catch(() => {});
      }, 1000).unref();
    }
    pool = mysql.createPool({
      host: cfg.host,
      port: cfg.port,
      database: cfg.database,
      user: cfg.user,
      password: cfg.password,
      waitForConnections: true,
      connectionLimit: 10,
      maxIdle: 5,
      idleTimeout: 60000,
      queueLimit: 0,
      connectTimeout: 5000,
      charset: 'utf8mb4',
      timezone: 'Z',
      dateStrings: true,
      ...(cfg.sslEnabled
        ? {
            ssl: {
              rejectUnauthorized: cfg.sslRejectUnauthorized,
              ...(cfg.sslCa ? { ca: cfg.sslCa } : {}),
            },
          }
        : {}),
    });
    poolSignature = nextSignature;
  }

  return pool;
}

const CONNECTION_ERROR_CODES = new Set([
  'ECONNREFUSED',
  'ECONNRESET',
  'EPIPE',
  'ETIMEDOUT',
  'ENOTFOUND',
  'EHOSTUNREACH',
  'ENETUNREACH',
  'PROTOCOL_CONNECTION_LOST',
  'PROTOCOL_ENQUEUE_AFTER_FATAL_ERROR',
  'ER_ACCESS_DENIED_ERROR',
  'ER_BAD_DB_ERROR',
  'ER_CON_COUNT_ERROR',
  'ER_NO_SUCH_TABLE',
]);

export function mapDatabaseError(err: unknown): Error {
  if (err instanceof DatabaseUnavailableError) return err;
  const code =
    err && typeof err === 'object' && 'code' in err
      ? String((err as { code?: unknown }).code ?? '')
      : '';
  if (CONNECTION_ERROR_CODES.has(code)) {
    if (code === 'ER_NO_SUCH_TABLE') {
      return new DatabaseUnavailableError(
        'Database tables are missing. Import server/schema.sql in phpMyAdmin.'
      );
    }
    return new DatabaseUnavailableError(
      'Unable to reach the MySQL database right now.'
    );
  }
  return err instanceof Error ? err : new Error('Database operation failed.');
}

const TRANSIENT_CONNECT_CODES = new Set([
  'ECONNRESET',
  'EPIPE',
  'ETIMEDOUT',
  'PROTOCOL_CONNECTION_LOST',
  'PROTOCOL_ENQUEUE_AFTER_FATAL_ERROR',
]);

async function acquireConnectionWithRetry(activePool: Pool): Promise<PoolConnection> {
  try {
    return await activePool.getConnection();
  } catch (firstErr) {
    const code =
      firstErr && typeof firstErr === 'object' && 'code' in firstErr
        ? String((firstErr as { code?: unknown }).code ?? '')
        : '';
    if (!TRANSIENT_CONNECT_CODES.has(code)) {
      throw firstErr;
    }
    await new Promise((resolve) => setTimeout(resolve, 250));
    return activePool.getConnection();
  }
}

export async function withConnection<T>(
  fn: (conn: PoolConnection) => Promise<T>
): Promise<T> {
  const activePool = getPool();
  let conn: PoolConnection;
  try {
    conn = await acquireConnectionWithRetry(activePool);
  } catch (err) {
    throw mapDatabaseError(err);
  }
  try {
    return await fn(conn);
  } catch (err) {
    throw mapDatabaseError(err);
  } finally {
    conn.release();
  }
}

export async function withTransaction<T>(
  fn: (conn: PoolConnection) => Promise<T>
): Promise<T> {
  return withConnection(async (conn) => {
    await conn.beginTransaction();
    try {
      const result = await fn(conn);
      await conn.commit();
      return result;
    } catch (err) {
      await conn.rollback().catch(() => {});
      throw err;
    }
  });
}

export async function checkDbConnection(): Promise<boolean> {
  if (!isDbConfigured()) return false;
  try {
    await getPool().query('SELECT 1');
    return true;
  } catch {
    return false;
  }
}

export async function closePool(): Promise<void> {
  if (pool) {
    const closing = pool;
    pool = null;
    poolSignature = '';
    await closing.end().catch(() => {});
  }
}
