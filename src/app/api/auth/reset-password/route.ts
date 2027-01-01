import { handleApiError, rateLimit, readJson } from "@/lib/api";
import { hashPassword } from "@/lib/auth";
import { withTransaction } from "@/lib/db";
import { MIN_PASSWORD_LENGTH, resetPassword } from "@/lib/password-reset";
import { jsonError, jsonOk } from "@/lib/validate";

export async function POST(request: Request) {
  try {
    const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
    if (!(await rateLimit(`reset-password:${ip}`, 10))) return jsonError("Too many attempts. Try again later.", 429);
    const body = await readJson(request);
    const token = typeof body?.token === "string" ? body.token.trim() : "";
    const password = typeof body?.password === "string" ? body.password : "";
    if (password.length < MIN_PASSWORD_LENGTH) {
      return jsonError(`Use a password of at least ${MIN_PASSWORD_LENGTH} characters.`);
    }
    const passwordHash = await hashPassword(password);
    const done = await withTransaction((query) => resetPassword(query, token, passwordHash));
    if (!done) return jsonError("That reset link is invalid, already used, or has expired. Ask for a new one.");
    return jsonOk({ ok: true });
  } catch (error) {
    return handleApiError(error);
  }
}
