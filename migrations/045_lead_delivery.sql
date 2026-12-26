alter table users add column if not exists lead_delivery_channel text not null default 'email';
alter table users drop constraint if exists users_lead_delivery_channel_check;
alter table users add constraint users_lead_delivery_channel_check
  check (lead_delivery_channel in ('email', 'sms', 'both'));

alter table tradie_profiles add column if not exists lead_delivery_channel text not null default 'email';
alter table tradie_profiles drop constraint if exists tradie_profiles_lead_delivery_channel_check;
alter table tradie_profiles add constraint tradie_profiles_lead_delivery_channel_check
  check (lead_delivery_channel in ('email', 'sms', 'both'));

alter table lead_unlocks add column if not exists delivery_channel text not null default 'email';
alter table lead_unlocks drop constraint if exists lead_unlocks_delivery_channel_check;
alter table lead_unlocks add constraint lead_unlocks_delivery_channel_check
  check (delivery_channel in ('email', 'sms', 'both'));

create table if not exists lead_deliveries (
  id uuid primary key default gen_random_uuid(),
  job_id uuid not null references jobs(id) on delete cascade,
  user_id uuid not null references users(id) on delete cascade,
  channel text not null check (channel in ('email', 'sms')),
  destination text not null default '',
  status text not null check (status in ('sent', 'queued_provider_not_configured', 'failed', 'skipped')),
  detail text not null default '',
  created_at timestamptz not null default now(),
  unique (job_id, user_id, channel)
);

create index if not exists idx_lead_deliveries_user on lead_deliveries(user_id, created_at desc);

alter table jobs add column if not exists customer_delivery_channel text not null default 'email';
alter table jobs drop constraint if exists jobs_customer_delivery_channel_check;
alter table jobs add constraint jobs_customer_delivery_channel_check
  check (customer_delivery_channel in ('email', 'sms', 'both'));

create table if not exists customer_deliveries (
  id uuid primary key default gen_random_uuid(),
  job_id uuid not null references jobs(id) on delete cascade,
  user_id uuid not null references users(id) on delete cascade,
  event text not null check (event in ('job_posted', 'quote_received', 'booking_accepted', 'status_updated')),
  channel text not null check (channel in ('email', 'sms')),
  destination text not null default '',
  status text not null check (status in ('sent', 'queued_provider_not_configured', 'failed', 'skipped')),
  detail text not null default '',
  created_at timestamptz not null default now()
);

create index if not exists idx_customer_deliveries_job on customer_deliveries(job_id, created_at desc);
create index if not exists idx_customer_deliveries_user on customer_deliveries(user_id, created_at desc);
