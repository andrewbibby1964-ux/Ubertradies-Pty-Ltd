create table if not exists recommendations (
  id uuid primary key default gen_random_uuid(),
  author_name text not null,
  author_role text not null check (author_role in ('customer', 'tradie', 'professional', 'partner')),
  location text,
  trade text,
  body text not null,
  rating integer check (rating is null or (rating >= 1 and rating <= 5)),
  created_at timestamptz not null default now()
);

create index if not exists recommendations_created_at_idx on recommendations (created_at desc);
