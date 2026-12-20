-- Open legal NDIS categories. Sample listings are fictional and labelled.
-- They are not real NDIS providers, and they are not NDIS registration or advice.

insert into users (id, email, password_hash, name, role, phone, suburb, region, is_demo) values
  ('00000000-0000-4000-8000-000000000023', 'ndis.sample@ubertradies.example', 'locked', 'Jordan Blake (Sample Customer)', 'customer', '0400 000 023', 'Newcastle', 'Newcastle', false),
  ('00000000-0000-4000-8000-000000000153', 'sydney.ndis.support@ubertradies.example', 'locked', 'Casey Nguyen', 'tradie', '0400 000 153', 'Parramatta', 'Sydney', false),
  ('00000000-0000-4000-8000-000000000154', 'coast.ndis.coord@ubertradies.example', 'locked', 'Morgan Ellis', 'tradie', '0400 000 154', 'Gosford', 'Central Coast', false),
  ('00000000-0000-4000-8000-000000000155', 'newcastle.ndis.plan@ubertradies.example', 'locked', 'Riley Hart', 'tradie', '0400 000 155', 'Hamilton', 'Newcastle', false),
  ('00000000-0000-4000-8000-000000000156', 'sydney.ndis.allied@ubertradies.example', 'locked', 'Alex Rivera', 'tradie', '0400 000 156', 'Marrickville', 'Sydney', false)
on conflict (email) do nothing;

insert into tradie_profiles (
  id, user_id, business_name, bio, hourly_rate_min, hourly_rate_max, callout_fee, abn, licence_number, licence_type,
  insurance_provider, insurance_policy, insurance_expiry, verification_status, availability, rating_avg, review_count, is_sample, listing_status, compliance_notes
) values
  ('00000000-0000-4000-8000-000000000254', '00000000-0000-4000-8000-000000000153', 'Sample — Parramatta NDIS Support', 'Fictional Sydney NDIS support worker listing. Daily living assistance and community access. Labelled sample listing. Not a real provider and not NDIS advice.', 55, 75, 0, '00 000 000 254', 'SAMPLE-NSW-ND-254', 'NDIS support worker (sample)', 'Sample Cover AU', 'POL-SAMPLE-254', '2027-08-18', 'Documents Submitted', 'available', 4.25, 3, true, 'active', 'Sample documents submitted.'),
  ('00000000-0000-4000-8000-000000000255', '00000000-0000-4000-8000-000000000154', 'Sample — Coast NDIS Coordination', 'Fictional Central Coast support coordinator. Helps participants arrange lawful NDIS supports. Labelled sample listing. Not a real provider and not NDIS advice.', 80, 120, 0, '00 000 000 255', 'SAMPLE-NSW-NC-255', 'NDIS support coordinator (sample)', 'Sample Cover AU', 'POL-SAMPLE-255', '2027-05-02', 'Under Review', 'available', 4.15, 2, true, 'active', 'Sample review in progress.'),
  ('00000000-0000-4000-8000-000000000256', '00000000-0000-4000-8000-000000000155', 'Sample — Hunter NDIS Plan Management', 'Fictional Newcastle plan manager listing for lawful NDIS invoice processing. Labelled sample listing. Not a real provider and not NDIS advice.', 0, 0, 0, '00 000 000 256', 'SAMPLE-NSW-NP-256', 'NDIS plan manager (sample)', 'Sample Cover AU', 'POL-SAMPLE-256', '2027-09-11', 'Compliance Checked', 'available', 4.35, 4, true, 'active', 'Sample compliance notes only. Not NDIS Commission verification.'),
  ('00000000-0000-4000-8000-000000000257', '00000000-0000-4000-8000-000000000156', 'Sample — Inner West NDIS Allied Health', 'Fictional Sydney allied health listing for lawful NDIS therapy supports. Labelled sample listing. Not a real provider and not medical or NDIS advice.', 110, 160, 0, '00 000 000 257', 'SAMPLE-NSW-NA-257', 'NDIS allied health (sample)', 'Sample Cover AU', 'POL-SAMPLE-257', '2027-03-28', 'Documents Submitted', 'limited', 4.20, 2, true, 'active', 'Sample documents submitted.')
on conflict (id) do nothing;

insert into tradie_trades (tradie_id, trade_slug) values
  ('00000000-0000-4000-8000-000000000254', 'ndis-support'),
  ('00000000-0000-4000-8000-000000000255', 'ndis-coordination'),
  ('00000000-0000-4000-8000-000000000256', 'ndis-plan-management'),
  ('00000000-0000-4000-8000-000000000257', 'ndis-allied-health')
on conflict do nothing;

insert into tradie_service_areas (tradie_id, region, suburb)
select v.tradie_id::uuid, v.region, v.suburb
from (
  values
    ('00000000-0000-4000-8000-000000000254', 'Sydney', 'Parramatta'),
    ('00000000-0000-4000-8000-000000000255', 'Central Coast', 'Gosford'),
    ('00000000-0000-4000-8000-000000000256', 'Newcastle', 'Hamilton'),
    ('00000000-0000-4000-8000-000000000257', 'Sydney', 'Marrickville')
) as v(tradie_id, region, suburb)
where not exists (
  select 1
  from tradie_service_areas a
  where a.tradie_id = v.tradie_id::uuid
    and a.region = v.region
    and coalesce(a.suburb, '') = coalesce(v.suburb, '')
);

insert into jobs (id, customer_id, title, trade_slug, suburb, region, description, budget_min, budget_max, urgency, status, booked_quote_id, is_sample) values
  ('00000000-0000-4000-8000-000000000325', '00000000-0000-4000-8000-000000000023', 'Sample — NDIS community access support in Newcastle', 'ndis-support', 'Newcastle', 'Newcastle', 'Sample NSW job: weekly community access support under a lawful NDIS plan.', 60, 240, 'flexible', 'Open', null, true)
on conflict (id) do nothing;
