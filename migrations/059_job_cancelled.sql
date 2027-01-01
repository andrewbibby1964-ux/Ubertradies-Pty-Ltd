alter table jobs drop constraint if exists jobs_status_check;
alter table jobs add constraint jobs_status_check
  check (status in ('Open', 'Quoted', 'Booked', 'In Progress', 'Completed', 'Cancelled'));
