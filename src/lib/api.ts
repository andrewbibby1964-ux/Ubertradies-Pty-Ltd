import { AuthError, getCurrentUser, requireRole, requireUser } from "./auth";
import type { Role } from "./constants";
import { sqlOne } from "./db";
import { isOperator } from "./operator";
import type { User } from "./types";
import { jsonError } from "./validate";

export async function readJson(request: Request): Promise<Record<string, unknown> | null> {
  try {
    const body = (await request.json()) as unknown;
    if (!body || typeof body !== "object" || Array.isArray(body)) return null;
    return body as Record<string, unknown>;
  } catch {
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
