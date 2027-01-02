import { clientIp, handleApiError, rateLimit, readJson, TOO_MANY_REQUESTS } from "@/lib/api";
import { sql, sqlOne } from "@/lib/db";
import { isReferralKind, isReferralSide } from "@/lib/referrals";
import { cleanEmail, cleanMultiline, cleanText, isUuid, jsonError, jsonOk } from "@/lib/validate";

export async function POST(request: Request) {
  try {
    const ip = clientIp(request);
    if (!(await rateLimit(`referrals:${ip}`, 8))) {
      return jsonError(TOO_MANY_REQUESTS, 429);
    }
    const body = await readJson(request);
    if (!body) return jsonError("Invalid request");
    if (!isReferralKind(body.kind)) return jsonError("Choose public liability, HBCF, other insurance, or finance.");
    if (!isReferralSide(body.side)) return jsonError("Say whether you are the client or the contractor.");
    const name = cleanText(body.name, 120);
    const email = cleanEmail(body.email);
    const phone = cleanText(body.phone, 40);
    const message = cleanMultiline(body.message, 2000);
    const jobId = typeof body.jobId === "string" && isUuid(body.jobId) ? body.jobId : null;
    if (name.length < 2) return jsonError("Enter your name.");
    if (!email && phone.length < 6) return jsonError("Enter an email address or a phone number.");
    if (message.length < 3) return jsonError("Enter a short message about the insurance or finance you need.");
    const duplicate = await sqlOne<{ id: string }>(
      `select id from referral_requests
       where kind = $1 and coalesce(email, '') = $2 and coalesce(phone, '') = $3 and message = $4
         and created_at > now() - interval '10 minutes'
       limit 1`,
      [body.kind, email || "", phone || "", message],
    );
    if (duplicate) {
      return jsonOk({
        ok: true,
        duplicate: true,
        notice:
          body.kind === "finance"
            ? "Ubertradies recorded your finance request. You can also open a registered finance broker or lender on the site."
            : "Ubertradies recorded your insurance request. You can also open a registered insurance broker or insurer on the site.",
      });
    }
    await sql(
      `insert into referral_requests (kind, side, name, email, phone, message, job_id)
       values ($1,$2,$3,$4,$5,$6,$7)`,
      [body.kind, body.side, name, email || null, phone || null, message, jobId],
    );
    return jsonOk({
      ok: true,
      notice:
        body.kind === "finance"
          ? "Ubertradies recorded your finance request. You can also open a registered finance broker or lender on the site."
          : "Ubertradies recorded your insurance request. You can also open a registered insurance broker or insurer on the site.",
    });
  } catch (error) {
    return handleApiError(error);
  }
}
