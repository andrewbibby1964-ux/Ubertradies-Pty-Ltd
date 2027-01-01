import Link from "next/link";
import { redirect } from "next/navigation";
import { isOperator } from "@/lib/operator";
import { sql } from "@/lib/db";
import { marketplaceCounts, marketplaceOutcomeCounts, weeklyMarketplaceMetrics } from "@/lib/queries";
import { buildOperatorBriefing } from "@/lib/briefing";
import { AdminReports } from "@/components/AdminReports";

export default async function AdminPage() {
  if (!(await isOperator())) redirect("/");

  const counts = await marketplaceCounts();
  const outcomes = await marketplaceOutcomeCounts();
  const weekly = await weeklyMarketplaceMetrics();
  const briefing = await buildOperatorBriefing();
  const byRegion = await sql<{ region: string; n: string }>(
    `select a.region, count(distinct p.id)::text as n
     from tradie_service_areas a
     join tradie_profiles p on p.id = a.tradie_id
     group by a.region
     order by count(distinct p.id) desc, a.region`,
  );
  const jobs = await sql<{ id: string; title: string; status: string; region: string }>(
    `select id, title, status, region from jobs order by updated_at desc limit 12`,
  );
  const secretaryMessages = await sql<{
    id: string;
    channel: string;
    name: string;
    email: string | null;
    phone: string | null;
    message: string;
    created_at: string;
  }>(
    `select id, channel, name, email, phone, message, created_at::text as created_at
     from secretary_messages
     order by created_at desc
     limit 12`,
  ).catch(() => []);
  const referralRequests = await sql<{
    id: string;
    kind: string;
    side: string;
    name: string;
    email: string | null;
    phone: string | null;
    message: string;
    created_at: string;
  }>(
    `select id, kind, side, name, email, phone, message, created_at::text as created_at
     from referral_requests
     order by created_at desc
     limit 12`,
  ).catch(() => []);

  return (
    <div className="shell py-10">
      <h1 className="text-4xl">Marketplace overview</h1>
      <p className="muted mt-2">Operator view for UBERTRADIES PTY LTD. Sample records stay labelled separately from live marketplace activity.</p>
      <section className="card p-6 mt-6">
        <p className="badge badge-info">Automated briefing</p>
        <h2 className="text-2xl mt-3">What needs attention</h2>
        <p className="muted mt-2 leading-7">{briefing.summary}</p>
        <ul className="mt-4 grid gap-2">
          {briefing.actions.map((action) => (
            <li key={action} className="notice">
              {action}
            </li>
          ))}
        </ul>
      </section>
      <h2 className="text-2xl mt-6">This week</h2>
      <p className="muted mt-1">New customer registrations, new tradie registrations, genuine job requests, and quotes accepted in the last 7 days. Later job updates do not change the connection count. Demo and sample records are excluded.</p>
      <div className="grid-cards mt-4">
        <Metric label="New customer registrations" value={weekly.newCustomers} />
        <Metric label="New tradie registrations" value={weekly.newTradies} />
        <Metric label="Genuine job requests" value={weekly.genuineJobs} />
        <Metric label="Successful connections" value={weekly.successfulConnections} />
      </div>
      <h2 className="text-2xl mt-6">Marketplace outcomes</h2>
      <p className="muted mt-1">Registered customers, tradies, jobs posted, completed jobs, and completion rate. Demo and sample records are excluded.</p>
      <div className="grid-cards mt-4">
        <Metric label="Registered customers" value={outcomes.registeredCustomers} />
        <Metric label="Registered tradies" value={outcomes.registeredTradies} />
        <Metric label="Total jobs posted" value={outcomes.jobsPosted} />
        <Metric label="Completed jobs" value={outcomes.completedJobs} />
        <Metric label="Completion rate %" value={outcomes.completionRate} />
        <Metric label="Completed business profiles" value={outcomes.completedProfiles} />
        <Metric label="Quotes submitted" value={outcomes.quotesSubmitted} />
        <Metric label="Successful connections" value={outcomes.successfulConnections} />
        <Metric label="Customer to job rate %" value={outcomes.customerToJobRate} />
        <Metric label="Tradie to quote rate %" value={outcomes.tradieToQuoteRate} />
        <Metric label="Job to connection rate %" value={outcomes.jobToConnectionRate} />
        <Metric label="Founding tradies" value={outcomes.foundingTradies} />
      </div>
      <p className="muted mt-3 leading-7">
        Visitor counts and Google impressions or clicks are not stored in this marketplace database. View them in{" "}
        <a href="https://vercel.com/ubertradies/ubertradies-pty-ltd/analytics" rel="noreferrer" target="_blank">
          Vercel Analytics
        </a>{" "}
        and{" "}
        <a href="https://search.google.com/search-console" rel="noreferrer" target="_blank">
          Google Search Console
        </a>
        . Founding status is recorded from real Australian trade registrations and can gate a later feature. It is not a credit or discount.
      </p>
      <h2 className="text-2xl mt-6">Verified live activity</h2>
      <p className="muted mt-1">These totals exclude Sample / Demo seed records.</p>
      <div className="grid-cards mt-4">
        <Metric label="Live open jobs" value={counts.live.openJobs} />
        <Metric label="Live active quotes" value={counts.live.activeQuotes} />
        <Metric label="Live bookings" value={counts.live.bookings} />
        <Metric label="Live listed tradies" value={counts.live.tradies} />
      </div>
      <h2 className="text-2xl mt-8">Sample / Demo records</h2>
      <p className="muted mt-1">Illustrative seed records. These are not verified live marketplace activity.</p>
      <div className="grid-cards mt-4">
        <Metric label="Sample / Demo open jobs" value={counts.sample.openJobs} />
        <Metric label="Sample / Demo quotes" value={counts.sample.activeQuotes} />
        <Metric label="Sample / Demo bookings" value={counts.sample.bookings} />
        <Metric label="Sample / Demo providers" value={counts.sample.tradies} />
      </div>
      <div className="mt-6 flex gap-3">
        <Link href="/admin/tradies" className="btn btn-primary">
          Review tradies
        </Link>
      </div>
      <section className="card p-6 mt-8">
        <h2 className="text-2xl">Tradies by region</h2>
        <ul className="mt-4 grid gap-2 sm:grid-cols-2">
          {byRegion.map((row) => (
            <li key={row.region} className="flex justify-between border-b border-[var(--line)] py-2">
              <span>{row.region}</span>
              <strong>{row.n}</strong>
            </li>
          ))}
        </ul>
      </section>
      <section className="card p-6 mt-6">
        <h2 className="text-2xl">Secretary messages</h2>
        <ul className="mt-4 grid gap-3">
          {secretaryMessages.length === 0 ? <li className="muted">No secretary messages yet.</li> : null}
          {secretaryMessages.map((item) => (
            <li key={item.id} className="border-b border-[var(--line)] py-2">
              <p className="font-semibold">
                {item.channel} · {item.name}
              </p>
              <p className="muted text-sm">
                {item.email || "No email"} {item.phone ? `· ${item.phone}` : ""}
              </p>
              <p className="mt-1 leading-6">{item.message}</p>
            </li>
          ))}
        </ul>
      </section>
      <section className="card p-6 mt-6">
        <h2 className="text-2xl">Insurance and finance requests</h2>
        <ul className="mt-4 grid gap-3">
          {referralRequests.length === 0 ? <li className="muted">No insurance or finance requests yet.</li> : null}
          {referralRequests.map((item) => (
            <li key={item.id} className="border-b border-[var(--line)] py-2">
              <p className="font-semibold">
                {item.kind} · {item.side} · {item.name}
              </p>
              <p className="muted text-sm">
                {item.email || "No email"} {item.phone ? `· ${item.phone}` : ""}
              </p>
              <p className="mt-1 leading-6">{item.message}</p>
            </li>
          ))}
        </ul>
      </section>
      <section className="card p-6 mt-6">
        <h2 className="text-2xl">Account reports</h2>
        <p className="muted mt-2">Review suspicious-account reports from public listings. Open the API inbox at /api/admin/reports after signing in as the operator.</p>
        <AdminReports />
      </section>
      <section className="card p-6 mt-6">
        <h2 className="text-2xl">Recent jobs</h2>
        <ul className="mt-4 grid gap-2">
          {jobs.map((job) => (
            <li key={job.id}>
              <Link href={`/jobs/${job.id}`}>
                {job.title} · {job.status} · {job.region}
              </Link>
            </li>
          ))}
        </ul>
      </section>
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
