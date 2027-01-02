alter table users add column if not exists signup_ip text;
alter table users add column if not exists signup_device text;

create index if not exists users_signup_ip_idx on users (signup_ip) where signup_ip is not null;
create index if not exists users_signup_device_idx on users (signup_device) where signup_device is not null;
