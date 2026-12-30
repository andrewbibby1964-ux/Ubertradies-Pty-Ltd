-- Matched job alert emails, quote-include prompts, and comparable quote fields.

alter table tradie_profiles add column if not exists job_alert_email boolean not null default true;
alter table tradie_profiles add column if not exists job_alert_unsubscribe_token text;

create unique index if not exists tradie_profiles_job_alert_unsubscribe_token_uidx
  on tradie_profiles (job_alert_unsubscribe_token)
  where job_alert_unsubscribe_token is not null;

alter table jobs add column if not exists quote_include jsonb not null
  default '["availability","price","fees","licence_insurance","timeframe"]'::jsonb;

alter table quotes add column if not exists available_on date;
alter table quotes add column if not exists extra_fees numeric(12,2);
alter table quotes add column if not exists extra_fees_note text not null default '';
alter table quotes add column if not exists licence_insurance_note text not null default '';
