-- Keep founding ranks unique so concurrent signups cannot share a Founding Member slot.
create unique index if not exists idx_tradie_profiles_founding_rank
  on tradie_profiles (founding_rank)
  where founding_rank is not null;
