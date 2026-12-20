-- Open trainer and educator categories, with labelled sample listings only.
-- All businesses, registrations and licence numbers are fictional.

insert into users (id, email, password_hash, name, role, phone, suburb, region, is_demo) values
  ('00000000-0000-4000-8000-000000000021', 'training.sample@ubertradies.example', 'locked', 'Alex Morgan (Sample Customer)', 'customer', '0400 000 021', 'Newcastle', 'Newcastle', false),
  ('00000000-0000-4000-8000-000000000138', 'harbour.nurse.ed@ubertradies.example', 'locked', 'Priya Shah', 'tradie', '0400 000 138', 'Camperdown', 'Sydney', false),
  ('00000000-0000-4000-8000-000000000139', 'hunter.trade.ed@ubertradies.example', 'locked', 'Noah Bennett', 'tradie', '0400 000 139', 'Hamilton', 'Newcastle', false),
  ('00000000-0000-4000-8000-000000000140', 'coast.english@ubertradies.example', 'locked', 'Mei Lawson', 'tradie', '0400 000 140', 'Gosford', 'Central Coast', false),
  ('00000000-0000-4000-8000-000000000141', 'innerwest.teaching@ubertradies.example', 'locked', 'Hannah Brooks', 'tradie', '0400 000 141', 'Marrickville', 'Sydney', false),
  ('00000000-0000-4000-8000-000000000142', 'parramatta.tutor@ubertradies.example', 'locked', 'Omar Haddad', 'tradie', '0400 000 142', 'Parramatta', 'Sydney', false),
  ('00000000-0000-4000-8000-000000000143', 'newcastle.whs@ubertradies.example', 'locked', 'Casey Walsh', 'tradie', '0400 000 143', 'Charlestown', 'Newcastle', false),
  ('00000000-0000-4000-8000-000000000144', 'wider.training@ubertradies.example', 'locked', 'Riley Chen', 'tradie', '0400 000 144', 'Wollongong', 'Wider NSW', false)
on conflict (email) do nothing;

insert into tradie_profiles (
  id, user_id, business_name, bio, hourly_rate_min, hourly_rate_max, callout_fee, abn, licence_number, licence_type,
  insurance_provider, insurance_policy, insurance_expiry, verification_status, availability, rating_avg, review_count, is_sample, listing_status, compliance_notes
) values
  ('00000000-0000-4000-8000-000000000239', '00000000-0000-4000-8000-000000000138', 'Sample — Harbour Nurse Education', 'Fictional Sydney nurse educator. Clinical skills refreshers and ward teaching for enrolled and registered nurses. Labelled sample listing. Not a real provider.', 90, 140, 0, '00 000 000 239', 'SAMPLE-NSW-NE-239', 'Nurse educator (sample)', 'Sample Cover AU', 'POL-SAMPLE-239', '2027-08-18', 'Documents Submitted', 'available', 4.40, 4, true, 'active', 'Sample documents submitted.'),
  ('00000000-0000-4000-8000-000000000240', '00000000-0000-4000-8000-000000000139', 'Sample — Hunter Trade Skills Academy', 'Fictional Newcastle trade educator. Carpentry, electrical theory support, and apprentice workshop sessions. Labelled sample listing. Not a real provider.', 85, 125, 0, '00 000 000 240', 'SAMPLE-NSW-TE-240', 'Trade teacher (sample)', 'Sample Cover AU', 'POL-SAMPLE-240', '2027-05-22', 'Compliance Checked', 'available', 4.55, 6, true, 'active', 'Sample compliance notes only. Not a government verification.'),
  ('00000000-0000-4000-8000-000000000241', '00000000-0000-4000-8000-000000000140', 'Sample — Coast English Language Studio', 'Fictional Central Coast English teacher. Conversational English, workplace English, and lessons for people new to Australia. Labelled sample listing. Not a real provider.', 60, 95, 0, '00 000 000 241', 'SAMPLE-NSW-EN-241', 'English language teacher (sample)', 'Sample Cover AU', 'POL-SAMPLE-241', '2027-03-11', 'Under Review', 'available', 4.35, 5, true, 'active', 'Sample review in progress.'),
  ('00000000-0000-4000-8000-000000000242', '00000000-0000-4000-8000-000000000141', 'Sample — Inner West Classroom Teaching', 'Fictional Sydney teacher. Primary and secondary classroom teaching, relief teaching, and subject support. Labelled sample listing. Not a real provider.', 70, 110, 0, '00 000 000 242', 'SAMPLE-NSW-TC-242', 'Teacher (sample)', 'Sample Cover AU', 'POL-SAMPLE-242', '2027-09-02', 'Compliance Checked', 'limited', 4.50, 7, true, 'active', 'Sample compliance notes only. Not a government verification.'),
  ('00000000-0000-4000-8000-000000000243', '00000000-0000-4000-8000-000000000142', 'Sample — Parramatta Tutoring Studio', 'Fictional Sydney tutor. Maths, science, and exam preparation for school students. Labelled sample listing. Not a real provider.', 55, 85, 0, '00 000 000 243', 'SAMPLE-NSW-TU-243', 'Tutor (sample)', 'Sample Cover AU', 'POL-SAMPLE-243', '2027-01-27', 'Unverified', 'available', 4.20, 2, true, 'active', 'No documents submitted yet.'),
  ('00000000-0000-4000-8000-000000000244', '00000000-0000-4000-8000-000000000143', 'Sample — Newcastle Workplace Training', 'Fictional Newcastle workplace trainer. First aid refreshers, WHS inductions, and short professional courses. Labelled sample listing. Not a real provider.', 95, 150, 40, '00 000 000 244', 'SAMPLE-NSW-WT-244', 'Workplace trainer (sample)', 'Sample Cover AU', 'POL-SAMPLE-244', '2027-06-16', 'Documents Submitted', 'available', 4.45, 3, true, 'active', 'Sample documents submitted.'),
  ('00000000-0000-4000-8000-000000000245', '00000000-0000-4000-8000-000000000144', 'Sample — Illawarra Community Training', 'Fictional Wider NSW educator for community courses, coaching, and other training not listed in a named category. Labelled sample listing. Not a real provider.', 65, 100, 0, '00 000 000 245', 'SAMPLE-NSW-OT-245', 'Educator (sample)', 'Sample Cover AU', 'POL-SAMPLE-245', '2027-11-05', 'Unverified', 'available', 4.10, 1, true, 'active', 'No documents submitted yet.')
on conflict (id) do nothing;

insert into tradie_trades (tradie_id, trade_slug) values
  ('00000000-0000-4000-8000-000000000239', 'nurse-education'),
  ('00000000-0000-4000-8000-000000000240', 'trade-education'),
  ('00000000-0000-4000-8000-000000000241', 'english-teaching'),
  ('00000000-0000-4000-8000-000000000242', 'teaching'),
  ('00000000-0000-4000-8000-000000000243', 'tutoring'),
  ('00000000-0000-4000-8000-000000000244', 'workplace-training'),
  ('00000000-0000-4000-8000-000000000245', 'other-training')
on conflict do nothing;

insert into tradie_service_areas (tradie_id, region, suburb)
select v.tradie_id::uuid, v.region, v.suburb
from (
  values
    ('00000000-0000-4000-8000-000000000239', 'Sydney', 'Camperdown'),
    ('00000000-0000-4000-8000-000000000240', 'Newcastle', 'Hamilton'),
    ('00000000-0000-4000-8000-000000000241', 'Central Coast', 'Gosford'),
    ('00000000-0000-4000-8000-000000000242', 'Sydney', 'Marrickville'),
    ('00000000-0000-4000-8000-000000000243', 'Sydney', 'Parramatta'),
    ('00000000-0000-4000-8000-000000000244', 'Newcastle', 'Charlestown'),
    ('00000000-0000-4000-8000-000000000245', 'Wider NSW', 'Wollongong')
) as v(tradie_id, region, suburb)
where not exists (
  select 1
  from tradie_service_areas a
  where a.tradie_id = v.tradie_id::uuid
    and a.region = v.region
    and coalesce(a.suburb, '') = coalesce(v.suburb, '')
);

insert into jobs (id, customer_id, title, trade_slug, suburb, region, description, budget_min, budget_max, urgency, status, booked_quote_id, is_sample) values
  ('00000000-0000-4000-8000-000000000321', '00000000-0000-4000-8000-000000000021', 'Sample — English lessons for a new arrival', 'english-teaching', 'Gosford', 'Central Coast', 'Sample NSW job: weekly English lessons for an adult learner who recently arrived on the Central Coast.', 60, 240, 'flexible', 'Open', null, true),
  ('00000000-0000-4000-8000-000000000322', '00000000-0000-4000-8000-000000000021', 'Sample — Nurse educator refresher in Sydney', 'nurse-education', 'Camperdown', 'Sydney', 'Sample NSW job: a short clinical skills refresher for a small nursing team.', 180, 640, 'this_week', 'Open', null, true)
on conflict (id) do nothing;
