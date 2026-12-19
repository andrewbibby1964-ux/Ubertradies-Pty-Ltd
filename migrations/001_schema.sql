create table if not exists users (
  id uuid primary key default gen_random_uuid(),
  email text not null unique,
  password_hash text not null,
  name text not null,
  role text not null check (role in ('customer', 'tradie', 'admin')),
  phone text,
  suburb text,
  region text,
  is_demo boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists sessions (
  id text primary key,
  user_id uuid not null references users(id) on delete cascade,
  expires_at timestamptz not null,
  created_at timestamptz not null default now()
);

create table if not exists tradie_profiles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references users(id) on delete cascade,
  business_name text not null,
  bio text not null default '',
  hourly_rate_min numeric(10,2),
  hourly_rate_max numeric(10,2),
  callout_fee numeric(10,2),
  abn text,
  licence_number text,
  licence_type text,
  insurance_provider text,
  insurance_policy text,
  insurance_expiry date,
  verification_status text not null default 'Unverified'
    check (verification_status in ('Unverified', 'Documents Submitted', 'Under Review', 'Compliance Checked')),
  availability text not null default 'available'
    check (availability in ('available', 'limited', 'booked')),
  rating_avg numeric(3,2) not null default 0,
  review_count integer not null default 0,
  is_sample boolean not null default false,
  listing_status text not null default 'active'
    check (listing_status in ('active', 'hidden')),
  compliance_notes text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists tradie_trades (
  tradie_id uuid not null references tradie_profiles(id) on delete cascade,
  trade_slug text not null,
  primary key (tradie_id, trade_slug)
);

create table if not exists tradie_service_areas (
  id uuid primary key default gen_random_uuid(),
  tradie_id uuid not null references tradie_profiles(id) on delete cascade,
  region text not null,
  suburb text
);

create table if not exists jobs (
  id uuid primary key default gen_random_uuid(),
  customer_id uuid not null references users(id) on delete cascade,
  title text not null,
  trade_slug text not null,
  suburb text not null,
  region text not null,
  description text not null,
  budget_min numeric(10,2),
  budget_max numeric(10,2),
  urgency text not null default 'flexible'
    check (urgency in ('flexible', 'this_week', 'urgent')),
  status text not null default 'Open'
    check (status in ('Open', 'Quoted', 'Booked', 'In Progress', 'Completed')),
  booked_quote_id uuid,
  is_sample boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists quotes (
  id uuid primary key default gen_random_uuid(),
  job_id uuid not null references jobs(id) on delete cascade,
  tradie_id uuid not null references tradie_profiles(id) on delete cascade,
  price numeric(10,2) not null,
  timeframe text not null,
  scope_notes text not null default '',
  line_items jsonb not null default '[]'::jsonb,
  status text not null default 'submitted'
    check (status in ('submitted', 'accepted', 'declined', 'withdrawn')),
  is_sample boolean not null default false,
  created_at timestamptz not null default now(),
  unique (job_id, tradie_id)
);

create table if not exists messages (
  id uuid primary key default gen_random_uuid(),
  job_id uuid not null references jobs(id) on delete cascade,
  sender_id uuid not null references users(id) on delete cascade,
  tradie_user_id uuid not null references users(id) on delete cascade,
  body text not null,
  created_at timestamptz not null default now()
);

create table if not exists reviews (
  id uuid primary key default gen_random_uuid(),
  job_id uuid not null unique references jobs(id) on delete cascade,
  customer_id uuid not null references users(id) on delete cascade,
  tradie_id uuid not null references tradie_profiles(id) on delete cascade,
  rating integer not null check (rating between 1 and 5),
  comment text not null default '',
  created_at timestamptz not null default now()
);

create index if not exists idx_sessions_user on sessions(user_id);
create index if not exists idx_tradie_trades_slug on tradie_trades(trade_slug);
create index if not exists idx_tradie_areas_region on tradie_service_areas(region);
create index if not exists idx_jobs_status on jobs(status);
create index if not exists idx_jobs_customer on jobs(customer_id);
create index if not exists idx_quotes_job on quotes(job_id);
create index if not exists idx_messages_job on messages(job_id, tradie_user_id);
