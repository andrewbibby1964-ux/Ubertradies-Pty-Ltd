import { withRole, readJson } from "@/lib/api";
import { sqlOne } from "@/lib/db";
import { isNotApplicable, NOT_APPLICABLE } from "@/lib/credentials";
import { getClientProfile } from "@/lib/queries";
import { cleanMultiline, cleanWebsite, jsonError, jsonOk } from "@/lib/validate";

export async function GET() {
  return withRole(["customer"], async (user) => {
    return jsonOk({ profile: await getClientProfile(user.id) });
  });
}

export async function PUT(request: Request) {
  return withRole(["customer"], async (user) => {
    const body = await readJson(request);
    if (!body) return jsonError("Invalid request");
    const bio = cleanMultiline(body.bio, 4000);
    const websiteRaw = typeof body.websiteUrl === "string" ? body.websiteUrl.trim() : "";
    const websiteUrl = isNotApplicable(websiteRaw) ? NOT_APPLICABLE : websiteRaw ? cleanWebsite(websiteRaw) : null;
    if (websiteRaw && !websiteUrl) {
      return jsonError("Enter a valid website address, such as https://example.com, or mark the website N/A.");
    }
    await sqlOne(
      `update users set bio = $2, website_url = $3 where id = $1 returning id`,
      [user.id, bio, websiteUrl],
    );
    return jsonOk({ profile: await getClientProfile(user.id) });
  });
}
