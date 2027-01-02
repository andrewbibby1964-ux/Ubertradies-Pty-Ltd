import { createHash } from "node:crypto";
import {
  createSession,
  findUserByEmail,
  publicUser,
  resolveSessionViewer,
  verifyPassword,
} from "@/lib/auth";
import { clientIp, handleApiError, rateLimit, readJson } from "@/lib/api";
import { sql } from "@/lib/db";
import { bindUserIdentity } from "@/lib/session-store";
import { cleanEmail, jsonError, jsonOk } from "@/lib/validate";

export async function POST(request: Request) {
  try {
    const ip = clientIp(request);
    if (!(await rateLimit(`login:${ip}`, 20))) return jsonError("Too many attempts. Try again later.", 429);

    const body = await readJson(request);
    if (!body) return jsonError("Invalid request");
    const email = cleanEmail(body.email);
    const password = typeof body.password === "string" ? body.password : "";
    if (!email || !password) return jsonError("Email and password are required.");
    const emailKey = createHash("sha256").update(email).digest("hex");
    if (!(await rateLimit(`login-email:${emailKey}`, 10, 10 * 60 * 1000))) {
      return jsonError("Too many attempts. Try again later.", 429);
    }

    const viewer = await resolveSessionViewer(request);
    const user = await findUserByEmail(email);
    if (
      !user ||
      user.role === "admin" ||
      user.email.endsWith("@ubertradies.example") ||
      !(await verifyPassword(password, user.password_hash))
    ) {
      return jsonError("Email or password is incorrect.", 401);
    }
    if (viewer) {
      if (user.identity_sub && user.identity_sub !== viewer.sub) {
        return jsonError("This marketplace account is linked to a different signed-in viewer.", 403);
      }
      if (!(await bindUserIdentity(sql, user.id, viewer.sub, user.password_hash))) {
        return jsonError("This marketplace account is linked to a different signed-in viewer.", 403);
      }
    }
    await createSession(user.id, request, user.password_hash);
    return jsonOk({ user: publicUser(user) });
  } catch (error) {
    return handleApiError(error);
  }
}
