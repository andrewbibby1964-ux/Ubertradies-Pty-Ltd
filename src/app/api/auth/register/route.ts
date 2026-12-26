import { createSession, publicUser, resolveSessionViewer } from "@/lib/auth";
import { handleApiError, rateLimit, readJson } from "@/lib/api";
import { registerMarketplaceAccount } from "@/lib/founding-register";
import { requirePrivacyConsent } from "@/lib/privacy-consent";
import { jsonError, jsonOk } from "@/lib/validate";

export async function POST(request: Request) {
  try {
    const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
    if (!(await rateLimit(`register:${ip}`, 12))) return jsonError("Too many attempts. Try again later.", 429);

    const body = await readJson(request);
    if (!body) return jsonError("Invalid request");
    const consent = requirePrivacyConsent(body);
    if (!consent.ok) return jsonError(consent.error, 400, { code: consent.code });
    // privacy_accepted_at is persisted with the new account.
    const viewer = await resolveSessionViewer(request);
    const result = await registerMarketplaceAccount({
      ...body,
      identitySub: viewer?.sub ?? null,
    });
    if (!result.ok) return jsonError(result.error, result.status, result.code ? { code: result.code } : undefined);
    await createSession(result.user.id, request);
    return jsonOk(
      {
        user: publicUser(result.user),
        privacyAcceptedAt: result.privacyAcceptedAt,
        profileId: result.profileId,
        referralCode: result.referralCode,
        foundingMember: result.foundingMember,
        referralAwarded: result.referralAwarded,
      },
      201,
    );
  } catch (error) {
    return handleApiError(error);
  }
}
