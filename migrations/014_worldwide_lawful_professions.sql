-- Open the marketplace to lawful skills, professions, and businesses.
-- Sample listings are fictional and labelled. They are not real providers, clinics, brokers, or lenders.

insert into users (id, email, password_hash, name, role, phone, suburb, region, is_demo) values
  ('00000000-0000-4000-8000-000000000022', 'professions.sample@ubertradies.example', 'locked', 'Samira Cole (Sample Customer)', 'customer', '0400 000 022', 'Sydney', 'Sydney', false),
  ('00000000-0000-4000-8000-000000000145', 'sydney.nursing@ubertradies.example', 'locked', 'Leah Morton', 'tradie', '0400 000 145', 'Camperdown', 'Sydney', false),
  ('00000000-0000-4000-8000-000000000146', 'sydney.medicine@ubertradies.example', 'locked', 'Daniel Okonkwo', 'tradie', '0400 000 146', 'Newtown', 'Sydney', false),
  ('00000000-0000-4000-8000-000000000147', 'newcastle.engineering@ubertradies.example', 'locked', 'Priya Raman', 'tradie', '0400 000 147', 'Newcastle', 'Newcastle', false),
  ('00000000-0000-4000-8000-000000000148', 'coast.insurance@ubertradies.example', 'locked', 'Marcus Hale', 'tradie', '0400 000 148', 'Gosford', 'Central Coast', false),
  ('00000000-0000-4000-8000-000000000149', 'sydney.moneybroker@ubertradies.example', 'locked', 'Elena Voss', 'tradie', '0400 000 149', 'Parramatta', 'Sydney', false),
  ('00000000-0000-4000-8000-000000000150', 'sydney.lending@ubertradies.example', 'locked', 'Owen Fraser', 'tradie', '0400 000 150', 'Sydney', 'Sydney', false),
  ('00000000-0000-4000-8000-000000000151', 'newcastle.accounting@ubertradies.example', 'locked', 'Amelia Grant', 'tradie', '0400 000 151', 'Hamilton', 'Newcastle', false),
  ('00000000-0000-4000-8000-000000000152', 'wider.business@ubertradies.example', 'locked', 'Noah Ellis', 'tradie', '0400 000 152', 'Wollongong', 'Wider NSW', false)
on conflict (email) do nothing;

insert into tradie_profiles (
  id, user_id, business_name, bio, hourly_rate_min, hourly_rate_max, callout_fee, abn, licence_number, licence_type,
  insurance_provider, insurance_policy, insurance_expiry, verification_status, availability, rating_avg, review_count, is_sample, listing_status, compliance_notes
) values
  ('00000000-0000-4000-8000-000000000246', '00000000-0000-4000-8000-000000000145', 'Sample — Harbour Nursing Care', 'Fictional Sydney nursing listing. Community nursing visits and post-visit support. Labelled sample listing. Not a real provider and not medical advice.', 70, 110, 0, '00 000 000 246', 'SAMPLE-NSW-NU-246', 'Nurse (sample)', 'Sample Cover AU', 'POL-SAMPLE-246', '2027-08-18', 'Documents Submitted', 'available', 4.30, 3, true, 'active', 'Sample documents submitted.'),
  ('00000000-0000-4000-8000-000000000247', '00000000-0000-4000-8000-000000000146', 'Sample — Newtown Medical Practice', 'Fictional Sydney doctor listing for lawful clinic appointments. Labelled sample listing. Not a real provider, not a clinic, and not medical advice. Emergencies need local emergency services.', 120, 180, 0, '00 000 000 247', 'SAMPLE-NSW-MD-247', 'Medical practitioner (sample)', 'Sample Cover AU', 'POL-SAMPLE-247', '2027-04-12', 'Under Review', 'limited', 4.20, 2, true, 'active', 'Sample review in progress.'),
  ('00000000-0000-4000-8000-000000000248', '00000000-0000-4000-8000-000000000147', 'Sample — Hunter Engineering Studio', 'Fictional Newcastle engineer. Structural checks, site advice, and engineering reports. Labelled sample listing. Not a real provider.', 110, 170, 0, '00 000 000 248', 'SAMPLE-NSW-EN-248', 'Engineer (sample)', 'Sample Cover AU', 'POL-SAMPLE-248', '2027-06-02', 'Compliance Checked', 'available', 4.45, 4, true, 'active', 'Sample compliance notes only. Not a government verification.'),
  ('00000000-0000-4000-8000-000000000249', '00000000-0000-4000-8000-000000000148', 'Sample — Coast Insurance Broking', 'Fictional Central Coast insurance broker. Home, motor, and small-business cover enquiries. Labelled sample listing. Not a real broker and not insurance advice.', 0, 0, 0, '00 000 000 249', 'SAMPLE-NSW-IB-249', 'Insurance broker (sample)', 'Sample Cover AU', 'POL-SAMPLE-249', '2027-02-20', 'Documents Submitted', 'available', 4.15, 2, true, 'active', 'Sample documents submitted.'),
  ('00000000-0000-4000-8000-000000000250', '00000000-0000-4000-8000-000000000149', 'Sample — Parramatta Money Broking', 'Fictional Sydney money broker. Lawful finance introductions for households and small businesses. Labelled sample listing. Not a real broker and not financial advice.', 0, 0, 0, '00 000 000 250', 'SAMPLE-NSW-MB-250', 'Money broker (sample)', 'Sample Cover AU', 'POL-SAMPLE-250', '2027-09-09', 'Unverified', 'available', 4.05, 1, true, 'active', 'No documents submitted yet.'),
  ('00000000-0000-4000-8000-000000000251', '00000000-0000-4000-8000-000000000150', 'Sample — Sydney Lending Desk', 'Fictional Sydney lender listing for lawful credit enquiries. Labelled sample listing. Not a real lender, not a credit offer, and not financial advice.', 0, 0, 0, '00 000 000 251', 'SAMPLE-NSW-LN-251', 'Credit provider (sample)', 'Sample Cover AU', 'POL-SAMPLE-251', '2027-11-01', 'Under Review', 'available', 4.00, 1, true, 'active', 'Sample review in progress.'),
  ('00000000-0000-4000-8000-000000000252', '00000000-0000-4000-8000-000000000151', 'Sample — Hamilton Accounting', 'Fictional Newcastle accountant. Bookkeeping, BAS support, and small-business accounts. Labelled sample listing. Not a real provider.', 90, 140, 0, '00 000 000 252', 'SAMPLE-NSW-AC-252', 'Accountant (sample)', 'Sample Cover AU', 'POL-SAMPLE-252', '2027-03-15', 'Compliance Checked', 'available', 4.40, 5, true, 'active', 'Sample compliance notes only. Not a government verification.'),
  ('00000000-0000-4000-8000-000000000253', '00000000-0000-4000-8000-000000000152', 'Sample — Illawarra Local Business', 'Fictional Wider NSW business listing for other lawful skills and businesses not named in a specialist category. Labelled sample listing. Not a real provider.', 50, 90, 0, '00 000 000 253', 'SAMPLE-NSW-OB-253', 'Business (sample)', 'Sample Cover AU', 'POL-SAMPLE-253', '2027-07-07', 'Unverified', 'available', 4.10, 1, true, 'active', 'No documents submitted yet.')
on conflict (id) do nothing;

insert into tradie_trades (tradie_id, trade_slug) values
  ('00000000-0000-4000-8000-000000000246', 'nursing'),
  ('00000000-0000-4000-8000-000000000247', 'medicine'),
  ('00000000-0000-4000-8000-000000000248', 'engineering'),
  ('00000000-0000-4000-8000-000000000249', 'insurance-broking'),
  ('00000000-0000-4000-8000-000000000250', 'money-broking'),
  ('00000000-0000-4000-8000-000000000251', 'lending'),
  ('00000000-0000-4000-8000-000000000252', 'accounting'),
  ('00000000-0000-4000-8000-000000000253', 'other-business')
on conflict do nothing;

insert into tradie_service_areas (tradie_id, region, suburb)
select v.tradie_id::uuid, v.region, v.suburb
from (
  values
    ('00000000-0000-4000-8000-000000000246', 'Sydney', 'Camperdown'),
    ('00000000-0000-4000-8000-000000000247', 'Sydney', 'Newtown'),
    ('00000000-0000-4000-8000-000000000248', 'Newcastle', 'Newcastle'),
    ('00000000-0000-4000-8000-000000000249', 'Central Coast', 'Gosford'),
    ('00000000-0000-4000-8000-000000000250', 'Sydney', 'Parramatta'),
    ('00000000-0000-4000-8000-000000000251', 'Sydney', 'Sydney'),
    ('00000000-0000-4000-8000-000000000252', 'Newcastle', 'Hamilton'),
    ('00000000-0000-4000-8000-000000000253', 'Wider NSW', 'Wollongong')
) as v(tradie_id, region, suburb)
where not exists (
  select 1
  from tradie_service_areas a
  where a.tradie_id = v.tradie_id::uuid
    and a.region = v.region
    and coalesce(a.suburb, '') = coalesce(v.suburb, '')
);

insert into jobs (id, customer_id, title, trade_slug, suburb, region, description, budget_min, budget_max, urgency, status, booked_quote_id, is_sample) values
  ('00000000-0000-4000-8000-000000000323', '00000000-0000-4000-8000-000000000022', 'Sample — Community nursing visit in Sydney', 'nursing', 'Camperdown', 'Sydney', 'Sample NSW job: a community nursing visit for a household needing lawful nursing support.', 80, 220, 'this_week', 'Open', null, true),
  ('00000000-0000-4000-8000-000000000324', '00000000-0000-4000-8000-000000000022', 'Sample — Insurance broker review on the Central Coast', 'insurance-broking', 'Gosford', 'Central Coast', 'Sample NSW job: compare home and contents cover with a licensed insurance broker.', 0, 0, 'flexible', 'Open', null, true)
on conflict (id) do nothing;
