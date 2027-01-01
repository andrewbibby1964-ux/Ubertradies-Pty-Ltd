import type { sql } from "./db";

/**
 * Saves a session, or returns false when the account's password is no longer the one that was checked.
 * The share lock makes this wait for a reset that is under way, and makes a later reset see and remove this session.
 */
export async function insertSession(
  query: typeof sql,
  input: {
    id: string;
    userId: string;
    expiresAt: string;
    identitySub: string | null;
    checkedPasswordHash?: string;
  },
): Promise<boolean> {
  const rows = await query<{ id: string }>(
    `insert into sessions (id, user_id, expires_at, identity_sub)
     select $1, u.id, $3::timestamptz, $4 from users u
     where u.id = $2 and ($5::text is null or u.password_hash = $5)
     for share of u
     returning id`,
    [input.id, input.userId, input.expiresAt, input.identitySub, input.checkedPasswordHash ?? null],
  );
  return rows.length > 0;
}

/** Links the account to a viewer, unless its password changed after it was checked. */
export async function bindUserIdentity(
  query: typeof sql,
  userId: string,
  identitySub: string,
  checkedPasswordHash: string,
): Promise<boolean> {
  const rows = await query<{ id: string }>(
    `update users
     set identity_sub = $2
     where id = $1 and (identity_sub is null or identity_sub = $2) and password_hash = $3
     returning id`,
    [userId, identitySub, checkedPasswordHash],
  );
  return rows.length > 0;
}
