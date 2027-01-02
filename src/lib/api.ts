import { AuthError, getCurrentUser, requireRole, requireUser } from "./auth";
import type { Role } from "./constants";
import { sqlOne } from "./db";
import { isOperator } from "./operator";
import type { User } from "./types";
import { jsonError } from "./validate";

export const MAX_JSON_BYTES = 64 * 1024;
export const MAX_FORM_BYTES = 13 * 1024 * 1024;
export const TOO_MANY_REQUESTS = "Too many requests. Please wait a few minutes and try again.";

export class BodyTooLargeError extends Error {
  status = 413;
  constructor() {
    super("That request is too large.");
  }
}

export function clientIp(request: Request): string {
  const vercel = request.headers.get("x-vercel-forwarded-for")?.split(",")[0]?.trim();
  const realIp = request.headers.get("x-real-ip")?.trim();
  const forwarded = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  return vercel || realIp || forwarded || "local";
}

async function readBodyBytes(request: Request): Promise<Uint8Array> {
  const declared = Number(request.headers.get("content-length") ?? "");
  if (Number.isFinite(declared) && declared > MAX_JSON_BYTES) throw new BodyTooLargeError();
  const reader = request.body?.getReader();
  if (!reader) return new Uint8Array();
  const chunks: Uint8Array[] = [];
  let total = 0;
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    total += value.byteLength;
    if (total > MAX_JSON_BYTES) {
      await reader.cancel();
      throw new BodyTooLargeError();
    }
    chunks.push(value);
  }
  const bytes = new Uint8Array(total);
  let offset = 0;
  for (const chunk of chunks) {
    bytes.set(chunk, offset);
    offset += chunk.byteLength;
  }
  return bytes;
}

export async function readJson(request: Request): Promise<Record<string, unknown> | null> {
  try {
    const raw = new TextDecoder().decode(await readBodyBytes(request));
    const body = JSON.parse(raw) as unknown;
    if (!body || typeof body !== "object" || Array.isArray(body)) return null;
    return body as Record<string, unknown>;
  } catch (error) {
    if (error instanceof BodyTooLargeError) throw error;
    return null;
  }
}

export async function withUser(
  handler: (user: User) => Promise<Response>,
): Promise<Response> {
  try {
    const user = await requireUser();
    return await handler(user);
  } catch (error) {
    return handleApiError(error);
  }
}

export async function withRole(
  roles: Role[],
  handler: (user: User) => Promise<Response>,
): Promise<Response> {
  try {
    const user = await requireRole(roles);
    return await handler(user);
  } catch (error) {
    return handleApiError(error);
  }
}

export async function withOperator(request: Request, handler: () => Promise<Response>): Promise<Response> {
  try {
    if (!(await isOperator(request))) {
      return jsonError("You do not have access to this action", 403);
    }
    return await handler();
  } catch (error) {
    return handleApiError(error);
  }
}

export async function optionalUser(): Promise<User | null> {
  return getCurrentUser();
}

export function handleApiError(error: unknown): Response {
  if (error instanceof AuthError) {
    return jsonError(error.message, error.status);
  }
  if (error instanceof BodyTooLargeError) {
    return jsonError(error.message, error.status);
  }
  console.error(error);
  return jsonError("Something went wrong", 500);
}

export async function rateLimit(key: string, limit = 20, windowMs = 10 * 60 * 1000): Promise<boolean> {
  const resetAt = new Date(Date.now() + windowMs).toISOString();
  const row = await sqlOne<{ count: number }>(
    `insert into rate_limits (key, count, reset_at)
     values ($1, 1, $2::timestamptz)
     on conflict (key) do update set
       count = case when rate_limits.reset_at < now() then 1 else rate_limits.count + 1 end,
       reset_at = case when rate_limits.reset_at < now() then excluded.reset_at else rate_limits.reset_at end
     returning count`,
    [key, resetAt],
  );
  return (row?.count ?? limit + 1) <= limit;
}

export function rejectOversizedBody(request: Request, maxBytes = MAX_FORM_BYTES): Response | null {
  const declared = Number(request.headers.get("content-length") ?? "");
  if (Number.isFinite(declared) && declared > maxBytes) {
    return jsonError("That request is too large.", 413);
  }
  return null;
}

export async function rateLimitRequest(
  request: Request,
  keys: { key: string; limit: number; windowMs?: number }[],
): Promise<Response | null> {
  for (const entry of keys) {
    if (!(await rateLimit(entry.key, entry.limit, entry.windowMs))) {
      return jsonError(TOO_MANY_REQUESTS, 429);
    }
  }
  return null;
}

export function requireVerifiedEmail(user: User): Response | null {
  if (user.is_demo || user.email_verified_at) return null;
  return jsonError("Confirm your email before using this action. Open the dashboard to resend the confirmation link.", 403);
}
