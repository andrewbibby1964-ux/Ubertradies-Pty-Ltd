alter table users add column if not exists privacy_accepted_at timestamptz;
alter table jobs add column if not exists privacy_accepted_at timestamptz;
alter table recommendations add column if not exists privacy_accepted_at timestamptz;
alter table tradie_profiles add column if not exists privacy_accepted_at timestamptz;
