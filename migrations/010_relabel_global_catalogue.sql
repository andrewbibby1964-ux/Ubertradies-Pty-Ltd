update tradie_profiles
set bio = replace(
  bio,
  ' Global catalogue listing for private/team testing. Public cross-border launch stays held.',
  ' Global catalogue listing. Cross-border live pathways stay deferred.'
)
where bio like '%Global catalogue listing for private/team testing%';
