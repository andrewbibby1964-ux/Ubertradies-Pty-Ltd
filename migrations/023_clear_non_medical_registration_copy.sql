update tradie_profiles p
set
  registration_number = null,
  registration_profession = null
where p.registration_body is null
  and not exists (
    select 1 from tradie_trades t
    where t.tradie_id = p.id
      and t.trade_slug in ('nursing', 'medicine', 'allied-health', 'ndis-allied-health', 'nurse-education')
  );
