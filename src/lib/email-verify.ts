import { createHash, randomBytes } from "node:crypto";
import { sql, sqlOne } from "./db";
import { sendEmail } from "./notify";
import { SITE_URL } from "./seo";

const TOKEN_TTL_MS = 24 * 60 * 60 * 1000;
export const EMAIL_VERIFY_TOKEN_PATTERN = /^[a-f0-9]{64}$/;

function hashToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

export function customerIsVerified(user: {
  email_verified_at?: string | Date | null;
  phone_verified_at?: string | Date | null;
}): boolean {
  return Boolean(user.email_verified_at || user.phone_verified_at);
}

export function emailVerifyLink(token: string): string {
  return `${SITE_URL}/verify-email#token=${token}`;
}

export async function issueEmailVerification(userId: string, email: string): Promise<void> {
  const token = randomBytes(32).toString("hex");
  const expires = new Date(Date.now() + TOKEN_TTL_MS).toISOString();
  await sql(
    `update users
     set email_verify_token_hash = $2, email_verify_expires_at = $3
     where id = $1 and email_verified_at is null`,
    [userId, hashToken(token), expires],
  );
  const link = emailVerifyLink(token);
  await sendEmail(
    email,
    "Confirm your Ubertradies email",
    `Confirm this email address to finish verifying your Ubertradies account:\n\n${link}\n\nThis link works once and expires in 24 hours. If you did not create an account, you can ignore this email.`,
  ).catch(() => undefined);
}

export async function confirmEmailVerification(token: string): Promise<boolean> {
  const cleaned = token.trim().toLowerCase();
  if (!EMAIL_VERIFY_TOKEN_PATTERN.test(cleaned) && !/^[a-f0-9]{48}$/.test(cleaned)) return false;
  const row = await sqlOne<{ id: string }>(
    `update users
     set email_verified_at = now(),
         email_verify_token_hash = null,
         email_verify_expires_at = null
     where email_verify_token_hash = $1
       and email_verify_expires_at > now()
       and email_verified_at is null
     returning id`,
    [hashToken(cleaned)],
  );
  return Boolean(row?.id);
}
