import { canReceivePriorityLead } from "./credits";
import { hasLeadCreditPack } from "./credit-ledger";
import { sql, sqlOne } from "./db";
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
  TradieWorkPair,
  TradieWorkPhoto,
} from "./types";
import { cleanBusinessName, isUuid } from "./validate";

const LIVE_REVIEW_FILTER = `
  cu.is_demo = false
  and j.is_sample = false
  and cu.email not ilike '%@ubertradies.example'
  and r.published_at is not null
  and r.reviewer_role = 'customer'
`;

const LIVE_RATING_AVG = `coalesce((
  select round(avg(r.rating)::numeric, 2)
  from reviews r
  join users cu on cu.id = r.customer_id
  join jobs j on j.id = r.job_id
  where r.tradie_id = p.id and ${LIVE_REVIEW_FILTER}
), 0)`;

const LIVE_REVIEW_COUNT = `coalesce((
  select count(*)::int
  from reviews r
  join users cu on cu.id = r.customer_id
  join jobs j on j.id = r.job_id
  where r.tradie_id = p.id and ${LIVE_REVIEW_FILTER}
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

const PUBLIC_LIVE_JOB = `
  j.is_sample = false
  and u.is_demo = false
  and u.email not ilike '%@ubertradies.example'
`;

function mapTradie(row: TradieCard): TradieCard {
  return {
    ...row,
    business_name: cleanBusinessName(row.business_name, 80) || "Provider",
    trades: asStringArray(row.trades),
    regions: asStringArray(row.regions),
    suburbs: asStringArray(row.suburbs),
    languages: asStringArray(row.languages),
    work_modes: asStringArray(row.work_modes),
  };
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
    clauses.push(`(
      p.business_name not ilike '%browser plumbing%'
      and p.business_name not ilike '%durable plumbing%'
      and p.business_name not ilike '%flow plumbing%'
      and p.business_name not ilike '%launch check%'
      and p.business_name not ilike '%public check%'
      and p.business_name not ilike '%status check%'
      and p.business_name not ilike '%worldwide check%'
    )`);
  }
  if (filters.trade) {
    params.push(filters.trade);
    clauses.push(`exists (select 1 from tradie_trades tt where tt.tradie_id = p.id and tt.trade_slug = $${params.length})`);
  } else if (filters.trades && filters.trades.length > 0) {
    const placeholders = filters.trades.map((trade) => {
      params.push(trade);
      return `$${params.length}`;
    });
    clauses.push(
      `exists (select 1 from tradie_trades tt where tt.tradie_id = p.id and tt.trade_slug in (${placeholders.join(", ")}))`,
    );
  }
  if (filters.region) {
    params.push(filters.region);
    clauses.push(
      `exists (select 1 from tradie_service_areas aa where aa.tradie_id = p.id and (aa.region = $${params.length} or aa.country = $${params.length}))`,
    );
  } else if (filters.regions && filters.regions.length > 0) {
    const placeholders = filters.regions.map((region) => {
      params.push(region);
      return `$${params.length}`;
    });
    clauses.push(
      `exists (select 1 from tradie_service_areas aa where aa.tradie_id = p.id and aa.region in (${placeholders.join(", ")}))`,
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
      )
      or exists (
        select 1 from tradie_service_areas aa
        where aa.tradie_id = p.id
          and aa.region in ('Remote', 'Cross-Border', 'International', 'Worldwide')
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
      or exists (select 1 from tradie_service_areas aa where aa.tradie_id = p.id and aa.work_mode = $${params.length})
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
        )
      )`);
    } else {
      clauses.push(`(
        exists (
          select 1 from tradie_service_areas aa
          where aa.tradie_id = p.id
            and (aa.suburb ilike $${suburbParam} or aa.region ilike $${suburbParam})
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
      )
      or exists (
        select 1 from tradie_trades tt
        where tt.tradie_id = p.id
          and tt.trade_slug ilike $${params.length}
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
  return rows.map(mapTradie);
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
  return row ? ({ ...mapTradie(row), ...row } as TradieProfile) : null;
}

export async function listTradiePhotos(tradieId: string): Promise<TradiePhoto[]> {
  if (!isUuid(tradieId)) return [];
  return sql<TradiePhoto>(
    `select id, tradie_id, caption, content_type, created_at::text as created_at
     from tradie_photos
     where tradie_id = $1
     order by created_at asc`,
    [tradieId],
  );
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
     where ph.id = $1
       and p.is_sample = false
       and u.is_demo = false
       and u.email not ilike '%@ubertradies.example'`,
    [photoId],
  );
  if (!row) return null;
  const bytes = row.image_bytes instanceof Uint8Array ? row.image_bytes : new Uint8Array(row.image_bytes);
  return { content_type: row.content_type, image_bytes: bytes, listing_status: row.listing_status };
}

export async function countTradiePhotos(tradieId: string): Promise<number> {
  if (!isUuid(tradieId)) return 0;
  const row = await sqlOne<{ n: string }>("select count(*)::text as n from tradie_photos where tradie_id = $1", [tradieId]);
  return Number(row?.n ?? 0);
}

export async function listTradieWorkPairs(tradieId: string, approvedOnly = true): Promise<TradieWorkPair[]> {
  if (!isUuid(tradieId)) return [];
  const pairs = await sql<Omit<TradieWorkPair, "photos">>(
    `select id, tradie_id, caption, status, created_at::text as created_at
     from tradie_work_pairs
     where tradie_id = $1
       ${approvedOnly ? "and status = 'approved'" : ""}
     order by created_at desc`,
    [tradieId],
  );
  if (pairs.length === 0) return [];
  const photos = await sql<TradieWorkPhoto>(
    `select id, pair_id, kind, content_type
     from tradie_work_photos
     where pair_id = any($1::uuid[])
     order by kind desc`,
    [pairs.map((pair) => pair.id)],
  );
  return pairs.map((pair) => ({
    ...pair,
    photos: photos.filter((photo) => photo.pair_id === pair.id),
  }));
}

export async function listRecentApprovedWorkPairs(limit = 8): Promise<
  Array<TradieWorkPair & { business_name: string }>
> {
  const pairs = await sql<Omit<TradieWorkPair, "photos"> & { business_name: string }>(
    `select w.id, w.tradie_id, w.caption, w.status, w.created_at::text as created_at, p.business_name
     from tradie_work_pairs w
     join tradie_profiles p on p.id = w.tradie_id
     join users u on u.id = p.user_id
     where w.status = 'approved'
       and p.listing_status = 'active'
       and p.is_sample = false
       and u.is_demo = false
       and u.email not ilike '%@ubertradies.example'
     order by w.created_at desc
     limit $1`,
    [limit],
  );
  if (pairs.length === 0) return [];
  const photos = await sql<TradieWorkPhoto>(
    `select id, pair_id, kind, content_type
     from tradie_work_photos
     where pair_id = any($1::uuid[])`,
    [pairs.map((pair) => pair.id)],
  );
  return pairs.map((pair) => ({
    ...pair,
    photos: photos.filter((photo) => photo.pair_id === pair.id),
  }));
}

export async function getWorkPhotoFile(
  photoId: string,
): Promise<{ content_type: string; image_bytes: Uint8Array; listing_status: string; pair_status: string } | null> {
  if (!isUuid(photoId)) return null;
  const row = await sqlOne<{
    content_type: string;
    image_bytes: Uint8Array | Buffer;
    listing_status: string;
    pair_status: string;
  }>(
    `select ph.content_type, ph.image_bytes, p.listing_status, w.status as pair_status
     from tradie_work_photos ph
     join tradie_work_pairs w on w.id = ph.pair_id
     join tradie_profiles p on p.id = w.tradie_id
     join users u on u.id = p.user_id
     where ph.id = $1
       and p.is_sample = false
       and u.is_demo = false
       and u.email not ilike '%@ubertradies.example'`,
    [photoId],
  );
  if (!row) return null;
  const bytes = row.image_bytes instanceof Uint8Array ? row.image_bytes : new Uint8Array(row.image_bytes);
  return {
    content_type: row.content_type,
    image_bytes: bytes,
    listing_status: row.listing_status,
    pair_status: row.pair_status,
  };
}

export async function countTradieWorkPairs(tradieId: string): Promise<number> {
  if (!isUuid(tradieId)) return 0;
  const row = await sqlOne<{ n: string }>(
    "select count(*)::text as n from tradie_work_pairs where tradie_id = $1",
    [tradieId],
  );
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
  return rows.map(mapTradie);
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
    clauses.push(`exists (select 1 from tradie_trades tt where tt.tradie_id = $${tradieParam} and tt.trade_slug = j.trade_slug)`);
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
      )
      or exists (
        select 1 from tradie_profiles mp
        where mp.id = $${tradieParam}
          and coalesce(j.country, '') <> ''
          and mp.country = j.country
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
    `select r.*, u.name as customer_name
     from reviews r
     join users u on u.id = r.customer_id
     where r.job_id = $1 and r.reviewer_role = 'customer'`,
    [jobId],
  );
}

export async function listReviewsForJob(jobId: string): Promise<Review[]> {
  return sql<Review>(
    `select r.*, u.name as customer_name
     from reviews r
     join users u on u.id = r.customer_id
     where r.job_id = $1
     order by r.created_at asc`,
    [jobId],
  );
}

export async function listReviewsForTradie(tradieId: string): Promise<Review[]> {
  const { publishDueReviewsForTradie } = await import("./review-publish");
  await publishDueReviewsForTradie(tradieId);
  return sql<Review>(
    `select r.*, u.name as customer_name
     from reviews r
     join users u on u.id = r.customer_id
     join jobs j on j.id = r.job_id
     where r.tradie_id = $1
       and r.reviewer_role = 'customer'
       and r.published_at is not null
       and u.is_demo = false
       and j.is_sample = false
       and u.email not ilike '%@ubertradies.example'
     order by r.created_at desc
     limit 20`,
    [tradieId],
  );
}

export async function listPublishedCustomerRatings(customerId: string): Promise<Review[]> {
  if (!isUuid(customerId)) return [];
  const { publishDueReviewsForCustomer } = await import("./review-publish");
  await publishDueReviewsForCustomer(customerId);
  return sql<Review>(
    `select r.*, p.business_name as customer_name
     from reviews r
     join tradie_profiles p on p.id = r.tradie_id
     join users u on u.id = r.customer_id
     join jobs j on j.id = r.job_id
     where r.customer_id = $1
       and r.reviewer_role = 'tradie'
       and r.published_at is not null
       and u.is_demo = false
       and j.is_sample = false
     order by r.published_at desc
     limit 20`,
    [customerId],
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
       where j.is_sample = false and j.status = 'Completed' and ${liveUser}`,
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
  const trades = coveredTrades(Array.isArray(row.trades) ? row.trades : [], limits);
  if (!trades.includes(job.trade_slug)) return false;
  const regions = coveredRegions(Array.isArray(row.regions) ? row.regions : [], limits);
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
