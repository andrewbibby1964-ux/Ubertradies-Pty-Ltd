alter table users add column if not exists stripe_customer_id text;

create unique index if not exists idx_users_stripe_customer
  on users (stripe_customer_id)
  where stripe_customer_id is not null;

create table if not exists tradie_subscriptions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references users(id) on delete cascade,
  plan_id text not null check (plan_id in ('starter', 'pro', 'business')),
  status text not null,
  stripe_customer_id text,
  stripe_subscription_id text unique,
  stripe_checkout_session_id text unique,
  cancel_at_period_end boolean not null default false,
  current_period_start timestamptz,
  current_period_end timestamptz,
  period_credits_granted numeric(12,2) not null default 0,
  period_credits_remaining numeric(12,2) not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_tradie_subscriptions_user on tradie_subscriptions(user_id, updated_at desc);
create unique index if not exists idx_tradie_subscriptions_one_open
  on tradie_subscriptions(user_id)
  where status in ('incomplete', 'active', 'trialing', 'past_due');

create table if not exists subscription_invoice_grants (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references users(id) on delete cascade,
  subscription_row_id uuid not null references tradie_subscriptions(id) on delete cascade,
  stripe_invoice_id text not null unique,
  plan_id text not null,
  credits numeric(12,2) not null check (credits >= 0),
  created_at timestamptz not null default now()
);

create index if not exists idx_subscription_invoice_grants_user
  on subscription_invoice_grants(user_id, created_at desc);
