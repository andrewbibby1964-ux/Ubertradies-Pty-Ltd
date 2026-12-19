update users
set
  email = 'admin@ubertradies.example',
  name = 'Andrew Bibby',
  role = 'admin',
  is_demo = false,
  password_hash = 'locked'
where id = '00000000-0000-4000-8000-000000000001'
   or email = 'demo.admin@ubertradies.example';

update users
set password_hash = 'locked'
where email = 'demo.customer@ubertradies.example';

update users
set password_hash = 'locked'
where email = 'demo.tradie@ubertradies.example';

delete from sessions
where user_id = '00000000-0000-4000-8000-000000000001';
