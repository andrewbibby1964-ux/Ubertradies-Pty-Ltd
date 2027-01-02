alter table users add column if not exists bio text not null default '';
alter table users add column if not exists website_url text;
