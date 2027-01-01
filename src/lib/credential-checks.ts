import { createHash } from "node:crypto";
import { countryForRegion, marketForRegion } from "./constants";
import { isNotApplicable } from "./credentials";
import type { sql } from "./db";
import { normalizeCountry } from "./geo";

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
  /** Credentials without a check of their own. "Compliance Checked" covers them too. */
  other: Record<string, string | null>;
  /** The listing's main country. It is shown publicly and decides which jobs the provider may quote on. */
  country: string | null;
  trades: string[];
  places: string[];
};

type DetailRow = Omit<CheckedDetails, "trades" | "places"> & { id: string };
type DetailField = Exclude<keyof CheckedDetails, "other" | "trades" | "places">;

const OTHER_CREDENTIALS = [
  "hbcf_provider",
  "hbcf_policy",
  "qualification_name",
  "qualification_number",
  "qualification_institution",
  "qualification_expiry",
  "registration_body",
  "registration_number",
  "registration_profession",
  "registration_expiry",
  "professional_indemnity_insurer",
  "professional_indemnity_policy",
  "medicare_provider_number",
  "ndis_screening_number",
  "ndis_screening_expiry",
  "wwcc_number",
  "wwcc_expiry",
  "police_check_reference",
  "white_card_number",
  "arc_licence_number",
  "practising_certificate_number",
  "tpb_registration_number",
  "afsl_number",
  "credit_licence_number",
  "rto_number",
  "food_registration_number",
  "workers_comp_insurer",
  "workers_comp_policy",
  "trainer_credential_name",
  "trainer_credential_number",
  "training_scope",
  "insurance_provider",
  "insurance_policy",
  "insurance_expiry",
];

// The public listing names the account holder when there is no legal name, so the operator has to see that name too.
const CHECKED_COLUMNS = `business_name, country, abn,
  coalesce(nullif(trim(legal_name), ''), (select u.name from users u where u.id = tradie_profiles.user_id)) as legal_name, licence_number, licence_type,
  licence_expiry::text as licence_expiry, public_liability_insurer, public_liability_policy,
  public_liability_expiry::text as public_liability_expiry,
  jsonb_build_object(${OTHER_CREDENTIALS.map((name) => `'${name}', ${name}`).join(", ")}) as other`;

// A check lapses once every file the operator reviewed for it has expired. Newer files count after their own review.
// A licence can be checked in a public register without a file. Insurance and identity always need one.
const evidenceCurrent = (
  kind: "licence" | "insurance" | "identity",
  fileCurrent = "d.expiry_date is null or d.expiry_date >= current_date",
) => `coalesce((
  select bool_or(${fileCurrent})
  from tradie_documents d
  where d.tradie_id = p.id and d.kind = '${kind}' and d.review_status = 'checked'
), ${kind === "licence"})`;

/**
 * Whether each check still stands today, for a query that names tradie_profiles "p".
 * Cover runs out, so insurance needs an end date on the file or the profile.
 */
export const STANDING_CHECKS = {
  licence: `(p.licence_checked and (p.licence_expiry is null or p.licence_expiry >= current_date)
    and ${evidenceCurrent("licence")})`,
  insurance: `(p.insurance_checked and (p.public_liability_expiry is null or p.public_liability_expiry >= current_date)
    and ${evidenceCurrent("insurance", "coalesce(d.expiry_date, p.public_liability_expiry) >= current_date")})`,
  identity: `(p.identity_checked and ${evidenceCurrent("identity")})`,
};

/**
 * The status to show and act on, for a query that names tradie_profiles "p". The site describes "Compliance Checked" as
 * a review of documents, so it rests on at least one check that still stands and was made against an uploaded file.
 * An ABN or a licence number that was only looked up keeps its own badge.
 */
export const CURRENT_STATUS = `case
  when p.verification_status = 'Compliance Checked'
    and not (${STANDING_CHECKS.insurance} or ${STANDING_CHECKS.identity} or (${STANDING_CHECKS.licence} and exists (
      select 1 from tradie_documents d
      where d.tradie_id = p.id and d.kind = 'licence' and d.review_status = 'checked'
    ))) then 'Under Review'
  else p.verification_status
end`;

export type StaleChecks = { abn: boolean; licence: boolean; insurance: boolean; identity: boolean; other: boolean };

/** "N/A" and an empty field both mean that the provider gave no detail. */
function detail(value: string | null): string {
  const text = (value ?? "").trim();
  return isNotApplicable(text) ? "" : text;
}

function changed(before: CheckedDetails, after: CheckedDetails, keys: DetailField[]): boolean {
  return keys.some((key) => detail(before[key]) !== detail(after[key]));
}

/** Where a licence has to hold: the state inside Australia, and the place itself elsewhere. */
export function licencePlace(region: string, country: string | null): string {
  const nation = normalizeCountry(country) || (country ?? "");
  const market = marketForRegion(region);
  if (market?.state && (!nation || nation === market.country)) return `${market.state}, ${market.country}`;
  const home = nation || market?.country || "";
  return !home || home === region ? region : `${region}, ${home}`;
}

/** Dropping a trade or place leaves the rest covered. Adding one asks for a licence nobody has looked at. */
function widened(before: string[], after: string[]): boolean {
  return after.some((item) => !before.includes(item));
}

/** A check only covers the details it was made against, so changing them, or whose they are, ends it. */
export function staleChecks(before: CheckedDetails, after: CheckedDetails): StaleChecks {
  // Names are compared as written, because "Na" can be a real name.
  const holder = (["business_name", "legal_name"] as const).some(
    (key) => (before[key] ?? "").trim() !== (after[key] ?? "").trim(),
  );
  return {
    abn: holder || changed(before, after, ["abn"]),
    licence:
      holder ||
      changed(before, after, ["licence_number", "licence_type", "licence_expiry"]) ||
      changed(before, after, ["country"]) ||
      widened(before.trades, after.trades) ||
      widened(before.places, after.places),
    insurance:
      holder ||
      changed(before, after, ["public_liability_insurer", "public_liability_policy", "public_liability_expiry"]),
    identity: holder,
    other: [...new Set([...Object.keys(before.other), ...Object.keys(after.other)])].some(
      (name) => detail(before.other[name] ?? null) !== detail(after.other[name] ?? null),
    ),
  };
}

async function withScope(query: typeof sql, rows: DetailRow[]): Promise<Map<string, CheckedDetails>> {
  const ids = [rows.map((row) => row.id)];
  const trades = await query<{ tradie_id: string; trade_slug: string }>(
    `select tradie_id, trade_slug from tradie_trades where tradie_id = any($1::uuid[])`,
    ids,
  );
  const areas = await query<{ tradie_id: string; region: string; country: string | null }>(
    `select a.tradie_id, a.region, coalesce(a.country, p.country) as country
     from tradie_service_areas a join tradie_profiles p on p.id = a.tradie_id
     where a.tradie_id = any($1::uuid[]) order by a.region`,
    ids,
  );
  return new Map(
    rows.map(({ id, ...details }) => {
      const own = trades.filter((row) => row.tradie_id === id).map((row) => row.trade_slug);
      const served = areas.filter((row) => row.tradie_id === id);
      const places = served.map((row) => licencePlace(row.region, row.country));
      // An older listing without a country is in the one its area belongs to.
      const country = countryForRegion(served[0]?.region, details.country) || details.country;
      return [id, { ...details, country, trades: [...new Set(own)].sort(), places: [...new Set(places)].sort() }];
    }),
  );
}

/**
 * Lock the profile until the transaction ends, so an operator check cannot land on details that are changing.
 * Anything that adds trades or service areas has to hold this lock too.
 */
export async function lockCheckedDetails(query: typeof sql, tradieId: string): Promise<CheckedDetails | null> {
  const rows = await query<DetailRow>(
    `select id, ${CHECKED_COLUMNS} from tradie_profiles where id = $1 for update`,
    [tradieId],
  );
  // The trades and areas are read after the lock is held, so they include what its last holder saved.
  return (await withScope(query, rows)).get(tradieId) ?? null;
}

export type CheckedDocument = { id: string; kind: string; file_name: string; expiry_date: string | null };

/** Changes whenever the details or the evidence change, so a check can name exactly what the operator looked at. */
export function reviewVersion(details: CheckedDetails, documents: Pick<CheckedDocument, "id">[]): string {
  const byName = ([a]: [string, unknown], [b]: [string, unknown]) => (a < b ? -1 : 1);
  const values = Object.entries({ ...details, other: Object.entries(details.other).sort(byName) }).sort(byName);
  const ids = documents.map((document) => document.id).sort();
  return createHash("sha256").update(JSON.stringify([values, ids])).digest("hex");
}

export type Review = { details: CheckedDetails; documents: CheckedDocument[]; version: string };

/** What the operator reviews, by provider id, in a fixed number of queries however many providers are listed. */
export async function loadReviews(query: typeof sql, tradieIds: string[]): Promise<Record<string, Review>> {
  const rows = await query<DetailRow>(
    `select id, ${CHECKED_COLUMNS} from tradie_profiles where id = any($1::uuid[])`,
    [tradieIds],
  );
  const documents = await query<CheckedDocument & { tradie_id: string }>(
    `select id, tradie_id, kind, file_name, expiry_date::text as expiry_date
     from tradie_documents where tradie_id = any($1::uuid[]) order by created_at desc`,
    [tradieIds],
  );
  return Object.fromEntries(
    [...(await withScope(query, rows))].map(([id, details]) => {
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
  if (!Object.values(stale).includes(true)) return;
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
