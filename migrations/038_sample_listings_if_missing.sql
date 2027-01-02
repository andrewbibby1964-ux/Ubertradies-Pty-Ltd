-- Repair sample insurer and finance listings if an earlier seed could not insert them.
insert into users (id, email, password_hash, name, role, phone, suburb, region, is_demo)
select '00000000-0000-4000-8000-000000000183', 'sydney.insurer@ubertradies.example', 'locked', 'Riley Chen', 'tradie', '0400 000 183', 'Sydney', 'Sydney', false
where not exists (select 1 from users where email = 'sydney.insurer@ubertradies.example')
  and not exists (select 1 from users where id = '00000000-0000-4000-8000-000000000183');

insert into users (id, email, password_hash, name, role, phone, suburb, region, is_demo)
select '00000000-0000-4000-8000-000000000184', 'london.insurer@ubertradies.example', 'locked', 'Priya Shah', 'tradie', '0400 000 184', 'Hackney', 'London', false
where not exists (select 1 from users where email = 'london.insurer@ubertradies.example')
  and not exists (select 1 from users where id = '00000000-0000-4000-8000-000000000184');

insert into users (id, email, password_hash, name, role, phone, suburb, region, is_demo)
select '00000000-0000-4000-8000-000000000185', 'london.finance@ubertradies.example', 'locked', 'Owen Blake', 'tradie', '0400 000 185', 'Shoreditch', 'London', false
where not exists (select 1 from users where email = 'london.finance@ubertradies.example')
  and not exists (select 1 from users where id = '00000000-0000-4000-8000-000000000185');

insert into tradie_profiles (
  id, user_id, business_name, bio, hourly_rate_min, hourly_rate_max, callout_fee, abn, licence_number, licence_type,
  insurance_provider, insurance_policy, insurance_expiry, verification_status, availability, rating_avg, review_count, is_sample, listing_status, compliance_notes
)
select
  '00000000-0000-4000-8000-000000000280',
  u.id,
  'Sample — Sydney Cover Insurer',
  'Fictional Sydney insurer listing for public liability, HBCF, and other lawful cover. Labelled sample listing. Not a real insurer and not insurance advice.',
  0, 0, 0, '00 000 000 280', 'SAMPLE-NSW-IN-280', 'Insurer (sample)', 'Sample Cover AU', 'POL-SAMPLE-280', '2027-12-01',
  'Documents Submitted', 'available', 4.10, 1, true, 'active', 'Sample documents submitted.'
from users u
where u.email = 'sydney.insurer@ubertradies.example'
  and not exists (
    select 1 from tradie_profiles
    where id = '00000000-0000-4000-8000-000000000280' or user_id = u.id
  );

insert into tradie_profiles (
  id, user_id, business_name, bio, hourly_rate_min, hourly_rate_max, callout_fee, abn, licence_number, licence_type,
  insurance_provider, insurance_policy, insurance_expiry, verification_status, availability, rating_avg, review_count, is_sample, listing_status, compliance_notes
)
select
  '00000000-0000-4000-8000-000000000281',
  u.id,
  'Sample — London Cover Insurer',
  'Fictional London insurer listing for public liability and other lawful cover. Labelled sample listing. Not a real insurer and not insurance advice.',
  0, 0, 0, 'UK-SAMPLE-281', 'SAMPLE-UK-IN-281', 'Insurer (sample)', 'Sample Cover UK', 'POL-SAMPLE-281', '2027-12-01',
  'Documents Submitted', 'available', 4.20, 1, true, 'active', 'Sample documents submitted.'
from users u
where u.email = 'london.insurer@ubertradies.example'
  and not exists (
    select 1 from tradie_profiles
    where id = '00000000-0000-4000-8000-000000000281' or user_id = u.id
  );

insert into tradie_profiles (
  id, user_id, business_name, bio, hourly_rate_min, hourly_rate_max, callout_fee, abn, licence_number, licence_type,
  insurance_provider, insurance_policy, insurance_expiry, verification_status, availability, rating_avg, review_count, is_sample, listing_status, compliance_notes
)
select
  '00000000-0000-4000-8000-000000000282',
  u.id,
  'Sample — London Finance Co',
  'Fictional London finance company listing for lawful finance enquiries. Labelled sample listing. Not a real lender and not financial advice.',
  0, 0, 0, 'UK-SAMPLE-282', 'SAMPLE-UK-FN-282', 'Finance company (sample)', 'Sample Cover UK', 'POL-SAMPLE-282', '2027-11-01',
  'Documents Submitted', 'available', 4.05, 1, true, 'active', 'Sample documents submitted.'
from users u
where u.email = 'london.finance@ubertradies.example'
  and not exists (
    select 1 from tradie_profiles
    where id = '00000000-0000-4000-8000-000000000282' or user_id = u.id
  );

insert into tradie_trades (tradie_id, trade_slug)
select p.id, v.trade_slug
from (
  values
    ('00000000-0000-4000-8000-000000000280', 'insurer'),
    ('00000000-0000-4000-8000-000000000281', 'insurer'),
    ('00000000-0000-4000-8000-000000000282', 'lending')
) as v(tradie_id, trade_slug)
join tradie_profiles p on p.id = v.tradie_id::uuid
on conflict do nothing;

insert into tradie_service_areas (tradie_id, region, suburb)
select v.tradie_id::uuid, v.region, v.suburb
from (
  values
    ('00000000-0000-4000-8000-000000000280', 'Sydney', 'Sydney'),
    ('00000000-0000-4000-8000-000000000281', 'London', 'Hackney'),
    ('00000000-0000-4000-8000-000000000282', 'London', 'Shoreditch')
) as v(tradie_id, region, suburb)
where exists (select 1 from tradie_profiles p where p.id = v.tradie_id::uuid)
  and not exists (
    select 1 from tradie_service_areas a
    where a.tradie_id = v.tradie_id::uuid and a.region = v.region
  );
