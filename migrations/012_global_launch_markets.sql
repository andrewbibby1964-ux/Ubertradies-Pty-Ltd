-- Expand labelled sample coverage for the staged global launch.
-- All businesses, jobs, registrations and licence numbers remain fictional.

insert into users (id, email, password_hash, name, role, phone, suburb, region, is_demo) values
  ('00000000-0000-4000-8000-000000000017', 'goldcoast.sample@ubertradies.example', 'locked', 'Riley Hart (Sample Customer)', 'customer', '0400 000 017', 'Southport', 'Gold Coast', false),
  ('00000000-0000-4000-8000-000000000018', 'toronto.sample@ubertradies.example', 'locked', 'Morgan Lee (Sample Customer)', 'customer', '0400 000 018', 'Queen West', 'Toronto', false),
  ('00000000-0000-4000-8000-000000000019', 'newyork.sample@ubertradies.example', 'locked', 'Jamie Cole (Sample Customer)', 'customer', '0400 000 019', 'Brooklyn', 'New York', false),
  ('00000000-0000-4000-8000-000000000020', 'hongkong.sample@ubertradies.example', 'locked', 'Chris Tam (Sample Customer)', 'customer', '0400 000 020', 'Wan Chai', 'Hong Kong', false),
  ('00000000-0000-4000-8000-000000000127', 'goldcoast.plumbing@ubertradies.example', 'locked', 'Harper Quinn', 'tradie', '0400 000 127', 'Southport', 'Gold Coast', false),
  ('00000000-0000-4000-8000-000000000128', 'canberra.electrical@ubertradies.example', 'locked', 'Alex Rivera', 'tradie', '0400 000 128', 'Braddon', 'Canberra', false),
  ('00000000-0000-4000-8000-000000000129', 'hobart.carpentry@ubertradies.example', 'locked', 'Sam Nguyen', 'tradie', '0400 000 129', 'Battery Point', 'Hobart', false),
  ('00000000-0000-4000-8000-000000000130', 'darwin.hvac@ubertradies.example', 'locked', 'Casey Brooks', 'tradie', '0400 000 130', 'Stuart Park', 'Darwin', false),
  ('00000000-0000-4000-8000-000000000131', 'christchurch.roofing@ubertradies.example', 'locked', 'Jordan Ellis', 'tradie', '0400 000 131', 'Riccarton', 'Christchurch', false),
  ('00000000-0000-4000-8000-000000000132', 'birmingham.plumbing@ubertradies.example', 'locked', 'Taylor Grant', 'tradie', '0400 000 132', 'Digbeth', 'Birmingham', false),
  ('00000000-0000-4000-8000-000000000133', 'toronto.electrical@ubertradies.example', 'locked', 'Avery Chen', 'tradie', '0400 000 133', 'Queen West', 'Toronto', false),
  ('00000000-0000-4000-8000-000000000134', 'vancouver.building@ubertradies.example', 'locked', 'Riley Singh', 'tradie', '0400 000 134', 'Kitsilano', 'Vancouver', false),
  ('00000000-0000-4000-8000-000000000135', 'newyork.painting@ubertradies.example', 'locked', 'Morgan Blake', 'tradie', '0400 000 135', 'Brooklyn', 'New York', false),
  ('00000000-0000-4000-8000-000000000136', 'losangeles.solar@ubertradies.example', 'locked', 'Jamie Patel', 'tradie', '0400 000 136', 'Silver Lake', 'Los Angeles', false),
  ('00000000-0000-4000-8000-000000000137', 'hongkong.hvac@ubertradies.example', 'locked', 'Chris Wong', 'tradie', '0400 000 137', 'Wan Chai', 'Hong Kong', false)
on conflict (email) do nothing;

insert into tradie_profiles (
  id, user_id, business_name, bio, hourly_rate_min, hourly_rate_max, callout_fee, abn, licence_number, licence_type,
  insurance_provider, insurance_policy, insurance_expiry, verification_status, availability, rating_avg, review_count, is_sample, listing_status, compliance_notes
) values
  ('00000000-0000-4000-8000-000000000228', '00000000-0000-4000-8000-000000000127', 'Sample — Southport Plumbing', 'Fictional Gold Coast plumber. Hot water, leaks and bathroom repairs. Labelled sample listing. Not a real provider.', 95, 135, 80, '00 000 000 228', 'SAMPLE-AU-PL-228', 'Plumbing (sample)', 'Sample Cover AU', 'POL-SAMPLE-228', '2027-06-12', 'Compliance Checked', 'available', 4.70, 7, true, 'active', 'Sample compliance notes only. Not a government verification.'),
  ('00000000-0000-4000-8000-000000000229', '00000000-0000-4000-8000-000000000128', 'Sample — Braddon Electrical', 'Fictional Canberra electrician. Switchboards, lighting and fault finding. Labelled sample listing. Not a real provider.', 100, 140, 75, '00 000 000 229', 'SAMPLE-AU-EL-229', 'Electrical (sample)', 'Sample Cover AU', 'POL-SAMPLE-229', '2027-08-03', 'Documents Submitted', 'available', 4.40, 3, true, 'active', 'Sample documents submitted.'),
  ('00000000-0000-4000-8000-000000000230', '00000000-0000-4000-8000-000000000129', 'Sample — Battery Point Carpentry', 'Fictional Hobart carpenter. Decks, doors and renovation carpentry. Labelled sample listing. Not a real provider.', 80, 120, 65, '00 000 000 230', 'SAMPLE-AU-CA-230', 'Carpentry (sample)', 'Sample Cover AU', 'POL-SAMPLE-230', '2027-03-19', 'Under Review', 'limited', 4.55, 5, true, 'active', 'Sample review in progress.'),
  ('00000000-0000-4000-8000-000000000231', '00000000-0000-4000-8000-000000000130', 'Sample — Stuart Park Climate', 'Fictional Darwin HVAC listing. Split systems and seasonal servicing. Labelled sample listing. Not a real provider.', 105, 150, 90, '00 000 000 231', 'SAMPLE-AU-HV-231', 'HVAC (sample)', 'Sample Cover AU', 'POL-SAMPLE-231', '2027-10-08', 'Compliance Checked', 'available', 4.80, 9, true, 'active', 'Sample compliance notes only. Not a government verification.'),
  ('00000000-0000-4000-8000-000000000232', '00000000-0000-4000-8000-000000000131', 'Sample — Riccarton Roofing', 'Fictional Christchurch roofer. Leak tracing, gutters and restorations. Labelled sample listing. Not a real provider.', 90, 130, 70, 'NZ-SAMPLE-232', 'SAMPLE-NZ-RF-232', 'Roofing (sample)', 'Sample Cover NZ', 'POL-SAMPLE-232', '2027-05-01', 'Compliance Checked', 'available', 4.65, 6, true, 'active', 'Sample compliance notes only. Not a government verification.'),
  ('00000000-0000-4000-8000-000000000233', '00000000-0000-4000-8000-000000000132', 'Sample — Digbeth Pipeworks', 'Fictional Birmingham plumber. Leaks, boilers and bathroom fit-offs. Labelled sample listing. Not a real provider.', 70, 105, 50, 'UK-SAMPLE-233', 'SAMPLE-UK-PL-233', 'Plumbing (sample)', 'Sample Cover UK', 'POL-SAMPLE-233', '2027-07-21', 'Unverified', 'available', 4.20, 2, true, 'active', 'No documents submitted yet.'),
  ('00000000-0000-4000-8000-000000000234', '00000000-0000-4000-8000-000000000133', 'Sample — Queen West Electrical', 'Fictional Toronto electrician. Panels, lighting and EV chargers. Labelled sample listing. Not a real provider.', 85, 125, 60, 'CA-SAMPLE-234', 'SAMPLE-CA-EL-234', 'Electrical (sample)', 'Sample Cover CA', 'POL-SAMPLE-234', '2027-09-14', 'Compliance Checked', 'available', 4.75, 8, true, 'active', 'Sample compliance notes only. Not a government verification.'),
  ('00000000-0000-4000-8000-000000000235', '00000000-0000-4000-8000-000000000134', 'Sample — Kitsilano Building Co', 'Fictional Vancouver builder. Kitchens, decks and small alterations. Labelled sample listing. Not a real provider.', 90, 140, 0, 'CA-SAMPLE-235', 'SAMPLE-CA-BD-235', 'Builder (sample)', 'Sample Cover CA', 'POL-SAMPLE-235', '2027-04-27', 'Documents Submitted', 'available', 4.50, 4, true, 'active', 'Sample documents submitted.'),
  ('00000000-0000-4000-8000-000000000236', '00000000-0000-4000-8000-000000000135', 'Sample — Brooklyn Finish Painting', 'Fictional New York painter. Interior, exterior and apartment turnovers. Labelled sample listing. Not a real provider.', 65, 95, 0, 'US-SAMPLE-236', 'SAMPLE-US-PT-236', 'Painting (sample)', 'Sample Cover US', 'POL-SAMPLE-236', '2027-02-18', 'Under Review', 'available', 4.35, 5, true, 'active', 'Sample review in progress.'),
  ('00000000-0000-4000-8000-000000000237', '00000000-0000-4000-8000-000000000136', 'Sample — Silver Lake Solar', 'Fictional Los Angeles solar listing. Rooftop PV checks and inverter faults. Labelled sample listing. Not a real provider.', 95, 145, 0, 'US-SAMPLE-237', 'SAMPLE-US-SO-237', 'Solar (sample)', 'Sample Cover US', 'POL-SAMPLE-237', '2027-11-11', 'Compliance Checked', 'available', 4.82, 10, true, 'active', 'Sample compliance notes only. Not a government verification.'),
  ('00000000-0000-4000-8000-000000000238', '00000000-0000-4000-8000-000000000137', 'Sample — Wan Chai Climate', 'Fictional Hong Kong HVAC listing. Split systems and condo servicing. Labelled sample listing. Not a real provider.', 80, 120, 40, 'HK-SAMPLE-238', 'SAMPLE-HK-HV-238', 'HVAC (sample)', 'Sample Cover HK', 'POL-SAMPLE-238', '2027-01-30', 'Compliance Checked', 'limited', 4.60, 6, true, 'active', 'Sample compliance notes only. Not a government verification.')
on conflict (id) do nothing;

insert into tradie_trades (tradie_id, trade_slug) values
  ('00000000-0000-4000-8000-000000000228', 'plumbing'),
  ('00000000-0000-4000-8000-000000000229', 'electrical'),
  ('00000000-0000-4000-8000-000000000230', 'carpentry'),
  ('00000000-0000-4000-8000-000000000231', 'hvac'),
  ('00000000-0000-4000-8000-000000000232', 'roofing'),
  ('00000000-0000-4000-8000-000000000233', 'plumbing'),
  ('00000000-0000-4000-8000-000000000234', 'electrical'),
  ('00000000-0000-4000-8000-000000000235', 'building'),
  ('00000000-0000-4000-8000-000000000236', 'painting'),
  ('00000000-0000-4000-8000-000000000237', 'solar'),
  ('00000000-0000-4000-8000-000000000238', 'hvac')
on conflict do nothing;

insert into tradie_service_areas (tradie_id, region, suburb) values
  ('00000000-0000-4000-8000-000000000228', 'Gold Coast', 'Southport'),
  ('00000000-0000-4000-8000-000000000229', 'Canberra', 'Braddon'),
  ('00000000-0000-4000-8000-000000000230', 'Hobart', 'Battery Point'),
  ('00000000-0000-4000-8000-000000000231', 'Darwin', 'Stuart Park'),
  ('00000000-0000-4000-8000-000000000232', 'Christchurch', 'Riccarton'),
  ('00000000-0000-4000-8000-000000000233', 'Birmingham', 'Digbeth'),
  ('00000000-0000-4000-8000-000000000234', 'Toronto', 'Queen West'),
  ('00000000-0000-4000-8000-000000000235', 'Vancouver', 'Kitsilano'),
  ('00000000-0000-4000-8000-000000000236', 'New York', 'Brooklyn'),
  ('00000000-0000-4000-8000-000000000237', 'Los Angeles', 'Silver Lake'),
  ('00000000-0000-4000-8000-000000000238', 'Hong Kong', 'Wan Chai');

insert into jobs (id, customer_id, title, trade_slug, suburb, region, description, budget_min, budget_max, urgency, status, booked_quote_id, is_sample) values
  ('00000000-0000-4000-8000-000000000317', '00000000-0000-4000-8000-000000000017', 'Sample — Hot water check in Southport', 'plumbing', 'Southport', 'Gold Coast', 'Sample Australian job: inspect a struggling hot water unit and quote a repair or replacement.', 280, 1600, 'this_week', 'Open', null, true),
  ('00000000-0000-4000-8000-000000000318', '00000000-0000-4000-8000-000000000018', 'Sample — Panel inspection in Queen West', 'electrical', 'Queen West', 'Toronto', 'Sample Canadian job: inspect an older electrical panel and quote labelled circuits.', 220, 980, 'flexible', 'Open', null, true),
  ('00000000-0000-4000-8000-000000000319', '00000000-0000-4000-8000-000000000019', 'Sample — Apartment repaint in Brooklyn', 'painting', 'Brooklyn', 'New York', 'Sample United States job: repaint a two-bedroom apartment before a new tenancy.', 900, 2400, 'flexible', 'Open', null, true),
  ('00000000-0000-4000-8000-000000000320', '00000000-0000-4000-8000-000000000020', 'Sample — Split-system service in Wan Chai', 'hvac', 'Wan Chai', 'Hong Kong', 'Sample global job: service two split systems in a high-rise apartment.', 180, 420, 'this_week', 'Open', null, true)
on conflict (id) do nothing;

update tradie_profiles
set bio = replace(bio, ' Global catalogue listing. Cross-border live pathways stay deferred.', ' Labelled sample listing for this live market. Not a real provider.')
where bio like '%Cross-border live pathways stay deferred%';

update tradie_profiles
set bio = replace(bio, 'Fictional Wellington plumber for the global catalogue.', 'Fictional Wellington plumber.')
where bio like '%global catalogue%';

update tradie_profiles
set bio = replace(bio, 'Fictional Manchester electrician for the global catalogue.', 'Fictional Manchester electrician.')
where bio like '%global catalogue%';

update tradie_profiles
set bio = replace(bio, 'Fictional Singapore plumber for the global catalogue.', 'Fictional Singapore plumber.')
where bio like '%global catalogue%';

update tradie_profiles
set bio = replace(bio, 'Fictional Dubai HVAC listing for the global catalogue.', 'Fictional Dubai HVAC listing.')
where bio like '%global catalogue%';

update tradie_profiles
set bio = replace(bio, 'Fictional Auckland builder for the global catalogue.', 'Fictional Auckland builder.')
where bio like '%global catalogue%';

update tradie_profiles
set bio = replace(bio, 'Fictional London carpentry listing for the global catalogue.', 'Fictional London carpentry listing.')
where bio like '%global catalogue%';
