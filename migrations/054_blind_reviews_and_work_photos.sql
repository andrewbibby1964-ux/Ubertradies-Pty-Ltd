-- Two-sided blind reviews, reminder tracking, and before/after work photos.

alter table jobs add column if not exists completed_at timestamptz;

update jobs
set completed_at = coalesce(completed_at, updated_at)
where status = 'Completed' and completed_at is null;

alter table reviews add column if not exists reviewer_role text not null default 'customer';
alter table reviews add column if not exists published_at timestamptz;
alter table reviews add column if not exists legacy_published boolean not null default false;

update reviews
set published_at = coalesce(published_at, created_at),
    legacy_published = true
where published_at is null;

alter table reviews drop constraint if exists reviews_job_id_key;
alter table reviews drop constraint if exists reviews_reviewer_role_check;
alter table reviews add constraint reviews_reviewer_role_check
  check (reviewer_role in ('customer', 'tradie'));

create unique index if not exists reviews_job_reviewer_role_uidx
  on reviews (job_id, reviewer_role);

create table if not exists review_reminders (
  job_id uuid not null references jobs(id) on delete cascade,
  user_id uuid not null references users(id) on delete cascade,
  reminder_day integer not null check (reminder_day in (3, 10)),
  sent_at timestamptz not null default now(),
  primary key (job_id, user_id, reminder_day)
);

create table if not exists tradie_work_pairs (
  id uuid primary key default gen_random_uuid(),
  tradie_id uuid not null references tradie_profiles(id) on delete cascade,
  caption text not null default '',
  status text not null default 'approved'
    check (status in ('pending', 'approved', 'hidden')),
  created_at timestamptz not null default now()
);

create index if not exists tradie_work_pairs_tradie_id_idx
  on tradie_work_pairs (tradie_id, created_at desc);

update tradie_profiles p set
  review_count = coalesce((
    select count(*)::int
    from reviews r
    join users u on u.id = r.customer_id
    join jobs j on j.id = r.job_id
    where r.tradie_id = p.id
      and r.reviewer_role = 'customer'
      and r.published_at is not null
      and u.is_demo = false
      and j.is_sample = false
      and u.email not ilike '%@ubertradies.example'
  ), 0),
  rating_avg = coalesce((
    select round(avg(r.rating)::numeric, 2)
    from reviews r
    join users u on u.id = r.customer_id
    join jobs j on j.id = r.job_id
    where r.tradie_id = p.id
      and r.reviewer_role = 'customer'
      and r.published_at is not null
      and u.is_demo = false
      and j.is_sample = false
      and u.email not ilike '%@ubertradies.example'
  ), 0);

create table if not exists tradie_work_photos (
  id uuid primary key default gen_random_uuid(),
  pair_id uuid not null references tradie_work_pairs(id) on delete cascade,
  kind text not null check (kind in ('before', 'after')),
  content_type text not null check (content_type in ('image/jpeg', 'image/png', 'image/webp')),
  image_bytes bytea not null,
  created_at timestamptz not null default now(),
  unique (pair_id, kind)
);
