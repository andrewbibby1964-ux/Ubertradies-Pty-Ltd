import { clientIp, rateLimit, readJson, TOO_MANY_REQUESTS, withUser } from "@/lib/api";
import { publicUser } from "@/lib/auth";
import { sqlOne } from "@/lib/db";
import { cleanText, jsonError, jsonOk } from "@/lib/validate";
import type { User } from "@/lib/types";

export async function PATCH(request: Request) {
  return withUser(async (user) => {
    const ip = clientIp(request);
    if (!(await rateLimit(`contact-update:${user.id}`, 10, 10 * 60 * 1000))) {
      return jsonError(TOO_MANY_REQUESTS, 429);
    }
    if (!(await rateLimit(`contact-update-ip:${ip}`, 16, 10 * 60 * 1000))) {
      return jsonError(TOO_MANY_REQUESTS, 429);
    }
    const body = await readJson(request);
    if (!body) return jsonError("Invalid request");
    const phone = cleanText(body.phone, 30);
    if (!phone) return jsonError("A contact phone number is required.");
    const updated = await sqlOne<User>(
      `update users
       set phone = $2,
           phone_verified_at = case when phone is distinct from $2 then null else phone_verified_at end
       where id = $1
       returning id, email, name, role, phone, suburb, region, country, timezone, locale, client_type, bio, website_url, is_demo, lead_delivery_channel`,
      [user.id, phone],
    );
    if (!updated) return jsonError("Could not save your contact phone number.");
    return jsonOk({ user: publicUser(updated) });
  });
}
