alter table jobs add column if not exists property_kind text not null default 'residential';

alter table jobs drop constraint if exists jobs_property_kind_check;
alter table jobs add constraint jobs_property_kind_check check (property_kind in ('residential', 'commercial'));
