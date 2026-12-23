-- Sample Kenya listing so the worldwide jobs board is not empty for Nairobi.
-- The customer and job are fictional demonstration records.
-- Ids stay clear of earlier sample catalogue records.

insert into users (id, email, password_hash, name, role, phone, suburb, region, country, is_demo) values
  ('00000000-0000-4000-8000-000000000901', 'amina.sample@ubertradies.example', 'locked', 'Amina Otieno (Sample Customer)', 'customer', '0400 000 901', 'Westlands', 'Nairobi', 'Kenya', false)
on conflict do nothing;

insert into jobs (
  id, customer_id, title, trade_slug, suburb, region, country, description,
  budget_min, budget_max, urgency, status, booked_quote_id, is_sample, currency, work_mode, timezone
)
select
  '00000000-0000-4000-8000-000000000936',
  users.id,
  'Sample — Office wiring check in Westlands',
  'electrical',
  'Westlands',
  'Nairobi',
  'Kenya',
  'Sample global job: inspect office wiring and quote a safe repair for a small suite.',
  18000,
  42000,
  'flexible',
  'Open',
  null,
  true,
  'KES',
  'onsite',
  'Africa/Nairobi'
from users
where users.email = 'amina.sample@ubertradies.example'
on conflict do nothing;
