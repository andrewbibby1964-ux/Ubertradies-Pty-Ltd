"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { SampleBadge, StatusBadge } from "@/components/Badges";
import { tradeName } from "@/lib/constants";
import { moneyRange } from "@/lib/format";
import type { Job, TradieProfile } from "@/lib/types";

export default function TradieJobsPage() {
  const router = useRouter();
  const [jobs, setJobs] = useState<Job[]>([]);
  const [profile, setProfile] = useState<TradieProfile | null>(null);
  const [error, setError] = useState("");
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      const meRes = await fetch("/api/auth/me");
      const meData = await meRes.json();
      if (cancelled) return;
      if (!meData.user) {
        router.push("/login");
        return;
      }
      if (meData.user.role !== "tradie") {
        router.push("/dashboard");
        return;
      }
      const jobsRes = await fetch("/api/jobs");
      const jobsData = await jobsRes.json();
      if (!jobsRes.ok) {
        setError(jobsData.error || "Could not load matching jobs.");
        setReady(true);
        return;
      }
      setJobs(jobsData.jobs || []);
      setProfile(jobsData.profile || null);
      setReady(true);
    }
    load().catch(() => {
      if (!cancelled) {
        setError("Could not load matching jobs.");
        setReady(true);
      }
    });
    return () => {
      cancelled = true;
    };
  }, [router]);

  return (
    <div className="shell py-10">
      <h1 className="text-4xl">Open job requests</h1>
      <p className="muted mt-2">
        Matching live job and training requests for your categories and service areas. Each job accepts up to 3 quotes unless the client asks for more. Sample jobs are synthetic and never charged. Unlocking a live lead uses platform credits. Job payments are settled directly with the customer.
      </p>
      <div className="mt-4 flex gap-3">
        <Link href="/tradie/jobs" className="btn btn-forest">
          Matching jobs
        </Link>
      </div>
      {error ? <p className="notice mt-6">{error}</p> : null}
      {ready && !profile ? <p className="notice mt-6">Create your profile so matching can use your categories and regions.</p> : null}
      <div className="grid gap-3 mt-6">
        {jobs.map((job) => (
          <Link key={job.id} href={`/jobs/${job.id}`} className="card p-4 no-underline">
            <div className="flex gap-2 mb-1">
              <SampleBadge show={job.is_sample} />
              <StatusBadge status={job.status} />
            </div>
            <p className="font-semibold">{job.title}</p>
            <p className="muted text-sm">
              {tradeName(job.trade_slug)} · {job.suburb}, {job.region} · {moneyRange(job.budget_min, job.budget_max, job.region)}
            </p>
            <p className="muted text-sm mt-1">
              Up to {job.max_quotes ?? 3} quotes
              {typeof job.quote_count === "number" ? ` · ${job.quote_count} received` : ""}
            </p>
          </Link>
        ))}
      </div>
    </div>
  );
}
