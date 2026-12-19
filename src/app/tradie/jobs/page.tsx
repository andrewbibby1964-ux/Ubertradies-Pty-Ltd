import Link from "next/link";
import { redirect } from "next/navigation";
import { SampleBadge, StatusBadge } from "@/components/Badges";
import { getCurrentUser } from "@/lib/auth";
import { tradeName } from "@/lib/constants";
import { moneyRange } from "@/lib/format";
import { getTradieByUserId, listOpenJobs } from "@/lib/queries";

export default async function TradieJobsPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  if (user.role !== "tradie") redirect("/dashboard");
  const profile = await getTradieByUserId(user.id);
  const jobs = profile ? await listOpenJobs({ matchingTradieId: profile.id }) : [];

  return (
    <div className="shell py-10">
      <h1 className="text-4xl">Open job requests</h1>
      <p className="muted mt-2">
        Matching live job requests for your trades and service areas. Sample jobs are synthetic and never charged. A live booking is paid by the customer through Stripe Checkout.
      </p>
      <div className="mt-4 flex gap-3">
        <Link href="/tradie/jobs" className="btn btn-forest">
          Matching jobs
        </Link>
      </div>
      {!profile ? <p className="notice mt-6">Create your profile so matching can use your trades and regions.</p> : null}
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
          </Link>
        ))}
      </div>
    </div>
  );
}
