import { handleApiError, rateLimit, readJson } from "@/lib/api";
import { sql } from "@/lib/db";
import { requirePrivacyConsent } from "@/lib/privacy-consent";
import { parseRecommendationInput, type Recommendation } from "@/lib/recommendations";
import { jsonError, jsonOk } from "@/lib/validate";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const rows = await sql<Recommendation>(
      `select id, author_name, author_role, location, trade, body, rating, created_at
       from recommendations
       order by created_at desc
       limit 50`,
    );
    return jsonOk({ recommendations: rows });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(request: Request) {
  try {
    const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
    if (!(await rateLimit(`recommendations:${ip}`, 5))) {
      return jsonError("Too many recommendations from this network. Try again later.", 429);
    }
    const body = await readJson(request);
    const consent = requirePrivacyConsent(body);
    if (!consent.ok) return jsonError(consent.error, 400, { code: consent.code });
    const parsed = parseRecommendationInput(body);
    if (!parsed.ok) return jsonError(parsed.error);
    if (parsed.honeypot) {
      return jsonOk({ ok: true });
    }
    const inserted = await sql<Recommendation>(
      `insert into recommendations (author_name, author_role, location, trade, body, rating, privacy_accepted_at)
       values ($1,$2,$3,$4,$5,$6,$7)
       returning id, author_name, author_role, location, trade, body, rating, created_at`,
      [
        parsed.value.author_name,
        parsed.value.author_role,
        parsed.value.location,
        parsed.value.trade,
        parsed.value.body,
        parsed.value.rating,
        consent.privacyAcceptedAt,
      ],
    );
    return jsonOk({ ok: true, recommendation: inserted[0] ?? null, privacyAcceptedAt: consent.privacyAcceptedAt });
  } catch (error) {
    return handleApiError(error);
  }
}
