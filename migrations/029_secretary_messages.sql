create table if not exists secretary_messages (
  id uuid primary key default gen_random_uuid(),
  channel text not null check (channel in ('email', 'callback')),
  name text not null,
  email text,
  phone text,
  message text not null,
  created_at timestamptz not null default now()
);

create index if not exists secretary_messages_created_at_idx on secretary_messages (created_at desc);
