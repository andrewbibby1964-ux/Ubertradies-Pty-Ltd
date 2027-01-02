import { withOperator, readJson } from "@/lib/api";
import { VERIFICATION_STATUSES } from "@/lib/constants";
import { sqlOne } from "@/lib/db";
import { getTradieById } from "@/lib/queries";
import { cleanMultiline, jsonError, jsonOk } from "@/lib/validate";

export async function PATCH(request: Request, context: { params: Promise<{ id: string }> }) {
  return withOperator(request, async () => {
    const { id } = await context.params;
    const existing = await getTradieById(id, true, true);
    if (!existing) return jsonError("Tradie not found", 404);
    const body = await readJson(request);
    if (!body) return jsonError("Invalid request");

    const status = typeof body.verificationStatus === "string" ? body.verificationStatus : existing.verification_status;
    if (!(VERIFICATION_STATUSES as readonly string[]).includes(status)) {
      return jsonError("Unknown verification status.");
    }
    const listing = body.listingStatus === "hidden" || body.listingStatus === "active" ? body.listingStatus : existing.listing_status;
    const notes = body.complianceNotes !== undefined ? cleanMultiline(body.complianceNotes, 2000) : existing.compliance_notes;

    await sqlOne(
      `update tradie_profiles
       set verification_status = $2, listing_status = $3, compliance_notes = $4,
           setup_pending = case when $3 = 'hidden' then false else setup_pending end,
           updated_at = now()
       where id = $1
       returning id`,
      [id, status, listing, notes],
    );
    return jsonOk({ profile: await getTradieById(id, true, true) });
  });
}
