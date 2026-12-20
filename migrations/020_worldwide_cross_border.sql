-- Worldwide cross-border location fields. Safe to re-run on production Postgres.

alter table users add column if not exists country text;
alter table users add column if not exists timezone text;
alter table users add column if not exists locale text;
alter table users add column if not exists client_type text;

alter table jobs add column if not exists country text;
alter table jobs add column if not exists timezone text;
alter table jobs add column if not exists work_mode text;
alter table jobs add column if not exists currency text;

alter table tradie_profiles add column if not exists country text;
alter table tradie_profiles add column if not exists languages text[] not null default '{}';
alter table tradie_profiles add column if not exists work_modes text[] not null default '{}';
alter table tradie_profiles add column if not exists rate_currency text;

alter table tradie_service_areas add column if not exists country text;
alter table tradie_service_areas add column if not exists work_mode text;

update users set country = case
  when region in ('Auckland','Wellington','Christchurch','Hamilton','Tauranga','Queenstown','Dunedin','Wider New Zealand') then 'New Zealand'
  when region in ('London','Manchester','Birmingham','Wider United Kingdom') then 'United Kingdom'
  when region in ('Toronto','Vancouver','Wider Canada') then 'Canada'
  when region in ('New York','Los Angeles','Wider United States') then 'United States'
  when region = 'Singapore' then 'Singapore'
  when region = 'Dubai' then 'United Arab Emirates'
  when region = 'Hong Kong' then 'Hong Kong'
  when region in ('Remote','Cross-Border','International','Worldwide') then region
  when region is not null then 'Australia'
  else country
end
where country is null and region is not null;

update jobs set country = case
  when region in ('Auckland','Wellington','Christchurch','Hamilton','Tauranga','Queenstown','Dunedin','Wider New Zealand') then 'New Zealand'
  when region in ('London','Manchester','Birmingham','Wider United Kingdom') then 'United Kingdom'
  when region in ('Toronto','Vancouver','Wider Canada') then 'Canada'
  when region in ('New York','Los Angeles','Wider United States') then 'United States'
  when region = 'Singapore' then 'Singapore'
  when region = 'Dubai' then 'United Arab Emirates'
  when region = 'Hong Kong' then 'Hong Kong'
  when region in ('Remote','Cross-Border','International','Worldwide') then region
  else 'Australia'
end
where country is null;

update jobs set work_mode = case
  when region in ('Remote') or country = 'Remote' then 'remote'
  when region in ('Cross-Border') or country = 'Cross-Border' then 'cross_border'
  when region in ('International','Worldwide') or country in ('International','Worldwide') then 'international'
  else 'onsite'
end
where work_mode is null;

update jobs set currency = case
  when country = 'New Zealand' then 'NZD'
  when country = 'United Kingdom' then 'GBP'
  when country = 'Canada' then 'CAD'
  when country = 'United States' then 'USD'
  when country = 'Singapore' then 'SGD'
  when country = 'United Arab Emirates' then 'AED'
  when country = 'Hong Kong' then 'HKD'
  when country in ('Remote','Cross-Border','International','Worldwide') then 'USD'
  else 'AUD'
end
where currency is null;

update tradie_service_areas a set country = case
  when a.region in ('Auckland','Wellington','Christchurch','Hamilton','Tauranga','Queenstown','Dunedin','Wider New Zealand') then 'New Zealand'
  when a.region in ('London','Manchester','Birmingham','Wider United Kingdom') then 'United Kingdom'
  when a.region in ('Toronto','Vancouver','Wider Canada') then 'Canada'
  when a.region in ('New York','Los Angeles','Wider United States') then 'United States'
  when a.region = 'Singapore' then 'Singapore'
  when a.region = 'Dubai' then 'United Arab Emirates'
  when a.region = 'Hong Kong' then 'Hong Kong'
  when a.region in ('Remote','Cross-Border','International','Worldwide') then a.region
  else 'Australia'
end
where a.country is null;

update tradie_profiles p set country = coalesce(
  p.country,
  (select a.country from tradie_service_areas a where a.tradie_id = p.id and a.country is not null limit 1)
)
where p.country is null;

create index if not exists idx_jobs_country on jobs(country);
create index if not exists idx_users_country on users(country);
create index if not exists idx_tradie_areas_country on tradie_service_areas(country);
