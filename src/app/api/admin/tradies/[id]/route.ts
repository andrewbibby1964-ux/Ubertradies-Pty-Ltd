import { withOperator, readJson } from "@/lib/api";
import { VERIFICATION_STATUSES } from "@/lib/constants";
import { loadReview, lockCheckedDetails, markEvidence } from "@/lib/credential-checks";
import { withTransaction } from "@/lib/db";
import { getTradieById } from "@/lib/queries";
import { cleanMultiline, jsonError, jsonOk } from "@/lib/validate";

export async function PATCH(request: Request, context: { params: Promise<{ id: string }> }) {
  return withOperator(request, async () => {
    const { id } = await context.params;
    const existing = await getTradieById(id, true, true);
    if (!existing) return jsonError("Tradie not found", 404);
    const body = await readJson(request);
    if (!body) return jsonError("Invalid request");

    const status = typeof body.verificationStatus === "string" ? body.verificationStatus : null;
    if (status !== null && !(VERIFICATION_STATUSES as readonly string[]).includes(status)) {
      return jsonError("Unknown verification status.");
    }
    const listing = body.listingStatus === "hidden" || body.listingStatus === "active" ? body.listingStatus : existing.listing_status;
    const notes = body.complianceNotes !== undefined ? cleanMultiline(body.complianceNotes, 2000) : existing.compliance_notes;
    // Null leaves a check as it is now, so this cannot restore one that the provider's own edit just cleared.
    const check = (value: unknown) => (typeof value === "boolean" ? value : null);

    const approves =
      status === "Compliance Checked" ||
      [body.abnChecked, body.licenceChecked, body.insuranceChecked, body.identityChecked].includes(true);

    const saved = await withTransaction(async (query) => {
      // The lock holds the details still while they are compared with the ones the operator was shown.
      if (!(await lockCheckedDetails(query, id))) return false;
      if (approves && (await loadReview(query, id))?.version !== body.reviewVersion) return false;
      await query(
        `update tradie_profiles
         set verification_status = coalesce($2, verification_status), listing_status = $3, compliance_notes = $4,
             abn_checked = coalesce($5, abn_checked), licence_checked = coalesce($6, licence_checked),
             insurance_checked = coalesce($7, insurance_checked), identity_checked = coalesce($8, identity_checked),
             setup_pending = case when $3 = 'hidden' then false else setup_pending end,
             updated_at = now()
         where id = $1
         returning id`,
        [
          id,
          status,
          listing,
          notes,
          check(body.abnChecked),
          check(body.licenceChecked),
          check(body.insuranceChecked),
          check(body.identityChecked),
        ],
      );
      for (const [kind, value] of [
        ["licence", check(body.licenceChecked)],
        ["insurance", check(body.insuranceChecked)],
        ["identity", check(body.identityChecked)],
      ] as const) {
        if (value !== null) await markEvidence(query, id, kind, value ? "checked" : "submitted");
      }
      return true;
    });
    if (!saved) {
      return jsonError("This provider's details or evidence changed. Reload the page and review them again.", 409);
    }
    return jsonOk({ profile: await getTradieById(id, true, true) });
  });
}
