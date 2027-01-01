alter table tradie_profiles add column if not exists abn_checked boolean not null default false;
alter table tradie_profiles add column if not exists licence_checked boolean not null default false;
alter table tradie_profiles add column if not exists insurance_checked boolean not null default false;
alter table tradie_profiles add column if not exists identity_checked boolean not null default false;
alter table tradie_profiles add column if not exists licence_expiry date;
alter table tradie_profiles add column if not exists qualification_expiry date;

create table if not exists tradie_documents (
  id uuid primary key default gen_random_uuid(),
  tradie_id uuid not null references tradie_profiles(id) on delete cascade,
  kind text not null check (kind in ('insurance', 'qualification', 'licence', 'identity')),
  file_name text not null default '',
  content_type text not null,
  file_bytes bytea not null,
  expiry_date date,
  review_status text not null default 'submitted'
    check (review_status in ('submitted', 'checked', 'rejected')),
  created_at timestamptz not null default now()
);

create index if not exists tradie_documents_tradie_idx on tradie_documents (tradie_id, kind, created_at desc);

create table if not exists credential_expiry_reminders (
  id uuid primary key default gen_random_uuid(),
  tradie_id uuid not null references tradie_profiles(id) on delete cascade,
  document_kind text not null,
  expiry_date date not null,
  reminder_day integer not null,
  status text not null default 'reserved',
  detail text not null default '',
  created_at timestamptz not null default now(),
  unique (tradie_id, document_kind, expiry_date, reminder_day)
);
