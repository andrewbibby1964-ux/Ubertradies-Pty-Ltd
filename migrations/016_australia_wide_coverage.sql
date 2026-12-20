-- Australia-wide starter coverage. Sample listings are fictional and labelled.
-- Existing records are preserved. Inserts are idempotent.

insert into users (id, email, password_hash, name, role, phone, suburb, region, is_demo) values
  ('00000000-0000-4000-8000-000000000024', 'melbourne.sample@ubertradies.example', 'locked', 'Alex Rivera (Sample Customer)', 'customer', '0400 000 024', 'Brunswick', 'Melbourne', false),
  ('00000000-0000-4000-8000-000000000025', 'brisbane.sample@ubertradies.example', 'locked', 'Sam Nguyen (Sample Customer)', 'customer', '0400 000 025', 'West End', 'Brisbane', false),
  ('00000000-0000-4000-8000-000000000157', 'melbourne.it@ubertradies.example', 'locked', 'Jordan Hale', 'tradie', '0400 000 157', 'Carlton', 'Melbourne', false),
  ('00000000-0000-4000-8000-000000000158', 'brisbane.logistics@ubertradies.example', 'locked', 'Casey Morgan', 'tradie', '0400 000 158', 'Fortitude Valley', 'Brisbane', false),
  ('00000000-0000-4000-8000-000000000159', 'perth.engineering@ubertradies.example', 'locked', 'Riley Chen', 'tradie', '0400 000 159', 'Subiaco', 'Perth', false),
  ('00000000-0000-4000-8000-000000000160', 'adelaide.teaching@ubertradies.example', 'locked', 'Morgan Ellis', 'tradie', '0400 000 160', 'Norwood', 'Adelaide', false),
  ('00000000-0000-4000-8000-000000000161', 'hobart.care@ubertradies.example', 'locked', 'Taylor Brooks', 'tradie', '0400 000 161', 'Sandy Bay', 'Hobart', false),
  ('00000000-0000-4000-8000-000000000162', 'canberra.accounting@ubertradies.example', 'locked', 'Alex Quinn', 'tradie', '0400 000 162', 'Braddon', 'Canberra', false),
  ('00000000-0000-4000-8000-000000000163', 'darwin.electrical@ubertradies.example', 'locked', 'Jamie Cole', 'tradie', '0400 000 163', 'Stuart Park', 'Darwin', false),
  ('00000000-0000-4000-8000-000000000164', 'melbourne.apprentice@ubertradies.example', 'locked', 'Samira Cole', 'tradie', '0400 000 164', 'Brunswick', 'Melbourne', false)
on conflict (email) do nothing;

insert into tradie_profiles (
  id, user_id, business_name, bio, hourly_rate_min, hourly_rate_max, callout_fee, abn, licence_number, licence_type,
  insurance_provider, insurance_policy, insurance_expiry, verification_status, availability, rating_avg, review_count, is_sample, listing_status, compliance_notes
) values
  ('00000000-0000-4000-8000-000000000258', '00000000-0000-4000-8000-000000000157', 'Sample — Carlton IT Support', 'Fictional Melbourne IT support listing. Networks, devices, and small-business technology help. Labelled sample listing. Not a real provider.', 90, 140, 0, '00 000 000 258', 'SAMPLE-VIC-IT-258', 'IT services (sample)', 'Sample Cover AU', 'POL-SAMPLE-258', '2027-08-18', 'Documents Submitted', 'available', 4.35, 3, true, 'active', 'Sample documents submitted.'),
  ('00000000-0000-4000-8000-000000000259', '00000000-0000-4000-8000-000000000158', 'Sample — Valley Logistics Crew', 'Fictional Brisbane logistics listing. Local deliveries, site runs, and warehouse support. Labelled sample listing. Not a real provider.', 70, 110, 40, '00 000 000 259', 'SAMPLE-QLD-LG-259', 'Transport (sample)', 'Sample Cover AU', 'POL-SAMPLE-259', '2027-05-02', 'Under Review', 'available', 4.20, 2, true, 'active', 'Sample review in progress.'),
  ('00000000-0000-4000-8000-000000000260', '00000000-0000-4000-8000-000000000159', 'Sample — Subiaco Engineering Studio', 'Fictional Perth engineering listing. Site advice and engineering reports. Labelled sample listing. Not a real provider.', 120, 180, 0, '00 000 000 260', 'SAMPLE-WA-EN-260', 'Engineer (sample)', 'Sample Cover AU', 'POL-SAMPLE-260', '2027-09-11', 'Compliance Checked', 'available', 4.55, 5, true, 'active', 'Sample compliance notes only. Not a government verification.'),
  ('00000000-0000-4000-8000-000000000261', '00000000-0000-4000-8000-000000000160', 'Sample — Norwood Classroom Teaching', 'Fictional Adelaide teacher listing. Classroom and relief teaching. Labelled sample listing. Not a real provider.', 70, 110, 0, '00 000 000 261', 'SAMPLE-SA-TE-261', 'Teacher (sample)', 'Sample Cover AU', 'POL-SAMPLE-261', '2027-03-28', 'Documents Submitted', 'available', 4.25, 2, true, 'active', 'Sample documents submitted.'),
  ('00000000-0000-4000-8000-000000000262', '00000000-0000-4000-8000-000000000161', 'Sample — Sandy Bay Care Support', 'Fictional Hobart care listing. Community care and household support. Labelled sample listing. Not a real provider and not medical advice.', 55, 85, 0, '00 000 000 262', 'SAMPLE-TAS-CA-262', 'Care worker (sample)', 'Sample Cover AU', 'POL-SAMPLE-262', '2027-06-14', 'Unverified', 'available', 4.10, 1, true, 'active', 'No documents submitted yet.'),
  ('00000000-0000-4000-8000-000000000263', '00000000-0000-4000-8000-000000000162', 'Sample — Braddon Accounting Desk', 'Fictional Canberra accountant. Bookkeeping and small-business accounts. Labelled sample listing. Not a real provider and not tax advice.', 95, 145, 0, '00 000 000 263', 'SAMPLE-ACT-AC-263', 'Accountant (sample)', 'Sample Cover AU', 'POL-SAMPLE-263', '2027-11-01', 'Compliance Checked', 'available', 4.40, 4, true, 'active', 'Sample compliance notes only. Not a government verification.'),
  ('00000000-0000-4000-8000-000000000264', '00000000-0000-4000-8000-000000000163', 'Sample — Stuart Park Electrical', 'Fictional Darwin electrician. Fault finding, lighting, and switchboard checks. Labelled sample listing. Not a real provider.', 110, 155, 90, '00 000 000 264', 'SAMPLE-NT-EL-264', 'Electrical (sample)', 'Sample Cover AU', 'POL-SAMPLE-264', '2027-04-19', 'Documents Submitted', 'limited', 4.30, 3, true, 'active', 'Sample documents submitted.'),
  ('00000000-0000-4000-8000-000000000265', '00000000-0000-4000-8000-000000000164', 'Sample — Brunswick Trade Pathways', 'Fictional Melbourne trade educator. Supervised workshop practice and apprenticeship support. Labelled sample listing. Not a real provider and not a placement.', 80, 120, 0, '00 000 000 265', 'SAMPLE-VIC-AP-265', 'Trade trainer (sample)', 'Sample Cover AU', 'POL-SAMPLE-265', '2027-07-07', 'Under Review', 'available', 4.15, 2, true, 'active', 'Sample review in progress.')
on conflict (id) do nothing;

insert into tradie_trades (tradie_id, trade_slug) values
  ('00000000-0000-4000-8000-000000000258', 'it-technology'),
  ('00000000-0000-4000-8000-000000000259', 'transport-logistics'),
  ('00000000-0000-4000-8000-000000000260', 'engineering'),
  ('00000000-0000-4000-8000-000000000261', 'teaching'),
  ('00000000-0000-4000-8000-000000000262', 'care-support'),
  ('00000000-0000-4000-8000-000000000263', 'accounting'),
  ('00000000-0000-4000-8000-000000000264', 'electrical'),
  ('00000000-0000-4000-8000-000000000265', 'trade-education')
on conflict do nothing;

insert into tradie_service_areas (tradie_id, region, suburb)
select v.tradie_id::uuid, v.region, v.suburb
from (
  values
    ('00000000-0000-4000-8000-000000000258', 'Melbourne', 'Carlton'),
    ('00000000-0000-4000-8000-000000000259', 'Brisbane', 'Fortitude Valley'),
    ('00000000-0000-4000-8000-000000000260', 'Perth', 'Subiaco'),
    ('00000000-0000-4000-8000-000000000261', 'Adelaide', 'Norwood'),
    ('00000000-0000-4000-8000-000000000262', 'Hobart', 'Sandy Bay'),
    ('00000000-0000-4000-8000-000000000263', 'Canberra', 'Braddon'),
    ('00000000-0000-4000-8000-000000000264', 'Darwin', 'Stuart Park'),
    ('00000000-0000-4000-8000-000000000265', 'Melbourne', 'Brunswick')
) as v(tradie_id, region, suburb)
where not exists (
  select 1
  from tradie_service_areas a
  where a.tradie_id = v.tradie_id::uuid
    and a.region = v.region
    and coalesce(a.suburb, '') = coalesce(v.suburb, '')
);

insert into jobs (id, customer_id, title, trade_slug, suburb, region, description, budget_min, budget_max, urgency, status, booked_quote_id, is_sample) values
  ('00000000-0000-4000-8000-000000000326', '00000000-0000-4000-8000-000000000024', 'Sample — Office network check in Carlton', 'it-technology', 'Carlton', 'Melbourne', 'Sample Victorian job: check a small office network and quote a tidy-up of cabling and Wi-Fi coverage.', 180, 640, 'this_week', 'Open', null, true),
  ('00000000-0000-4000-8000-000000000327', '00000000-0000-4000-8000-000000000025', 'Sample — Local delivery support in West End', 'transport-logistics', 'West End', 'Brisbane', 'Sample Queensland job: arrange a labelled sample delivery run for boxed household goods within Brisbane.', 120, 380, 'flexible', 'Open', null, true)
on conflict (id) do nothing;
