-- Contact redaction, completion, and verification hardening. Rate limits reuse rate_limits.

create index if not exists secretary_messages_email_created_idx
  on secretary_messages (email, created_at desc)
  where email is not null;

create index if not exists messages_sender_job_created_idx
  on messages (sender_id, job_id, created_at desc);

create index if not exists recommendations_created_at_idx
  on recommendations (created_at desc);
