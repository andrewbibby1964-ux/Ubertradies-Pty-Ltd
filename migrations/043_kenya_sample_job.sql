-- Sample Kenya listing so the worldwide jobs board is not empty for Nairobi.
-- The customer and job are fictional demonstration records.

insert into users (id, email, password_hash, name, role, phone, suburb, region, country, is_demo) values
  ('00000000-0000-4000-8000-000000000031', 'amina.sample@ubertradies.example', 'locked', 'Amina Otieno (Sample Customer)', 'customer', '0400 000 031', 'Westlands', 'Nairobi', 'Kenya', false)
on conflict do nothing;

insert into jobs (
  id, customer_id, title, trade_slug, suburb, region, country, description,
  budget_min, budget_max, urgency, status, booked_quote_id, is_sample, currency, work_mode, timezone
) values (
  '00000000-0000-4000-8000-000000000336',
  '00000000-0000-4000-8000-000000000031',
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
)
on conflict do nothing;
