alter table quotes add column if not exists accepted_at timestamptz;

update quotes q
set accepted_at = p.paid_at
from payments p
where p.quote_id = q.id
  and p.status = 'paid'
  and p.paid_at is not null
  and q.status = 'accepted'
  and q.accepted_at is null;

-- Jobs still in Booked have not moved on, so updated_at is the booking time.
update quotes q
set accepted_at = j.updated_at
from jobs j
where j.booked_quote_id = q.id
  and j.status = 'Booked'
  and q.status = 'accepted'
  and q.accepted_at is null;

create index if not exists idx_quotes_accepted_at on quotes (accepted_at)
  where accepted_at is not null;
