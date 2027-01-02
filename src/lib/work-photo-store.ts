import { sql, sqlOne } from "./db";
import { isUuid } from "./validate";
import { sanitizeWorkCaption, type WorkPair } from "./work-photos";

function withSanitizedCaption<T extends { caption: string }>(row: T): T {
  return { ...row, caption: sanitizeWorkCaption(row.caption) };
}

const LIVE_PAIR_FILTER = `
  p.listing_status = 'active'
  and p.is_sample = false
  and u.is_demo = false
  and u.email not ilike '%@ubertradies.example'
  and wp.moderation_status = 'approved'
`;

export async function listWorkPairsForTradie(tradieId: string, includeHidden = false): Promise<WorkPair[]> {
  if (!isUuid(tradieId)) return [];
  if (includeHidden) {
    const rows = await sql<WorkPair>(
      `select id, tradie_id, caption, before_photo_id, after_photo_id, moderation_status, created_at::text as created_at
       from tradie_work_pairs
       where tradie_id = $1
       order by created_at desc`,
      [tradieId],
    );
    return rows.map(withSanitizedCaption);
  }
  const rows = await sql<WorkPair>(
    `select wp.id, wp.tradie_id, wp.caption, wp.before_photo_id, wp.after_photo_id, wp.moderation_status,
            wp.created_at::text as created_at
     from tradie_work_pairs wp
     join tradie_profiles p on p.id = wp.tradie_id
     join users u on u.id = p.user_id
     where wp.tradie_id = $1
       and ${LIVE_PAIR_FILTER}
     order by wp.created_at desc`,
    [tradieId],
  );
  return rows.map(withSanitizedCaption);
}

export async function listRecentApprovedWorkPairs(limit = 8): Promise<WorkPair[]> {
  const rows = await sql<WorkPair>(
    `select wp.id, wp.tradie_id, wp.caption, wp.before_photo_id, wp.after_photo_id, wp.moderation_status,
            wp.created_at::text as created_at, p.business_name
     from tradie_work_pairs wp
     join tradie_profiles p on p.id = wp.tradie_id
     join users u on u.id = p.user_id
     where ${LIVE_PAIR_FILTER}
     order by wp.created_at desc
     limit $1`,
    [limit],
  );
  return rows.map(withSanitizedCaption);
}

export async function countWorkPairs(tradieId: string): Promise<number> {
  if (!isUuid(tradieId)) return 0;
  const row = await sqlOne<{ n: string }>("select count(*)::text as n from tradie_work_pairs where tradie_id = $1", [tradieId]);
  return Number(row?.n ?? 0);
}

export async function getWorkPairForTradie(pairId: string, tradieId: string): Promise<WorkPair | null> {
  if (!isUuid(pairId) || !isUuid(tradieId)) return null;
  const row = await sqlOne<WorkPair>(
    `select id, tradie_id, caption, before_photo_id, after_photo_id, moderation_status, created_at::text as created_at
     from tradie_work_pairs
     where id = $1 and tradie_id = $2`,
    [pairId, tradieId],
  );
  return row ? withSanitizedCaption(row) : null;
}

export async function photoIsPubliclyVisible(photoId: string): Promise<boolean> {
  if (!isUuid(photoId)) return false;
  const row = await sqlOne<{ ok: boolean }>(
    `select true as ok
     from tradie_photos ph
     join tradie_profiles p on p.id = ph.tradie_id
     join users u on u.id = p.user_id
     left join tradie_work_pairs wp on wp.id = ph.pair_id
     where ph.id = $1
       and p.listing_status = 'active'
       and p.is_sample = false
       and u.is_demo = false
       and u.email not ilike '%@ubertradies.example'
       and (ph.pair_id is null or wp.moderation_status = 'approved')`,
    [photoId],
  );
  return Boolean(row);
}
