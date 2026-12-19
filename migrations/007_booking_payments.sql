create table if not exists payments (
  id uuid primary key default gen_random_uuid(),
  job_id uuid not null references jobs(id) on delete cascade,
  quote_id uuid not null references quotes(id) on delete cascade,
  customer_id uuid not null references users(id) on delete cascade,
  amount_cents integer not null check (amount_cents > 0),
  currency text not null default 'aud',
  status text not null default 'pending'
    check (status in ('pending', 'paid', 'failed', 'cancelled')),
  payout_status text not null default 'held'
    check (payout_status in ('held', 'ready', 'paid')),
  stripe_session_id text unique,
  stripe_payment_intent text,
  created_at timestamptz not null default now(),
  paid_at timestamptz
);

create index if not exists idx_payments_job on payments(job_id);
create index if not exists idx_payments_customer on payments(customer_id);
create unique index if not exists idx_payments_quote_paid on payments(quote_id) where status = 'paid';
