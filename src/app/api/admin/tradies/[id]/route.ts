import { withOperator, readJson } from "@/lib/api";
import { VERIFICATION_STATUSES } from "@/lib/constants";
import { abnDigits, isValidAbn } from "@/lib/legal-identity";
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
           referral_verified_abn = case
             when $5 and $2 = 'Compliance Checked' and abn is not distinct from $6
               and business_name is not distinct from $7 and legal_name is not distinct from $8
             then $9 else null end,
           updated_at = now()
       where id = $1
       returning id`,
      [id, status, listing, notes, body.verificationStatus === "Compliance Checked" && isValidAbn(existing.abn),
        existing.abn, existing.business_name, existing.legal_name, abnDigits(existing.abn)],
    );
    return jsonOk({ profile: await getTradieById(id, true, true) });
  });
}
