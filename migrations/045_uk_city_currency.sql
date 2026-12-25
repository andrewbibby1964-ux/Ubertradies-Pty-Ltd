-- Keep United Kingdom city listings on GBP. Safe to re-run.

update tradie_service_areas
set country = 'United Kingdom'
where region in ('Glasgow', 'Edinburgh', 'Cardiff', 'Belfast', 'Leith', 'Finnieston')
  and (country is null or country <> 'United Kingdom');

delete from tradie_service_areas a
using tradie_profiles p
where a.tradie_id = p.id
  and p.is_sample = true
  and exists (
    select 1
    from tradie_service_areas uk
    where uk.tradie_id = p.id
      and uk.region in ('London', 'Manchester', 'Birmingham', 'Glasgow', 'Edinburgh', 'Cardiff', 'Belfast', 'Wider United Kingdom')
  )
  and a.region in ('Sydney', 'Melbourne', 'Brisbane', 'Perth', 'Adelaide', 'Hobart', 'Canberra', 'Darwin', 'Central Coast', 'Newcastle', 'Gold Coast', 'Wider NSW', 'Wider Australia');

update tradie_profiles p
set country = 'United Kingdom',
    rate_currency = 'GBP'
where p.is_sample = true
  and exists (
    select 1
    from tradie_service_areas a
    where a.tradie_id = p.id
      and a.region in ('London', 'Manchester', 'Birmingham', 'Glasgow', 'Edinburgh', 'Cardiff', 'Belfast', 'Wider United Kingdom')
  )
  and not exists (
    select 1
    from tradie_service_areas a
    where a.tradie_id = p.id
      and a.region not in ('London', 'Manchester', 'Birmingham', 'Glasgow', 'Edinburgh', 'Cardiff', 'Belfast', 'Wider United Kingdom', 'Leith', 'Finnieston')
  );

insert into users (id, email, password_hash, name, role, phone, suburb, region, country, is_demo)
select v.id::uuid, v.email, 'locked', v.name, 'tradie', v.phone, v.suburb, v.region, 'United Kingdom', false
from (
  values
    ('00000000-0000-4000-8000-000000000301', 'glasgow.building@ubertradies.example', 'Moira Campbell', '0400 000 301', 'Glasgow', 'Glasgow'),
    ('00000000-0000-4000-8000-000000000302', 'edinburgh.accounting@ubertradies.example', 'Callum Reid', '0400 000 302', 'Edinburgh', 'Edinburgh'),
    ('00000000-0000-4000-8000-000000000303', 'leith.electrical@ubertradies.example', 'Eilidh Fraser', '0400 000 303', 'Leith', 'Edinburgh'),
    ('00000000-0000-4000-8000-000000000304', 'belfast.climate@ubertradies.example', 'Niamh Kelly', '0400 000 304', 'Titanic Quarter', 'Belfast'),
    ('00000000-0000-4000-8000-000000000305', 'finnieston.plumbing@ubertradies.example', 'Fraser Dunn', '0400 000 305', 'Finnieston', 'Glasgow'),
    ('00000000-0000-4000-8000-000000000306', 'belfast.painting@ubertradies.example', 'Orla Byrne', '0400 000 306', 'Belfast', 'Belfast'),
    ('00000000-0000-4000-8000-000000000307', 'cardiff.it@ubertradies.example', 'Rhys Evans', '0400 000 307', 'Cardiff', 'Cardiff'),
    ('00000000-0000-4000-8000-000000000308', 'cardiff.carpentry@ubertradies.example', 'Sian Morgan', '0400 000 308', 'Cardiff', 'Cardiff')
) as v(id, email, name, phone, suburb, region)
where not exists (select 1 from users u where u.email = v.email or u.id = v.id::uuid);

insert into tradie_profiles (
  id, user_id, business_name, bio, hourly_rate_min, hourly_rate_max, callout_fee, abn, licence_number, licence_type,
  insurance_provider, insurance_policy, insurance_expiry, verification_status, availability, rating_avg, review_count,
  is_sample, listing_status, compliance_notes, country, rate_currency
)
select v.id::uuid, u.id, v.business_name, v.bio, v.rate_min, v.rate_max, 0, v.abn, v.licence, v.licence_type,
       'Sample Cover UK', v.policy, '2027-12-01', v.status, 'available', v.rating, 2,
       true, 'active', 'Sample documents only. Not a government verification.', 'United Kingdom', 'GBP'
from (
  values
    ('00000000-0000-4000-8000-000000000401', 'glasgow.building@ubertradies.example', 'Sample — Glasgow Building Co', 'Fictional Glasgow builder. Alterations, kitchens, and small renovations. Labelled sample listing. Not a real provider.', 55, 90, 'UK-SAMPLE-401', 'SAMPLE-UK-BD-401', 'Builder (sample)', 'POL-SAMPLE-401', 'Compliance Checked', 4.40),
    ('00000000-0000-4000-8000-000000000402', 'edinburgh.accounting@ubertradies.example', 'Sample — Edinburgh Accounting Desk', 'Fictional Edinburgh accountant. Bookkeeping and small-business accounts. Labelled sample listing. Not a real provider and not tax advice.', 50, 85, 'UK-SAMPLE-402', 'SAMPLE-UK-AC-402', 'Accountant (sample)', 'POL-SAMPLE-402', 'Compliance Checked', 4.30),
    ('00000000-0000-4000-8000-000000000403', 'leith.electrical@ubertradies.example', 'Sample — Leith Electrical', 'Fictional Edinburgh electrician. Consumer units, lighting, and fault finding around Leith. Labelled sample listing. Not a real provider.', 55, 85, 'UK-SAMPLE-403', 'SAMPLE-UK-EL-403', 'Electrical (sample)', 'POL-SAMPLE-403', 'Documents Submitted', 4.30),
    ('00000000-0000-4000-8000-000000000404', 'belfast.climate@ubertradies.example', 'Sample — Titanic Quarter Climate', 'Fictional Belfast HVAC listing. Boiler servicing, heat pumps, and seasonal checks. Labelled sample listing. Not a real provider.', 50, 80, 'UK-SAMPLE-404', 'SAMPLE-UK-HV-404', 'HVAC (sample)', 'POL-SAMPLE-404', 'Documents Submitted', 4.30),
    ('00000000-0000-4000-8000-000000000405', 'finnieston.plumbing@ubertradies.example', 'Sample — Finnieston Plumbing', 'Fictional Glasgow plumber. Boilers, leaks, and bathroom repairs. Labelled sample listing. Not a real provider.', 50, 80, 'UK-SAMPLE-405', 'SAMPLE-UK-PL-405', 'Plumbing (sample)', 'POL-SAMPLE-405', 'Under Review', 4.30),
    ('00000000-0000-4000-8000-000000000406', 'belfast.painting@ubertradies.example', 'Sample — Belfast Finish Painting', 'Fictional Belfast painter. Interior, exterior, and terrace finishes. Labelled sample listing. Not a real provider.', 35, 60, 'UK-SAMPLE-406', 'SAMPLE-UK-PT-406', 'Painting (sample)', 'POL-SAMPLE-406', 'Under Review', 4.20),
    ('00000000-0000-4000-8000-000000000407', 'cardiff.it@ubertradies.example', 'Sample — Cardiff IT Support', 'Fictional Cardiff IT support listing. Networks, devices, and small-business technology help. Labelled sample listing. Not a real provider.', 45, 75, 'UK-SAMPLE-407', 'SAMPLE-UK-IT-407', 'IT services (sample)', 'POL-SAMPLE-407', 'Unverified', 4.00),
    ('00000000-0000-4000-8000-000000000408', 'cardiff.carpentry@ubertradies.example', 'Sample — Canton Carpentry', 'Fictional Cardiff carpenter. Doors, fitted storage, and renovation carpentry. Labelled sample listing. Not a real provider.', 45, 75, 'UK-SAMPLE-408', 'SAMPLE-UK-CA-408', 'Carpentry (sample)', 'POL-SAMPLE-408', 'Compliance Checked', 4.50)
) as v(id, email, business_name, bio, rate_min, rate_max, abn, licence, licence_type, policy, status, rating)
join users u on u.email = v.email
where not exists (
  select 1 from tradie_profiles p
  where p.business_name = v.business_name or p.id = v.id::uuid or p.user_id = u.id
);

insert into tradie_trades (tradie_id, trade_slug)
select p.id, v.trade_slug
from (
  values
    ('Sample — Glasgow Building Co', 'building'),
    ('Sample — Edinburgh Accounting Desk', 'accounting'),
    ('Sample — Leith Electrical', 'electrical'),
    ('Sample — Titanic Quarter Climate', 'hvac'),
    ('Sample — Finnieston Plumbing', 'plumbing'),
    ('Sample — Belfast Finish Painting', 'painting'),
    ('Sample — Cardiff IT Support', 'it-technology'),
    ('Sample — Canton Carpentry', 'carpentry')
) as v(business_name, trade_slug)
join tradie_profiles p on p.business_name = v.business_name
on conflict do nothing;

insert into tradie_service_areas (tradie_id, region, suburb, country)
select p.id, v.region, v.suburb, 'United Kingdom'
from (
  values
    ('Sample — Glasgow Building Co', 'Glasgow', 'Glasgow'),
    ('Sample — Edinburgh Accounting Desk', 'Edinburgh', 'Edinburgh'),
    ('Sample — Leith Electrical', 'Edinburgh', 'Leith'),
    ('Sample — Titanic Quarter Climate', 'Belfast', 'Titanic Quarter'),
    ('Sample — Finnieston Plumbing', 'Glasgow', 'Finnieston'),
    ('Sample — Belfast Finish Painting', 'Belfast', 'Belfast'),
    ('Sample — Cardiff IT Support', 'Cardiff', 'Cardiff'),
    ('Sample — Canton Carpentry', 'Cardiff', 'Cardiff')
) as v(business_name, region, suburb)
join tradie_profiles p on p.business_name = v.business_name
where not exists (
  select 1 from tradie_service_areas a
  where a.tradie_id = p.id and a.region = v.region
);
