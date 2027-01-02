create table if not exists tradie_photos (
  id uuid primary key default gen_random_uuid(),
  tradie_id uuid not null references tradie_profiles(id) on delete cascade,
  caption text not null default '',
  content_type text not null check (content_type in ('image/jpeg', 'image/png', 'image/webp')),
  image_bytes bytea not null,
  created_at timestamptz not null default now()
);

create index if not exists tradie_photos_tradie_id_idx on tradie_photos (tradie_id, created_at);
