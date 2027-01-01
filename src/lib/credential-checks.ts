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
    `select business_name, legal_name, abn, licence_number, licence_type, licence_expiry::text as licence_expiry,
            public_liability_insurer, public_liability_policy, public_liability_expiry::text as public_liability_expiry
     from tradie_profiles where id = $1 for update`,
    [tradieId],
  );
  return rows[0] ?? null;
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
}
