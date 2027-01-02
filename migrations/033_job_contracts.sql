alter table job_documents drop constraint if exists job_documents_kind_check;
alter table job_documents add constraint job_documents_kind_check check (kind in ('stage_payment', 'invoice', 'contract'));
alter table job_documents add column if not exists details jsonb not null default '{}'::jsonb;
