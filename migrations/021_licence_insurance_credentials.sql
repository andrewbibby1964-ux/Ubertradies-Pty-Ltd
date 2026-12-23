alter table tradie_profiles add column if not exists public_liability_insurer text;
alter table tradie_profiles add column if not exists public_liability_policy text;
alter table tradie_profiles add column if not exists public_liability_expiry date;
alter table tradie_profiles add column if not exists hbcf_provider text;
alter table tradie_profiles add column if not exists hbcf_policy text;
alter table tradie_profiles add column if not exists qualification_name text;
alter table tradie_profiles add column if not exists qualification_number text;
alter table tradie_profiles add column if not exists professional_indemnity_insurer text;
alter table tradie_profiles add column if not exists professional_indemnity_policy text;

update tradie_profiles
set
  public_liability_insurer = coalesce(public_liability_insurer, insurance_provider),
  public_liability_policy = coalesce(public_liability_policy, insurance_policy),
  public_liability_expiry = coalesce(public_liability_expiry, insurance_expiry)
where public_liability_insurer is null
   or public_liability_policy is null;
