import { canReceivePriorityLead } from "./credits";
import { hasLeadCreditPack, hasPaidCreditPack } from "./credit-ledger";
import { sql, sqlOne } from "./db";
import { toLockedClientProfile } from "./public-jobs";
import { coversJobLocation } from "./geo";
import { resolveQuickSearchLocation } from "./home-quick-search";
import { coveredRegions, coveredTrades, limitsForPlan, planLimitedLocationMatch } from "./subscription-plans";
import { getActiveSubscription } from "./subscriptions";
import type {
  ClientProfile,
  Job,
  JobDocument,
  Message,
  Quote,
  Review,
  TradieCard,
  TradiePhoto,
  TradieProfile,
} from "./types";
import { cleanBusinessName, isUuid } from "./validate";
import { sanitizeWorkCaption } from "./work-photos";

const LIVE_REVIEW_FILTER = `
  cu.is_demo = false
  and j.is_sample = false
  and cu.email not ilike '%@ubertradies.example'
`;

const LIVE_PARTY_REVIEW_FILTER = `
  cu.is_demo = false
  and tu.is_demo = false
  and j.is_sample = false
  and cu.email not ilike '%@ubertradies.example'
  and tu.email not ilike '%@ubertradies.example'
`;

const LIVE_RATING_AVG = `coalesce((
  select round(avg(rating)::numeric, 2) from (
    select r.rating
    from reviews r
    join users cu on cu.id = r.customer_id
    join jobs j on j.id = r.job_id
    where r.tradie_id = p.id and ${LIVE_REVIEW_FILTER}
    union all
    select pr.rating
    from job_party_reviews pr
    join users cu on cu.id = pr.customer_id
    join users tu on tu.id = pr.reviewer_user_id
    join jobs j on j.id = pr.job_id
    where pr.tradie_id = p.id
      and pr.reviewer_role = 'customer'
      and pr.published_at is not null
      and ${LIVE_PARTY_REVIEW_FILTER}
  ) live_ratings
), 0)`;

const LIVE_REVIEW_COUNT = `coalesce((
  select count(*)::int from (
    select r.id
    from reviews r
    join users cu on cu.id = r.customer_id
    join jobs j on j.id = r.job_id
    where r.tradie_id = p.id and ${LIVE_REVIEW_FILTER}
    union all
    select pr.id
    from job_party_reviews pr
    join users cu on cu.id = pr.customer_id
    join users tu on tu.id = pr.reviewer_user_id
    join jobs j on j.id = pr.job_id
    where pr.tradie_id = p.id
      and pr.reviewer_role = 'customer'
      and pr.published_at is not null
      and ${LIVE_PARTY_REVIEW_FILTER}
  ) live_reviews
), 0)`;

const TRADIE_SELECT = `
  p.id, p.user_id, p.business_name, p.bio, p.hourly_rate_min, p.hourly_rate_max, p.callout_fee,
  p.verification_status, p.availability, ${LIVE_RATING_AVG} as rating_avg, ${LIVE_REVIEW_COUNT} as review_count, p.is_sample, p.listing_status,
  p.abn, p.licence_number,
  p.country, p.languages, p.work_modes, p.rate_currency, p.website_url,
  p.job_alert_channel, p.job_alert_radius_km, p.job_alert_email,
  exists (select 1 from users founder where founder.id = p.user_id and founder.founding_tradie = true) as founding_tradie,
  exists (
    select 1 from credit_purchases cp
    where cp.user_id = p.user_id and cp.pack_id = 'advertise' and cp.status = 'paid'
  ) as advertised,
  (
    select s.plan_id from tradie_subscriptions s
    join users su on su.id = s.user_id
    where s.user_id = p.user_id
      and su.is_demo = false
      and s.status in ('active', 'trialing', 'past_due')
      and s.current_period_end > now()
    order by s.updated_at desc
    limit 1
  ) as subscription_plan,
  case
    when exists (
      select 1 from credit_purchases cp
      where cp.user_id = p.user_id and cp.pack_id = 'advertise' and cp.status = 'paid'
        and cp.paid_at >= now() - interval '12 months'
    ) then 3
    when exists (
      select 1 from tradie_subscriptions s
      join users su on su.id = s.user_id
      where s.user_id = p.user_id and su.is_demo = false
        and s.plan_id = 'business'
        and s.status in ('active', 'trialing', 'past_due')
        and s.current_period_end > now()
    ) then 2
    when exists (
      select 1 from tradie_subscriptions s
      join users su on su.id = s.user_id
      where s.user_id = p.user_id and su.is_demo = false
        and s.plan_id = 'pro'
        and s.status in ('active', 'trialing', 'past_due')
        and s.current_period_end > now()
    ) then 1
    else 0
  end as placement_rank,
  coalesce(array_agg(distinct t.trade_slug) filter (where t.trade_slug is not null), '{}') as trades,
  coalesce(array_agg(distinct a.region) filter (where a.region is not null), '{}') as regions,
  coalesce(array_agg(distinct a.suburb) filter (where a.suburb is not null), '{}') as suburbs,
  (
    select ph.id::text from tradie_photos ph
    where ph.tradie_id = p.id
      and coalesce(ph.photo_role, 'gallery') = 'gallery'
    order by ph.created_at asc
    limit 1
  ) as cover_photo_id
`;

function asStringArray(value: unknown): string[] {
  if (Array.isArray(value)) return value.filter((v): v is string => typeof v === "string");
  return [];
}

const PUBLIC_LIVE_TRADIE = `
  p.is_sample = false
  and exists (
    select 1 from users live_user
    where live_user.id = p.user_id
      and live_user.is_demo = false
      and live_user.email not ilike '%@ubertradies.example'
  )
`;

/* Internal check profiles are not flagged as samples, so public lists leave them out by name. */
export const NOT_A_TEST_PROFILE = `(
  p.business_name not ilike '%browser plumbing%'
  and p.business_name not ilike '%durable plumbing%'
  and p.business_name not ilike '%flow plumbing%'
  and p.business_name not ilike '%launch check%'
  and p.business_name not ilike '%public check%'
  and p.business_name not ilike '%status check%'
  and p.business_name not ilike '%worldwide check%'
)`;

const PUBLIC_LIVE_JOB = `
  j.is_sample = false
  and u.is_demo = false
  and u.email not ilike '%@ubertradies.example'
`;

function advertisingActiveSql(userIdExpr: string): string {
  return `exists (
    select 1 from credit_purchases cp
    where cp.user_id = ${userIdExpr}
      and cp.pack_id = 'advertise'
      and cp.status = 'paid'
      and cp.paid_at >= now() - interval '12 months'
  )`;
}

function activePlanSql(userIdExpr: string): string {
  return `(
    select s.plan_id from tradie_subscriptions s
    join users su on su.id = s.user_id
    where s.user_id = ${userIdExpr}
      and su.is_demo = false
      and s.status in ('active', 'trialing', 'past_due')
      and s.current_period_end > now()
    order by s.updated_at desc
    limit 1
  )`;
}

function maxTradesSql(userIdExpr: string): string {
  return `case
    when ${advertisingActiveSql(userIdExpr)} then 999
    when ${activePlanSql(userIdExpr)} = 'starter' then 1
    when ${activePlanSql(userIdExpr)} = 'pro' then 2
    when ${activePlanSql(userIdExpr)} = 'business' then 5
    else 999
  end`;
}

function maxRegionsSql(userIdExpr: string): string {
  return `case
    when ${advertisingActiveSql(userIdExpr)} then 999
    when ${activePlanSql(userIdExpr)} = 'starter' then 1
    when ${activePlanSql(userIdExpr)} = 'pro' then 3
    when ${activePlanSql(userIdExpr)} = 'business' then 8
    else 999
  end`;
}

function coveredTradeSql(tradieIdExpr: string, userIdExpr: string, tradeSlugExpr: string): string {
  return `${tradeSlugExpr} in (
    select covered_trade.trade_slug
    from tradie_trades covered_trade
    where covered_trade.tradie_id = ${tradieIdExpr}
    order by covered_trade.trade_slug
    limit (${maxTradesSql(userIdExpr)})
  )`;
}

function coveredRegionSql(tradieIdExpr: string, userIdExpr: string, regionExpr: string): string {
  return `${regionExpr} in (
    select covered_region.region
    from (
      select distinct aa_cov.region
      from tradie_service_areas aa_cov
      where aa_cov.tradie_id = ${tradieIdExpr}
      order by aa_cov.region
      limit (${maxRegionsSql(userIdExpr)})
    ) covered_region
  )`;
}

function listingLimitsForCard(row: TradieCard) {
  if (row.placement_rank === 3) return limitsForPlan(null, true);
  return limitsForPlan(row.subscription_plan ?? null, false);
}

function mapTradie(row: TradieCard, clampToPlan = true): TradieCard {
  const limits = listingLimitsForCard(row);
  const trades = asStringArray(row.trades).slice().sort();
  const regions = asStringArray(row.regions).slice().sort();
  return {
    ...row,
    business_name: cleanBusinessName(row.business_name, 80) || "Provider",
    trades: clampToPlan ? coveredTrades(trades, limits) : trades,
    regions: clampToPlan ? coveredRegions(regions, limits) : regions,
    suburbs: asStringArray(row.suburbs),
    languages: asStringArray(row.languages),
    work_modes: asStringArray(row.work_modes),
  };
}

/** Every trade, region and country with at least one public provider. Not capped, unlike listTradies. */
export async function listDirectoryCoverage(): Promise<{
  trades: Set<string>;
  regions: Set<string>;
  countries: Set<string>;
}> {
  const live = `p.listing_status = 'active' and ${PUBLIC_LIVE_TRADIE} and ${NOT_A_TEST_PROFILE}`;
  const coveredRegion = coveredRegionSql("p.id", "p.user_id", "aa.region");
  const rows = await sql<{ kind: string; value: string | null }>(
    `select 'trade' as kind, tt.trade_slug as value
     from tradie_profiles p join tradie_trades tt on tt.tradie_id = p.id
     where ${live} and ${coveredTradeSql("p.id", "p.user_id", "tt.trade_slug")}
     union
     select 'region', aa.region
     from tradie_profiles p join tradie_service_areas aa on aa.tradie_id = p.id
     where ${live} and ${coveredRegion}
     union
     select 'country', aa.country
     from tradie_profiles p join tradie_service_areas aa on aa.tradie_id = p.id
     where ${live} and ${coveredRegion}
     union
     select 'country', p.country from tradie_profiles p where ${live}`,
  );
  const values = (kind: string) =>
    new Set(rows.flatMap((row) => (row.kind === kind && row.value ? [row.value] : [])));
  return { trades: values("trade"), regions: values("region"), countries: values("country") };
}

export async function listTradies(filters: {
  trade?: string;
  trades?: string[];
  region?: string;
  regions?: string[];
  country?: string;
  language?: string;
  workMode?: string;
  availability?: string;
  minRating?: number;
  q?: string;
  suburb?: string;
  includeHidden?: boolean;
}): Promise<TradieCard[]> {
  const clauses = ["1=1"];
  const params: unknown[] = [];
  if (!filters.includeHidden) {
    clauses.push("p.listing_status = 'active'");
    clauses.push(PUBLIC_LIVE_TRADIE);
    clauses.push(NOT_A_TEST_PROFILE);
  }
  if (filters.trade) {
    params.push(filters.trade);
    clauses.push(
      `exists (
        select 1 from tradie_trades tt
        where tt.tradie_id = p.id
          and tt.trade_slug = $${params.length}
          and ${coveredTradeSql("p.id", "p.user_id", "tt.trade_slug")}
      )`,
    );
  } else if (filters.trades && filters.trades.length > 0) {
    const placeholders = filters.trades.map((trade) => {
      params.push(trade);
      return `$${params.length}`;
    });
    clauses.push(
      `exists (
        select 1 from tradie_trades tt
        where tt.tradie_id = p.id
          and tt.trade_slug in (${placeholders.join(", ")})
          and ${coveredTradeSql("p.id", "p.user_id", "tt.trade_slug")}
      )`,
    );
  }
  if (filters.region) {
    params.push(filters.region);
    clauses.push(
      `exists (
        select 1 from tradie_service_areas aa
        where aa.tradie_id = p.id
          and (aa.region = $${params.length} or aa.country = $${params.length})
          and ${coveredRegionSql("p.id", "p.user_id", "aa.region")}
      )`,
    );
  } else if (filters.regions && filters.regions.length > 0) {
    const placeholders = filters.regions.map((region) => {
      params.push(region);
      return `$${params.length}`;
    });
    clauses.push(
      `exists (
        select 1 from tradie_service_areas aa
        where aa.tradie_id = p.id
          and aa.region in (${placeholders.join(", ")})
          and ${coveredRegionSql("p.id", "p.user_id", "aa.region")}
      )`,
    );
  }
  if (filters.country) {
    params.push(filters.country);
    clauses.push(`(
      p.country = $${params.length}
      or exists (
        select 1 from tradie_service_areas aa
        where aa.tradie_id = p.id
          and (aa.country = $${params.length} or aa.region = $${params.length})
          and ${coveredRegionSql("p.id", "p.user_id", "aa.region")}
      )
      or exists (
        select 1 from tradie_service_areas aa
        where aa.tradie_id = p.id
          and aa.region in ('Remote', 'Cross-Border', 'International', 'Worldwide')
          and ${coveredRegionSql("p.id", "p.user_id", "aa.region")}
      )
    )`);
  }
  if (filters.language) {
    params.push(filters.language);
    clauses.push(`$${params.length} = any(p.languages)`);
  }
  if (filters.workMode) {
    params.push(filters.workMode);
    clauses.push(`(
      $${params.length} = any(p.work_modes)
      or exists (
        select 1 from tradie_service_areas aa
        where aa.tradie_id = p.id
          and aa.work_mode = $${params.length}
          and ${coveredRegionSql("p.id", "p.user_id", "aa.region")}
      )
    )`);
  }
  if (filters.availability) {
    params.push(filters.availability);
    clauses.push(`p.availability = $${params.length}`);
  }
  if (filters.minRating && filters.minRating > 0) {
    params.push(filters.minRating);
    clauses.push(`${LIVE_RATING_AVG} >= $${params.length}`);
  }
  if (filters.suburb) {
    const resolvedLocation = resolveQuickSearchLocation(filters.suburb);
    const suburbNeedle = resolvedLocation.suburb || filters.suburb;
    params.push(`%${suburbNeedle}%`);
    const suburbParam = params.length;
    if (resolvedLocation.region) {
      params.push(resolvedLocation.region);
      clauses.push(`(
        exists (
          select 1 from tradie_service_areas aa
          where aa.tradie_id = p.id
            and (
              aa.suburb ilike $${suburbParam}
              or aa.region ilike $${suburbParam}
              or aa.region = $${params.length}
            )
            and ${coveredRegionSql("p.id", "p.user_id", "aa.region")}
        )
      )`);
    } else {
      clauses.push(`(
        exists (
          select 1 from tradie_service_areas aa
          where aa.tradie_id = p.id
            and (aa.suburb ilike $${suburbParam} or aa.region ilike $${suburbParam})
            and ${coveredRegionSql("p.id", "p.user_id", "aa.region")}
        )
      )`);
    }
  }
  if (filters.q) {
    params.push(`%${filters.q}%`);
    clauses.push(`(
      p.business_name ilike $${params.length}
      or p.bio ilike $${params.length}
      or exists (
        select 1 from tradie_service_areas aa
        where aa.tradie_id = p.id
          and (aa.suburb ilike $${params.length} or aa.region ilike $${params.length})
          and ${coveredRegionSql("p.id", "p.user_id", "aa.region")}
      )
      or exists (
        select 1 from tradie_trades tt
        where tt.tradie_id = p.id
          and tt.trade_slug ilike $${params.length}
          and ${coveredTradeSql("p.id", "p.user_id", "tt.trade_slug")}
      )
    )`);
  }

  const rows = await sql<TradieCard>(
    `select ${TRADIE_SELECT}
     from tradie_profiles p
     left join tradie_trades t on t.tradie_id = p.id
     left join tradie_service_areas a on a.tradie_id = p.id
     where ${clauses.join(" and ")}
     group by p.id
     order by placement_rank desc, advertised desc, rating_avg desc, review_count desc, p.business_name asc
     limit 200`,
    params,
  );
  return rows.map((row) => mapTradie(row));
}

export async function getTradieById(
  id: string,
  includeHidden = false,
  includePrivate = false,
): Promise<TradieProfile | null> {
  if (!isUuid(id)) return null;
  const row = await sqlOne<TradieProfile>(
    `select ${TRADIE_SELECT},
            p.licence_type, p.insurance_provider, p.insurance_policy,
            p.insurance_expiry::text as insurance_expiry, p.public_liability_insurer, p.public_liability_policy,
            p.public_liability_expiry::text as public_liability_expiry, p.hbcf_provider, p.hbcf_policy,
            p.qualification_name, p.qualification_number, p.qualification_institution,
            p.professional_indemnity_insurer, p.professional_indemnity_policy, p.legal_name,
            p.registration_body, p.registration_number, p.registration_profession,
            p.registration_expiry::text as registration_expiry, p.medicare_provider_number,
            p.ndis_screening_number, p.ndis_screening_expiry::text as ndis_screening_expiry,
            p.wwcc_number, p.wwcc_expiry::text as wwcc_expiry, p.police_check_reference,
            p.white_card_number, p.arc_licence_number, p.practising_certificate_number, p.tpb_registration_number,
            p.afsl_number, p.credit_licence_number, p.rto_number, p.trainer_credential_name,
            p.trainer_credential_number, p.training_scope, p.food_registration_number,
            p.workers_comp_insurer, p.workers_comp_policy, p.compliance_notes,
            p.logo_url, p.quote_form_mode, p.own_quote_form_url,
            ${includePrivate ? "p.lead_delivery_channel" : "'email'"} as lead_delivery_channel,
            u.name as owner_name, ${includePrivate ? "u.email" : "''"} as owner_email
     from tradie_profiles p
     join users u on u.id = p.user_id
     left join tradie_trades t on t.tradie_id = p.id
     left join tradie_service_areas a on a.tradie_id = p.id
     where p.id = $1 ${
       includeHidden
         ? ""
         : `and p.listing_status = 'active'
            and p.is_sample = false
            and u.is_demo = false
            and u.email not ilike '%@ubertradies.example'`
     }
     group by p.id, u.name, u.email`,
    [id],
  );
  if (!row) return null;
  const mapped = { ...mapTradie(row, false), ...row } as TradieProfile;
  if (includePrivate) return mapped;
  const limits = listingLimitsForCard(mapped);
  mapped.trades = coveredTrades(asStringArray(mapped.trades).slice().sort(), limits);
  mapped.regions = coveredRegions(asStringArray(mapped.regions).slice().sort(), limits);
  return mapped;
}

export async function listTradiePhotos(tradieId: string): Promise<TradiePhoto[]> {
  if (!isUuid(tradieId)) return [];
  const rows = await sql<TradiePhoto>(
    `select id, tradie_id, caption, content_type, created_at::text as created_at
     from tradie_photos
     where tradie_id = $1
       and coalesce(photo_role, 'gallery') = 'gallery'
     order by created_at asc`,
    [tradieId],
  );
  return rows.map((row) => ({ ...row, caption: sanitizeWorkCaption(row.caption) }));
}

export async function getTradiePhotoFile(
  photoId: string,
): Promise<{ content_type: string; image_bytes: Uint8Array; listing_status: string } | null> {
  if (!isUuid(photoId)) return null;
  const row = await sqlOne<{
    content_type: string;
    image_bytes: Uint8Array | Buffer;
    listing_status: string;
    is_sample: boolean;
  }>(
    `select ph.content_type, ph.image_bytes, p.listing_status, p.is_sample
     from tradie_photos ph
     join tradie_profiles p on p.id = ph.tradie_id
     join users u on u.id = p.user_id
     left join tradie_work_pairs wp on wp.id = ph.pair_id
     where ph.id = $1
       and p.is_sample = false
       and u.is_demo = false
       and u.email not ilike '%@ubertradies.example'
       and (ph.pair_id is null or wp.moderation_status = 'approved')`,
    [photoId],
  );
  if (!row) return null;
  const bytes = row.image_bytes instanceof Uint8Array ? row.image_bytes : new Uint8Array(row.image_bytes);
  return { content_type: row.content_type, image_bytes: bytes, listing_status: row.listing_status };
}

export async function countTradiePhotos(tradieId: string): Promise<number> {
  if (!isUuid(tradieId)) return 0;
  const row = await sqlOne<{ n: string }>(
    "select count(*)::text as n from tradie_photos where tradie_id = $1 and coalesce(photo_role, 'gallery') = 'gallery'",
    [tradieId],
  );
  return Number(row?.n ?? 0);
}

export async function countAllTradiePhotos(tradieId: string): Promise<number> {
  if (!isUuid(tradieId)) return 0;
  const row = await sqlOne<{ n: string }>("select count(*)::text as n from tradie_photos where tradie_id = $1", [tradieId]);
  return Number(row?.n ?? 0);
}

export async function getTradieByUserId(userId: string): Promise<TradieProfile | null> {
  if (!isUuid(userId)) return null;
  const row = await sqlOne<{ id: string }>("select id from tradie_profiles where user_id = $1", [userId]);
  if (!row) return null;
  return getTradieById(row.id, true, true);
}

export async function getJob(id: string): Promise<Job | null> {
  if (!isUuid(id)) return null;
  return sqlOne<Job>(
    `select j.*, u.name as customer_name, u.email as customer_email, u.phone as customer_phone,
            (select count(*)::int from quotes q where q.job_id = j.id) as quote_count
     from jobs j
     join users u on u.id = j.customer_id
     where j.id = $1`,
    [id],
  );
}

export async function listDemoTradies(): Promise<TradieCard[]> {
  const rows = await sql<TradieCard>(
    `select ${TRADIE_SELECT}
     from tradie_profiles p
     join users u on u.id = p.user_id
     left join tradie_trades t on t.tradie_id = p.id
     left join tradie_service_areas a on a.tradie_id = p.id
     where p.is_sample = true
        or u.is_demo = true
        or u.email ilike '%@ubertradies.example'
     group by p.id
     order by p.business_name asc`,
  );
  return rows.map((row) => mapTradie(row));
}

export async function listDemoSampleJobs(): Promise<Job[]> {
  return sql<Job>(
    `select j.*, u.name as customer_name,
            (select count(*)::int from quotes q where q.job_id = j.id) as quote_count
     from jobs j
     join users u on u.id = j.customer_id
     where j.is_sample = true
       and u.is_demo = true
     order by j.updated_at desc`,
  );
}

export async function jobCustomerIsDemo(jobId: string): Promise<boolean> {
  if (!isUuid(jobId)) return false;
  const row = await sqlOne<{ is_demo: boolean }>(
    `select u.is_demo
     from jobs j
     join users u on u.id = j.customer_id
     where j.id = $1`,
    [jobId],
  );
  return Boolean(row?.is_demo);
}

export async function listJobsForCustomer(customerId: string): Promise<Job[]> {
  return sql<Job>(
    `select j.*, (select count(*)::int from quotes q where q.job_id = j.id) as quote_count
     from jobs j where j.customer_id = $1
     order by j.updated_at desc`,
    [customerId],
  );
}

export async function listOpenJobs(filters: {
  trade?: string;
  region?: string;
  country?: string;
  matchingTradieId?: string;
  holdsLeadCreditPack?: boolean;
}): Promise<Job[]> {
  const clauses = ["j.status in ('Open', 'Quoted')", PUBLIC_LIVE_JOB];
  const params: unknown[] = [];
  if (filters.matchingTradieId && filters.holdsLeadCreditPack === false) {
    clauses.push(`j.created_at <= now() - interval '30 minutes'`);
  }
  if (filters.trade) {
    params.push(filters.trade);
    clauses.push(`j.trade_slug = $${params.length}`);
  }
  if (filters.region) {
    params.push(filters.region);
    clauses.push(`j.region = $${params.length}`);
  }
  if (filters.country) {
    params.push(filters.country);
    clauses.push(`(j.country = $${params.length} or j.region = $${params.length})`);
  }
  if (filters.matchingTradieId) {
    params.push(filters.matchingTradieId);
    const tradieParam = params.length;
    const tradieUserSql = `(select user_id from tradie_profiles where id = $${tradieParam})`;
    clauses.push(
      `exists (
        select 1 from tradie_trades tt
        where tt.tradie_id = $${tradieParam}
          and tt.trade_slug = j.trade_slug
          and ${coveredTradeSql(`$${tradieParam}`, tradieUserSql, "tt.trade_slug")}
      )`,
    );
    clauses.push(`(
      exists (
        select 1 from tradie_service_areas aa
        where aa.tradie_id = $${tradieParam}
          and (
            aa.region = j.region
            or (coalesce(j.country, '') <> '' and (aa.country = j.country or aa.region = j.country))
            or aa.region in ('Remote', 'Cross-Border', 'International', 'Worldwide')
            or aa.country in ('Remote', 'Cross-Border', 'International', 'Worldwide')
          )
          and ${coveredRegionSql(`$${tradieParam}`, tradieUserSql, "aa.region")}
      )
      or (
        (
          ${advertisingActiveSql(tradieUserSql)}
          or ${activePlanSql(tradieUserSql)} is null
        )
        and exists (
          select 1 from tradie_profiles mp
          where mp.id = $${tradieParam}
            and coalesce(j.country, '') <> ''
            and mp.country = j.country
        )
      )
      or (
        (j.region in ('Remote', 'Cross-Border', 'International', 'Worldwide')
          or j.country in ('Remote', 'Cross-Border', 'International', 'Worldwide'))
        and exists (
          select 1 from tradie_service_areas aa
          where aa.tradie_id = $${tradieParam}
            and (aa.region in ('Remote', 'Cross-Border', 'International', 'Worldwide')
              or aa.country in ('Remote', 'Cross-Border', 'International', 'Worldwide')
              or aa.region = j.region)
            and ${coveredRegionSql(`$${tradieParam}`, tradieUserSql, "aa.region")}
        )
      )
    )`);
  }
  return sql<Job>(
    `select j.*, u.name as customer_name,
            (select count(*)::int from quotes q where q.job_id = j.id) as quote_count
     from jobs j
     join users u on u.id = j.customer_id
     where ${clauses.join(" and ")}
     order by case j.urgency when 'urgent' then 0 when 'this_week' then 1 else 2 end, j.created_at desc
     limit 80`,
    params,
  );
}

export async function listJobsForTradie(tradieProfileId: string): Promise<Job[]> {
  return sql<Job>(
    `select distinct j.*, u.name as customer_name,
            null::int as quote_count
     from jobs j
     join users u on u.id = j.customer_id
     left join quotes q on q.job_id = j.id and q.tradie_id = $1
     where q.id is not null
        or j.booked_quote_id in (select id from quotes where tradie_id = $1)
     order by j.updated_at desc`,
    [tradieProfileId],
  );
}


export async function listQuotesForJob(jobId: string): Promise<Quote[]> {
  const rows = await sql<Quote>(
    `select q.*, q.available_on::text as available_on, p.business_name, p.verification_status, ${LIVE_RATING_AVG} as rating_avg, p.user_id as tradie_user_id,
            p.abn, p.licence_type, p.licence_number, p.public_liability_insurer, p.public_liability_policy,
            p.hbcf_provider, p.hbcf_policy, p.qualification_name, p.qualification_number, p.qualification_institution,
            p.professional_indemnity_insurer, p.professional_indemnity_policy, p.legal_name,
            p.registration_body, p.registration_number, p.registration_profession, p.medicare_provider_number,
            p.ndis_screening_number, p.wwcc_number, p.police_check_reference,
            p.white_card_number, p.arc_licence_number, p.practising_certificate_number, p.tpb_registration_number,
            p.afsl_number, p.credit_licence_number, p.rto_number, p.trainer_credential_name,
            p.trainer_credential_number, p.training_scope, p.food_registration_number,
            p.workers_comp_insurer, p.workers_comp_policy, p.website_url, p.logo_url,
            u.email as contact_email, u.phone as contact_phone,
            exists (
              select 1 from credit_purchases cp
              where cp.user_id = p.user_id
                and cp.status = 'paid'
                and (
                  (cp.pack_id = 'advertise' and cp.paid_at >= now() - interval '12 months')
                  or (cp.pack_id in ('yearly-lite', 'yearly-starter', 'yearly-advanced', 'yearly-premium', 'yearly-platinum')
                      and cp.paid_at >= now() - interval '12 months')
                  or (cp.pack_id in ('monthly-lite', 'monthly-starter', 'monthly-advanced', 'monthly-premium', 'monthly-platinum')
                      and cp.paid_at >= now() - interval '31 days')
                )
            ) as lead_pack_priority
     from quotes q
     join tradie_profiles p on p.id = q.tradie_id
     join users u on u.id = p.user_id
     where q.job_id = $1
     order by lead_pack_priority desc, q.price asc, q.created_at asc`,
    [jobId],
  );
  return rows.map((row) => ({
    ...row,
    line_items: Array.isArray(row.line_items) ? row.line_items : [],
    stage_payments: Array.isArray(row.stage_payments) ? row.stage_payments : [],
  }));
}

export async function listDocumentsForJob(jobId: string): Promise<JobDocument[]> {
  const rows = await sql<JobDocument>(
    `select d.*, p.business_name, p.logo_url
     from job_documents d
     join tradie_profiles p on p.id = d.tradie_id
     where d.job_id = $1
     order by d.created_at desc`,
    [jobId],
  );
  return rows.map((row) => ({
    ...row,
    stages: Array.isArray(row.stages) ? row.stages : [],
    details: row.details && typeof row.details === "object" ? row.details : {},
  }));
}

export async function listMessages(jobId: string, tradieUserId: string): Promise<Message[]> {
  return sql<Message>(
    `select m.*, u.name as sender_name
     from messages m
     join users u on u.id = m.sender_id
     where m.job_id = $1 and m.tradie_user_id = $2
     order by m.created_at asc
     limit 200`,
    [jobId, tradieUserId],
  );
}

export async function getReviewForJob(jobId: string): Promise<Review | null> {
  return sqlOne<Review>(
    `select r.*, u.name as customer_name from reviews r join users u on u.id = r.customer_id where r.job_id = $1`,
    [jobId],
  );
}

export async function listReviewsForTradie(tradieId: string): Promise<Review[]> {
  return sql<Review>(
    `select * from (
       select r.id, r.job_id, r.customer_id, r.tradie_id, r.rating, r.comment, r.created_at, u.name as customer_name
       from reviews r
       join users u on u.id = r.customer_id
       join jobs j on j.id = r.job_id
       where r.tradie_id = $1
         and u.is_demo = false
         and j.is_sample = false
         and u.email not ilike '%@ubertradies.example'
       union all
       select pr.id, pr.job_id, pr.customer_id, pr.tradie_id, pr.rating, pr.comment, pr.created_at, cu.name as customer_name
       from job_party_reviews pr
       join users cu on cu.id = pr.customer_id
       join users tu on tu.id = pr.reviewer_user_id
       join jobs j on j.id = pr.job_id
       where pr.tradie_id = $1
         and pr.reviewer_role = 'customer'
         and pr.published_at is not null
         and cu.is_demo = false
         and tu.is_demo = false
         and j.is_sample = false
         and cu.email not ilike '%@ubertradies.example'
         and tu.email not ilike '%@ubertradies.example'
     ) live_reviews
     order by created_at desc
     limit 20`,
    [tradieId],
  );
}

export async function tradieCountsByRegion(): Promise<{ region: string; n: number }[]> {
  const rows = await sql<{ region: string; n: string }>(
    `select a.region, count(distinct p.id)::text as n
     from tradie_service_areas a
     join tradie_profiles p on p.id = a.tradie_id
     where p.listing_status = 'active'
       and p.is_sample = false
       and exists (
         select 1 from users live_user
         where live_user.id = p.user_id
           and live_user.is_demo = false
           and live_user.email not ilike '%@ubertradies.example'
       )
     group by a.region
     order by count(distinct p.id) desc, a.region`,
  );
  return rows.map((row) => ({ region: row.region, n: Number(row.n) }));
}

export type MarketplaceActivityCounts = {
  tradies: number;
  openJobs: number;
  activeQuotes: number;
  bookings: number;
};

export type MarketplaceCounts = MarketplaceActivityCounts & {
  live: MarketplaceActivityCounts;
  sample: MarketplaceActivityCounts;
};

export type MarketplaceOutcomeCounts = {
  registeredCustomers: number;
  registeredTradies: number;
  jobsPosted: number;
  completedJobs: number;
  completionRate: number;
  completedProfiles: number;
  quotesSubmitted: number;
  successfulConnections: number;
  customerToJobRate: number;
  tradieToQuoteRate: number;
  jobToConnectionRate: number;
  foundingTradies: number;
};

export type WeeklyMarketplaceMetrics = {
  newCustomers: number;
  newTradies: number;
  genuineJobs: number;
  successfulConnections: number;
};

export async function weeklyMarketplaceMetrics(): Promise<WeeklyMarketplaceMetrics> {
  const liveUser = `u.is_demo = false and u.email not ilike '%@ubertradies.example'`;
  const [customers, tradies, jobs, connections] = await Promise.all([
    sqlOne<{ n: string }>(
      `select count(*)::text as n from users u
       where u.role = 'customer' and u.created_at >= now() - interval '7 days' and ${liveUser}`,
    ),
    sqlOne<{ n: string }>(
      `select count(*)::text as n from users u
       where u.role = 'tradie' and u.created_at >= now() - interval '7 days' and ${liveUser}`,
    ),
    sqlOne<{ n: string }>(
      `select count(*)::text as n from jobs j
       join users u on u.id = j.customer_id
       where j.is_sample = false and j.created_at >= now() - interval '7 days' and ${liveUser}`,
    ),
    sqlOne<{ n: string }>(
      `select count(*)::text as n from quotes q
       join jobs j on j.id = q.job_id
       join users u on u.id = j.customer_id
       where q.status = 'accepted' and q.is_sample = false and j.is_sample = false
         and j.booked_quote_id = q.id
         and q.accepted_at >= now() - interval '7 days' and ${liveUser}`,
    ),
  ]);
  return {
    newCustomers: Number(customers?.n ?? 0),
    newTradies: Number(tradies?.n ?? 0),
    genuineJobs: Number(jobs?.n ?? 0),
    successfulConnections: Number(connections?.n ?? 0),
  };
}

export async function marketplaceOutcomeCounts(): Promise<MarketplaceOutcomeCounts> {
  const liveUser = `u.is_demo = false and u.email not ilike '%@ubertradies.example'`;
  const [customers, tradies, jobs, completed] = await Promise.all([
    sqlOne<{ n: string }>(`select count(*)::text as n from users u where u.role = 'customer' and ${liveUser}`),
    sqlOne<{ n: string }>(`select count(*)::text as n from users u where u.role = 'tradie' and ${liveUser}`),
    sqlOne<{ n: string }>(
      `select count(*)::text as n from jobs j
       join users u on u.id = j.customer_id
       where j.is_sample = false and ${liveUser}`,
    ),
    sqlOne<{ n: string }>(
      `select count(*)::text as n from jobs j
       join users u on u.id = j.customer_id
       where j.is_sample = false and j.status = 'Completed'
         and (j.completion_confirmed_at is not null or j.completion_auto_at is not null)
         and ${liveUser}`,
    ),
  ]);
  const jobsPosted = Number(jobs?.n ?? 0);
  const completedJobs = Number(completed?.n ?? 0);
  const [profiles, quotes, connections, founders] = await Promise.all([
    sqlOne<{ n: string }>(
      `select count(*)::text as n
       from tradie_profiles p
       join users u on u.id = p.user_id
       where p.is_sample = false
         and p.listing_status = 'active'
         and p.business_name <> ''
         and exists (select 1 from tradie_trades t where t.tradie_id = p.id)
         and exists (select 1 from tradie_service_areas a where a.tradie_id = p.id)
         and ${liveUser}`,
    ),
    sqlOne<{ n: string }>(
      `select count(*)::text as n
       from quotes q
       join jobs j on j.id = q.job_id
       join users u on u.id = j.customer_id
       where q.is_sample = false and j.is_sample = false and ${liveUser}`,
    ),
    sqlOne<{ n: string }>(
      `select count(*)::text as n
       from jobs j
       join users u on u.id = j.customer_id
       where j.is_sample = false
         and j.status in ('Booked', 'In Progress', 'Completed')
         and ${liveUser}`,
    ),
    sqlOne<{ n: string }>(
      `select count(*)::text as n from users u where u.founding_tradie = true and ${liveUser}`,
    ),
  ]);
  const registeredCustomers = Number(customers?.n ?? 0);
  const registeredTradies = Number(tradies?.n ?? 0);
  const quotesSubmitted = Number(quotes?.n ?? 0);
  const successfulConnections = Number(connections?.n ?? 0);
  return {
    registeredCustomers,
    registeredTradies,
    jobsPosted,
    completedJobs,
    completionRate: jobsPosted ? Math.round((completedJobs / jobsPosted) * 1000) / 10 : 0,
    completedProfiles: Number(profiles?.n ?? 0),
    quotesSubmitted,
    successfulConnections,
    customerToJobRate: registeredCustomers ? Math.round((jobsPosted / registeredCustomers) * 1000) / 10 : 0,
    tradieToQuoteRate: registeredTradies ? Math.round((quotesSubmitted / registeredTradies) * 1000) / 10 : 0,
    jobToConnectionRate: jobsPosted ? Math.round((successfulConnections / jobsPosted) * 1000) / 10 : 0,
    foundingTradies: Number(founders?.n ?? 0),
  };
}

async function activityCounts(sample: boolean): Promise<MarketplaceActivityCounts> {
  const liveTradie = sample
    ? "p.is_sample = true"
    : `p.is_sample = false
       and exists (
         select 1 from users live_user
         where live_user.id = p.user_id
           and live_user.is_demo = false
           and live_user.email not ilike '%@ubertradies.example'
       )`;
  const liveJob = sample
    ? "j.is_sample = true"
    : `j.is_sample = false
       and exists (
         select 1 from users live_user
         where live_user.id = j.customer_id
           and live_user.is_demo = false
           and live_user.email not ilike '%@ubertradies.example'
       )`;
  const liveQuote = sample
    ? "q.is_sample = true"
    : `q.is_sample = false
       and exists (
         select 1 from jobs live_job
         join users live_user on live_user.id = live_job.customer_id
         where live_job.id = q.job_id
           and live_job.is_sample = false
           and live_user.is_demo = false
           and live_user.email not ilike '%@ubertradies.example'
       )`;
  const [tradies, jobs, quotes, bookings] = await Promise.all([
    sqlOne<{ n: string }>(
      `select count(*)::text as n from tradie_profiles p where p.listing_status = 'active' and ${liveTradie}`,
    ),
    sqlOne<{ n: string }>(`select count(*)::text as n from jobs j where j.status in ('Open','Quoted') and ${liveJob}`),
    sqlOne<{ n: string }>(`select count(*)::text as n from quotes q where q.status = 'submitted' and ${liveQuote}`),
    sqlOne<{ n: string }>(
      `select count(*)::text as n from jobs j where j.status in ('Booked','In Progress') and ${liveJob}`,
    ),
  ]);
  return {
    tradies: Number(tradies?.n ?? 0),
    openJobs: Number(jobs?.n ?? 0),
    activeQuotes: Number(quotes?.n ?? 0),
    bookings: Number(bookings?.n ?? 0),
  };
}

export async function marketplaceCounts(): Promise<MarketplaceCounts> {
  const [live, sample] = await Promise.all([activityCounts(false), activityCounts(true)]);
  return {
    ...live,
    live,
    sample,
  };
}

export async function tradieMatchesJob(tradieProfileId: string, job: Job): Promise<boolean> {
  const row = await sqlOne<{
    listing_status: string;
    country: string | null;
    trades: string[] | null;
    regions: string[] | null;
    service_countries: string[] | null;
  }>(
    `select p.listing_status, p.country,
            coalesce(array_agg(distinct t.trade_slug) filter (where t.trade_slug is not null), '{}') as trades,
            coalesce(array_agg(distinct a.region) filter (where a.region is not null), '{}') as regions,
            coalesce(array_agg(distinct a.country) filter (where a.country is not null), '{}') as service_countries
     from tradie_profiles p
     left join tradie_trades t on t.tradie_id = p.id
     left join tradie_service_areas a on a.tradie_id = p.id
     where p.id = $1
     group by p.id`,
    [tradieProfileId],
  );
  if (!row || row.listing_status !== "active") return false;
  const sample = await sqlOne<{ is_sample: boolean; is_demo: boolean; email: string }>(
    `select p.is_sample, u.is_demo, u.email
     from tradie_profiles p
     join users u on u.id = p.user_id
     where p.id = $1`,
    [tradieProfileId],
  );
  if (!sample || sample.is_sample || sample.is_demo || sample.email.toLowerCase().endsWith("@ubertradies.example")) {
    return false;
  }
  const owner = await sqlOne<{ user_id: string }>(`select user_id from tradie_profiles where id = $1`, [tradieProfileId]);
  const active = owner ? await getActiveSubscription(owner.user_id) : null;
  const limits = limitsForPlan(active?.plan_id ?? null);
  const trades = coveredTrades((Array.isArray(row.trades) ? row.trades : []).slice().sort(), limits);
  if (!trades.includes(job.trade_slug)) return false;
  const regions = coveredRegions((Array.isArray(row.regions) ? row.regions : []).slice().sort(), limits);
  const limitedMatch = planLimitedLocationMatch(limits, regions, { region: job.region, country: job.country });
  if (limitedMatch != null) return limitedMatch;
  return coversJobLocation(
    {
      country: row.country,
      regions,
      serviceCountries: Array.isArray(row.service_countries) ? row.service_countries : [],
    },
    { region: job.region, country: job.country },
  );
}

export async function getClientProfile(id: string): Promise<ClientProfile | null> {
  if (!isUuid(id)) return null;
  return sqlOne<ClientProfile>(
    `select id, name, suburb, region, country, client_type, bio, website_url, is_demo
     from users
     where id = $1 and role = 'customer'
       and is_demo = false
       and email not ilike '%@ubertradies.example'`,
    [id],
  );
}

export async function canViewClient(
  clientId: string,
  viewerId: string,
  role: string,
  tradieProfileId?: string | null,
): Promise<boolean> {
  if (!isUuid(clientId)) return false;
  if (viewerId === clientId || role === "admin") return true;
  if (role !== "tradie" || !tradieProfileId) return false;
  const jobs = await sql<Job>("select * from jobs where customer_id = $1", [clientId]);
  for (const job of jobs) {
    if (await canAccessJob(job, viewerId, role, tradieProfileId)) return true;
  }
  return false;
}

/** The same rule as the job page: a paid pack, an unlocked lead, or a booking with this client. */
export async function clientContactUnlocked(clientId: string, viewerId: string, tradieProfileId: string): Promise<boolean> {
  if (await hasPaidCreditPack(viewerId)) return true;
  const row = await sqlOne<{ id: string }>(
    `select j.id from jobs j
     where j.customer_id = $1
       and (
         exists (select 1 from lead_unlocks l where l.job_id = j.id and l.user_id = $2)
         or exists (select 1 from quotes q where q.id = j.booked_quote_id and q.tradie_id = $3)
       )
     limit 1`,
    [clientId, viewerId, tradieProfileId],
  );
  return Boolean(row);
}

/** The client profile this viewer may read, or null when they may not read it at all. */
export async function getClientProfileFor(
  clientId: string,
  viewer: { id: string; role: string; tradieProfileId?: string | null },
): Promise<ClientProfile | null> {
  if (!(await canViewClient(clientId, viewer.id, viewer.role, viewer.tradieProfileId))) return null;
  const client = await getClientProfile(clientId);
  if (!client || viewer.id === clientId || viewer.role === "admin") return client;
  const unlocked = viewer.tradieProfileId
    ? await clientContactUnlocked(clientId, viewer.id, viewer.tradieProfileId)
    : false;
  return unlocked ? client : toLockedClientProfile(client);
}

export async function canAccessJob(job: Job, userId: string, role: string, tradieProfileId?: string | null): Promise<boolean> {
  if (role === "admin") return true;
  if (job.customer_id === userId) return true;
  if (role === "tradie" && tradieProfileId) {
    const quote = await sqlOne<{ id: string }>("select id from quotes where job_id = $1 and tradie_id = $2", [
      job.id,
      tradieProfileId,
    ]);
    if (quote) {
      const closed = job.status === "Booked" || job.status === "In Progress" || job.status === "Completed";
      if (!closed) return true;
      return job.booked_quote_id === quote.id;
    }
    if ((job.status === "Open" || job.status === "Quoted") && (await tradieMatchesJob(tradieProfileId, job))) {
      return canReceivePriorityLead({
        createdAt: job.created_at,
        isSample: job.is_sample,
        holdsLeadCreditPack: await hasLeadCreditPack(userId),
      });
    }
  }
  return false;
}
