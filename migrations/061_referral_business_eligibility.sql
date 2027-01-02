-- Existing compliance labels predate identity-bound referral approval. Do not
-- grandfather them in: an operator must review the current business details.
alter table tradie_profiles add column if not exists referral_verified_abn text;

create or replace function clear_referral_business_approval() returns trigger as $$
begin
  if new.abn is distinct from old.abn
     or new.business_name is distinct from old.business_name
     or new.legal_name is distinct from old.legal_name
     or new.verification_status <> 'Compliance Checked' then
    new.referral_verified_abn := null;
  end if;
  return new;
end;
$$ language plpgsql;

drop trigger if exists clear_referral_business_approval on tradie_profiles;
create trigger clear_referral_business_approval before update on tradie_profiles
for each row execute function clear_referral_business_approval();

-- Keep the identities used at award time even if a provider later edits their
-- profile. Legacy claims conservatively consume the corresponding limits.
alter table referral_awards add column if not exists referrer_business_abn text;
alter table referral_awards add column if not exists referred_business_abn text;
update referral_awards a set referrer_business_abn = regexp_replace(p.abn, '\D', '', 'g')
from tradie_profiles p where p.user_id = a.referrer_user_id;
update referral_awards a set referred_business_abn = regexp_replace(p.abn, '\D', '', 'g')
from tradie_profiles p where p.user_id = a.referred_user_id;
create index if not exists referral_awards_referrer_business_idx on referral_awards (referrer_business_abn);
create index if not exists referral_awards_referred_business_idx on referral_awards (referred_business_abn);
