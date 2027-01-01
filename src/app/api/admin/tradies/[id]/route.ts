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
    // Null leaves a value as it is now, so a request only changes what it names.
    const listing = body.listingStatus === "hidden" || body.listingStatus === "active" ? body.listingStatus : null;
    const notes = body.complianceNotes !== undefined ? cleanMultiline(body.complianceNotes, 2000) : null;
    const check = (value: unknown) => (typeof value === "boolean" ? value : null);

    const approves =
      status === "Compliance Checked" ||
      [body.abnChecked, body.licenceChecked, body.insuranceChecked, body.identityChecked].includes(true);

    const problem = await withTransaction(async (query) => {
      // The lock holds the details still while they are compared with the ones the operator was shown.
      if (!(await lockCheckedDetails(query, id))) return "changed";
      if (approves) {
        const review = await loadReview(query, id);
        if (review?.version !== body.reviewVersion) return "changed";
        // An ABN or licence number can be looked up in a public register. These two rest only on a document.
        for (const [kind, value] of [
          ["insurance", body.insuranceChecked],
          ["identity", body.identityChecked],
        ] as const) {
          if (value === true && !review?.documents.some((document) => document.kind === kind)) return kind;
        }
      }
      await query(
        `update tradie_profiles
         set verification_status = coalesce($2, verification_status), listing_status = coalesce($3, listing_status),
             compliance_notes = coalesce($4, compliance_notes),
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
      return null;
    });
    if (problem === "insurance" || problem === "identity") {
      return jsonError(`No ${problem} document has been uploaded, so this check cannot be marked as done.`);
    }
    if (problem) {
      return jsonError("This provider's details or evidence changed. Reload the page and review them again.", 409);
    }
    return jsonOk({ profile: await getTradieById(id, true, true) });
  });
}
