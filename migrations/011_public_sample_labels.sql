update tradie_profiles
set bio = replace(
  bio,
  ' Synthetic sample for internal private/team testing.',
  ' Labelled sample listing. Not a real provider.'
)
where bio like '%internal private/team testing%';
