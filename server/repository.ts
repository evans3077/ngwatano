import type { ExecuteValues, PoolConnection, ResultSetHeader, RowDataPacket } from 'mysql2/promise';
import { SEED_DATABASE } from '../src/data/seedData.ts';
import {
  sanitizeAnnouncement,
  sanitizeAspirantPayload,
  sanitizeCommitteePayload,
  sanitizeEventPayload,
  sanitizeInquiryPayload,
  sanitizeMemberRegistration,
  sanitizeVideoPayload,
  VALIDATION_LIMITS,
} from '../src/services/validation.ts';
import type {
  Aspirant,
  AspirantInquiry,
  CampaignVideo,
  CommitteeMember,
  CommunityAnnouncement,
  CommunityEvent,
  MemberRegistration,
  NgwatanoDatabase,
} from '../src/types/ngwatano.ts';
import { getPool, mapDatabaseError, withConnection, withTransaction } from './db.ts';

export class HttpError extends Error {
  readonly status: number;

  constructor(status: number, message: string) {
    super(message);
    this.status = status;
    this.name = 'HttpError';
  }
}

function isDuplicateEntryError(err: unknown): boolean {
  return Boolean(
    err &&
      typeof err === 'object' &&
      'code' in err &&
      String((err as { code?: unknown }).code) === 'ER_DUP_ENTRY'
  );
}

export interface VideoWithAspirant extends CampaignVideo {
  aspirantId: string;
  aspirantName?: string;
}

const PRIMARY_ANNOUNCEMENT_ID = 'primary';
const SEED_META_KEY = 'seed_meta';

const SEED_ASPIRANT_ORDER = new Map(
  SEED_DATABASE.aspirants.map((a, idx) => [a.id, idx])
);
const SEED_EVENT_ORDER = new Map(
  SEED_DATABASE.events.map((e, idx) => [e.id, idx])
);

function parseJsonColumn<T>(value: unknown, fallback: T): T {
  if (value === null || value === undefined) return fallback;
  if (typeof value === 'string') {
    const trimmed = value.trim();
    if (!trimmed) return fallback;
    try {
      return JSON.parse(trimmed) as T;
    } catch {
      return fallback;
    }
  }
  return value as T;
}

function toMysqlDateTime(isoOrDate?: string): string {
  const date = isoOrDate ? new Date(isoOrDate) : new Date();
  const safe = Number.isNaN(date.getTime()) ? new Date() : date;
  return safe.toISOString().slice(0, 19).replace('T', ' ');
}

function fromMysqlDateTime(value: unknown): string {
  if (value instanceof Date) {
    return value.toISOString();
  }
  if (typeof value === 'string' && value.trim()) {
    const trimmed = value.trim();
    if (trimmed.includes('T')) return trimmed;
    return `${trimmed.replace(' ', 'T')}Z`;
  }
  return new Date().toISOString();
}

function fromMysqlDate(value: unknown): string {
  if (value instanceof Date) {
    return value.toISOString().slice(0, 10);
  }
  if (typeof value === 'string' && value.trim()) {
    return value.trim().slice(0, 10);
  }
  return new Date().toISOString().slice(0, 10);
}

function mapVideoRow(row: RowDataPacket): VideoWithAspirant {
  return {
    id: String(row.id),
    aspirantId: String(row.aspirant_id),
    ...(row.aspirant_name ? { aspirantName: String(row.aspirant_name) } : {}),
    title: String(row.title),
    url: String(row.url),
    publishedAt: String(row.published_at),
    ...(row.duration ? { duration: String(row.duration) } : {}),
    ...(row.description ? { description: String(row.description) } : {}),
    ...(row.thumbnail_url ? { thumbnailUrl: String(row.thumbnail_url) } : {}),
  };
}

function mapAspirantRow(row: RowDataPacket, videos: CampaignVideo[]): Aspirant {
  const galleryUrls = parseJsonColumn<string[] | null>(row.gallery_urls, null);
  const credentials = parseJsonColumn<Aspirant['credentials'] | null>(
    row.credentials,
    null
  );
  const manifestoPillars = parseJsonColumn<Aspirant['manifestoPillars']>(
    row.manifesto_pillars,
    []
  );
  const policyCommitments = parseJsonColumn<Aspirant['policyCommitments'] | null>(
    row.policy_commitments,
    null
  );

  return {
    id: String(row.id),
    slug: String(row.slug),
    fullName: String(row.full_name),
    seat: String(row.seat) as Aspirant['seat'],
    constituency: String(row.constituency),
    ...(row.ward ? { ward: String(row.ward) } : {}),
    ...(row.home_roots ? { homeRoots: String(row.home_roots) } : {}),
    partyOrCoalition: String(row.party_or_coalition),
    endorsedStatus: String(row.endorsed_status) as Aspirant['endorsedStatus'],
    featured: Boolean(row.featured),
    tagline: String(row.tagline),
    bio: String(row.bio),
    messageToKilifi: String(row.message_to_kilifi),
    portraitUrl: String(row.portrait_url ?? ''),
    ...(galleryUrls && galleryUrls.length > 0 ? { galleryUrls } : {}),
    ...(credentials && credentials.length > 0 ? { credentials } : {}),
    ...(row.phone ? { phone: String(row.phone) } : {}),
    ...(row.whatsapp_number ? { whatsappNumber: String(row.whatsapp_number) } : {}),
    manifestoPillars: Array.isArray(manifestoPillars) ? manifestoPillars : [],
    ...(policyCommitments && policyCommitments.length > 0
      ? { policyCommitments }
      : {}),
    videos,
    createdAt: fromMysqlDateTime(row.created_at),
  };
}

function mapEventRow(row: RowDataPacket): CommunityEvent {
  return {
    id: String(row.id),
    title: String(row.title),
    category: String(row.category) as CommunityEvent['category'],
    date: fromMysqlDate(row.event_date),
    ...(row.end_date ? { endDate: fromMysqlDate(row.end_date) } : {}),
    timeLabel: String(row.time_label),
    venue: String(row.venue),
    constituency: String(row.constituency),
    ...(row.ward ? { ward: String(row.ward) } : {}),
    ...(row.chairperson_or_host
      ? { chairpersonOrHost: String(row.chairperson_or_host) }
      : {}),
    summary: String(row.summary),
    ...(row.poster_url ? { posterUrl: String(row.poster_url) } : {}),
    featured: Boolean(row.featured),
    isMajorAnnouncement: Boolean(row.is_major_announcement),
    status: String(row.status) as CommunityEvent['status'],
  };
}

function mapCommitteeRow(row: RowDataPacket): CommitteeMember {
  return {
    id: String(row.id),
    name: String(row.name),
    role: String(row.role),
    category:
      row.category === 'Constituency & Ward Coordinators'
        ? 'Constituency & Ward Coordinators'
        : 'Executive',
    chapter: String(row.chapter),
    ...(row.contact ? { contact: String(row.contact) } : {}),
    responsibility: String(row.responsibility),
  };
}

function mapRegistrationRow(row: RowDataPacket): MemberRegistration {
  return {
    id: String(row.id),
    fullName: String(row.full_name),
    phone: String(row.phone),
    ...(row.email ? { email: String(row.email) } : {}),
    constituency: String(row.constituency),
    ward: String(row.ward),
    interest: String(row.interest) as MemberRegistration['interest'],
    ...(row.notes ? { notes: String(row.notes) } : {}),
    createdAt: fromMysqlDateTime(row.created_at),
  };
}

function mapInquiryRow(
  row: RowDataPacket,
  includePrivateContact: boolean
): AspirantInquiry {
  return {
    id: String(row.id),
    aspirantId: String(row.aspirant_id),
    aspirantName: String(row.aspirant_name),
    inquiryType:
      row.inquiry_type === 'Endorsement Note' ? 'Endorsement Note' : 'Question',
    senderName: String(row.sender_name),
    ...(row.sender_role ? { senderRole: String(row.sender_role) } : {}),
    senderPhone: includePrivateContact ? String(row.sender_phone ?? '') : '',
    ...(includePrivateContact && row.sender_email
      ? { senderEmail: String(row.sender_email) }
      : {}),
    senderWard: String(row.sender_ward),
    question: String(row.question),
    coSignCount: Number(row.co_sign_count ?? 0),
    status: String(row.status) as AspirantInquiry['status'],
    createdAt: fromMysqlDateTime(row.created_at),
  };
}

async function execQuery<T extends RowDataPacket[]>(
  conn: PoolConnection | null,
  sql: string,
  params: ExecuteValues = []
): Promise<T> {
  try {
    const target = conn ?? getPool();
    const [rows] = await target.execute<T>(sql, params);
    return rows;
  } catch (err) {
    throw mapDatabaseError(err);
  }
}

export async function listAspirants(
  conn: PoolConnection | null = null
): Promise<Aspirant[]> {
  const [aspRows, vidRows] = await Promise.all([
    execQuery<RowDataPacket[]>(
      conn,
      `SELECT id, slug, full_name, seat, constituency, ward, home_roots,
              party_or_coalition, endorsed_status, featured, tagline, bio,
              message_to_kilifi, portrait_url, gallery_urls, credentials,
              phone, whatsapp_number, manifesto_pillars, policy_commitments,
              sort_order, created_at
       FROM aspirants
       ORDER BY sort_order ASC, created_at DESC
       LIMIT 500`
    ),
    execQuery<RowDataPacket[]>(
      conn,
      `SELECT id, aspirant_id, title, url, published_at, duration, description, thumbnail_url, sort_order
       FROM videos
       ORDER BY sort_order ASC, created_at DESC
       LIMIT 2000`
    ),
  ]);

  const videosByAspirant = new Map<string, CampaignVideo[]>();
  for (const row of vidRows) {
    const mapped = mapVideoRow(row);
    const { aspirantId, aspirantName: _name, ...plainVideo } = mapped;
    const list = videosByAspirant.get(aspirantId) ?? [];
    list.push(plainVideo);
    videosByAspirant.set(aspirantId, list);
  }

  return aspRows.map((row) =>
    mapAspirantRow(row, videosByAspirant.get(String(row.id)) ?? [])
  );
}

export async function getAspirantByIdOrSlug(
  idOrSlug: string
): Promise<Aspirant | null> {
  const rows = await execQuery<RowDataPacket[]>(
    null,
    `SELECT id, slug, full_name, seat, constituency, ward, home_roots,
            party_or_coalition, endorsed_status, featured, tagline, bio,
            message_to_kilifi, portrait_url, gallery_urls, credentials,
            phone, whatsapp_number, manifesto_pillars, policy_commitments,
            sort_order, created_at
     FROM aspirants
     WHERE id = ? OR slug = ?
     LIMIT 1`,
    [idOrSlug, idOrSlug]
  );
  const row = rows[0];
  if (!row) return null;

  const vidRows = await execQuery<RowDataPacket[]>(
    null,
    `SELECT id, aspirant_id, title, url, published_at, duration, description, thumbnail_url
     FROM videos
     WHERE aspirant_id = ?
     ORDER BY sort_order ASC, created_at DESC
     LIMIT 100`,
    [String(row.id)]
  );
  const videos = vidRows.map((v) => {
    const { aspirantId: _aid, aspirantName: _aname, ...plain } = mapVideoRow(v);
    return plain;
  });
  return mapAspirantRow(row, videos);
}

export async function upsertAspirant(
  rawInput: unknown,
  createdAtIso?: string
): Promise<Aspirant> {
  const validated = sanitizeAspirantPayload(rawInput);
  if (!validated.ok) {
    throw new HttpError(400, validated.error);
  }
  const clean = validated.data;
  const sortOrder = SEED_ASPIRANT_ORDER.get(clean.id) ?? 1000;
  const createdAtSql = toMysqlDateTime(createdAtIso);

  try {
    return await withTransaction(async (conn) => {
      await upsertAspirantOnConn(
        conn,
        clean,
        sortOrder,
        createdAtSql,
        false,
        true
      );
      await markCatalogManaged(conn);
      const rows = await execQuery<RowDataPacket[]>(
        conn,
        `SELECT id, slug, full_name, seat, constituency, ward, home_roots,
                party_or_coalition, endorsed_status, featured, tagline, bio,
                message_to_kilifi, portrait_url, gallery_urls, credentials,
                phone, whatsapp_number, manifesto_pillars, policy_commitments,
                sort_order, created_at
         FROM aspirants WHERE id = ? LIMIT 1`,
        [clean.id]
      );
      return mapAspirantRow(rows[0]!, clean.videos);
    });
  } catch (err) {
    if (isDuplicateEntryError(err)) {
      throw new HttpError(
        409,
        'Another candidate already uses that URL slug. Please choose a different slug or name.'
      );
    }
    throw err;
  }
}

async function upsertAspirantOnConn(
  conn: PoolConnection,
  clean: Omit<Aspirant, 'createdAt'>,
  sortOrder: number,
  createdAtSql: string,
  replaceMissingOnly: boolean,
  preserveExistingOrder = false
): Promise<void> {
  if (replaceMissingOnly) {
    const [existing] = await conn.execute<RowDataPacket[]>(
      'SELECT id FROM aspirants WHERE id = ? LIMIT 1',
      [clean.id]
    );
    if (existing.length > 0) return;
  }

  if (clean.videos.length > 0) {
    const videoIds = clean.videos.map((v) => v.id);
    const placeholders = videoIds.map(() => '?').join(', ');
    const [conflicts] = await conn.execute<RowDataPacket[]>(
      `SELECT id FROM videos WHERE id IN (${placeholders}) AND aspirant_id <> ? LIMIT 1`,
      [...videoIds, clean.id]
    );
    if (conflicts.length > 0) {
      throw new HttpError(
        409,
        'One or more video IDs already belong to another candidate.'
      );
    }
  }

  const sortOrderUpdateClause = preserveExistingOrder
    ? ''
    : '\n      sort_order = VALUES(sort_order),';

  await conn.execute(
    `INSERT INTO aspirants (
      id, slug, full_name, seat, constituency, ward, home_roots,
      party_or_coalition, endorsed_status, featured, tagline, bio,
      message_to_kilifi, portrait_url, gallery_urls, credentials,
      phone, whatsapp_number, manifesto_pillars, policy_commitments,
      sort_order, created_at, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, UTC_TIMESTAMP())
    ON DUPLICATE KEY UPDATE
      slug = VALUES(slug),
      full_name = VALUES(full_name),
      seat = VALUES(seat),
      constituency = VALUES(constituency),
      ward = VALUES(ward),
      home_roots = VALUES(home_roots),
      party_or_coalition = VALUES(party_or_coalition),
      endorsed_status = VALUES(endorsed_status),
      featured = VALUES(featured),
      tagline = VALUES(tagline),
      bio = VALUES(bio),
      message_to_kilifi = VALUES(message_to_kilifi),
      portrait_url = VALUES(portrait_url),
      gallery_urls = VALUES(gallery_urls),
      credentials = VALUES(credentials),
      phone = VALUES(phone),
      whatsapp_number = VALUES(whatsapp_number),
      manifesto_pillars = VALUES(manifesto_pillars),
      policy_commitments = VALUES(policy_commitments),${sortOrderUpdateClause}
      updated_at = UTC_TIMESTAMP()`,
    [
      clean.id,
      clean.slug,
      clean.fullName,
      clean.seat,
      clean.constituency,
      clean.ward ?? null,
      clean.homeRoots ?? null,
      clean.partyOrCoalition,
      clean.endorsedStatus,
      clean.featured ? 1 : 0,
      clean.tagline,
      clean.bio,
      clean.messageToKilifi,
      clean.portraitUrl,
      clean.galleryUrls ? JSON.stringify(clean.galleryUrls) : null,
      clean.credentials ? JSON.stringify(clean.credentials) : null,
      clean.phone ?? null,
      clean.whatsappNumber ?? null,
      JSON.stringify(clean.manifestoPillars),
      clean.policyCommitments ? JSON.stringify(clean.policyCommitments) : null,
      sortOrder,
      createdAtSql,
    ]
  );

  await conn.execute('DELETE FROM videos WHERE aspirant_id = ?', [clean.id]);
  for (let i = 0; i < clean.videos.length; i += 1) {
    const v = clean.videos[i]!;
    await conn.execute(
      `INSERT INTO videos (
        id, aspirant_id, title, url, published_at, duration, description, thumbnail_url, sort_order
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
      ON DUPLICATE KEY UPDATE
        title = VALUES(title),
        url = VALUES(url),
        published_at = VALUES(published_at),
        duration = VALUES(duration),
        description = VALUES(description),
        thumbnail_url = VALUES(thumbnail_url),
        sort_order = VALUES(sort_order),
        updated_at = UTC_TIMESTAMP()`,
      [
        v.id,
        clean.id,
        v.title,
        v.url,
        v.publishedAt,
        v.duration ?? null,
        v.description ?? null,
        v.thumbnailUrl ?? null,
        i,
      ]
    );
  }
}

export async function deleteAspirant(id: string): Promise<boolean> {
  return withTransaction(async (conn) => {
    const [res] = await conn.execute<ResultSetHeader>(
      'DELETE FROM aspirants WHERE id = ?',
      [id]
    );
    await markCatalogManaged(conn);
    return res.affectedRows > 0;
  });
}

export async function listVideos(
  aspirantId?: string
): Promise<VideoWithAspirant[]> {
  if (aspirantId) {
    const rows = await execQuery<RowDataPacket[]>(
      null,
      `SELECT v.id, v.aspirant_id, a.full_name AS aspirant_name, v.title, v.url,
              v.published_at, v.duration, v.description, v.thumbnail_url
       FROM videos v
       LEFT JOIN aspirants a ON a.id = v.aspirant_id
       WHERE v.aspirant_id = ?
       ORDER BY v.sort_order ASC, v.created_at DESC
       LIMIT 200`,
      [aspirantId]
    );
    return rows.map(mapVideoRow);
  }
  const rows = await execQuery<RowDataPacket[]>(
    null,
    `SELECT v.id, v.aspirant_id, a.full_name AS aspirant_name, v.title, v.url,
            v.published_at, v.duration, v.description, v.thumbnail_url
     FROM videos v
     LEFT JOIN aspirants a ON a.id = v.aspirant_id
     ORDER BY v.published_at DESC, v.created_at DESC
     LIMIT 1000`
  );
  return rows.map(mapVideoRow);
}

export async function createVideo(
  aspirantId: string,
  rawVideo: unknown
): Promise<VideoWithAspirant> {
  const validated = sanitizeVideoPayload(rawVideo);
  if (!validated.ok) {
    throw new HttpError(400, validated.error);
  }
  const clean = validated.data;

  try {
    return await withTransaction(async (conn) => {
      const [aspRows] = await conn.execute<RowDataPacket[]>(
        'SELECT id FROM aspirants WHERE id = ? LIMIT 1',
        [aspirantId]
      );
      if (aspRows.length === 0) {
        throw new HttpError(404, 'Target aspirant was not found.');
      }
      const [countRows] = await conn.execute<RowDataPacket[]>(
        'SELECT COUNT(*) AS total FROM videos WHERE aspirant_id = ?',
        [aspirantId]
      );
      if (Number(countRows[0]?.total ?? 0) >= VALIDATION_LIMITS.maxVideos) {
        throw new HttpError(
          400,
          `Each aspirant can have at most ${VALIDATION_LIMITS.maxVideos} videos.`
        );
      }

      await conn.execute(
        'UPDATE videos SET sort_order = sort_order + 1 WHERE aspirant_id = ?',
        [aspirantId]
      );
      await conn.execute(
        `INSERT INTO videos (
          id, aspirant_id, title, url, published_at, duration, description, thumbnail_url, sort_order
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, 0)`,
        [
          clean.id,
          aspirantId,
          clean.title,
          clean.url,
          clean.publishedAt,
          clean.duration ?? null,
          clean.description ?? null,
          clean.thumbnailUrl ?? null,
        ]
      );
      return { ...clean, aspirantId };
    });
  } catch (err) {
    if (isDuplicateEntryError(err)) {
      throw new HttpError(409, 'A video with this ID already exists.');
    }
    throw err;
  }
}

export async function updateVideo(
  videoId: string,
  rawVideo: unknown,
  aspirantId?: string
): Promise<VideoWithAspirant> {
  const payload =
    rawVideo && typeof rawVideo === 'object'
      ? { ...(rawVideo as Record<string, unknown>), id: videoId }
      : { id: videoId };
  const validated = sanitizeVideoPayload(payload);
  if (!validated.ok) {
    throw new HttpError(400, validated.error);
  }
  const clean = validated.data;

  return withConnection(async (conn) => {
    const [existingRows] = await conn.execute<RowDataPacket[]>(
      'SELECT aspirant_id FROM videos WHERE id = ? LIMIT 1',
      [videoId]
    );
    if (existingRows.length === 0) {
      throw new HttpError(404, 'Video not found.');
    }
    const targetAspirantId = aspirantId || String(existingRows[0]!.aspirant_id);
    if (aspirantId) {
      const [aspRows] = await conn.execute<RowDataPacket[]>(
        'SELECT id FROM aspirants WHERE id = ? LIMIT 1',
        [aspirantId]
      );
      if (aspRows.length === 0) {
        throw new HttpError(404, 'Target aspirant was not found.');
      }
    }

    await conn.execute(
      `UPDATE videos
       SET aspirant_id = ?, title = ?, url = ?, published_at = ?,
           duration = ?, description = ?, thumbnail_url = ?, updated_at = UTC_TIMESTAMP()
       WHERE id = ?`,
      [
        targetAspirantId,
        clean.title,
        clean.url,
        clean.publishedAt,
        clean.duration ?? null,
        clean.description ?? null,
        clean.thumbnailUrl ?? null,
        videoId,
      ]
    );
    return { ...clean, aspirantId: targetAspirantId };
  });
}

export async function deleteVideo(videoId: string): Promise<boolean> {
  return withConnection(async (conn) => {
    const [res] = await conn.execute<ResultSetHeader>(
      'DELETE FROM videos WHERE id = ?',
      [videoId]
    );
    return res.affectedRows > 0;
  });
}

export async function listEvents(
  conn: PoolConnection | null = null
): Promise<CommunityEvent[]> {
  const rows = await execQuery<RowDataPacket[]>(
    conn,
    `SELECT id, title, category, event_date, end_date, time_label, venue,
            constituency, ward, chairperson_or_host, summary, poster_url,
            featured, is_major_announcement, status, sort_order
     FROM events
     ORDER BY sort_order ASC, event_date ASC
     LIMIT 500`
  );
  return rows.map(mapEventRow);
}

async function upsertEventOnConn(
  conn: PoolConnection,
  clean: CommunityEvent,
  replaceMissingOnly: boolean,
  preserveExistingOrder = false
): Promise<void> {
  if (replaceMissingOnly) {
    const [existing] = await conn.execute<RowDataPacket[]>(
      'SELECT id FROM events WHERE id = ? LIMIT 1',
      [clean.id]
    );
    if (existing.length > 0) return;
  }
  const sortOrder = SEED_EVENT_ORDER.get(clean.id) ?? 1000;
  const sortOrderUpdateClause = preserveExistingOrder
    ? ''
    : '\n      sort_order = VALUES(sort_order),';

  await conn.execute(
    `INSERT INTO events (
      id, title, category, event_date, end_date, time_label, venue,
      constituency, ward, chairperson_or_host, summary, poster_url,
      featured, is_major_announcement, status, sort_order, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, UTC_TIMESTAMP())
    ON DUPLICATE KEY UPDATE
      title = VALUES(title),
      category = VALUES(category),
      event_date = VALUES(event_date),
      end_date = VALUES(end_date),
      time_label = VALUES(time_label),
      venue = VALUES(venue),
      constituency = VALUES(constituency),
      ward = VALUES(ward),
      chairperson_or_host = VALUES(chairperson_or_host),
      summary = VALUES(summary),
      poster_url = VALUES(poster_url),
      featured = VALUES(featured),
      is_major_announcement = VALUES(is_major_announcement),
      status = VALUES(status),${sortOrderUpdateClause}
      updated_at = UTC_TIMESTAMP()`,
    [
      clean.id,
      clean.title,
      clean.category,
      clean.date,
      clean.endDate ?? null,
      clean.timeLabel,
      clean.venue,
      clean.constituency,
      clean.ward ?? null,
      clean.chairpersonOrHost ?? null,
      clean.summary,
      clean.posterUrl ?? null,
      clean.featured ? 1 : 0,
      clean.isMajorAnnouncement ? 1 : 0,
      clean.status,
      sortOrder,
    ]
  );
}

export async function upsertEvent(rawInput: unknown): Promise<CommunityEvent> {
  const validated = sanitizeEventPayload(rawInput);
  if (!validated.ok) {
    throw new HttpError(400, validated.error);
  }
  return withTransaction(async (conn) => {
    await upsertEventOnConn(conn, validated.data, false, true);
    await markCatalogManaged(conn);
    return validated.data;
  });
}

export async function deleteEvent(id: string): Promise<boolean> {
  return withTransaction(async (conn) => {
    const [res] = await conn.execute<ResultSetHeader>(
      'DELETE FROM events WHERE id = ?',
      [id]
    );
    await markCatalogManaged(conn);
    return res.affectedRows > 0;
  });
}

export async function getAnnouncement(
  conn: PoolConnection | null = null
): Promise<CommunityAnnouncement | null> {
  const rows = await execQuery<RowDataPacket[]>(
    conn,
    `SELECT enabled, text, link_label, link_to
     FROM announcements
     WHERE id = ?
     LIMIT 1`,
    [PRIMARY_ANNOUNCEMENT_ID]
  );
  const row = rows[0];
  if (!row) return null;
  return {
    enabled: Boolean(row.enabled),
    text: String(row.text ?? ''),
    linkLabel: String(row.link_label ?? 'View Schedule'),
    linkTo: String(row.link_to ?? '/events'),
  };
}

export async function saveAnnouncement(
  rawInput: unknown
): Promise<CommunityAnnouncement> {
  const validated = sanitizeAnnouncement(rawInput);
  if (!validated.ok) {
    throw new HttpError(400, validated.error);
  }
  const clean = validated.data;
  await withConnection(async (conn) => {
    await conn.execute(
      `INSERT INTO announcements (id, enabled, text, link_label, link_to, updated_at)
       VALUES (?, ?, ?, ?, ?, UTC_TIMESTAMP())
       ON DUPLICATE KEY UPDATE
         enabled = VALUES(enabled),
         text = VALUES(text),
         link_label = VALUES(link_label),
         link_to = VALUES(link_to),
         updated_at = UTC_TIMESTAMP()`,
      [
        PRIMARY_ANNOUNCEMENT_ID,
        clean.enabled ? 1 : 0,
        clean.text,
        clean.linkLabel,
        clean.linkTo,
      ]
    );
  });
  return clean;
}

export async function listCommittee(
  conn: PoolConnection | null = null
): Promise<CommitteeMember[]> {
  const rows = await execQuery<RowDataPacket[]>(
    conn,
    `SELECT id, name, role, category, chapter, contact, responsibility, sort_order
     FROM committee_members
     ORDER BY sort_order ASC, created_at ASC
     LIMIT 500`
  );
  return rows.map(mapCommitteeRow);
}

async function upsertCommitteeOnConn(
  conn: PoolConnection,
  clean: CommitteeMember & { order: number },
  replaceMissingOnly: boolean
): Promise<void> {
  if (replaceMissingOnly) {
    const [existing] = await conn.execute<RowDataPacket[]>(
      'SELECT id FROM committee_members WHERE id = ? LIMIT 1',
      [clean.id]
    );
    if (existing.length > 0) return;
  }
  await conn.execute(
    `INSERT INTO committee_members (
      id, name, role, category, chapter, contact, responsibility, sort_order, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, UTC_TIMESTAMP())
    ON DUPLICATE KEY UPDATE
      name = VALUES(name),
      role = VALUES(role),
      category = VALUES(category),
      chapter = VALUES(chapter),
      contact = VALUES(contact),
      responsibility = VALUES(responsibility),
      sort_order = VALUES(sort_order),
      updated_at = UTC_TIMESTAMP()`,
    [
      clean.id,
      clean.name,
      clean.role,
      clean.category,
      clean.chapter,
      clean.contact ?? null,
      clean.responsibility,
      clean.order,
    ]
  );
}

export async function upsertCommitteeMember(
  rawInput: unknown,
  explicitOrder?: number
): Promise<CommitteeMember> {
  return withTransaction(async (conn) => {
    let order = explicitOrder;
    if (typeof order !== 'number' || !Number.isFinite(order)) {
      const id =
        rawInput && typeof rawInput === 'object' && 'id' in rawInput
          ? String((rawInput as { id?: unknown }).id ?? '')
          : '';
      if (id) {
        const [existing] = await conn.execute<RowDataPacket[]>(
          'SELECT sort_order FROM committee_members WHERE id = ? LIMIT 1',
          [id]
        );
        if (existing[0]) {
          order = Number(existing[0].sort_order ?? 0);
        }
      }
      if (typeof order !== 'number') {
        const [countRows] = await conn.execute<RowDataPacket[]>(
          'SELECT COUNT(*) AS total FROM committee_members'
        );
        order = Number(countRows[0]?.total ?? 0);
      }
    }

    const validated = sanitizeCommitteePayload(rawInput, order);
    if (!validated.ok) {
      throw new HttpError(400, validated.error);
    }
    await upsertCommitteeOnConn(conn, validated.data, false);
    await markCatalogManaged(conn);
    const { order: _order, ...plain } = validated.data;
    return plain;
  });
}

export async function reorderCommittee(orderedIds: string[]): Promise<CommitteeMember[]> {
  return withTransaction(async (conn) => {
    for (let i = 0; i < orderedIds.length; i += 1) {
      await conn.execute(
        'UPDATE committee_members SET sort_order = ?, updated_at = UTC_TIMESTAMP() WHERE id = ?',
        [i, orderedIds[i]!]
      );
    }
    await markCatalogManaged(conn);
    return listCommittee(conn);
  });
}

export async function deleteCommitteeMember(id: string): Promise<boolean> {
  return withTransaction(async (conn) => {
    const [res] = await conn.execute<ResultSetHeader>(
      'DELETE FROM committee_members WHERE id = ?',
      [id]
    );
    await markCatalogManaged(conn);
    return res.affectedRows > 0;
  });
}

export async function listRegistrations(
  conn: PoolConnection | null = null
): Promise<MemberRegistration[]> {
  const rows = await execQuery<RowDataPacket[]>(
    conn,
    `SELECT id, full_name, phone, email, constituency, ward, interest, notes, created_at
     FROM ward_registrations
     ORDER BY created_at DESC
     LIMIT 5000`
  );
  return rows.map(mapRegistrationRow);
}

export async function createRegistration(
  rawInput: unknown
): Promise<MemberRegistration> {
  const validated = sanitizeMemberRegistration(rawInput);
  if (!validated.ok) {
    throw new HttpError(400, validated.error);
  }
  const clean = validated.data;
  const createdAt = new Date().toISOString();
  try {
    await withConnection(async (conn) => {
      await conn.execute(
        `INSERT INTO ward_registrations (
          id, full_name, phone, email, constituency, ward, interest, notes, created_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          clean.id,
          clean.fullName,
          clean.phone,
          clean.email ?? null,
          clean.constituency,
          clean.ward,
          clean.interest,
          clean.notes ?? null,
          toMysqlDateTime(createdAt),
        ]
      );
    });
  } catch (err) {
    if (isDuplicateEntryError(err)) {
      throw new HttpError(409, 'A registration with this ID already exists.');
    }
    throw err;
  }
  return { ...clean, createdAt };
}

export async function deleteRegistration(id: string): Promise<boolean> {
  return withConnection(async (conn) => {
    const [res] = await conn.execute<ResultSetHeader>(
      'DELETE FROM ward_registrations WHERE id = ?',
      [id]
    );
    return res.affectedRows > 0;
  });
}

export async function listPublicInquiries(
  conn: PoolConnection | null = null
): Promise<AspirantInquiry[]> {
  const rows = await execQuery<RowDataPacket[]>(
    conn,
    `SELECT id, aspirant_id, aspirant_name, inquiry_type, sender_name,
            sender_role, sender_ward, question, co_sign_count, status, created_at
     FROM resident_inquiries
     WHERE inquiry_type = 'Endorsement Note'
     ORDER BY created_at DESC
     LIMIT 500`
  );
  return rows.map((row) => mapInquiryRow(row, false));
}

export async function listAdminInquiries(
  conn: PoolConnection | null = null
): Promise<AspirantInquiry[]> {
  const rows = await execQuery<RowDataPacket[]>(
    conn,
    `SELECT id, aspirant_id, aspirant_name, inquiry_type, sender_name,
            sender_role, sender_phone, sender_email, sender_ward, question,
            co_sign_count, status, created_at
     FROM resident_inquiries
     ORDER BY created_at DESC
     LIMIT 5000`
  );
  return rows.map((row) => mapInquiryRow(row, true));
}

export async function createInquiry(rawInput: unknown): Promise<AspirantInquiry> {
  const validated = sanitizeInquiryPayload(rawInput, {
    allowStatusOverride: false,
  });
  if (!validated.ok) {
    throw new HttpError(400, validated.error);
  }
  const clean = validated.data;
  const createdAt = new Date().toISOString();
  try {
    await withConnection(async (conn) => {
      await conn.execute(
        `INSERT INTO resident_inquiries (
          id, aspirant_id, aspirant_name, inquiry_type, sender_name,
          sender_role, sender_phone, sender_email, sender_ward, question,
          co_sign_count, status, created_at, updated_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, UTC_TIMESTAMP())`,
        [
          clean.id,
          clean.aspirantId,
          clean.aspirantName,
          clean.inquiryType ?? 'Question',
          clean.senderName,
          clean.senderRole ?? null,
          clean.senderPhone,
          clean.senderEmail ?? null,
          clean.senderWard,
          clean.question,
          clean.coSignCount ?? 0,
          clean.status,
          toMysqlDateTime(createdAt),
        ]
      );
    });
  } catch (err) {
    if (isDuplicateEntryError(err)) {
      throw new HttpError(409, 'A submission with this ID already exists.');
    }
    throw err;
  }
  return { ...clean, createdAt };
}

export async function updateInquiryStatus(
  id: string,
  status: AspirantInquiry['status'],
  fallback?: unknown
): Promise<boolean> {
  return withConnection(async (conn) => {
    const [res] = await conn.execute<ResultSetHeader>(
      'UPDATE resident_inquiries SET status = ?, updated_at = UTC_TIMESTAMP() WHERE id = ?',
      [status, id]
    );
    if (res.affectedRows > 0) return true;

    if (fallback && typeof fallback === 'object') {
      const validated = sanitizeInquiryPayload(
        { ...(fallback as Record<string, unknown>), id, status },
        { allowStatusOverride: true }
      );
      if (validated.ok) {
        const clean = validated.data;
        await conn.execute(
          `INSERT INTO resident_inquiries (
            id, aspirant_id, aspirant_name, inquiry_type, sender_name,
            sender_role, sender_phone, sender_email, sender_ward, question,
            co_sign_count, status, created_at, updated_at
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, UTC_TIMESTAMP(), UTC_TIMESTAMP())`,
          [
            clean.id,
            clean.aspirantId,
            clean.aspirantName,
            clean.inquiryType ?? 'Question',
            clean.senderName,
            clean.senderRole ?? null,
            clean.senderPhone,
            clean.senderEmail ?? null,
            clean.senderWard,
            clean.question,
            clean.coSignCount ?? 0,
            clean.status,
          ]
        );
        return true;
      }
    }
    return false;
  });
}

export async function toggleInquiryCoSign(
  id: string,
  delta: 1 | -1
): Promise<{ found: boolean; coSignCount?: number }> {
  return withConnection(async (conn) => {
    const [res] = await conn.execute<ResultSetHeader>(
      `UPDATE resident_inquiries
       SET co_sign_count = LEAST(?, GREATEST(0, co_sign_count + ?)),
           updated_at = UTC_TIMESTAMP()
       WHERE id = ? AND inquiry_type = 'Endorsement Note'`,
      [VALIDATION_LIMITS.maxCoSignCount, delta, id]
    );
    if (res.affectedRows === 0) return { found: false };
    const [rows] = await conn.execute<RowDataPacket[]>(
      'SELECT co_sign_count FROM resident_inquiries WHERE id = ? LIMIT 1',
      [id]
    );
    return { found: true, coSignCount: Number(rows[0]?.co_sign_count ?? 0) };
  });
}

export async function deleteInquiry(id: string): Promise<boolean> {
  return withConnection(async (conn) => {
    const [res] = await conn.execute<ResultSetHeader>(
      'DELETE FROM resident_inquiries WHERE id = ?',
      [id]
    );
    return res.affectedRows > 0;
  });
}

async function markCatalogManaged(conn: PoolConnection): Promise<void> {
  const meta = JSON.stringify({
    version: SEED_DATABASE.version,
    managedAt: new Date().toISOString(),
  });
  await conn.execute(
    `INSERT IGNORE INTO app_settings (setting_key, setting_value)
     VALUES (?, ?)`,
    [SEED_META_KEY, meta]
  );
}

export async function hasSeedMetadata(
  conn: PoolConnection | null = null
): Promise<boolean> {
  try {
    const rows = await execQuery<RowDataPacket[]>(
      conn,
      'SELECT setting_key FROM app_settings WHERE setting_key = ? LIMIT 1',
      [SEED_META_KEY]
    );
    return rows.length > 0;
  } catch {
    return false;
  }
}

export async function getPublicSnapshot() {
  return withConnection(async (conn) => {
    const [announcement, aspirants, events, committee, inquiries, hasSeedMeta] =
      await Promise.all([
        getAnnouncement(conn),
        listAspirants(conn),
        listEvents(conn),
        listCommittee(conn),
        listPublicInquiries(conn),
        hasSeedMetadata(conn),
      ]);

    const isCatalogSeeded =
      aspirants.length > 0 || events.length > 0 || committee.length > 0 || hasSeedMeta;

    return {
      announcement,
      aspirants,
      events,
      committee,
      inquiries,
      isCatalogSeeded,
      hasSeedMeta,
      persistedInquiryIds: inquiries.map((i) => i.id),
    };
  });
}

export async function getFullDatabaseSnapshot(): Promise<NgwatanoDatabase> {
  return withConnection(async (conn) => {
    const [announcement, aspirants, events, committee, members, inquiries] =
      await Promise.all([
        getAnnouncement(conn),
        listAspirants(conn),
        listEvents(conn),
        listCommittee(conn),
        listRegistrations(conn),
        listAdminInquiries(conn),
      ]);

    return {
      version: SEED_DATABASE.version,
      announcement: announcement ?? { ...SEED_DATABASE.announcement },
      aspirants,
      events,
      committee,
      members,
      inquiries,
    };
  });
}

export async function syncDatabaseSnapshot(
  rawSource: unknown,
  options: { replaceMissingOnly?: boolean; pruneRemovedCatalogDocs?: boolean } = {}
): Promise<void> {
  const source =
    rawSource && typeof rawSource === 'object'
      ? (rawSource as Partial<NgwatanoDatabase>)
      : null;

  if (
    !source ||
    !Array.isArray(source.aspirants) ||
    !Array.isArray(source.events)
  ) {
    throw new HttpError(
      400,
      'Invalid Ngwatano backup JSON: missing aspirants or events array.'
    );
  }

  const replaceMissingOnly = Boolean(options.replaceMissingOnly);
  const prune = Boolean(options.pruneRemovedCatalogDocs);
  const aspirantsList = source.aspirants;
  const eventsList = source.events;
  const committeeList = Array.isArray(source.committee) ? source.committee : [];
  const membersList = Array.isArray(source.members) ? source.members : [];
  const inquiriesList = Array.isArray(source.inquiries) ? source.inquiries : [];

  if (
    aspirantsList.length > 500 ||
    eventsList.length > 500 ||
    committeeList.length > 500 ||
    membersList.length > 5000 ||
    inquiriesList.length > 5000
  ) {
    throw new HttpError(400, 'Backup file exceeds maximum supported record count.');
  }

  await withTransaction(async (conn) => {
    const cleanAnn = sanitizeAnnouncement(
      source.announcement ?? SEED_DATABASE.announcement
    );
    if (!cleanAnn.ok) {
      throw new HttpError(400, `Invalid announcement payload: ${cleanAnn.error}`);
    }
    if (replaceMissingOnly) {
      await conn.execute(
        `INSERT IGNORE INTO announcements (id, enabled, text, link_label, link_to)
         VALUES (?, ?, ?, ?, ?)`,
        [
          PRIMARY_ANNOUNCEMENT_ID,
          cleanAnn.data.enabled ? 1 : 0,
          cleanAnn.data.text,
          cleanAnn.data.linkLabel,
          cleanAnn.data.linkTo,
        ]
      );
    } else {
      await conn.execute(
        `INSERT INTO announcements (id, enabled, text, link_label, link_to, updated_at)
         VALUES (?, ?, ?, ?, ?, UTC_TIMESTAMP())
         ON DUPLICATE KEY UPDATE
           enabled = VALUES(enabled),
           text = VALUES(text),
           link_label = VALUES(link_label),
           link_to = VALUES(link_to),
           updated_at = UTC_TIMESTAMP()`,
        [
          PRIMARY_ANNOUNCEMENT_ID,
          cleanAnn.data.enabled ? 1 : 0,
          cleanAnn.data.text,
          cleanAnn.data.linkLabel,
          cleanAnn.data.linkTo,
        ]
      );
    }

    const keptAspIds: string[] = [];
    for (let i = 0; i < aspirantsList.length; i += 1) {
      const rawAsp = aspirantsList[i];
      const res = sanitizeAspirantPayload(rawAsp);
      if (!res.ok) {
        throw new HttpError(400, `Invalid aspirant at index ${i + 1}: ${res.error}`);
      }
      keptAspIds.push(res.data.id);
      const sortOrder = SEED_ASPIRANT_ORDER.get(res.data.id) ?? i;
      const createdAt =
        rawAsp && typeof rawAsp === 'object' && typeof rawAsp.createdAt === 'string'
          ? toMysqlDateTime(rawAsp.createdAt)
          : toMysqlDateTime();
      await upsertAspirantOnConn(
        conn,
        res.data,
        sortOrder,
        createdAt,
        replaceMissingOnly,
        false
      );
    }

    const keptEvtIds: string[] = [];
    for (let i = 0; i < eventsList.length; i += 1) {
      const rawEvt = eventsList[i];
      const res = sanitizeEventPayload(rawEvt);
      if (!res.ok) {
        throw new HttpError(400, `Invalid event at index ${i + 1}: ${res.error}`);
      }
      keptEvtIds.push(res.data.id);
      await upsertEventOnConn(conn, res.data, replaceMissingOnly, false);
    }

    const keptComIds: string[] = [];
    for (let i = 0; i < committeeList.length; i += 1) {
      const res = sanitizeCommitteePayload(committeeList[i], i);
      if (!res.ok) {
        throw new HttpError(400, `Invalid committee member at index ${i + 1}: ${res.error}`);
      }
      keptComIds.push(res.data.id);
      await upsertCommitteeOnConn(conn, res.data, replaceMissingOnly);
    }

    const keptInqIds: string[] = [];
    for (let i = 0; i < inquiriesList.length; i += 1) {
      const rawInq = inquiriesList[i];
      const res = sanitizeInquiryPayload(rawInq, { allowStatusOverride: true });
      if (!res.ok) {
        throw new HttpError(400, `Invalid inquiry at index ${i + 1}: ${res.error}`);
      }
      const clean = res.data;
      keptInqIds.push(clean.id);
      const createdAt =
        rawInq && typeof rawInq === 'object' && typeof rawInq.createdAt === 'string'
          ? toMysqlDateTime(rawInq.createdAt)
          : toMysqlDateTime();
      if (replaceMissingOnly) {
        await conn.execute(
          `INSERT IGNORE INTO resident_inquiries (
            id, aspirant_id, aspirant_name, inquiry_type, sender_name,
            sender_role, sender_phone, sender_email, sender_ward, question,
            co_sign_count, status, created_at
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          [
            clean.id,
            clean.aspirantId,
            clean.aspirantName,
            clean.inquiryType ?? 'Question',
            clean.senderName,
            clean.senderRole ?? null,
            clean.senderPhone,
            clean.senderEmail ?? null,
            clean.senderWard,
            clean.question,
            clean.coSignCount ?? 0,
            clean.status,
            createdAt,
          ]
        );
      } else {
        await conn.execute(
          `INSERT INTO resident_inquiries (
            id, aspirant_id, aspirant_name, inquiry_type, sender_name,
            sender_role, sender_phone, sender_email, sender_ward, question,
            co_sign_count, status, created_at, updated_at
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, UTC_TIMESTAMP())
          ON DUPLICATE KEY UPDATE
            status = VALUES(status),
            co_sign_count = VALUES(co_sign_count),
            updated_at = UTC_TIMESTAMP()`,
          [
            clean.id,
            clean.aspirantId,
            clean.aspirantName,
            clean.inquiryType ?? 'Question',
            clean.senderName,
            clean.senderRole ?? null,
            clean.senderPhone,
            clean.senderEmail ?? null,
            clean.senderWard,
            clean.question,
            clean.coSignCount ?? 0,
            clean.status,
            createdAt,
          ]
        );
      }
    }

    for (let i = 0; i < membersList.length; i += 1) {
      const rawMem = membersList[i];
      const res = sanitizeMemberRegistration(rawMem);
      if (!res.ok) {
        throw new HttpError(400, `Invalid registration at index ${i + 1}: ${res.error}`);
      }
      const clean = res.data;
      const createdAt =
        rawMem && typeof rawMem === 'object' && typeof rawMem.createdAt === 'string'
          ? toMysqlDateTime(rawMem.createdAt)
          : toMysqlDateTime();
      await conn.execute(
        `INSERT IGNORE INTO ward_registrations (
          id, full_name, phone, email, constituency, ward, interest, notes, created_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          clean.id,
          clean.fullName,
          clean.phone,
          clean.email ?? null,
          clean.constituency,
          clean.ward,
          clean.interest,
          clean.notes ?? null,
          createdAt,
        ]
      );
    }

    if (prune) {
      await deleteNotIn(conn, 'aspirants', keptAspIds);
      await deleteNotIn(conn, 'events', keptEvtIds);
      await deleteNotIn(conn, 'committee_members', keptComIds);

      const [existingInq] = await conn.execute<RowDataPacket[]>(
        'SELECT id, aspirant_id FROM resident_inquiries'
      );
      const aspSet = new Set(keptAspIds);
      const inqSet = new Set(keptInqIds);
      for (const row of existingInq) {
        const id = String(row.id);
        const aspId = String(row.aspirant_id);
        if (!aspSet.has(aspId) && !inqSet.has(id)) {
          await conn.execute('DELETE FROM resident_inquiries WHERE id = ?', [id]);
        }
      }
    }

    const meta = JSON.stringify({
      version: SEED_DATABASE.version,
      seededAt: new Date().toISOString(),
    });
    await conn.execute(
      `INSERT INTO app_settings (setting_key, setting_value, updated_at)
       VALUES (?, ?, UTC_TIMESTAMP())
       ON DUPLICATE KEY UPDATE setting_value = VALUES(setting_value), updated_at = UTC_TIMESTAMP()`,
      [SEED_META_KEY, meta]
    );
  });
}

async function deleteNotIn(
  conn: PoolConnection,
  table: 'aspirants' | 'events' | 'committee_members',
  keepIds: string[]
): Promise<void> {
  if (keepIds.length === 0) {
    await conn.execute(`DELETE FROM ${table}`);
    return;
  }
  const placeholders = keepIds.map(() => '?').join(', ');
  await conn.execute(
    `DELETE FROM ${table} WHERE id NOT IN (${placeholders})`,
    keepIds
  );
}
