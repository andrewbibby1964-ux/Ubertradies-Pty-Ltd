alter table users add column if not exists identity_sub text;
alter table sessions add column if not exists identity_sub text;

create index if not exists idx_users_identity_sub on users(identity_sub);
create index if not exists idx_sessions_identity_sub on sessions(identity_sub);

update payments
set status = 'cancelled'
where status = 'pending'
  and id not in (
    select id from (
      select distinct on (job_id) id
      from payments
      where status = 'pending'
      order by job_id, created_at desc
    ) kept
  );

create unique index if not exists idx_payments_job_pending
  on payments(job_id)
  where status = 'pending';
