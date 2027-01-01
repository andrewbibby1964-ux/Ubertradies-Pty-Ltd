import { randomBytes } from "node:crypto";
import { cookies, headers } from "next/headers";
import bcrypt from "bcryptjs";
import { getIdentity, type IdentityRequest } from "../../cursor/identity";
import { sql, sqlOne } from "./db";
import { insertSession } from "./session-store";
import type { Role } from "./constants";
import type { User } from "./types";

const COOKIE = "ut_session";
const SESSION_DAYS = 14;

const USER_FIELDS =
  "id, email, name, role, phone, suburb, region, country, timezone, locale, client_type, bio, website_url, is_demo, identity_sub, lead_delivery_channel, email_verified_at, phone_verified_at";

export type ViewerPerson = {
  sub: string;
  email: string;
  name: string;
};

function envSet(name: "CURSOR_APP_ID" | "VERCEL"): boolean {
  return (process.env[name]?.trim() ?? "") !== "";
}

function grokBotRuntime(): boolean {
  return envSet("CURSOR_APP_ID");
}

function vercelHost(): boolean {
  return envSet("VERCEL");
}

function personFromIdentity(identity: Awaited<ReturnType<typeof getIdentity>>): ViewerPerson | null {
  if (!identity.verified || identity.kind !== "person" || !identity.sub) return null;
  return { sub: identity.sub, email: identity.email, name: identity.name };
}

export async function getOptionalPersonViewer(source?: IdentityRequest): Promise<ViewerPerson | null> {
  const identity = await getIdentity(source ?? (await headers()));
  return personFromIdentity(identity);
}

export async function requirePersonViewer(source?: IdentityRequest): Promise<ViewerPerson> {
  const viewer = await getOptionalPersonViewer(source);
  if (!viewer) {
    throw new AuthError("Sign in with your Grok Bot account first", 401);
  }
  return viewer;
}

/**
 * Viewer binding stays required in the Grok Bot runtime and whenever identity
 * headers are present. On Vercel without those headers, marketplace sessions
 * use the secure cookie alone.
 */
export async function resolveSessionViewer(source?: IdentityRequest): Promise<ViewerPerson | null> {
  const request = source ?? (await headers());
  const identity = await getIdentity(request);
  const viewer = personFromIdentity(identity);
  if (viewer) return viewer;

  const missingHeader = !identity.verified && identity.reason === "missing_header";
  if (missingHeader && vercelHost() && !grokBotRuntime()) {
    return null;
  }

  throw new AuthError("Sign in with your Grok Bot account first", 401);
}

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 10);
}

export async function verifyPassword(password: string, hash: string): Promise<boolean> {
  if (!hash.startsWith("$2")) return false;
  return bcrypt.compare(password, hash);
}

function sessionCookieSecure(): boolean {
  return process.env.NODE_ENV === "production" || vercelHost();
}

/** Pass the password hash that was just checked, so a password reset in between refuses this sign-in. */
export async function createSession(
  userId: string,
  source?: IdentityRequest,
  checkedPasswordHash?: string,
): Promise<string> {
  const viewer = await resolveSessionViewer(source);
  const id = randomBytes(32).toString("hex");
  const expires = new Date(Date.now() + SESSION_DAYS * 24 * 60 * 60 * 1000);
  const created = await insertSession(sql, {
    id,
    userId,
    expiresAt: expires.toISOString(),
    identitySub: viewer?.sub ?? null,
    checkedPasswordHash,
  });
  if (!created) throw new AuthError("Email or password is incorrect.", 401);
  const jar = await cookies();
  jar.set(COOKIE, id, {
    httpOnly: true,
    sameSite: "lax",
    secure: sessionCookieSecure(),
    path: "/",
    expires,
  });
  return id;
}

export async function destroySession(): Promise<void> {
  const jar = await cookies();
  const token = jar.get(COOKIE)?.value;
  if (token) {
    await sql("delete from sessions where id = $1", [token]);
  }
  jar.set(COOKIE, "", { httpOnly: true, sameSite: "lax", path: "/", expires: new Date(0) });
}

export async function getCurrentUser(source?: IdentityRequest): Promise<User | null> {
  let viewer: ViewerPerson | null;
  try {
    viewer = await resolveSessionViewer(source);
  } catch {
    return null;
  }
  const jar = await cookies();
  const token = jar.get(COOKIE)?.value;
  if (!token || token.length < 32) return null;
  if (viewer) {
    return sqlOne<User>(
      `select u.id, u.email, u.name, u.role, u.phone, u.suburb, u.region, u.country, u.timezone, u.locale, u.client_type, u.is_demo, u.lead_delivery_channel, u.email_verified_at, u.phone_verified_at
       from sessions s
       join users u on u.id = s.user_id
       where s.id = $1 and s.expires_at > now() and s.identity_sub = $2`,
      [token, viewer.sub],
    );
  }
  return sqlOne<User>(
    `select u.id, u.email, u.name, u.role, u.phone, u.suburb, u.region, u.country, u.timezone, u.locale, u.client_type, u.is_demo, u.lead_delivery_channel, u.email_verified_at, u.phone_verified_at
     from sessions s
     join users u on u.id = s.user_id
     where s.id = $1 and s.expires_at > now() and s.identity_sub is null`,
    [token],
  );
}

export async function requireUser(): Promise<User> {
  const user = await getCurrentUser();
  if (!user) {
    throw new AuthError("Sign in required", 401);
  }
  return user;
}

export async function requireRole(roles: Role[]): Promise<User> {
  const user = await requireUser();
  if (!roles.includes(user.role)) {
    throw new AuthError("You do not have access to this action", 403);
  }
  return user;
}

export class AuthError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

export async function findUserByEmail(email: string): Promise<(User & { password_hash: string; identity_sub: string | null }) | null> {
  return sqlOne<User & { password_hash: string; identity_sub: string | null }>(
    `select ${USER_FIELDS}, password_hash from users where email = $1`,
    [email],
  );
}

export async function bindUserIdentity(userId: string, identitySub: string): Promise<boolean> {
  const row = await sqlOne<{ id: string }>(
    `update users
     set identity_sub = $2
     where id = $1 and (identity_sub is null or identity_sub = $2)
     returning id`,
    [userId, identitySub],
  );
  return Boolean(row);
}

export async function findDemoUser(role: Role): Promise<User | null> {
  return sqlOne<User>(
    `select ${USER_FIELDS} from users where is_demo = true and role = $1 order by created_at asc limit 1`,
    [role],
  );
}

export function publicUser(user: User) {
  return {
    id: user.id,
    email: user.email,
    name: user.name,
    role: user.role,
    phone: user.phone,
    suburb: user.suburb,
    region: user.region,
    country: user.country ?? null,
    timezone: user.timezone ?? null,
    locale: user.locale ?? null,
    clientType: user.client_type ?? null,
    bio: user.bio ?? "",
    websiteUrl: user.website_url ?? null,
    isDemo: user.is_demo,
    leadDeliveryChannel: user.lead_delivery_channel ?? "email",
    emailVerified: Boolean(user.email_verified_at),
    phoneVerified: Boolean(user.phone_verified_at),
  };
}
