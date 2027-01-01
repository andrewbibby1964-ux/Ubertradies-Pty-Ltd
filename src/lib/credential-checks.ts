import { createHash } from "node:crypto";
import { isNotApplicable } from "./credentials";
import type { sql } from "./db";

/** The details an operator looks at before marking a check as done. */
export type CheckedDetails = {
  business_name: string | null;
  legal_name: string | null;
  abn: string | null;
  licence_number: string | null;
  licence_type: string | null;
  licence_expiry: string | null;
  public_liability_insurer: string | null;
  public_liability_policy: string | null;
  public_liability_expiry: string | null;
};

const CHECKED_COLUMNS = `business_name, legal_name, abn, licence_number, licence_type,
  licence_expiry::text as licence_expiry, public_liability_insurer, public_liability_policy,
  public_liability_expiry::text as public_liability_expiry`;

export type StaleChecks = { abn: boolean; licence: boolean; insurance: boolean; identity: boolean };

/** "N/A" and an empty field both mean that the provider gave no detail. */
function detail(value: string | null): string {
  const text = (value ?? "").trim();
  return isNotApplicable(text) ? "" : text;
}

function changed(before: CheckedDetails, after: CheckedDetails, keys: (keyof CheckedDetails)[]): boolean {
  return keys.some((key) => detail(before[key]) !== detail(after[key]));
}

/** A check only covers the details it was made against, so changing them, or whose they are, ends it. */
export function staleChecks(before: CheckedDetails, after: CheckedDetails): StaleChecks {
  const holder = changed(before, after, ["business_name", "legal_name"]);
  return {
    abn: holder || changed(before, after, ["abn"]),
    licence: holder || changed(before, after, ["licence_number", "licence_type", "licence_expiry"]),
    insurance:
      holder ||
      changed(before, after, ["public_liability_insurer", "public_liability_policy", "public_liability_expiry"]),
    identity: holder,
  };
}

/** Lock the profile until the transaction ends, so an operator check cannot land on details that are changing. */
export async function lockCheckedDetails(query: typeof sql, tradieId: string): Promise<CheckedDetails | null> {
  const rows = await query<CheckedDetails>(
    `select ${CHECKED_COLUMNS} from tradie_profiles where id = $1 for update`,
    [tradieId],
  );
  return rows[0] ?? null;
}

export type CheckedDocument = { id: string; kind: string; file_name: string; expiry_date: string | null };

/** Changes whenever the details or the evidence change, so a check can name exactly what the operator looked at. */
export function reviewVersion(details: CheckedDetails, documents: Pick<CheckedDocument, "id">[]): string {
  const values = Object.entries(details).sort(([a], [b]) => (a < b ? -1 : 1));
  const ids = documents.map((document) => document.id).sort();
  return createHash("sha256").update(JSON.stringify([values, ids])).digest("hex");
}

export type Review = { details: CheckedDetails; documents: CheckedDocument[]; version: string };

/** What the operator reviews, by provider id, in two queries however many providers are listed. */
export async function loadReviews(query: typeof sql, tradieIds: string[]): Promise<Record<string, Review>> {
  const rows = await query<CheckedDetails & { id: string }>(
    `select id, ${CHECKED_COLUMNS} from tradie_profiles where id = any($1::uuid[])`,
    [tradieIds],
  );
  const documents = await query<CheckedDocument & { tradie_id: string }>(
    `select id, tradie_id, kind, file_name, expiry_date::text as expiry_date
     from tradie_documents where tradie_id = any($1::uuid[]) order by created_at desc`,
    [tradieIds],
  );
  return Object.fromEntries(
    rows.map(({ id, ...details }) => {
      const own = documents.filter((document) => document.tradie_id === id);
      return [id, { details, documents: own, version: reviewVersion(details, own) }];
    }),
  );
}

/** Lock the profile first when the result decides whether a check is saved. */
export async function loadReview(query: typeof sql, tradieId: string): Promise<Review | null> {
  return (await loadReviews(query, [tradieId]))[tradieId] ?? null;
}

/** Records which files a check rests on. Files uploaded later stay "submitted" until an operator reviews them. */
export async function markEvidence(
  query: typeof sql,
  tradieId: string,
  kind: string,
  status: "checked" | "submitted",
): Promise<void> {
  await query(`update tradie_documents set review_status = $3 where tradie_id = $1 and kind = $2`, [
    tradieId,
    kind,
    status,
  ]);
}

/** Removed evidence may be what the check was based on, even when other files of that kind remain. */
export async function endCheckForDocument(query: typeof sql, tradieId: string, kind: string): Promise<void> {
  await query(
    `update tradie_profiles
     set licence_checked = licence_checked and $2::text <> 'licence',
         insurance_checked = insurance_checked and $2::text <> 'insurance',
         identity_checked = identity_checked and $2::text <> 'identity',
         verification_status = case
           when verification_status = 'Compliance Checked' then 'Under Review' else verification_status
         end,
         updated_at = now()
     where id = $1`,
    [tradieId, kind],
  );
  await markEvidence(query, tradieId, kind, "submitted");
}

/** Call after the new details are saved, in the transaction that locked the old ones. */
export async function clearStaleChecks(query: typeof sql, tradieId: string, before: CheckedDetails): Promise<void> {
  const after = await lockCheckedDetails(query, tradieId);
  if (!after) return;
  const stale = staleChecks(before, after);
  if (!stale.abn && !stale.licence && !stale.insurance && !stale.identity) return;
  await query(
    `update tradie_profiles
     set abn_checked = abn_checked and not $2::boolean,
         licence_checked = licence_checked and not $3::boolean,
         insurance_checked = insurance_checked and not $4::boolean,
         identity_checked = identity_checked and not $5::boolean,
         verification_status = case
           when verification_status = 'Compliance Checked' then 'Under Review' else verification_status
         end,
         updated_at = now()
     where id = $1`,
    [tradieId, stale.abn, stale.licence, stale.insurance, stale.identity],
  );
  for (const kind of ["licence", "insurance", "identity"] as const) {
    if (stale[kind]) await markEvidence(query, tradieId, kind, "submitted");
  }
}
