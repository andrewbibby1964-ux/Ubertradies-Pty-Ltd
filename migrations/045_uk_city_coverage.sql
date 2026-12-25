-- United Kingdom city coverage for Edinburgh, Glasgow, Cardiff, and Belfast.
-- Sample listings are fictional and labelled. Existing production rows are preserved.

update jobs
set country = 'United Kingdom',
    currency = 'GBP',
    timezone = coalesce(timezone, 'Europe/London')
where region in ('Edinburgh', 'Glasgow', 'Cardiff', 'Belfast')
  and (country is null or country in ('', 'Australia', 'United Kingdom'));

update users
set country = 'United Kingdom',
    timezone = coalesce(timezone, 'Europe/London'),
    locale = coalesce(locale, 'en-GB')
where region in ('Edinburgh', 'Glasgow', 'Cardiff', 'Belfast')
  and (country is null or country in ('', 'Australia'));

update tradie_service_areas
set country = 'United Kingdom'
where region in ('Edinburgh', 'Glasgow', 'Cardiff', 'Belfast')
  and (country is null or country in ('', 'Australia'));

update tradie_profiles p
set country = 'United Kingdom',
    rate_currency = 'GBP'
where (p.country is null or p.country in ('', 'Australia', 'United Kingdom'))
  and exists (
    select 1
    from tradie_service_areas a
    where a.tradie_id = p.id
      and a.region in ('Edinburgh', 'Glasgow', 'Cardiff', 'Belfast')
  )
  and not exists (
    select 1
    from tradie_service_areas a
    where a.tradie_id = p.id
      and a.region is not null
      and a.region not in ('Edinburgh', 'Glasgow', 'Cardiff', 'Belfast', 'London', 'Manchester', 'Birmingham', 'Wider United Kingdom')
  );

insert into users (id, email, password_hash, name, role, phone, suburb, region, country, timezone, locale, is_demo)
select v.id::uuid, v.email, 'locked', v.name, v.role, v.phone, v.suburb, v.region, 'United Kingdom', 'Europe/London', 'en-GB', false
from (
  values
    ('00000000-0000-4000-8000-000000000031', 'edinburgh.city.sample@ubertradies.example', 'Fiona Reid (Sample Customer)', 'customer', '0400 000 031', 'Leith', 'Edinburgh'),
    ('00000000-0000-4000-8000-000000000032', 'glasgow.city.sample@ubertradies.example', 'Callum Fraser (Sample Customer)', 'customer', '0400 000 032', 'Finnieston', 'Glasgow'),
    ('00000000-0000-4000-8000-000000000033', 'cardiff.city.sample@ubertradies.example', 'Rhian Evans (Sample Customer)', 'customer', '0400 000 033', 'Canton', 'Cardiff'),
    ('00000000-0000-4000-8000-000000000034', 'belfast.city.sample@ubertradies.example', 'Niamh Kelly (Sample Customer)', 'customer', '0400 000 034', 'Titanic Quarter', 'Belfast'),
    ('00000000-0000-4000-8000-000000000190', 'edinburgh.accounting.city@ubertradies.example', 'Moira Grant', 'tradie', '0400 000 190', 'Edinburgh', 'Edinburgh'),
    ('00000000-0000-4000-8000-000000000191', 'glasgow.building.city@ubertradies.example', 'Ewan MacLeod', 'tradie', '0400 000 191', 'Glasgow', 'Glasgow'),
    ('00000000-0000-4000-8000-000000000192', 'glasgow.plumbing.city@ubertradies.example', 'Isla Byrne', 'tradie', '0400 000 192', 'Finnieston', 'Glasgow'),
    ('00000000-0000-4000-8000-000000000193', 'cardiff.carpentry.city@ubertradies.example', 'Owen Davies', 'tradie', '0400 000 193', 'Canton', 'Cardiff'),
    ('00000000-0000-4000-8000-000000000194', 'belfast.hvac.city@ubertradies.example', 'Saoirse Quinn', 'tradie', '0400 000 194', 'Titanic Quarter', 'Belfast')
) as v(id, email, name, role, phone, suburb, region)
where not exists (select 1 from users u where u.email = v.email or u.id = v.id::uuid)
  and not exists (
    select 1 from tradie_profiles p
    where p.business_name = case v.region
      when 'Edinburgh' then 'Sample — Edinburgh Accounting Desk'
      when 'Glasgow' then case when v.email like 'glasgow.plumbing%' then 'Sample — Finnieston Plumbing' else 'Sample — Glasgow Building Co' end
      when 'Cardiff' then 'Sample — Canton Carpentry'
      when 'Belfast' then 'Sample — Titanic Quarter Climate'
      else ''
    end
    and v.role = 'tradie'
  )
  and not exists (
    select 1 from jobs j
    where j.region = v.region
      and v.role = 'customer'
      and j.is_sample = true
  );

insert into tradie_profiles (
  id, user_id, business_name, bio, hourly_rate_min, hourly_rate_max, callout_fee, abn, licence_number, licence_type,
  insurance_provider, insurance_policy, insurance_expiry, verification_status, availability, rating_avg, review_count, is_sample, listing_status, compliance_notes, country, rate_currency
)
select
  v.id::uuid,
  u.id,
  v.business_name,
  v.bio,
  v.rate_min,
  v.rate_max,
  v.callout,
  v.abn,
  v.licence_number,
  v.licence_type,
  'Sample Cover UK',
  v.policy,
  '2027-09-01',
  v.verification_status,
  'available',
  v.rating,
  v.reviews,
  true,
  'active',
  'Sample listing only. Not a government verification.',
  'United Kingdom',
  'GBP'
from (
  values
    ('00000000-0000-4000-8000-000000000290', 'edinburgh.accounting.city@ubertradies.example', 'Sample — Edinburgh Accounting Desk', 'Fictional Edinburgh accountant. Bookkeeping and small-business accounts. Labelled sample listing. Not a real provider and not tax advice.', 50, 85, 0, 'UK-SAMPLE-290', 'SAMPLE-UK-AC-290', 'Accountant (sample)', 'POL-SAMPLE-290', 'Compliance Checked', 4.30, 2),
    ('00000000-0000-4000-8000-000000000291', 'glasgow.building.city@ubertradies.example', 'Sample — Glasgow Building Co', 'Fictional Glasgow builder. Alterations, kitchens, and small renovations. Labelled sample listing. Not a real provider.', 55, 90, 0, 'UK-SAMPLE-291', 'SAMPLE-UK-BD-291', 'Builder (sample)', 'POL-SAMPLE-291', 'Compliance Checked', 4.40, 3),
    ('00000000-0000-4000-8000-000000000292', 'glasgow.plumbing.city@ubertradies.example', 'Sample — Finnieston Plumbing', 'Fictional Glasgow plumber. Boilers, leaks, and bathroom repairs. Labelled sample listing. Not a real provider.', 50, 80, 60, 'UK-SAMPLE-292', 'SAMPLE-UK-PL-292', 'Plumbing (sample)', 'POL-SAMPLE-292', 'Under Review', 4.30, 2),
    ('00000000-0000-4000-8000-000000000293', 'cardiff.carpentry.city@ubertradies.example', 'Sample — Canton Carpentry', 'Fictional Cardiff carpenter. Doors, fitted storage, and renovation carpentry. Labelled sample listing. Not a real provider.', 45, 75, 50, 'UK-SAMPLE-293', 'SAMPLE-UK-CA-293', 'Carpentry (sample)', 'POL-SAMPLE-293', 'Documents Submitted', 4.50, 2),
    ('00000000-0000-4000-8000-000000000294', 'belfast.hvac.city@ubertradies.example', 'Sample — Titanic Quarter Climate', 'Fictional Belfast HVAC listing. Boiler servicing, heat pumps, and seasonal checks. Labelled sample listing. Not a real provider.', 55, 95, 70, 'UK-SAMPLE-294', 'SAMPLE-UK-HV-294', 'HVAC (sample)', 'POL-SAMPLE-294', 'Compliance Checked', 4.30, 2)
) as v(id, email, business_name, bio, rate_min, rate_max, callout, abn, licence_number, licence_type, policy, verification_status, rating, reviews)
join users u on u.email = v.email
where not exists (
  select 1 from tradie_profiles p
  where p.id = v.id::uuid or p.user_id = u.id or p.business_name = v.business_name
);

insert into tradie_trades (tradie_id, trade_slug)
select p.id, v.trade_slug
from (
  values
    ('Sample — Edinburgh Accounting Desk', 'accounting'),
    ('Sample — Glasgow Building Co', 'building'),
    ('Sample — Finnieston Plumbing', 'plumbing'),
    ('Sample — Canton Carpentry', 'carpentry'),
    ('Sample — Titanic Quarter Climate', 'hvac')
) as v(business_name, trade_slug)
join tradie_profiles p on p.business_name = v.business_name
on conflict do nothing;

insert into tradie_service_areas (tradie_id, region, suburb, country)
select p.id, v.region, v.suburb, 'United Kingdom'
from (
  values
    ('Sample — Edinburgh Accounting Desk', 'Edinburgh', 'Edinburgh'),
    ('Sample — Glasgow Building Co', 'Glasgow', 'Glasgow'),
    ('Sample — Finnieston Plumbing', 'Glasgow', 'Finnieston'),
    ('Sample — Canton Carpentry', 'Cardiff', 'Canton'),
    ('Sample — Titanic Quarter Climate', 'Belfast', 'Titanic Quarter')
) as v(business_name, region, suburb)
join tradie_profiles p on p.business_name = v.business_name
where not exists (
  select 1 from tradie_service_areas a
  where a.tradie_id = p.id and a.region = v.region
);

insert into jobs (
  id, customer_id, title, trade_slug, suburb, region, country, timezone, currency, description,
  budget_min, budget_max, urgency, status, booked_quote_id, is_sample
)
select
  v.id::uuid,
  u.id,
  v.title,
  v.trade_slug,
  v.suburb,
  v.region,
  'United Kingdom',
  'Europe/London',
  'GBP',
  v.description,
  v.budget_min,
  v.budget_max,
  v.urgency,
  'Open',
  null,
  true
from (
  values
    ('00000000-0000-4000-8000-000000000336', 'edinburgh.city.sample@ubertradies.example', 'Sample — Consumer unit check in Leith', 'electrical', 'Leith', 'Edinburgh', 'Sample Edinburgh job: inspect a consumer unit and quote labelled circuits.', 180, 640, 'flexible'),
    ('00000000-0000-4000-8000-000000000337', 'glasgow.city.sample@ubertradies.example', 'Sample — Boiler leak in Finnieston', 'plumbing', 'Finnieston', 'Glasgow', 'Sample Glasgow job: inspect a dripping boiler and quote a repair or replacement.', 120, 480, 'this_week'),
    ('00000000-0000-4000-8000-000000000338', 'cardiff.city.sample@ubertradies.example', 'Sample — Fitted wardrobe repair in Canton', 'carpentry', 'Canton', 'Cardiff', 'Sample Cardiff job: repair a fitted wardrobe and quote replacement doors if needed.', 90, 320, 'flexible'),
    ('00000000-0000-4000-8000-000000000339', 'belfast.city.sample@ubertradies.example', 'Sample — Heat pump service in Titanic Quarter', 'hvac', 'Titanic Quarter', 'Belfast', 'Sample Belfast job: service a heat pump and report any faults.', 140, 420, 'this_week'),
    ('00000000-0000-4000-8000-000000000342', 'edinburgh.city.sample@ubertradies.example', 'Sample — Office network check in Edinburgh', 'it-technology', 'Edinburgh', 'Edinburgh', 'Sample Edinburgh job: check a small office network and quote a tidy-up of cabling and Wi-Fi coverage.', 160, 520, 'flexible'),
    ('00000000-0000-4000-8000-000000000343', 'cardiff.city.sample@ubertradies.example', 'Sample — Terrace repaint in Canton', 'painting', 'Canton', 'Cardiff', 'Sample Cardiff job: prepare and repaint the front of a terrace house.', 900, 2400, 'flexible')
) as v(id, email, title, trade_slug, suburb, region, description, budget_min, budget_max, urgency)
join users u on u.email = v.email
where not exists (select 1 from jobs j where j.id = v.id::uuid or j.title = v.title);
