alter table users add column if not exists founding_tradie boolean not null default false;
alter table users add column if not exists founding_joined_at timestamptz;

create index if not exists users_founding_tradie_idx on users (founding_tradie) where founding_tradie = true;

with ranked as (
  select u.id,
         row_number() over (order by u.created_at, u.id) as n
  from users u
  where u.role = 'tradie'
    and u.is_demo = false
    and u.email not ilike '%@ubertradies.example'
    and (u.country is null or u.country = '' or u.country = 'Australia')
)
update users
set founding_tradie = true,
    founding_joined_at = coalesce(founding_joined_at, now())
where id in (select id from ranked where n <= 1000)
  and founding_tradie = false;
