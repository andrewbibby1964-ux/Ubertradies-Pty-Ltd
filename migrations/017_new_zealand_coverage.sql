-- New Zealand starter coverage. Sample listings are fictional and labelled.
-- Existing records are preserved. Inserts are idempotent.

insert into users (id, email, password_hash, name, role, phone, suburb, region, is_demo) values
  ('00000000-0000-4000-8000-000000000026', 'hamilton.sample@ubertradies.example', 'locked', 'Aroha Williams (Sample Customer)', 'customer', '0400 000 026', 'Hamilton East', 'Hamilton', false),
  ('00000000-0000-4000-8000-000000000027', 'tauranga.sample@ubertradies.example', 'locked', 'Nikau Patel (Sample Customer)', 'customer', '0400 000 027', 'Mount Maunganui', 'Tauranga', false),
  ('00000000-0000-4000-8000-000000000028', 'queenstown.sample@ubertradies.example', 'locked', 'Mia Thompson (Sample Customer)', 'customer', '0400 000 028', 'Frankton', 'Queenstown', false),
  ('00000000-0000-4000-8000-000000000029', 'dunedin.sample@ubertradies.example', 'locked', 'Leo Chen (Sample Customer)', 'customer', '0400 000 029', 'North Dunedin', 'Dunedin', false),
  ('00000000-0000-4000-8000-000000000030', 'auckland.health.sample@ubertradies.example', 'locked', 'Sione Latu (Sample Customer)', 'customer', '0400 000 030', 'Ponsonby', 'Auckland', false),
  ('00000000-0000-4000-8000-000000000165', 'hamilton.plumbing@ubertradies.example', 'locked', 'Tane Wilson', 'tradie', '0400 000 165', 'Hamilton East', 'Hamilton', false),
  ('00000000-0000-4000-8000-000000000166', 'tauranga.carpentry@ubertradies.example', 'locked', 'Mereana Cole', 'tradie', '0400 000 166', 'Mount Maunganui', 'Tauranga', false),
  ('00000000-0000-4000-8000-000000000167', 'queenstown.hvac@ubertradies.example', 'locked', 'James Reid', 'tradie', '0400 000 167', 'Frankton', 'Queenstown', false),
  ('00000000-0000-4000-8000-000000000168', 'dunedin.electrical@ubertradies.example', 'locked', 'Isla Fraser', 'tradie', '0400 000 168', 'North Dunedin', 'Dunedin', false),
  ('00000000-0000-4000-8000-000000000169', 'auckland.teaching@ubertradies.example', 'locked', 'Hana Singh', 'tradie', '0400 000 169', 'Grey Lynn', 'Auckland', false),
  ('00000000-0000-4000-8000-000000000170', 'wellington.engineering@ubertradies.example', 'locked', 'Noah Clarke', 'tradie', '0400 000 170', 'Te Aro', 'Wellington', false),
  ('00000000-0000-4000-8000-000000000171', 'christchurch.nursing@ubertradies.example', 'locked', 'Ava Martin', 'tradie', '0400 000 171', 'Riccarton', 'Christchurch', false),
  ('00000000-0000-4000-8000-000000000172', 'auckland.it@ubertradies.example', 'locked', 'Eli Wong', 'tradie', '0400 000 172', 'Ponsonby', 'Auckland', false),
  ('00000000-0000-4000-8000-000000000173', 'hamilton.training@ubertradies.example', 'locked', 'Ruby Hall', 'tradie', '0400 000 173', 'Frankton', 'Hamilton', false),
  ('00000000-0000-4000-8000-000000000174', 'tauranga.painting@ubertradies.example', 'locked', 'Oscar Bell', 'tradie', '0400 000 174', 'Tauranga', 'Tauranga', false),
  ('00000000-0000-4000-8000-000000000175', 'queenstown.building@ubertradies.example', 'locked', 'Lucy Grant', 'tradie', '0400 000 175', 'Queenstown', 'Queenstown', false),
  ('00000000-0000-4000-8000-000000000176', 'dunedin.accounting@ubertradies.example', 'locked', 'Ben Hughes', 'tradie', '0400 000 176', 'Dunedin', 'Dunedin', false)
on conflict (email) do nothing;

insert into tradie_profiles (
  id, user_id, business_name, bio, hourly_rate_min, hourly_rate_max, callout_fee, abn, licence_number, licence_type,
  insurance_provider, insurance_policy, insurance_expiry, verification_status, availability, rating_avg, review_count, is_sample, listing_status, compliance_notes
) values
  ('00000000-0000-4000-8000-000000000266', '00000000-0000-4000-8000-000000000165', 'Sample — Hamilton East Plumbing', 'Fictional Waikato plumber. Hot water, leaks, and bathroom repairs around Hamilton. Labelled sample listing. Not a real provider.', 85, 125, 70, 'NZ-SAMPLE-266', 'SAMPLE-NZ-PL-266', 'Plumbing (sample)', 'Sample Cover NZ', 'POL-SAMPLE-266', '2027-08-18', 'Documents Submitted', 'available', 4.35, 3, true, 'active', 'Sample documents submitted. Not a PGDB verification.'),
  ('00000000-0000-4000-8000-000000000267', '00000000-0000-4000-8000-000000000166', 'Sample — Mount Carpentry', 'Fictional Bay of Plenty carpenter. Decks, doors, and renovation carpentry around Tauranga. Labelled sample listing. Not a real provider.', 80, 120, 60, 'NZ-SAMPLE-267', 'SAMPLE-NZ-CA-267', 'Carpentry (sample)', 'Sample Cover NZ', 'POL-SAMPLE-267', '2027-05-02', 'Under Review', 'available', 4.25, 2, true, 'active', 'Sample review in progress. Not an LBP verification.'),
  ('00000000-0000-4000-8000-000000000268', '00000000-0000-4000-8000-000000000167', 'Sample — Frankton Climate', 'Fictional Queenstown HVAC listing. Heat pumps, servicing, and alpine climate checks. Labelled sample listing. Not a real provider.', 100, 150, 80, 'NZ-SAMPLE-268', 'SAMPLE-NZ-HV-268', 'HVAC (sample)', 'Sample Cover NZ', 'POL-SAMPLE-268', '2027-09-11', 'Compliance Checked', 'available', 4.50, 4, true, 'active', 'Sample compliance notes only. Not a government verification.'),
  ('00000000-0000-4000-8000-000000000269', '00000000-0000-4000-8000-000000000168', 'Sample — North Dunedin Electrical', 'Fictional Dunedin electrician. Fault finding, lighting, and switchboard checks. Labelled sample listing. Not a real provider.', 95, 140, 75, 'NZ-SAMPLE-269', 'SAMPLE-NZ-EL-269', 'Electrical (sample)', 'Sample Cover NZ', 'POL-SAMPLE-269', '2027-03-28', 'Documents Submitted', 'available', 4.30, 3, true, 'active', 'Sample documents submitted. Not an EWRB verification.'),
  ('00000000-0000-4000-8000-000000000270', '00000000-0000-4000-8000-000000000169', 'Sample — Grey Lynn Classroom Teaching', 'Fictional Auckland teacher listing. Classroom and relief teaching. Labelled sample listing. Not a real provider.', 65, 105, 0, 'NZ-SAMPLE-270', 'SAMPLE-NZ-TE-270', 'Teacher (sample)', 'Sample Cover NZ', 'POL-SAMPLE-270', '2027-06-14', 'Unverified', 'available', 4.15, 1, true, 'active', 'No documents submitted yet.'),
  ('00000000-0000-4000-8000-000000000271', '00000000-0000-4000-8000-000000000170', 'Sample — Te Aro Engineering Studio', 'Fictional Wellington engineering listing. Site advice and engineering reports. Labelled sample listing. Not a real provider.', 115, 175, 0, 'NZ-SAMPLE-271', 'SAMPLE-NZ-EN-271', 'Engineer (sample)', 'Sample Cover NZ', 'POL-SAMPLE-271', '2027-11-01', 'Compliance Checked', 'available', 4.45, 4, true, 'active', 'Sample compliance notes only. Not a government verification.'),
  ('00000000-0000-4000-8000-000000000272', '00000000-0000-4000-8000-000000000171', 'Sample — Riccarton Nursing Care', 'Fictional Christchurch nursing listing. Community nursing visits and post-visit support. Labelled sample listing. Not a real provider and not medical advice.', 70, 110, 0, 'NZ-SAMPLE-272', 'SAMPLE-NZ-NU-272', 'Nurse (sample)', 'Sample Cover NZ', 'POL-SAMPLE-272', '2027-04-19', 'Documents Submitted', 'limited', 4.20, 2, true, 'active', 'Sample documents submitted.'),
  ('00000000-0000-4000-8000-000000000273', '00000000-0000-4000-8000-000000000172', 'Sample — Ponsonby IT Support', 'Fictional Auckland IT support listing. Networks, devices, and small-business technology help. Labelled sample listing. Not a real provider.', 90, 140, 0, 'NZ-SAMPLE-273', 'SAMPLE-NZ-IT-273', 'IT services (sample)', 'Sample Cover NZ', 'POL-SAMPLE-273', '2027-07-07', 'Under Review', 'available', 4.25, 2, true, 'active', 'Sample review in progress.'),
  ('00000000-0000-4000-8000-000000000274', '00000000-0000-4000-8000-000000000173', 'Sample — Waikato Trade Pathways', 'Fictional Hamilton trade educator. Supervised workshop practice and apprenticeship support. Labelled sample listing. Not a real provider and not a placement.', 75, 115, 0, 'NZ-SAMPLE-274', 'SAMPLE-NZ-AP-274', 'Trade trainer (sample)', 'Sample Cover NZ', 'POL-SAMPLE-274', '2027-02-20', 'Documents Submitted', 'available', 4.10, 2, true, 'active', 'Sample documents submitted.'),
  ('00000000-0000-4000-8000-000000000275', '00000000-0000-4000-8000-000000000174', 'Sample — Tauranga Finish Painting', 'Fictional Bay of Plenty painter. Interior, exterior, and weatherboard finishes. Labelled sample listing. Not a real provider.', 70, 110, 50, 'NZ-SAMPLE-275', 'SAMPLE-NZ-PT-275', 'Painting (sample)', 'Sample Cover NZ', 'POL-SAMPLE-275', '2027-09-09', 'Unverified', 'available', 4.05, 1, true, 'active', 'No documents submitted yet.'),
  ('00000000-0000-4000-8000-000000000276', '00000000-0000-4000-8000-000000000175', 'Sample — Queenstown Building Co', 'Fictional Queenstown builder. Alterations, decks, and small alpine renovations. Labelled sample listing. Not a real provider.', 100, 155, 0, 'NZ-SAMPLE-276', 'SAMPLE-NZ-BD-276', 'Builder (sample)', 'Sample Cover NZ', 'POL-SAMPLE-276', '2027-03-15', 'Compliance Checked', 'available', 4.40, 5, true, 'active', 'Sample compliance notes only. Not an LBP verification.'),
  ('00000000-0000-4000-8000-000000000277', '00000000-0000-4000-8000-000000000176', 'Sample — Dunedin Accounting Desk', 'Fictional Dunedin accountant. Bookkeeping and small-business accounts. Labelled sample listing. Not a real provider and not tax advice.', 90, 140, 0, 'NZ-SAMPLE-277', 'SAMPLE-NZ-AC-277', 'Accountant (sample)', 'Sample Cover NZ', 'POL-SAMPLE-277', '2027-07-07', 'Compliance Checked', 'available', 4.35, 3, true, 'active', 'Sample compliance notes only. Not a government verification.')
on conflict (id) do nothing;

insert into tradie_trades (tradie_id, trade_slug) values
  ('00000000-0000-4000-8000-000000000266', 'plumbing'),
  ('00000000-0000-4000-8000-000000000267', 'carpentry'),
  ('00000000-0000-4000-8000-000000000268', 'hvac'),
  ('00000000-0000-4000-8000-000000000269', 'electrical'),
  ('00000000-0000-4000-8000-000000000270', 'teaching'),
  ('00000000-0000-4000-8000-000000000271', 'engineering'),
  ('00000000-0000-4000-8000-000000000272', 'nursing'),
  ('00000000-0000-4000-8000-000000000273', 'it-technology'),
  ('00000000-0000-4000-8000-000000000274', 'trade-education'),
  ('00000000-0000-4000-8000-000000000275', 'painting'),
  ('00000000-0000-4000-8000-000000000276', 'building'),
  ('00000000-0000-4000-8000-000000000277', 'accounting')
on conflict do nothing;

insert into tradie_service_areas (tradie_id, region, suburb)
select v.tradie_id::uuid, v.region, v.suburb
from (
  values
    ('00000000-0000-4000-8000-000000000266', 'Hamilton', 'Hamilton East'),
    ('00000000-0000-4000-8000-000000000267', 'Tauranga', 'Mount Maunganui'),
    ('00000000-0000-4000-8000-000000000268', 'Queenstown', 'Frankton'),
    ('00000000-0000-4000-8000-000000000269', 'Dunedin', 'North Dunedin'),
    ('00000000-0000-4000-8000-000000000270', 'Auckland', 'Grey Lynn'),
    ('00000000-0000-4000-8000-000000000271', 'Wellington', 'Te Aro'),
    ('00000000-0000-4000-8000-000000000272', 'Christchurch', 'Riccarton'),
    ('00000000-0000-4000-8000-000000000273', 'Auckland', 'Ponsonby'),
    ('00000000-0000-4000-8000-000000000274', 'Hamilton', 'Frankton'),
    ('00000000-0000-4000-8000-000000000275', 'Tauranga', 'Tauranga'),
    ('00000000-0000-4000-8000-000000000276', 'Queenstown', 'Queenstown'),
    ('00000000-0000-4000-8000-000000000277', 'Dunedin', 'Dunedin')
) as v(tradie_id, region, suburb)
where not exists (
  select 1
  from tradie_service_areas a
  where a.tradie_id = v.tradie_id::uuid
    and a.region = v.region
    and coalesce(a.suburb, '') = coalesce(v.suburb, '')
);

insert into jobs (id, customer_id, title, trade_slug, suburb, region, description, budget_min, budget_max, urgency, status, booked_quote_id, is_sample) values
  ('00000000-0000-4000-8000-000000000328', '00000000-0000-4000-8000-000000000026', 'Sample — Hot water check in Hamilton East', 'plumbing', 'Hamilton East', 'Hamilton', 'Sample Waikato job: inspect a struggling hot water cylinder and quote a repair or replacement.', 280, 1600, 'this_week', 'Open', null, true),
  ('00000000-0000-4000-8000-000000000329', '00000000-0000-4000-8000-000000000027', 'Sample — Deck repair in Mount Maunganui', 'carpentry', 'Mount Maunganui', 'Tauranga', 'Sample Bay of Plenty job: repair loose deck boards and quote a tidy-up of the outdoor stair.', 220, 980, 'flexible', 'Open', null, true),
  ('00000000-0000-4000-8000-000000000330', '00000000-0000-4000-8000-000000000028', 'Sample — Heat pump service in Frankton', 'hvac', 'Frankton', 'Queenstown', 'Sample Otago job: service two heat pumps before winter and report any faults.', 180, 520, 'this_week', 'Open', null, true),
  ('00000000-0000-4000-8000-000000000331', '00000000-0000-4000-8000-000000000029', 'Sample — Switchboard check in North Dunedin', 'electrical', 'North Dunedin', 'Dunedin', 'Sample Otago job: inspect an older switchboard and quote labelled circuits for a villa.', 700, 1600, 'flexible', 'Open', null, true),
  ('00000000-0000-4000-8000-000000000332', '00000000-0000-4000-8000-000000000030', 'Sample — Community nursing visit in Ponsonby', 'nursing', 'Ponsonby', 'Auckland', 'Sample Auckland job: a community nursing visit for a household needing lawful nursing support.', 80, 220, 'this_week', 'Open', null, true),
  ('00000000-0000-4000-8000-000000000333', '00000000-0000-4000-8000-000000000013', 'Sample — Relief teaching cover in Grey Lynn', 'teaching', 'Grey Lynn', 'Auckland', 'Sample Auckland job: short-term classroom relief teaching for a local school support request.', 70, 280, 'flexible', 'Open', null, true),
  ('00000000-0000-4000-8000-000000000334', '00000000-0000-4000-8000-000000000026', 'Sample — Office network check in Hamilton', 'it-technology', 'Hamilton East', 'Hamilton', 'Sample Waikato job: check a small office network and quote a tidy-up of cabling and Wi-Fi coverage.', 180, 640, 'flexible', 'Open', null, true),
  ('00000000-0000-4000-8000-000000000335', '00000000-0000-4000-8000-000000000027', 'Sample — Weatherboard repaint in Tauranga', 'painting', 'Tauranga', 'Tauranga', 'Sample Bay of Plenty job: prepare and repaint weathered weatherboards on a single-storey house.', 1800, 4200, 'flexible', 'Open', null, true)
on conflict (id) do nothing;
