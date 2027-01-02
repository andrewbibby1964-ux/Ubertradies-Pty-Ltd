import Link from "next/link";
import { T } from "@/components/T";
import { getCurrentUser } from "@/lib/auth";
import { canViewTradiePricing } from "@/lib/tradie-access";

export async function FoundingTradiesEmpty({ compact = false }: { compact?: boolean }) {
  const showTradiePricing = canViewTradiePricing(await getCurrentUser());
  return (
    <div className="notice grid gap-3">
      <h2 className={compact ? "text-2xl" : "text-3xl"}>
        <T k="foundingTradiesTitle" />
      </h2>
      <p className="leading-7">
        <T k="foundingTradiesLead" />
      </p>
      <div className="flex flex-wrap gap-3">
        <Link href="/founding-tradies" className="btn btn-primary">
          <T k="foundingCampaignCta" />
        </Link>
        <Link href="/register" className="btn btn-ghost">
          <T k="foundingTradiesCta" />
        </Link>
        <Link href="/post-job" className="btn btn-ghost">
          <T k="foundingJobsCta" />
        </Link>
        <Link href="/categories" className="btn btn-ghost">
          <T k="fullDirectory" />
        </Link>
        {showTradiePricing ? (
          <Link href="/benchmarks" className="btn btn-ghost">
            <T k="navBenchmarks" />
          </Link>
        ) : (
          <Link href="/login?next=/payments" className="btn btn-ghost">
            <T k="navTradieSignIn" />
          </Link>
        )}
      </div>
    </div>
  );
}

export function FoundingJobsEmpty() {
  return (
    <div className="notice grid gap-3">
      <h2 className="text-3xl">
        <T k="foundingJobsTitle" />
      </h2>
      <p className="leading-7">
        <T k="foundingJobsLead" />
      </p>
      <div className="flex flex-wrap gap-3">
        <Link href="/post-job" className="btn btn-primary">
          <T k="foundingJobsCta" />
        </Link>
        <Link href="/tradies" className="btn btn-ghost">
          <T k="navFindProviders" />
        </Link>
      </div>
    </div>
  );
}
