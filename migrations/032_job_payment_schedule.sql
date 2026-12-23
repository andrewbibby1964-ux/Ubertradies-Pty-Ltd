alter table jobs add column if not exists payment_schedule text not null default 'full';

alter table jobs drop constraint if exists jobs_payment_schedule_check;
alter table jobs add constraint jobs_payment_schedule_check check (payment_schedule in ('full', 'stages'));
