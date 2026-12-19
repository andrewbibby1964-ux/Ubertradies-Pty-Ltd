create table if not exists rate_limits (
  key text primary key,
  count integer not null,
  reset_at timestamptz not null
);

update users set password_hash = 'locked' where email = 'priya.sample@ubertradies.example';
update users set password_hash = 'locked' where email = 'liam.sample@ubertradies.example';
update users set password_hash = 'locked' where email = 'mei.sample@ubertradies.example';
update users set password_hash = 'locked' where email = 'harbour.spark@ubertradies.example';
update users set password_hash = 'locked' where email = 'coastline.plumbing@ubertradies.example';
update users set password_hash = 'locked' where email = 'hunter.carpentry@ubertradies.example';
update users set password_hash = 'locked' where email = 'blue.landscapes@ubertradies.example';
update users set password_hash = 'locked' where email = 'northern.roofing@ubertradies.example';
update users set password_hash = 'locked' where email = 'parramatta.paint@ubertradies.example';
update users set password_hash = 'locked' where email = 'illawarra.hvac@ubertradies.example';
update users set password_hash = 'locked' where email = 'coast.solar@ubertradies.example';
update users set password_hash = 'locked' where email = 'newcastle.civil@ubertradies.example';
update users set password_hash = 'locked' where email = 'sydney.building@ubertradies.example';
update users set password_hash = 'locked' where email = 'gosford.pools@ubertradies.example';
update users set password_hash = 'locked' where email = 'macquarie.electrical@ubertradies.example';
update users set password_hash = 'locked' where email = 'melbourne.plumbing@ubertradies.example';
update users set password_hash = 'locked' where email = 'brisbane.carpentry@ubertradies.example';
update users set password_hash = 'locked' where email = 'auckland.electrical@ubertradies.example';
update users set password_hash = 'locked' where email = 'london.plumbing@ubertradies.example';
update users set password_hash = 'locked' where email = 'singapore.hvac@ubertradies.example';
update users set password_hash = 'locked' where email = 'dubai.solar@ubertradies.example';
update users set password_hash = 'locked' where email = 'perth.roofing@ubertradies.example';
update users set password_hash = 'locked' where email = 'adelaide.paint@ubertradies.example';

delete from sessions
where user_id in (
  select id from users
  where email like '%@ubertradies.example'
    and email not in ('demo.customer@ubertradies.example', 'demo.tradie@ubertradies.example')
);
