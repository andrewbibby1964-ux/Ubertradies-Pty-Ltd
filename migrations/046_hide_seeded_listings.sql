-- Hide previously seeded Sample / Demo marketplace records from public listing.
-- Public queries also exclude is_sample, demo users, and @ubertradies.example accounts.

update tradie_profiles
set listing_status = 'hidden',
    updated_at = now()
where listing_status = 'active'
  and (
    is_sample = true
    or business_name ilike 'Sample —%'
    or business_name ilike 'Sample -%'
    or user_id in (
      select id from users
      where is_demo = true
         or email ilike '%@ubertradies.example'
    )
  );
