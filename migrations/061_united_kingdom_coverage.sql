-- United Kingdom city coverage for the worldwide marketplace.
-- Sample listings are fictional, labelled, and hidden from public pages.
-- Ids sit above earlier sample seeds so later insurer and finance migrations keep their own accounts.
-- Existing records are preserved. Inserts are idempotent.

insert into users (id, email, password_hash, name, role, phone, suburb, region, is_demo) values
  ('00000000-0000-4000-8000-000000000501', 'edinburgh.sample@ubertradies.example', 'locked', 'Isla Murray (Sample Customer)', 'customer', '0400 000 031', 'Leith', 'Edinburgh', false),
  ('00000000-0000-4000-8000-000000000502', 'glasgow.sample@ubertradies.example', 'locked', 'Callum Fraser (Sample Customer)', 'customer', '0400 000 032', 'Finnieston', 'Glasgow', false),
  ('00000000-0000-4000-8000-000000000503', 'cardiff.sample@ubertradies.example', 'locked', 'Ffion Evans (Sample Customer)', 'customer', '0400 000 033', 'Canton', 'Cardiff', false),
  ('00000000-0000-4000-8000-000000000504', 'belfast.sample@ubertradies.example', 'locked', 'Aoife Byrne (Sample Customer)', 'customer', '0400 000 034', 'Titanic Quarter', 'Belfast', false),
  ('00000000-0000-4000-8000-000000000505', 'london.health.sample@ubertradies.example', 'locked', 'Priya Shah (Sample Customer)', 'customer', '0400 000 035', 'Shoreditch', 'London', false),
  ('00000000-0000-4000-8000-000000000506', 'edinburgh.electrical@ubertradies.example', 'locked', 'Hamish Reid', 'tradie', '0400 000 177', 'Leith', 'Edinburgh', false),
  ('00000000-0000-4000-8000-000000000507', 'glasgow.plumbing@ubertradies.example', 'locked', 'Niamh Campbell', 'tradie', '0400 000 178', 'Finnieston', 'Glasgow', false),
  ('00000000-0000-4000-8000-000000000508', 'cardiff.carpentry@ubertradies.example', 'locked', 'Owen Davies', 'tradie', '0400 000 179', 'Canton', 'Cardiff', false),
  ('00000000-0000-4000-8000-000000000509', 'belfast.hvac@ubertradies.example', 'locked', 'Maeve Quinn', 'tradie', '0400 000 180', 'Titanic Quarter', 'Belfast', false),
  ('00000000-0000-4000-8000-000000000510', 'london.teaching@ubertradies.example', 'locked', 'Amara Okonkwo', 'tradie', '0400 000 181', 'Shoreditch', 'London', false),
  ('00000000-0000-4000-8000-000000000511', 'manchester.plumbing@ubertradies.example', 'locked', 'Lewis Hart', 'tradie', '0400 000 182', 'Ancoats', 'Manchester', false),
  ('00000000-0000-4000-8000-000000000512', 'birmingham.electrical@ubertradies.example', 'locked', 'Saira Khan', 'tradie', '0400 000 183', 'Digbeth', 'Birmingham', false),
  ('00000000-0000-4000-8000-000000000513', 'london.nursing@ubertradies.example', 'locked', 'Elena Rossi', 'tradie', '0400 000 184', 'Hackney', 'London', false),
  ('00000000-0000-4000-8000-000000000514', 'edinburgh.accounting@ubertradies.example', 'locked', 'Fraser Bell', 'tradie', '0400 000 185', 'Edinburgh', 'Edinburgh', false),
  ('00000000-0000-4000-8000-000000000515', 'glasgow.building@ubertradies.example', 'locked', 'Connor Walsh', 'tradie', '0400 000 186', 'Glasgow', 'Glasgow', false),
  ('00000000-0000-4000-8000-000000000516', 'cardiff.it@ubertradies.example', 'locked', 'Rhys Morgan', 'tradie', '0400 000 187', 'Cardiff', 'Cardiff', false),
  ('00000000-0000-4000-8000-000000000517', 'belfast.painting@ubertradies.example', 'locked', 'Orla Hughes', 'tradie', '0400 000 188', 'Belfast', 'Belfast', false)
on conflict (email) do nothing;

insert into tradie_profiles (
  id, user_id, business_name, bio, hourly_rate_min, hourly_rate_max, callout_fee, abn, licence_number, licence_type,
  insurance_provider, insurance_policy, insurance_expiry, verification_status, availability, rating_avg, review_count, is_sample, listing_status, compliance_notes
)
select '00000000-0000-4000-8000-000000000518'::uuid, u.id, 'Sample — Leith Electrical', 'Fictional Edinburgh electrician. Consumer units, lighting, and fault finding around Leith. Labelled sample listing. Not a real provider.', 55, 85, 40, 'UK-SAMPLE-278', 'SAMPLE-UK-EL-278', 'Electrical (sample)', 'Sample Cover UK', 'POL-SAMPLE-278', '2027-08-18'::date, 'Documents Submitted', 'available', 4.35, 3, true, 'hidden', 'Sample documents submitted. Not a competent person scheme check.'
from users u
where u.email = 'edinburgh.electrical@ubertradies.example'
  and not exists (select 1 from tradie_profiles p where p.user_id = u.id or p.id = '00000000-0000-4000-8000-000000000518')
union all
select '00000000-0000-4000-8000-000000000519'::uuid, u.id, 'Sample — Finnieston Plumbing', 'Fictional Glasgow plumber. Boilers, leaks, and bathroom repairs. Labelled sample listing. Not a real provider.', 50, 80, 35, 'UK-SAMPLE-279', 'SAMPLE-UK-PL-279', 'Plumbing (sample)', 'Sample Cover UK', 'POL-SAMPLE-279', '2027-05-02'::date, 'Under Review', 'available', 4.25, 2, true, 'hidden', 'Sample review in progress. Not a Gas Safe Register check.'
from users u
where u.email = 'glasgow.plumbing@ubertradies.example'
  and not exists (select 1 from tradie_profiles p where p.user_id = u.id or p.id = '00000000-0000-4000-8000-000000000519')
union all
select '00000000-0000-4000-8000-000000000520'::uuid, u.id, 'Sample — Canton Carpentry', 'Fictional Cardiff carpenter. Doors, fitted storage, and renovation carpentry. Labelled sample listing. Not a real provider.', 45, 75, 30, 'UK-SAMPLE-280', 'SAMPLE-UK-CA-280', 'Carpentry (sample)', 'Sample Cover UK', 'POL-SAMPLE-280', '2027-09-11'::date, 'Compliance Checked', 'available', 4.50, 4, true, 'hidden', 'Sample compliance notes only. Not a government verification.'
from users u
where u.email = 'cardiff.carpentry@ubertradies.example'
  and not exists (select 1 from tradie_profiles p where p.user_id = u.id or p.id = '00000000-0000-4000-8000-000000000520')
union all
select '00000000-0000-4000-8000-000000000521'::uuid, u.id, 'Sample — Titanic Quarter Climate', 'Fictional Belfast HVAC listing. Boiler servicing, heat pumps, and seasonal checks. Labelled sample listing. Not a real provider.', 55, 90, 40, 'UK-SAMPLE-281', 'SAMPLE-UK-HV-281', 'HVAC (sample)', 'Sample Cover UK', 'POL-SAMPLE-281', '2027-03-28'::date, 'Documents Submitted', 'available', 4.30, 3, true, 'hidden', 'Sample documents submitted. Not a Gas Safe Register check.'
from users u
where u.email = 'belfast.hvac@ubertradies.example'
  and not exists (select 1 from tradie_profiles p where p.user_id = u.id or p.id = '00000000-0000-4000-8000-000000000521')
union all
select '00000000-0000-4000-8000-000000000522'::uuid, u.id, 'Sample — Shoreditch Classroom Teaching', 'Fictional London teacher listing. Classroom and supply teaching. Labelled sample listing. Not a real provider.', 40, 70, 0, 'UK-SAMPLE-282', 'SAMPLE-UK-TE-282', 'Teacher (sample)', 'Sample Cover UK', 'POL-SAMPLE-282', '2027-06-14'::date, 'Unverified', 'available', 4.15, 1, true, 'hidden', 'No documents submitted yet.'
from users u
where u.email = 'london.teaching@ubertradies.example'
  and not exists (select 1 from tradie_profiles p where p.user_id = u.id or p.id = '00000000-0000-4000-8000-000000000522')
union all
select '00000000-0000-4000-8000-000000000523'::uuid, u.id, 'Sample — Ancoats Plumbing', 'Fictional Manchester plumber. Hot water, leaks, and bathroom fit-offs. Labelled sample listing. Not a real provider.', 50, 80, 35, 'UK-SAMPLE-283', 'SAMPLE-UK-PL-283', 'Plumbing (sample)', 'Sample Cover UK', 'POL-SAMPLE-283', '2027-11-01'::date, 'Compliance Checked', 'available', 4.45, 4, true, 'hidden', 'Sample compliance notes only. Not a Gas Safe Register check.'
from users u
where u.email = 'manchester.plumbing@ubertradies.example'
  and not exists (select 1 from tradie_profiles p where p.user_id = u.id or p.id = '00000000-0000-4000-8000-000000000523')
union all
select '00000000-0000-4000-8000-000000000524'::uuid, u.id, 'Sample — Digbeth Electrical', 'Fictional Birmingham electrician. Consumer units, lighting, and EV points. Labelled sample listing. Not a real provider.', 55, 85, 40, 'UK-SAMPLE-284', 'SAMPLE-UK-EL-284', 'Electrical (sample)', 'Sample Cover UK', 'POL-SAMPLE-284', '2027-04-19'::date, 'Documents Submitted', 'limited', 4.20, 2, true, 'hidden', 'Sample documents submitted. Not a competent person scheme check.'
from users u
where u.email = 'birmingham.electrical@ubertradies.example'
  and not exists (select 1 from tradie_profiles p where p.user_id = u.id or p.id = '00000000-0000-4000-8000-000000000524')
union all
select '00000000-0000-4000-8000-000000000525'::uuid, u.id, 'Sample — Hackney Nursing Care', 'Fictional London nursing listing. Community nursing visits and post-visit support. Labelled sample listing. Not a real provider and not medical advice.', 35, 60, 0, 'UK-SAMPLE-285', 'SAMPLE-UK-NU-285', 'Nurse (sample)', 'Sample Cover UK', 'POL-SAMPLE-285', '2027-07-07'::date, 'Under Review', 'available', 4.25, 2, true, 'hidden', 'Sample review in progress.'
from users u
where u.email = 'london.nursing@ubertradies.example'
  and not exists (select 1 from tradie_profiles p where p.user_id = u.id or p.id = '00000000-0000-4000-8000-000000000525')
union all
select '00000000-0000-4000-8000-000000000526'::uuid, u.id, 'Sample — Edinburgh Accounting Desk', 'Fictional Edinburgh accountant. Bookkeeping and small-business accounts. Labelled sample listing. Not a real provider and not tax advice.', 50, 85, 0, 'UK-SAMPLE-286', 'SAMPLE-UK-AC-286', 'Accountant (sample)', 'Sample Cover UK', 'POL-SAMPLE-286', '2027-02-20'::date, 'Compliance Checked', 'available', 4.35, 3, true, 'hidden', 'Sample compliance notes only. Not a government verification.'
from users u
where u.email = 'edinburgh.accounting@ubertradies.example'
  and not exists (select 1 from tradie_profiles p where p.user_id = u.id or p.id = '00000000-0000-4000-8000-000000000526')
union all
select '00000000-0000-4000-8000-000000000527'::uuid, u.id, 'Sample — Glasgow Building Co', 'Fictional Glasgow builder. Alterations, kitchens, and small renovations. Labelled sample listing. Not a real provider.', 55, 90, 0, 'UK-SAMPLE-287', 'SAMPLE-UK-BD-287', 'Builder (sample)', 'Sample Cover UK', 'POL-SAMPLE-287', '2027-03-15'::date, 'Compliance Checked', 'available', 4.40, 5, true, 'hidden', 'Sample compliance notes only. Not a CSCS or building-control verification.'
from users u
where u.email = 'glasgow.building@ubertradies.example'
  and not exists (select 1 from tradie_profiles p where p.user_id = u.id or p.id = '00000000-0000-4000-8000-000000000527')
union all
select '00000000-0000-4000-8000-000000000528'::uuid, u.id, 'Sample — Cardiff IT Support', 'Fictional Cardiff IT support listing. Networks, devices, and small-business technology help. Labelled sample listing. Not a real provider.', 45, 75, 0, 'UK-SAMPLE-288', 'SAMPLE-UK-IT-288', 'IT services (sample)', 'Sample Cover UK', 'POL-SAMPLE-288', '2027-09-09'::date, 'Unverified', 'available', 4.05, 1, true, 'hidden', 'No documents submitted yet.'
from users u
where u.email = 'cardiff.it@ubertradies.example'
  and not exists (select 1 from tradie_profiles p where p.user_id = u.id or p.id = '00000000-0000-4000-8000-000000000528')
union all
select '00000000-0000-4000-8000-000000000529'::uuid, u.id, 'Sample — Belfast Finish Painting', 'Fictional Belfast painter. Interior, exterior, and terrace finishes. Labelled sample listing. Not a real provider.', 35, 60, 25, 'UK-SAMPLE-289', 'SAMPLE-UK-PT-289', 'Painting (sample)', 'Sample Cover UK', 'POL-SAMPLE-289', '2027-07-07'::date, 'Under Review', 'available', 4.15, 2, true, 'hidden', 'Sample review in progress.'
from users u
where u.email = 'belfast.painting@ubertradies.example'
  and not exists (select 1 from tradie_profiles p where p.user_id = u.id or p.id = '00000000-0000-4000-8000-000000000529');

insert into tradie_trades (tradie_id, trade_slug)
select p.id, v.trade_slug
from (
  values
    ('edinburgh.electrical@ubertradies.example', 'electrical'),
    ('glasgow.plumbing@ubertradies.example', 'plumbing'),
    ('cardiff.carpentry@ubertradies.example', 'carpentry'),
    ('belfast.hvac@ubertradies.example', 'hvac'),
    ('london.teaching@ubertradies.example', 'teaching'),
    ('manchester.plumbing@ubertradies.example', 'plumbing'),
    ('birmingham.electrical@ubertradies.example', 'electrical'),
    ('london.nursing@ubertradies.example', 'nursing'),
    ('edinburgh.accounting@ubertradies.example', 'accounting'),
    ('glasgow.building@ubertradies.example', 'building'),
    ('cardiff.it@ubertradies.example', 'it-technology'),
    ('belfast.painting@ubertradies.example', 'painting')
) as v(email, trade_slug)
join users u on u.email = v.email
join tradie_profiles p on p.user_id = u.id
on conflict do nothing;

insert into tradie_service_areas (tradie_id, region, suburb)
select p.id, v.region, v.suburb
from (
  values
    ('edinburgh.electrical@ubertradies.example', 'Edinburgh', 'Leith'),
    ('glasgow.plumbing@ubertradies.example', 'Glasgow', 'Finnieston'),
    ('cardiff.carpentry@ubertradies.example', 'Cardiff', 'Canton'),
    ('belfast.hvac@ubertradies.example', 'Belfast', 'Titanic Quarter'),
    ('london.teaching@ubertradies.example', 'London', 'Shoreditch'),
    ('manchester.plumbing@ubertradies.example', 'Manchester', 'Ancoats'),
    ('birmingham.electrical@ubertradies.example', 'Birmingham', 'Digbeth'),
    ('london.nursing@ubertradies.example', 'London', 'Hackney'),
    ('edinburgh.accounting@ubertradies.example', 'Edinburgh', 'Edinburgh'),
    ('glasgow.building@ubertradies.example', 'Glasgow', 'Glasgow'),
    ('cardiff.it@ubertradies.example', 'Cardiff', 'Cardiff'),
    ('belfast.painting@ubertradies.example', 'Belfast', 'Belfast')
) as v(email, region, suburb)
join users u on u.email = v.email
join tradie_profiles p on p.user_id = u.id
where not exists (
  select 1 from tradie_service_areas a
  where a.tradie_id = p.id and a.region = v.region and coalesce(a.suburb, '') = coalesce(v.suburb, '')
);

insert into jobs (id, customer_id, title, trade_slug, suburb, region, description, budget_min, budget_max, urgency, status, booked_quote_id, is_sample)
select '00000000-0000-4000-8000-000000000530'::uuid, u.id, 'Sample — Consumer unit check in Leith', 'electrical', 'Leith', 'Edinburgh', 'Sample Edinburgh job: inspect an older consumer unit and quote labelled circuits for a flat.', 180, 520, 'this_week', 'Open', null::uuid, true
from users u
where u.email = 'edinburgh.sample@ubertradies.example'
  and not exists (select 1 from jobs j where j.id = '00000000-0000-4000-8000-000000000530' or (j.customer_id = u.id and j.title = 'Sample — Consumer unit check in Leith'))
union all
select '00000000-0000-4000-8000-000000000531'::uuid, u.id, 'Sample — Boiler leak in Finnieston', 'plumbing', 'Finnieston', 'Glasgow', 'Sample Glasgow job: inspect a dripping boiler and quote a repair or replacement.', 120, 480, 'urgent', 'Open', null::uuid, true
from users u
where u.email = 'glasgow.sample@ubertradies.example'
  and not exists (select 1 from jobs j where j.id = '00000000-0000-4000-8000-000000000531' or (j.customer_id = u.id and j.title = 'Sample — Boiler leak in Finnieston'))
union all
select '00000000-0000-4000-8000-000000000532'::uuid, u.id, 'Sample — Fitted wardrobe repair in Canton', 'carpentry', 'Canton', 'Cardiff', 'Sample Cardiff job: repair a sticking wardrobe door and quote a tidy-up of the fitted storage.', 90, 280, 'flexible', 'Open', null::uuid, true
from users u
where u.email = 'cardiff.sample@ubertradies.example'
  and not exists (select 1 from jobs j where j.id = '00000000-0000-4000-8000-000000000532' or (j.customer_id = u.id and j.title = 'Sample — Fitted wardrobe repair in Canton'))
union all
select '00000000-0000-4000-8000-000000000533'::uuid, u.id, 'Sample — Heat pump service in Titanic Quarter', 'hvac', 'Titanic Quarter', 'Belfast', 'Sample Belfast job: service a heat pump and report any faults before winter.', 80, 240, 'this_week', 'Open', null::uuid, true
from users u
where u.email = 'belfast.sample@ubertradies.example'
  and not exists (select 1 from jobs j where j.id = '00000000-0000-4000-8000-000000000533' or (j.customer_id = u.id and j.title = 'Sample — Heat pump service in Titanic Quarter'))
union all
select '00000000-0000-4000-8000-000000000534'::uuid, u.id, 'Sample — Community nursing visit in Shoreditch', 'nursing', 'Shoreditch', 'London', 'Sample London job: a community nursing visit for a household needing lawful nursing support.', 40, 120, 'this_week', 'Open', null::uuid, true
from users u
where u.email = 'london.health.sample@ubertradies.example'
  and not exists (select 1 from jobs j where j.id = '00000000-0000-4000-8000-000000000534' or (j.customer_id = u.id and j.title = 'Sample — Community nursing visit in Shoreditch'))
union all
select '00000000-0000-4000-8000-000000000535'::uuid, '00000000-0000-4000-8000-000000000014'::uuid, 'Sample — Supply teaching cover in Hackney', 'teaching', 'Hackney', 'London', 'Sample London job: short-term classroom supply teaching for a local school support request.', 80, 220, 'flexible', 'Open', null::uuid, true
where not exists (select 1 from jobs j where j.id = '00000000-0000-4000-8000-000000000535' or (j.customer_id = '00000000-0000-4000-8000-000000000014' and j.title = 'Sample — Supply teaching cover in Hackney'))
union all
select '00000000-0000-4000-8000-000000000536'::uuid, u.id, 'Sample — Office network check in Edinburgh', 'it-technology', 'Edinburgh', 'Edinburgh', 'Sample Edinburgh job: check a small office network and quote a tidy-up of cabling and Wi-Fi coverage.', 90, 280, 'flexible', 'Open', null::uuid, true
from users u
where u.email = 'edinburgh.sample@ubertradies.example'
  and not exists (select 1 from jobs j where j.id = '00000000-0000-4000-8000-000000000536' or (j.customer_id = u.id and j.title = 'Sample — Office network check in Edinburgh'))
union all
select '00000000-0000-4000-8000-000000000537'::uuid, u.id, 'Sample — Terrace repaint in Canton', 'painting', 'Canton', 'Cardiff', 'Sample Cardiff job: prepare and repaint weathered exterior walls on a terrace house.', 900, 2400, 'flexible', 'Open', null::uuid, true
from users u
where u.email = 'cardiff.sample@ubertradies.example'
  and not exists (select 1 from jobs j where j.id = '00000000-0000-4000-8000-000000000537' or (j.customer_id = u.id and j.title = 'Sample — Terrace repaint in Canton'));

update users
set country = 'United Kingdom'
where email like '%@ubertradies.example'
  and region in ('Edinburgh', 'Glasgow', 'Cardiff', 'Belfast', 'London', 'Manchester', 'Birmingham')
  and (country is null or country = '');

update tradie_profiles p
set country = 'United Kingdom',
    listing_status = 'hidden',
    updated_at = now()
where p.is_sample = true
  and p.user_id in (
    select id from users
    where email in (
      'edinburgh.electrical@ubertradies.example',
      'glasgow.plumbing@ubertradies.example',
      'cardiff.carpentry@ubertradies.example',
      'belfast.hvac@ubertradies.example',
      'london.teaching@ubertradies.example',
      'manchester.plumbing@ubertradies.example',
      'birmingham.electrical@ubertradies.example',
      'london.nursing@ubertradies.example',
      'edinburgh.accounting@ubertradies.example',
      'glasgow.building@ubertradies.example',
      'cardiff.it@ubertradies.example',
      'belfast.painting@ubertradies.example'
    )
  );

update tradie_service_areas
set country = 'United Kingdom'
where tradie_id in (
  select p.id from tradie_profiles p
  join users u on u.id = p.user_id
  where u.email in (
    'edinburgh.electrical@ubertradies.example',
    'glasgow.plumbing@ubertradies.example',
    'cardiff.carpentry@ubertradies.example',
    'belfast.hvac@ubertradies.example',
    'london.teaching@ubertradies.example',
    'manchester.plumbing@ubertradies.example',
    'birmingham.electrical@ubertradies.example',
    'london.nursing@ubertradies.example',
    'edinburgh.accounting@ubertradies.example',
    'glasgow.building@ubertradies.example',
    'cardiff.it@ubertradies.example',
    'belfast.painting@ubertradies.example'
  )
);

update jobs
set country = 'United Kingdom',
    currency = 'GBP'
where is_sample = true
  and region in ('Edinburgh', 'Glasgow', 'Cardiff', 'Belfast', 'London', 'Manchester', 'Birmingham')
  and title like 'Sample — %'
  and id in (
    '00000000-0000-4000-8000-000000000530',
    '00000000-0000-4000-8000-000000000531',
    '00000000-0000-4000-8000-000000000532',
    '00000000-0000-4000-8000-000000000533',
    '00000000-0000-4000-8000-000000000534',
    '00000000-0000-4000-8000-000000000535',
    '00000000-0000-4000-8000-000000000536',
    '00000000-0000-4000-8000-000000000537'
  );
