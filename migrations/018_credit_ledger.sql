create table if not exists credit_purchases (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references users(id) on delete cascade,
  pack_id text not null,
  credits integer not null check (credits > 0),
  amount_cents integer not null check (amount_cents > 0),
  currency text not null,
  status text not null default 'pending'
    check (status in ('pending', 'paid', 'failed', 'cancelled')),
  stripe_session_id text unique,
  stripe_payment_intent text,
  created_at timestamptz not null default now(),
  paid_at timestamptz
);

create index if not exists idx_credit_purchases_user on credit_purchases(user_id);
create index if not exists idx_credit_purchases_status on credit_purchases(status);

create table if not exists credit_ledger (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references users(id) on delete cascade,
  delta_credits integer not null check (delta_credits <> 0),
  reason text not null,
  reference_type text,
  reference_id text,
  created_at timestamptz not null default now()
);

create index if not exists idx_credit_ledger_user on credit_ledger(user_id, created_at desc);
create unique index if not exists idx_credit_ledger_reference
  on credit_ledger(user_id, reference_type, reference_id)
  where reference_type is not null and reference_id is not null;

create table if not exists lead_unlocks (
  id uuid primary key default gen_random_uuid(),
  job_id uuid not null references jobs(id) on delete cascade,
  user_id uuid not null references users(id) on delete cascade,
  credits_spent integer not null default 0 check (credits_spent >= 0),
  created_at timestamptz not null default now(),
  unique (job_id, user_id)
);

create index if not exists idx_lead_unlocks_user on lead_unlocks(user_id);
