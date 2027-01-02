create table if not exists referral_requests (
  id uuid primary key default gen_random_uuid(),
  kind text not null check (kind in ('public_liability', 'hbcf', 'insurance', 'finance')),
  side text not null check (side in ('client', 'contractor')),
  name text not null,
  email text,
  phone text,
  message text not null,
  job_id uuid references jobs(id) on delete set null,
  created_at timestamptz not null default now()
);

create index if not exists referral_requests_created_at_idx on referral_requests (created_at desc);
