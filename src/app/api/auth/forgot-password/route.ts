import { createHash } from "node:crypto";
import { after } from "next/server";
import { handleApiError, rateLimit, readJson } from "@/lib/api";
import { sql } from "@/lib/db";
import { OPERATOR } from "@/lib/entity";
import { emailProviderConfigured, sendEmail } from "@/lib/notify";
import { createPasswordReset, passwordResetEmail, retireOlderResets } from "@/lib/password-reset";
import { SITE_URL } from "@/lib/seo";
import { cleanEmail, jsonError, jsonOk } from "@/lib/validate";

const TOO_MANY = "Too many attempts. Try again later.";

export async function POST(request: Request) {
  try {
    const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
    if (!(await rateLimit(`forgot-password:${ip}`, 10))) return jsonError(TOO_MANY, 429);
    const body = await readJson(request);
    const email = cleanEmail(body?.email);
    if (!email) return jsonError("Enter a valid email address.");
    const emailKey = createHash("sha256").update(email).digest("hex");
    if (!(await rateLimit(`forgot-password-email:${emailKey}`, 3, 60 * 60 * 1000))) return jsonError(TOO_MANY, 429);
    if (!emailProviderConfigured()) {
      return jsonError(
        `Password reset emails are not available right now. Email ${OPERATOR.emails.support} for help.`,
        503,
      );
    }
    // The work runs after the reply, so neither the answer nor its timing shows whether an account exists.
    after(async () => {
      try {
        const token = await createPasswordReset(sql, email);
        if (!token) return;
        const message = passwordResetEmail(SITE_URL, token);
        const result = await sendEmail(email, message.subject, message.text);
        if (result.status === "sent") await retireOlderResets(sql, token);
        else console.error("Password reset email was not sent:", result.detail);
      } catch (error) {
        console.error("Password reset request failed:", error);
      }
    });
    return jsonOk({ ok: true });
  } catch (error) {
    return handleApiError(error);
  }
}
