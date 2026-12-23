alter table jobs add column if not exists max_quotes integer not null default 3;
alter table jobs add column if not exists allow_more_quotes boolean not null default false;

update jobs
set max_quotes = 3,
    allow_more_quotes = false
where max_quotes is null
   or max_quotes < 3;
