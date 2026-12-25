-- Hide leftover live-site test listings from the public directory.
-- Sample seed records, demo accounts, paid users, and genuine providers stay intact.
-- Safe to re-run.

update tradie_profiles
set listing_status = 'hidden',
    updated_at = now()
where is_sample = false
  and listing_status = 'active'
  and user_id not in (
    select customer_id from payments where status = 'paid'
    union
    select user_id from credit_purchases where status = 'paid'
  )
  and (
    business_name ilike '%site test%'
    or bio ilike '%live-site test%'
    or business_name ilike '%browser plumbing%'
    or business_name ilike '%launch check%'
    or business_name ilike '%public check%'
    or business_name ilike '%status check%'
    or business_name ilike '%worldwide check%'
  );
