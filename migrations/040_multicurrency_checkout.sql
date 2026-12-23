alter table credit_purchases add column if not exists base_amount_aud numeric(12, 2);
alter table credit_purchases add column if not exists fx_rate numeric(18, 8);
alter table credit_purchases add column if not exists fx_as_of date;
alter table credit_purchases add column if not exists fx_source text;
