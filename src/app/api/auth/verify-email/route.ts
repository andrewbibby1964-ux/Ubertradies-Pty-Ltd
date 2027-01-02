import { clientIp, handleApiError, rateLimit, readJson, TOO_MANY_REQUESTS, withUser } from "@/lib/api";
import { confirmEmailVerification, issueEmailVerification } from "@/lib/email-verify";
import { jsonError, jsonOk } from "@/lib/validate";

export async function POST(request: Request) {
  try {
    const ip = clientIp(request);
    if (!(await rateLimit(`verify-email:${ip}`, 12, 10 * 60 * 1000))) {
      return jsonError(TOO_MANY_REQUESTS, 429);
    }
    const body = await readJson(request);
    const token = typeof body?.token === "string" ? body.token : "";
    if (token) {
      const ok = await confirmEmailVerification(token);
      if (!ok) return jsonError("That confirmation link is invalid or has expired.", 400);
      return jsonOk({ verified: true });
    }
    return withUser(async (user) => {
      if (user.email_verified_at) return jsonOk({ verified: true });
      if (!(await rateLimit(`verify-email-user:${user.id}`, 3, 60 * 60 * 1000))) {
        return jsonError(TOO_MANY_REQUESTS, 429);
      }
      await issueEmailVerification(user.id, user.email);
      return jsonOk({ sent: true });
    });
  } catch (error) {
    return handleApiError(error);
  }
}
