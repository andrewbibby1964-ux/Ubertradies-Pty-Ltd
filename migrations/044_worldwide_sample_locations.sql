-- Repair worldwide sample locations on shared databases.
-- 043 used job/user ids that already existed in production, so the Kenya sample never inserted.
-- Some United Kingdom cities were also stored as Australia with AUD.

insert into users (id, email, password_hash, name, role, phone, suburb, region, country, is_demo)
select
  '00000000-0000-4000-8000-000000000901',
  'amina.sample@ubertradies.example',
  'locked',
  'Amina Otieno (Sample Customer)',
  'customer',
  '0400 000 901',
  'Westlands',
  'Nairobi',
  'Kenya',
  false
where not exists (
  select 1 from users where email = 'amina.sample@ubertradies.example'
)
and not exists (
  select 1 from jobs where country = 'Kenya' and region = 'Nairobi' and suburb = 'Westlands'
);

insert into jobs (
  id, customer_id, title, trade_slug, suburb, region, country, description,
  budget_min, budget_max, urgency, status, booked_quote_id, is_sample, currency, work_mode, timezone
)
select
  '00000000-0000-4000-8000-000000000936',
  users.id,
  'Sample — Office wiring check in Westlands',
  'electrical',
  'Westlands',
  'Nairobi',
  'Kenya',
  'Sample global job: inspect office wiring and quote a safe repair for a small suite.',
  18000,
  42000,
  'flexible',
  'Open',
  null,
  true,
  'KES',
  'onsite',
  'Africa/Nairobi'
from users
where users.email = 'amina.sample@ubertradies.example'
  and not exists (
    select 1 from jobs where country = 'Kenya' and region = 'Nairobi' and suburb = 'Westlands'
  )
  and not exists (
    select 1 from jobs where id = '00000000-0000-4000-8000-000000000936'
  );

update jobs
set
  country = 'United Kingdom',
  currency = 'GBP',
  timezone = coalesce(nullif(timezone, ''), 'Europe/London')
where region in ('Edinburgh', 'Glasgow', 'Belfast', 'Cardiff')
  and (country is null or country = 'Australia');

update users
set country = 'United Kingdom'
where region in ('Edinburgh', 'Glasgow', 'Belfast', 'Cardiff')
  and (country is null or country = 'Australia');

update tradie_profiles
set country = 'United Kingdom'
where id in (
  select tradie_id from tradie_service_areas
  where region in ('Edinburgh', 'Glasgow', 'Belfast', 'Cardiff')
)
and (country is null or country = 'Australia');

update tradie_service_areas
set country = 'United Kingdom'
where region in ('Edinburgh', 'Glasgow', 'Belfast', 'Cardiff')
  and (country is null or country = 'Australia');
