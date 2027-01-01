import { createHash, randomBytes } from "node:crypto";
import type { sql } from "./db";

type QueryFn = typeof sql;

export const RESET_LINK_MINUTES = 60;

function hashToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

/**
 * Creates a one-time token, or returns null when this email cannot reset a password here. Only the hash is stored.
 * Earlier links keep working until `retireOlderResets` runs, so a failed email does not leave the person with none.
 */
export async function createPasswordReset(query: QueryFn, email: string): Promise<string | null> {
  const user = (
    await query<{ id: string }>(
      `select id from users
       where email = $1 and role <> 'admin' and is_demo = false and email not like '%@ubertradies.example'`,
      [email],
    )
  )[0];
  if (!user) return null;
  const token = randomBytes(32).toString("hex");
  await query(`delete from password_reset_tokens where expires_at < now()`);
  await query(
    `insert into password_reset_tokens (token_hash, user_id, expires_at)
     values ($1, $2, now() + make_interval(mins => $3))`,
    [hashToken(token), user.id, RESET_LINK_MINUTES],
  );
  return token;
}

/** Call once the email for this token is accepted. Two requests at once still end with only the newest link. */
export async function retireOlderResets(query: QueryFn, token: string): Promise<void> {
  await query(
    `delete from password_reset_tokens older using password_reset_tokens sent
     where sent.token_hash = $1 and older.user_id = sent.user_id
       and (older.created_at, older.token_hash) < (sent.created_at, sent.token_hash)`,
    [hashToken(token)],
  );
}

/** Uses the token once, saves the new password hash, and signs the account out everywhere. Run in a transaction. */
export async function resetPassword(query: QueryFn, token: string, passwordHash: string): Promise<boolean> {
  if (!/^[a-f0-9]{64}$/.test(token)) return false;
  // Lock the account first, so two links used at once, or a sign-in under way, are handled one after the other.
  await query(
    `select u.id from password_reset_tokens t join users u on u.id = t.user_id where t.token_hash = $1 for update of u`,
    [hashToken(token)],
  );
  const used = (
    await query<{ user_id: string }>(
      `delete from password_reset_tokens where token_hash = $1 and expires_at > now() returning user_id`,
      [hashToken(token)],
    )
  )[0];
  if (!used) return false;
  await query(`update users set password_hash = $2 where id = $1`, [used.user_id, passwordHash]);
  await query(`delete from password_reset_tokens where user_id = $1`, [used.user_id]);
  await query(`delete from sessions where user_id = $1`, [used.user_id]);
  return true;
}

/** The token sits after "#", so browsers do not send it to servers, logs, or analytics referrers. */
export function passwordResetEmail(siteUrl: string, token: string): { subject: string; text: string } {
  return {
    subject: "Reset your Uber Tradies password",
    text: `Choose a new password for your Uber Tradies account:\n\n${siteUrl}/reset-password#token=${token}\n\nThis link works once and expires in ${RESET_LINK_MINUTES} minutes. If you did not ask for it, ignore this email and your password stays the same.`,
  };
}
