update users
set password_hash = 'locked'
where email like '%@ubertradies.example';

delete from sessions
where user_id in (
  select id from users where email like '%@ubertradies.example' and is_demo = false
);
