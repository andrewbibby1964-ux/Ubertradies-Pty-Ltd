alter table credit_purchases drop constraint if exists credit_purchases_credits_check;
alter table credit_purchases add constraint credit_purchases_credits_check check (credits >= 0);
