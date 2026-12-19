import Link from "next/link";
import { redirect } from "next/navigation";
import { SampleBadge, StatusBadge } from "@/components/Badges";
import { getCurrentUser } from "@/lib/auth";
import { isOperator } from "@/lib/operator";
import { tradeName } from "@/lib/constants";
import { moneyRange } from "@/lib/format";
import { getTradieByUserId, listJobsForCustomer, listJobsForTradie, listOpenJobs, marketplaceCounts } from "@/lib/queries";

export default async function DashboardPage() {
  const user = await getCurrentUser();
  const operator = await isOperator();
  if (!user && !operator) redirect("/login");

  if (operator && (!user || user.role === "admin")) {
    const counts = await marketplaceCounts();
    return (
      <div className="shell py-10">
        <h1 className="text-4xl">Operator dashboard</h1>
        <p className="muted mt-2">Signed in as the administrator for UBERTRADIES PTY LTD. Sample records are synthetic.</p>
        <div className="grid-cards mt-6">
          <Metric label="Open jobs" value={counts.openJobs} />
          <Metric label="Active quotes" value={counts.activeQuotes} />
          <Metric label="Bookings" value={counts.bookings} />
          <Metric label="Listed tradies" value={counts.tradies} />
        </div>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link href="/admin" className="btn btn-primary">
            Marketplace metrics
          </Link>
          <Link href="/admin/tradies" className="btn btn-forest">
            Review tradie compliance
          </Link>
        </div>
      </div>
    );
  }

  if (!user) redirect("/login");

  if (user.role === "tradie") {
    const profile = await getTradieByUserId(user.id);
    const matching = profile ? await listOpenJobs({ matchingTradieId: profile.id }) : [];
    const mine = profile ? await listJobsForTradie(profile.id) : [];
    return (
      <div className="shell py-10">
        <h1 className="text-4xl">Tradie dashboard</h1>
        <p className="muted mt-2">Signed in as {user.name}. Jobs and quotes here are synthetic sample records for private/team testing.</p>
        {!profile ? (
          <div className="notice mt-6">Create your tradie profile before quoting on jobs.</div>
        ) : (
          <p className="mt-3">
            {profile.business_name} · {profile.verification_status}
          </p>
        )}
        <div className="mt-5 flex flex-wrap gap-3">
          <Link href="/tradie/profile" className="btn btn-primary">
            Edit profile & compliance
          </Link>
          <Link href="/tradie/jobs" className="btn btn-ghost">
            Browse matching jobs
          </Link>
        </div>
        <JobList title="Matching open jobs" jobs={matching} />
        <JobList title="Your quoted and booked jobs" jobs={mine} />
      </div>
    );
  }

  const jobs = await listJobsForCustomer(user.id);
  return (
    <div className="shell py-10">
      <h1 className="text-4xl">Customer dashboard</h1>
      <p className="muted mt-2">
        Signed in as {user.name}. Seeded jobs are synthetic samples and are never charged. Non-sample bookings use Stripe when the keys are connected.
      </p>
      <Link href="/jobs/new" className="btn btn-primary mt-5">
        Post a test job
      </Link>
      <JobList title="Your jobs" jobs={jobs} />
    </div>
  );
}

function Metric({ label, value }: { label: string; value: number }) {
  return (
    <div className="card p-5">
      <p className="text-3xl display">{value}</p>
      <p className="muted text-sm">{label}</p>
    </div>
  );
}

function JobList({
  title,
  jobs,
}: {
  title: string;
  jobs: { id: string; title: string; trade_slug: string; suburb: string; region: string; status: string; budget_min: string | null; budget_max: string | null; is_sample: boolean; quote_count?: number }[];
}) {
  return (
    <section className="mt-8">
      <h2 className="text-2xl">{title}</h2>
      <div className="grid gap-3 mt-4">
        {jobs.length === 0 ? <p className="muted">Nothing here yet.</p> : null}
        {jobs.map((job) => (
          <Link key={job.id} href={`/jobs/${job.id}`} className="card p-4 no-underline flex flex-wrap items-center justify-between gap-3">
            <div>
              <div className="flex gap-2 mb-1">
                <SampleBadge show={job.is_sample} />
                <StatusBadge status={job.status} />
              </div>
              <p className="font-semibold">{job.title}</p>
              <p className="muted text-sm">
                {tradeName(job.trade_slug)} · {job.suburb}, {job.region} · {moneyRange(job.budget_min, job.budget_max, job.region)}
              </p>
            </div>
            {job.quote_count == null ? null : <span className="text-sm muted">{job.quote_count} quotes</span>}
          </Link>
        ))}
      </div>
    </section>
  );
}
