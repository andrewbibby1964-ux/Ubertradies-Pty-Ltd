-- Global catalogue expansion for private/team testing.
-- All businesses, jobs, registrations and licence numbers remain fictional.

insert into users (id, email, password_hash, name, role, phone, suburb, region, is_demo) values
  ('00000000-0000-4000-8000-000000000013', 'aria.sample@ubertradies.example', 'locked', 'Aria Patel (Sample Customer)', 'customer', '0400 000 013', 'Ponsonby', 'Auckland', false),
  ('00000000-0000-4000-8000-000000000014', 'noah.sample@ubertradies.example', 'locked', 'Noah Reid (Sample Customer)', 'customer', '0400 000 014', 'Hackney', 'London', false),
  ('00000000-0000-4000-8000-000000000015', 'hana.sample@ubertradies.example', 'locked', 'Hana Lim (Sample Customer)', 'customer', '0400 000 015', 'Tiong Bahru', 'Singapore', false),
  ('00000000-0000-4000-8000-000000000016', 'omar.sample@ubertradies.example', 'locked', 'Omar Haddad (Sample Customer)', 'customer', '0400 000 016', 'Jumeirah', 'Dubai', false),
  ('00000000-0000-4000-8000-000000000121', 'wellington.plumbing@ubertradies.example', 'locked', 'Moana Te Rangi', 'tradie', '0400 000 121', 'Te Aro', 'Wellington', false),
  ('00000000-0000-4000-8000-000000000122', 'manchester.electrical@ubertradies.example', 'locked', 'Callum Price', 'tradie', '0400 000 122', 'Ancoats', 'Manchester', false),
  ('00000000-0000-4000-8000-000000000123', 'singapore.plumbing@ubertradies.example', 'locked', 'Nurul Aziz', 'tradie', '0400 000 123', 'Katong', 'Singapore', false),
  ('00000000-0000-4000-8000-000000000124', 'dubai.hvac@ubertradies.example', 'locked', 'Layla Mansour', 'tradie', '0400 000 124', 'JLT', 'Dubai', false),
  ('00000000-0000-4000-8000-000000000125', 'auckland.building@ubertradies.example', 'locked', 'James Walker', 'tradie', '0400 000 125', 'Grey Lynn', 'Auckland', false),
  ('00000000-0000-4000-8000-000000000126', 'london.carpentry@ubertradies.example', 'locked', 'Sophie Clarke', 'tradie', '0400 000 126', 'Peckham', 'London', false)
on conflict (email) do nothing;

insert into tradie_profiles (
  id, user_id, business_name, bio, hourly_rate_min, hourly_rate_max, callout_fee, abn, licence_number, licence_type,
  insurance_provider, insurance_policy, insurance_expiry, verification_status, availability, rating_avg, review_count, is_sample, listing_status, compliance_notes
) values
  ('00000000-0000-4000-8000-000000000222', '00000000-0000-4000-8000-000000000121', 'Sample — Te Aro Plumbing', 'Fictional Wellington plumber for the global catalogue. Hot water, leaks and bathroom repairs. Synthetic sample only.', 90, 125, 70, 'NZ-SAMPLE-222', 'SAMPLE-NZ-PL-222', 'Plumbing (sample)', 'Sample Cover NZ', 'POL-SAMPLE-222', '2027-07-07', 'Compliance Checked', 'available', 4.70, 6, true, 'active', 'Sample compliance notes only. Not a government verification.'),
  ('00000000-0000-4000-8000-000000000223', '00000000-0000-4000-8000-000000000122', 'Sample — Ancoats Electrical', 'Fictional Manchester electrician for the global catalogue. Consumer units, lighting and EV points. Synthetic sample only.', 85, 120, 55, 'UK-SAMPLE-223', 'SAMPLE-UK-EL-223', 'Electrical (sample)', 'Sample Cover UK', 'POL-SAMPLE-223', '2027-09-09', 'Documents Submitted', 'available', 4.50, 4, true, 'active', 'Sample documents submitted.'),
  ('00000000-0000-4000-8000-000000000224', '00000000-0000-4000-8000-000000000123', 'Sample — Katong Pipe & Drain', 'Fictional Singapore plumber for the global catalogue. Leaks, water heaters and condo fit-offs. Synthetic sample only.', 80, 115, 40, 'SG-SAMPLE-224', 'SAMPLE-SG-PL-224', 'Plumbing (sample)', 'Sample Cover SG', 'POL-SAMPLE-224', '2027-04-18', 'Under Review', 'limited', 4.60, 5, true, 'active', 'Sample review in progress.'),
  ('00000000-0000-4000-8000-000000000225', '00000000-0000-4000-8000-000000000124', 'Sample — JLT Climate Works', 'Fictional Dubai HVAC listing for the global catalogue. Split systems, chiller faults and seasonal servicing. Synthetic sample only.', 110, 160, 0, 'AE-SAMPLE-225', 'SAMPLE-AE-HV-225', 'HVAC (sample)', 'Sample Cover AE', 'POL-SAMPLE-225', '2027-11-01', 'Compliance Checked', 'available', 4.85, 11, true, 'active', 'Sample compliance notes only.'),
  ('00000000-0000-4000-8000-000000000226', '00000000-0000-4000-8000-000000000125', 'Sample — Grey Lynn Building Co', 'Fictional Auckland builder for the global catalogue. Kitchens, decks and small alterations. Synthetic sample only.', 95, 145, 0, 'NZ-SAMPLE-226', 'SAMPLE-NZ-BD-226', 'Builder (sample)', 'Sample Cover NZ', 'POL-SAMPLE-226', '2027-05-22', 'Compliance Checked', 'available', 4.78, 8, true, 'active', 'Sample compliance notes only.'),
  ('00000000-0000-4000-8000-000000000227', '00000000-0000-4000-8000-000000000126', 'Sample — Peckham Joinery', 'Fictional London carpentry listing for the global catalogue. Fitted storage, doors and timber repairs. Synthetic sample only.', 75, 110, 45, 'UK-SAMPLE-227', 'SAMPLE-UK-CA-227', 'Carpentry (sample)', 'Sample Cover UK', 'POL-SAMPLE-227', '2027-02-14', 'Unverified', 'available', 4.10, 2, true, 'active', 'No documents submitted yet.')
on conflict (id) do nothing;

insert into tradie_trades (tradie_id, trade_slug) values
  ('00000000-0000-4000-8000-000000000222', 'plumbing'),
  ('00000000-0000-4000-8000-000000000223', 'electrical'),
  ('00000000-0000-4000-8000-000000000224', 'plumbing'),
  ('00000000-0000-4000-8000-000000000225', 'hvac'),
  ('00000000-0000-4000-8000-000000000226', 'building'),
  ('00000000-0000-4000-8000-000000000226', 'carpentry'),
  ('00000000-0000-4000-8000-000000000227', 'carpentry')
on conflict do nothing;

insert into tradie_service_areas (tradie_id, region, suburb) values
  ('00000000-0000-4000-8000-000000000222', 'Wellington', 'Te Aro'),
  ('00000000-0000-4000-8000-000000000223', 'Manchester', 'Ancoats'),
  ('00000000-0000-4000-8000-000000000224', 'Singapore', 'Katong'),
  ('00000000-0000-4000-8000-000000000225', 'Dubai', 'JLT'),
  ('00000000-0000-4000-8000-000000000226', 'Auckland', 'Grey Lynn'),
  ('00000000-0000-4000-8000-000000000227', 'London', 'Peckham');

insert into jobs (id, customer_id, title, trade_slug, suburb, region, description, budget_min, budget_max, urgency, status, booked_quote_id, is_sample) values
  ('00000000-0000-4000-8000-000000000311', '00000000-0000-4000-8000-000000000013', 'Sample — Switchboard check in Ponsonby', 'electrical', 'Ponsonby', 'Auckland', 'Sample global job: inspect an older switchboard and quote RCD protection for a villa.', 900, 1800, 'this_week', 'Open', null, true),
  ('00000000-0000-4000-8000-000000000312', '00000000-0000-4000-8000-000000000014', 'Sample — Leaking kitchen tap in Hackney', 'plumbing', 'Hackney', 'London', 'Sample global job: kitchen tap dripping overnight. Diagnose and repair or replace.', 120, 280, 'urgent', 'Open', null, true),
  ('00000000-0000-4000-8000-000000000313', '00000000-0000-4000-8000-000000000015', 'Sample — Condo air-con service', 'hvac', 'Tiong Bahru', 'Singapore', 'Sample global job: service two split systems before the warmer months.', 180, 320, 'flexible', 'Quoted', null, true),
  ('00000000-0000-4000-8000-000000000314', '00000000-0000-4000-8000-000000000016', 'Sample — Villa solar inspection', 'solar', 'Jumeirah', 'Dubai', 'Sample global job: inspect rooftop solar after dust season and report inverter health.', 400, 900, 'flexible', 'Open', null, true),
  ('00000000-0000-4000-8000-000000000315', '00000000-0000-4000-8000-000000000013', 'Sample — Bathroom leak in Te Aro', 'plumbing', 'Te Aro', 'Wellington', 'Sample global job: water staining under a first-floor bathroom. Trace and repair.', 350, 780, 'this_week', 'Open', null, true),
  ('00000000-0000-4000-8000-000000000316', '00000000-0000-4000-8000-000000000014', 'Sample — Consumer unit upgrade in Ancoats', 'electrical', 'Ancoats', 'Manchester', 'Sample global job: replace an older consumer unit and label circuits in a terrace.', 700, 1400, 'flexible', 'Open', null, true)
on conflict (id) do nothing;

insert into quotes (id, job_id, tradie_id, price, timeframe, scope_notes, line_items, status, is_sample) values
  ('00000000-0000-4000-8000-000000000407', '00000000-0000-4000-8000-000000000313', '00000000-0000-4000-8000-000000000218', 260, 'Half day', 'Sample Singapore HVAC service quote.', '[{"label":"Two split-system services","amount":260}]', 'submitted', true)
on conflict (id) do nothing;

update tradie_profiles
set bio = replace(bio, ' Cross-border and international pathways are Deferred — future phase.', ' Global catalogue listing for private/team testing. Public cross-border launch stays held.')
where bio like '%Deferred — future phase%';
