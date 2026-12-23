insert into users (id, email, password_hash, name, role, phone, suburb, region, is_demo) values
  ('00000000-0000-4000-8000-000000000180', 'sydney.insurer@ubertradies.example', 'locked', 'Riley Chen', 'tradie', '0400 000 180', 'Sydney', 'Sydney', false)
on conflict (email) do nothing;

insert into tradie_profiles (
  id, user_id, business_name, bio, hourly_rate_min, hourly_rate_max, callout_fee, abn, licence_number, licence_type,
  insurance_provider, insurance_policy, insurance_expiry, verification_status, availability, rating_avg, review_count, is_sample, listing_status, compliance_notes
) values
  ('00000000-0000-4000-8000-000000000280', '00000000-0000-4000-8000-000000000180', 'Sample — Sydney Cover Insurer', 'Fictional Sydney insurer listing for public liability, HBCF, and other lawful cover. Labelled sample listing. Not a real insurer and not insurance advice.', 0, 0, 0, '00 000 000 280', 'SAMPLE-NSW-IN-280', 'Insurer (sample)', 'Sample Cover AU', 'POL-SAMPLE-280', '2027-12-01', 'Documents Submitted', 'available', 4.10, 1, true, 'active', 'Sample documents submitted.')
on conflict (id) do nothing;

insert into tradie_trades (tradie_id, trade_slug) values
  ('00000000-0000-4000-8000-000000000280', 'insurer')
on conflict do nothing;

insert into tradie_service_areas (tradie_id, region, suburb)
select '00000000-0000-4000-8000-000000000280'::uuid, 'Sydney', 'Sydney'
where not exists (
  select 1 from tradie_service_areas
  where tradie_id = '00000000-0000-4000-8000-000000000280' and region = 'Sydney'
);
