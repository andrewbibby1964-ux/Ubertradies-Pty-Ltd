alter table tradie_profiles add column if not exists job_alert_channel text not null default 'email';
alter table tradie_profiles add column if not exists job_alert_radius_km integer not null default 25;

alter table tradie_profiles drop constraint if exists tradie_profiles_job_alert_channel_check;
alter table tradie_profiles add constraint tradie_profiles_job_alert_channel_check
  check (job_alert_channel in ('off', 'email', 'sms', 'both'));

alter table tradie_profiles drop constraint if exists tradie_profiles_job_alert_radius_check;
alter table tradie_profiles add constraint tradie_profiles_job_alert_radius_check
  check (job_alert_radius_km between 5 and 250);

create table if not exists job_alert_deliveries (
  id uuid primary key default gen_random_uuid(),
  job_id uuid not null references jobs(id) on delete cascade,
  tradie_id uuid not null references tradie_profiles(id) on delete cascade,
  channel text not null check (channel in ('email', 'sms')),
  destination text not null,
  status text not null check (status in ('sent', 'queued', 'failed', 'skipped')),
  detail text not null default '',
  created_at timestamptz not null default now(),
  unique (job_id, tradie_id, channel)
);
