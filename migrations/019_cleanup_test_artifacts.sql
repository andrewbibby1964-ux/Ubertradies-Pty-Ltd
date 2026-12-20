-- Remove leftover automated smoke/verification records from the live marketplace.
-- Sample seed listings, demo accounts, admin, real users, and paid transactions stay intact.
-- Safe to re-run: matching rows are deleted only when they still exist.

with paid_users as (
  select customer_id as id from payments where status = 'paid'
  union
  select user_id as id from credit_purchases where status = 'paid'
),
protected_users as (
  select id
  from users
  where is_demo = true
     or role = 'admin'
     or email like '%@ubertradies.example'
     or id::text like '00000000-0000-4000-8000-%'
  union
  select user_id as id from tradie_profiles where is_sample = true
  union
  select id from paid_users
),
test_users as (
  select u.id
  from users u
  where u.id not in (select id from protected_users)
    and (
      u.email ilike '%@example.com'
      or u.email ilike '%test%'
      or u.name ilike '%browser plumbing%'
      or u.name ilike '%durable plumbing%'
      or u.name ilike '%flow plumbing%'
      or u.name ilike '%launch check%'
      or u.name ilike '%public check%'
      or u.name ilike '%status check%'
      or u.name ilike '%worldwide check%'
      or exists (
        select 1
        from tradie_profiles p
        where p.user_id = u.id
          and p.is_sample = false
          and (
            p.business_name ilike '%browser plumbing%'
            or p.business_name ilike '%durable plumbing%'
            or p.business_name ilike '%flow plumbing%'
            or p.business_name ilike '%launch check%'
            or p.business_name ilike '%public check%'
            or p.business_name ilike '%status check%'
            or p.business_name ilike '%worldwide check%'
          )
      )
    )
),
test_jobs as (
  select j.id
  from jobs j
  join users c on c.id = j.customer_id
  where j.is_sample = false
    and j.id not in (select job_id from payments where status = 'paid')
    and c.id not in (select id from protected_users)
    and (
      j.customer_id in (select id from test_users)
      or j.title ilike '%browser plumbing%'
      or j.title ilike '%durable plumbing%'
      or j.title ilike '%flow plumbing%'
      or j.title ilike '%launch check%'
      or j.title ilike '%public check%'
      or j.title ilike '%status check%'
      or j.title ilike '%worldwide check%'
    )
)
delete from jobs
where id in (select id from test_jobs);

with paid_users as (
  select customer_id as id from payments where status = 'paid'
  union
  select user_id as id from credit_purchases where status = 'paid'
),
protected_users as (
  select id
  from users
  where is_demo = true
     or role = 'admin'
     or email like '%@ubertradies.example'
     or id::text like '00000000-0000-4000-8000-%'
  union
  select user_id as id from tradie_profiles where is_sample = true
  union
  select id from paid_users
)
delete from users
where id not in (select id from protected_users)
  and (
    email ilike '%@example.com'
    or email ilike '%test%'
    or name ilike '%browser plumbing%'
    or name ilike '%durable plumbing%'
    or name ilike '%flow plumbing%'
    or name ilike '%launch check%'
    or name ilike '%public check%'
    or name ilike '%status check%'
    or name ilike '%worldwide check%'
    or exists (
      select 1
      from tradie_profiles p
      where p.user_id = users.id
        and p.is_sample = false
        and (
          p.business_name ilike '%browser plumbing%'
          or p.business_name ilike '%durable plumbing%'
          or p.business_name ilike '%flow plumbing%'
          or p.business_name ilike '%launch check%'
          or p.business_name ilike '%public check%'
          or p.business_name ilike '%status check%'
          or p.business_name ilike '%worldwide check%'
        )
    )
  );

delete from tradie_profiles
where is_sample = false
  and user_id not in (
    select customer_id from payments where status = 'paid'
    union
    select user_id from credit_purchases where status = 'paid'
  )
  and (
    business_name ilike '%browser plumbing%'
    or business_name ilike '%durable plumbing%'
    or business_name ilike '%flow plumbing%'
    or business_name ilike '%launch check%'
    or business_name ilike '%public check%'
    or business_name ilike '%status check%'
    or business_name ilike '%worldwide check%'
  );
