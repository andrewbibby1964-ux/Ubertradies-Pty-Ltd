import { handleApiError, rateLimit, readJson } from "@/lib/api";
import { hashPassword } from "@/lib/auth";
import { withTransaction } from "@/lib/db";
import { newPasswordProblem } from "@/lib/password";
import { resetPassword } from "@/lib/password-reset";
import { jsonError, jsonOk } from "@/lib/validate";

export async function POST(request: Request) {
  try {
    const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
    if (!(await rateLimit(`reset-password:${ip}`, 10))) return jsonError("Too many attempts. Try again later.", 429);
    const body = await readJson(request);
    const token = typeof body?.token === "string" ? body.token.trim() : "";
    const password = typeof body?.password === "string" ? body.password : "";
    const problem = newPasswordProblem(password);
    if (problem) return jsonError(problem);
    const passwordHash = await hashPassword(password);
    const done = await withTransaction((query) => resetPassword(query, token, passwordHash));
    if (!done) return jsonError("That reset link is invalid, already used, or has expired. Ask for a new one.");
    return jsonOk({ ok: true });
  } catch (error) {
    return handleApiError(error);
  }
}
