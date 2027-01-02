alter table users add column if not exists email_verified_at timestamptz;
alter table users add column if not exists phone_verified_at timestamptz;
alter table users add column if not exists email_verify_token_hash text;
alter table users add column if not exists email_verify_expires_at timestamptz;

alter table jobs add column if not exists posted_ip text;
alter table jobs add column if not exists completion_requested_at timestamptz;
alter table jobs add column if not exists completion_requested_by uuid;
alter table jobs add column if not exists completion_confirmed_at timestamptz;
alter table jobs add column if not exists completion_disputed_at timestamptz;
alter table jobs add column if not exists completion_auto_at timestamptz;

create index if not exists jobs_posted_ip_created_idx on jobs (posted_ip, created_at desc)
  where posted_ip is not null;
create index if not exists jobs_customer_created_idx on jobs (customer_id, created_at desc);

update jobs
set completion_confirmed_at = coalesce(completion_confirmed_at, completed_at, updated_at)
where status = 'Completed'
  and completion_confirmed_at is null
  and completion_auto_at is null;
