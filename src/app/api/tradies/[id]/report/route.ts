import { optionalUser, rateLimit, readJson } from "@/lib/api";
import { isReportReason } from "@/lib/account-reports";
import { sqlOne } from "@/lib/db";
import { getTradieById } from "@/lib/queries";
import { cleanEmail, cleanMultiline, cleanText, jsonError, jsonOk } from "@/lib/validate";

export async function POST(request: Request, context: { params: Promise<{ id: string }> }) {
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  if (!(await rateLimit(`report:${ip}`, 6))) return jsonError("Too many reports. Try again later.", 429);
  const { id } = await context.params;
  const tradie = await getTradieById(id);
  if (!tradie) return jsonError("Listing not found", 404);
  const body = await readJson(request);
  if (!body) return jsonError("Invalid request");
  if (cleanText(body.companyWebsite, 120)) {
    return jsonOk({ received: true });
  }
  const reason = typeof body.reason === "string" ? body.reason : "";
  if (!isReportReason(reason)) return jsonError("Choose a report reason.");
  const details = cleanMultiline(body.details, 2000);
  if (details.length < 12) return jsonError("Describe the concern in at least 12 characters.");
  const user = await optionalUser();
  const reporterEmail = user?.email || cleanEmail(body.email) || null;
  if (!user && !reporterEmail) return jsonError("Add an email so the operator can follow up if needed.");
  await sqlOne(
    `insert into account_reports (reporter_user_id, reported_tradie_id, reason, details, reporter_email)
     values ($1, $2, $3, $4, $5)
     returning id`,
    [user?.id ?? null, tradie.id, reason, details, reporterEmail],
  );
  return jsonOk({ received: true }, 201);
}
