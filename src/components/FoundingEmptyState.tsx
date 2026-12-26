import Link from "next/link";
import { T } from "@/components/T";

export function FoundingTradiesEmpty({ compact = false }: { compact?: boolean }) {
  return (
    <div className="notice grid gap-3">
      <h2 className={compact ? "text-2xl" : "text-3xl"}>
        <T k="foundingTradiesTitle" />
      </h2>
      <p className="leading-7">
        <T k="foundingTradiesLead" />
      </p>
      <div className="flex flex-wrap gap-3">
        <Link href="/register?role=provider" className="btn btn-primary">
          <T k="foundingSignupCta" />
        </Link>
        <Link href="/categories" className="btn btn-ghost">
          <T k="fullDirectory" />
        </Link>
        <Link href="/benchmarks" className="btn btn-ghost">
          <T k="navBenchmarks" />
        </Link>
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
