update tradie_profiles
set bio = bio || ' Synthetic sample only. Cross-border and international pathways are Deferred — future phase.'
where id in (
  '00000000-0000-4000-8000-000000000216',
  '00000000-0000-4000-8000-000000000217',
  '00000000-0000-4000-8000-000000000218',
  '00000000-0000-4000-8000-000000000219'
)
and bio not like '%Deferred — future phase%';

update tradie_profiles
set bio = bio || ' Labelled sample listing. Not a real provider.'
where is_sample = true
  and bio not like '%Synthetic sample%';
