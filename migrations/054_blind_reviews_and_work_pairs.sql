-- Additive only: new columns, tables, and indexes. Existing reviews and photos stay as they are.

alter table jobs add column if not exists completed_at timestamptz;

update jobs
set completed_at = coalesce(completed_at, updated_at)
where status = 'Completed'
  and completed_at is null;

create table if not exists job_party_reviews (
  id uuid primary key default gen_random_uuid(),
  job_id uuid not null references jobs(id) on delete cascade,
  reviewer_user_id uuid not null references users(id) on delete cascade,
  reviewer_role text not null check (reviewer_role in ('customer', 'tradie')),
  reviewee_user_id uuid not null references users(id) on delete cascade,
  tradie_id uuid not null references tradie_profiles(id) on delete cascade,
  customer_id uuid not null references users(id) on delete cascade,
  rating integer not null check (rating between 1 and 5),
  comment text not null default '',
  published_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (job_id, reviewer_role)
);

create index if not exists job_party_reviews_tradie_published_idx
  on job_party_reviews (tradie_id, published_at)
  where reviewer_role = 'customer' and published_at is not null;

create index if not exists job_party_reviews_customer_published_idx
  on job_party_reviews (customer_id, published_at)
  where reviewer_role = 'tradie' and published_at is not null;

create index if not exists job_party_reviews_unpublished_idx
  on job_party_reviews (job_id)
  where published_at is null;

create table if not exists review_reminder_deliveries (
  id uuid primary key default gen_random_uuid(),
  job_id uuid not null references jobs(id) on delete cascade,
  user_id uuid not null references users(id) on delete cascade,
  reminder_day integer not null check (reminder_day in (3, 10)),
  status text not null,
  detail text not null default '',
  created_at timestamptz not null default now(),
  unique (job_id, user_id, reminder_day)
);

create index if not exists review_reminder_deliveries_created_idx
  on review_reminder_deliveries (created_at);

alter table tradie_photos add column if not exists pair_id uuid;
alter table tradie_photos add column if not exists photo_role text not null default 'gallery';

do $$
begin
  if not exists (
    select 1 from pg_constraint where conname = 'tradie_photos_photo_role_check'
  ) then
    alter table tradie_photos
      add constraint tradie_photos_photo_role_check
      check (photo_role in ('gallery', 'before', 'after'));
  end if;
end $$;

create table if not exists tradie_work_pairs (
  id uuid primary key default gen_random_uuid(),
  tradie_id uuid not null references tradie_profiles(id) on delete cascade,
  caption text not null default '',
  before_photo_id uuid not null references tradie_photos(id) on delete cascade,
  after_photo_id uuid not null references tradie_photos(id) on delete cascade,
  moderation_status text not null default 'approved'
    check (moderation_status in ('pending', 'approved', 'rejected', 'hidden')),
  created_at timestamptz not null default now()
);

create index if not exists tradie_work_pairs_tradie_idx
  on tradie_work_pairs (tradie_id, created_at desc);

create index if not exists tradie_work_pairs_public_idx
  on tradie_work_pairs (created_at desc)
  where moderation_status = 'approved';

create index if not exists tradie_photos_pair_idx
  on tradie_photos (pair_id)
  where pair_id is not null;
