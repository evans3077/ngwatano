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

function readDbConfig() {
  const host = (process.env.DB_HOST ?? '').trim();
  const portRaw = Number.parseInt((process.env.DB_PORT ?? '3306').trim(), 10);
  const port = Number.isFinite(portRaw) && portRaw > 0 && portRaw <= 65535 ? portRaw : 3306;
  const database = (process.env.DB_NAME ?? '').trim();
  const user = (process.env.DB_USER ?? '').trim();
  const password = process.env.DB_PASSWORD ?? '';
  const sslEnabled = (process.env.DB_SSL ?? '').trim().toLowerCase() === 'true';

  return { host, port, database, user, password, sslEnabled };
}

export function isDbConfigured(): boolean {
  const cfg = readDbConfig();
  return Boolean(cfg.host && cfg.database && cfg.user);
}

export function getPool(): Pool {
  if (!isDbConfigured()) {
    throw new DatabaseUnavailableError(
      'MySQL environment variables (DB_HOST, DB_NAME, DB_USER, DB_PASSWORD) are not configured.'
    );
  }

  const cfg = readDbConfig();
  const nextSignature = `${cfg.host}:${cfg.port}/${cfg.database}@${cfg.user}:${cfg.sslEnabled ? 'ssl' : 'plain'}`;

  if (!pool || poolSignature !== nextSignature) {
    if (pool) {
      void pool.end().catch(() => {});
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
      ...(cfg.sslEnabled ? { ssl: { rejectUnauthorized: true } } : {}),
    });
    poolSignature = nextSignature;
  }

  return pool;
}

const CONNECTION_ERROR_CODES = new Set([
  'ECONNREFUSED',
  'ETIMEDOUT',
  'ENOTFOUND',
  'EHOSTUNREACH',
  'ENETUNREACH',
  'PROTOCOL_CONNECTION_LOST',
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

export async function withConnection<T>(
  fn: (conn: PoolConnection) => Promise<T>
): Promise<T> {
  const activePool = getPool();
  let conn: PoolConnection;
  try {
    conn = await activePool.getConnection();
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
