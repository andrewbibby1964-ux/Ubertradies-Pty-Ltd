alter table tradie_profiles add column if not exists logo_url text;
alter table tradie_profiles add column if not exists quote_form_mode text not null default 'standard';
alter table tradie_profiles add column if not exists own_quote_form_url text;

alter table quotes add column if not exists form_mode text not null default 'standard';
alter table quotes add column if not exists own_form_url text;
alter table quotes add column if not exists logo_url text;
alter table quotes add column if not exists stage_payments jsonb not null default '[]'::jsonb;

create table if not exists job_documents (
  id uuid primary key default gen_random_uuid(),
  job_id uuid not null references jobs(id) on delete cascade,
  quote_id uuid not null references quotes(id) on delete cascade,
  tradie_id uuid not null references tradie_profiles(id) on delete cascade,
  kind text not null check (kind in ('stage_payment', 'invoice')),
  document_number text not null,
  amount numeric(10,2) not null,
  notes text not null default '',
  stages jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now()
);

create index if not exists job_documents_job_id_idx on job_documents (job_id, created_at desc);
