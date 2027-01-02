alter table credit_ledger
  alter column delta_credits type numeric(12,2)
  using delta_credits::numeric(12,2);

alter table lead_unlocks
  alter column credits_spent type numeric(12,2)
  using credits_spent::numeric(12,2);
