-- Additive founding-member and referral-credit records.
-- Founding status is stored from real registration order only. No seeded listings.

alter table users
  add column if not exists referral_code text;

alter table users
  add column if not exists referred_by_user_id uuid references users(id) on delete set null;

create unique index if not exists idx_users_referral_code
  on users (referral_code)
  where referral_code is not null;

alter table tradie_profiles
  add column if not exists founding_member boolean not null default false;

alter table tradie_profiles
  add column if not exists founding_rank integer;

create table if not exists referral_awards (
  id uuid primary key default gen_random_uuid(),
  referrer_user_id uuid not null references users(id) on delete cascade,
  referred_user_id uuid not null unique references users(id) on delete cascade,
  referral_code text not null,
  credits_awarded numeric(12,2) not null check (credits_awarded > 0),
  created_at timestamptz not null default now(),
  check (referrer_user_id <> referred_user_id)
);

create index if not exists idx_referral_awards_referrer
  on referral_awards (referrer_user_id, created_at desc);

-- Backfill unique codes for existing real provider accounts. Sample/demo rows stay unchanged.
update users
set referral_code = upper(replace(id::text, '-', ''))
where referral_code is null
  and role = 'tradie'
  and is_demo = false
  and email not ilike '%@ubertradies.example';

-- Honest founding flags from real live registration order. Sample/demo profiles stay unmarked.
with ranked as (
  select
    p.id,
    row_number() over (order by p.created_at asc, p.id asc) as rank
  from tradie_profiles p
  join users u on u.id = p.user_id
  where p.is_sample = false
    and u.is_demo = false
    and u.email not ilike '%@ubertradies.example'
)
update tradie_profiles p
set founding_member = true,
    founding_rank = ranked.rank
from ranked
where p.id = ranked.id
  and ranked.rank <= 100;
