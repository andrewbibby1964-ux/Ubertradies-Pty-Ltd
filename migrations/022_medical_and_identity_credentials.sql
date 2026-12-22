alter table tradie_profiles add column if not exists legal_name text;
alter table tradie_profiles add column if not exists registration_body text;
alter table tradie_profiles add column if not exists registration_number text;
alter table tradie_profiles add column if not exists registration_profession text;
alter table tradie_profiles add column if not exists registration_expiry date;
alter table tradie_profiles add column if not exists qualification_institution text;
alter table tradie_profiles add column if not exists medicare_provider_number text;
alter table tradie_profiles add column if not exists ndis_screening_number text;
alter table tradie_profiles add column if not exists ndis_screening_expiry date;
alter table tradie_profiles add column if not exists wwcc_number text;
alter table tradie_profiles add column if not exists wwcc_expiry date;
alter table tradie_profiles add column if not exists police_check_reference text;

update tradie_profiles p
set
  registration_number = coalesce(p.registration_number, p.licence_number),
  registration_profession = coalesce(p.registration_profession, p.licence_type)
where (p.registration_number is null or p.registration_profession is null)
  and exists (
    select 1 from tradie_trades t
    where t.tradie_id = p.id
      and t.trade_slug in ('nursing', 'medicine', 'allied-health', 'ndis-allied-health', 'nurse-education')
  );
