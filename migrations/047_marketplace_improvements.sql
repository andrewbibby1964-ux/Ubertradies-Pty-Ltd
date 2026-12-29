-- Additive marketplace improvements: job photos, reports, referrals, invite tracking.

alter table users add column if not exists referral_code text;
alter table users add column if not exists referred_by_user_id uuid references users(id);
alter table users add column if not exists invite_kind text;

create unique index if not exists users_referral_code_uidx
  on users (referral_code)
  where referral_code is not null;

create table if not exists job_photos (
  id uuid primary key default gen_random_uuid(),
  job_id uuid not null references jobs(id) on delete cascade,
  uploaded_by uuid not null references users(id) on delete cascade,
  caption text not null default '',
  content_type text not null check (content_type in ('image/jpeg', 'image/png', 'image/webp')),
  image_bytes bytea not null,
  created_at timestamptz not null default now()
);

create index if not exists job_photos_job_id_idx on job_photos (job_id, created_at);

create table if not exists account_reports (
  id uuid primary key default gen_random_uuid(),
  reporter_user_id uuid references users(id) on delete set null,
  reported_tradie_id uuid not null references tradie_profiles(id) on delete cascade,
  reason text not null,
  details text not null default '',
  reporter_email text,
  status text not null default 'open'
    check (status in ('open', 'reviewed', 'dismissed', 'actioned')),
  operator_note text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists account_reports_status_idx on account_reports (status, created_at desc);
create index if not exists account_reports_tradie_idx on account_reports (reported_tradie_id, created_at desc);

create table if not exists referral_awards (
  id uuid primary key default gen_random_uuid(),
  referrer_user_id uuid not null references users(id) on delete cascade,
  referred_user_id uuid not null references users(id) on delete cascade,
  referral_code text not null,
  credits_awarded numeric(12,2) not null check (credits_awarded > 0),
  trigger_reason text not null,
  created_at timestamptz not null default now(),
  unique (referred_user_id)
);

create index if not exists referral_awards_referrer_idx on referral_awards (referrer_user_id, created_at desc);

create table if not exists invite_events (
  id uuid primary key default gen_random_uuid(),
  referrer_user_id uuid not null references users(id) on delete cascade,
  referral_code text not null,
  event_kind text not null check (event_kind in ('visit', 'signup')),
  invited_user_id uuid references users(id) on delete set null,
  created_at timestamptz not null default now()
);

create index if not exists invite_events_referrer_idx on invite_events (referrer_user_id, created_at desc);
create index if not exists invite_events_code_idx on invite_events (referral_code, created_at desc);
