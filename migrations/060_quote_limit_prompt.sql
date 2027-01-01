alter table jobs add column if not exists quote_limit_notified_max integer;

alter table customer_deliveries drop constraint if exists customer_deliveries_event_check;
alter table customer_deliveries add constraint customer_deliveries_event_check
  check (event in ('job_posted', 'quote_received', 'booking_accepted', 'status_updated', 'quote_limit_reached'));
