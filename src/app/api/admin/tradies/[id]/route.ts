import { withOperator, readJson } from "@/lib/api";
import { VERIFICATION_STATUSES } from "@/lib/constants";
import { CURRENT_STATUS, loadReview, lockCheckedDetails, markEvidence, STANDING_CHECKS } from "@/lib/credential-checks";
import { isNotApplicable } from "@/lib/credentials";
import { withTransaction } from "@/lib/db";
import { isValidAbn } from "@/lib/legal-identity";
import { getTradieById } from "@/lib/queries";
import { cleanMultiline, jsonError, jsonOk } from "@/lib/validate";

/** Thrown after the checks are saved, so that the transaction undoes them. */
class NotStanding extends Error {
  constructor(readonly problem: "expired" | "nothing standing") {
    super(problem);
  }
}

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
        // The same rule as the public badge, so a check never counts while its badge stays off.
        if (body.abnChecked === true && !isValidAbn(review?.details.abn)) return "abn";
        const uploaded = (kind: string) => review?.documents.some((document) => document.kind === kind);
        const licenceNumber = review?.details.licence_number?.trim();
        if (body.licenceChecked === true && (!licenceNumber || isNotApplicable(licenceNumber)) && !uploaded("licence")) {
          return "licence";
        }
        // An ABN or licence number can be looked up in a public register. These two rest only on a document.
        for (const [kind, value] of [
          ["insurance", body.insuranceChecked],
          ["identity", body.identityChecked],
        ] as const) {
          if (value === true && !uploaded(kind)) return kind;
        }
        const coverEnds = review?.documents.some((document) => document.kind === "insurance" && document.expiry_date);
        if (body.insuranceChecked === true && !coverEnds && !review?.details.public_liability_expiry) return "insurance date";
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
      if (approves) {
        // Asked after saving, so expiry dates and the files just approved count as they do on the site.
        const [saved] = await query<{ status: string; licence: boolean; insurance: boolean; identity: boolean }>(
          `select ${CURRENT_STATUS} as status, ${STANDING_CHECKS.licence} as licence,
                  ${STANDING_CHECKS.insurance} as insurance, ${STANDING_CHECKS.identity} as identity
           from tradie_profiles p where p.id = $1`,
          [id],
        );
        if (
          (body.licenceChecked === true && !saved?.licence) ||
          (body.insuranceChecked === true && !saved?.insurance) ||
          (body.identityChecked === true && !saved?.identity)
        ) {
          throw new NotStanding("expired");
        }
        if (status === "Compliance Checked" && saved?.status !== status) throw new NotStanding("nothing standing");
      }
      return null;
    }).catch((error: unknown) => {
      if (error instanceof NotStanding) return error.problem;
      throw error;
    });
    if (problem === "abn") {
      return jsonError("The ABN is missing or not valid, so this check cannot be marked as done.");
    }
    if (problem === "insurance" || problem === "identity") {
      return jsonError(`No ${problem} document has been uploaded, so this check cannot be marked as done.`);
    }
    if (problem === "insurance date") {
      return jsonError("The insurance has no end date. Ask the provider to add it to their profile or upload, then review it.");
    }
    if (problem === "licence") {
      return jsonError("No licence number or document has been supplied, so this check cannot be marked as done.");
    }
    if (problem === "expired") {
      return jsonError("These details or documents have expired, so this check cannot be marked as done.");
    }
    if (problem === "nothing standing") {
      return jsonError(
        "Compliance Checked needs a licence, insurance or identity document that is marked as checked and has not expired.",
      );
    }
    if (problem) {
      return jsonError("This provider's details or evidence changed. Reload the page and review them again.", 409);
    }
    return jsonOk({ profile: await getTradieById(id, true, true) });
  });
}
