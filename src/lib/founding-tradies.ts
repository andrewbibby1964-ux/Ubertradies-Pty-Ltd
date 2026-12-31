import { AUSTRALIAN_REGIONS } from "./constants";
import { sql, sqlOne } from "./db";

export const FOUNDING_TRADIE_CAP = 1000;

export function isAustralianFoundingCandidate(input: {
  role: string;
  isDemo?: boolean;
  email?: string | null;
  country?: string | null;
  region?: string | null;
}): boolean {
  if (input.role !== "tradie" || input.isDemo) return false;
  if ((input.email ?? "").toLowerCase().endsWith("@ubertradies.example")) return false;
  const country = (input.country ?? "").trim();
  if (country && country !== "Australia") return false;
  if (!country && input.region && !(AUSTRALIAN_REGIONS as readonly string[]).includes(input.region)) return false;
  return true;
}

export async function foundingTradieCount(): Promise<number> {
  const row = await sqlOne<{ n: string }>(
    `select count(*)::text as n from users where founding_tradie = true and is_demo = false`,
  );
  return Number(row?.n ?? 0);
}

export async function maybeMarkFoundingTradie(userId: string): Promise<boolean> {
  const user = await sqlOne<{
    id: string;
    role: string;
    is_demo: boolean;
    email: string;
    country: string | null;
    region: string | null;
    founding_tradie: boolean;
  }>(`select id, role, is_demo, email, country, region, founding_tradie from users where id = $1`, [userId]);
  if (!user || user.founding_tradie) return Boolean(user?.founding_tradie);
  if (
    !isAustralianFoundingCandidate({
      role: user.role,
      isDemo: user.is_demo,
      email: user.email,
      country: user.country,
      region: user.region,
    })
  ) {
    return false;
  }
  const count = await foundingTradieCount();
  if (count >= FOUNDING_TRADIE_CAP) return false;
  const updated = await sqlOne<{ id: string }>(
    `update users
     set founding_tradie = true, founding_joined_at = now()
     where id = $1 and founding_tradie = false
     returning id`,
    [userId],
  );
  return Boolean(updated);
}

export async function isFoundingTradie(userId: string): Promise<boolean> {
  const row = await sqlOne<{ founding_tradie: boolean }>(`select founding_tradie from users where id = $1`, [userId]);
  return Boolean(row?.founding_tradie);
}

/** Gate a future marketplace feature to founding tradies. No extra reward is attached. */
export async function foundingFeatureAllowed(userId: string): Promise<boolean> {
  return isFoundingTradie(userId);
}

export async function listFoundingTradies(): Promise<
  { id: string; email: string; name: string; founding_joined_at: string | null }[]
> {
  return sql(
    `select id, email, name, founding_joined_at::text as founding_joined_at
     from users
     where founding_tradie = true and is_demo = false
     order by founding_joined_at nulls last, created_at
     limit 50`,
  );
}
