import { randomBytes } from "node:crypto";
import { cookies, headers } from "next/headers";
import bcrypt from "bcryptjs";
import { getIdentity, type IdentityRequest } from "../../cursor/identity";
import { sql, sqlOne } from "./db";
import type { Role } from "./constants";
import type { User } from "./types";

const COOKIE = "ut_session";
const SESSION_DAYS = 14;

const USER_FIELDS = "id, email, name, role, phone, suburb, region, is_demo, identity_sub";

export type ViewerPerson = {
  sub: string;
  email: string;
  name: string;
};

export async function requirePersonViewer(source?: IdentityRequest): Promise<ViewerPerson> {
  const identity = await getIdentity(source ?? (await headers()));
  if (!identity.verified || identity.kind !== "person" || !identity.sub) {
    throw new AuthError("Sign in with your Grok Bot account first", 401);
  }
  return { sub: identity.sub, email: identity.email, name: identity.name };
}

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 10);
}

export async function verifyPassword(password: string, hash: string): Promise<boolean> {
  if (!hash.startsWith("$2")) return false;
  return bcrypt.compare(password, hash);
}

export async function createSession(userId: string, source?: IdentityRequest): Promise<string> {
  const viewer = await requirePersonViewer(source);
  const id = randomBytes(32).toString("hex");
  const expires = new Date(Date.now() + SESSION_DAYS * 24 * 60 * 60 * 1000);
  await sql("insert into sessions (id, user_id, expires_at, identity_sub) values ($1, $2, $3, $4)", [
    id,
    userId,
    expires.toISOString(),
    viewer.sub,
  ]);
  const jar = await cookies();
  jar.set(COOKIE, id, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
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
  let viewer: ViewerPerson;
  try {
    viewer = await requirePersonViewer(source);
  } catch {
    return null;
  }
  const jar = await cookies();
  const token = jar.get(COOKIE)?.value;
  if (!token || token.length < 32) return null;
  const row = await sqlOne<User>(
    `select u.id, u.email, u.name, u.role, u.phone, u.suburb, u.region, u.is_demo
     from sessions s
     join users u on u.id = s.user_id
     where s.id = $1 and s.expires_at > now() and s.identity_sub = $2`,
    [token, viewer.sub],
  );
  return row;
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
    isDemo: user.is_demo,
  };
}
