import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { SampleBadge } from "@/components/Badges";
import { T } from "@/components/T";
import { getCurrentUser } from "@/lib/auth";
import { tradeName } from "@/lib/constants";
import { getDemoJob, isDemoJobId } from "@/lib/demo-jobs";
import { getJob } from "@/lib/queries";
import { pageMetadata } from "@/lib/seo";
import type { Job } from "@/lib/types";

export const metadata = pageMetadata({
  title: "Demo job",
  description: "Demo-only Uber Tradies job preview. Not a live customer request.",
  path: "/demo/jobs",
  index: false,
});

export default async function DemoJobPage({ params }: { params: Promise<{ id: string }> }) {
  const user = await getCurrentUser();
  if (!user?.is_demo) redirect("/login");
  const { id } = await params;
  let job: Job | null = isDemoJobId(id) ? getDemoJob(id) : null;
  if (!job && !isDemoJobId(id)) {
    try {
      job = await getJob(id);
    } catch {
      job = null;
    }
  }
  if (!job || (!isDemoJobId(id) && !job.is_sample)) notFound();
  return (
    <div className="shell py-10 max-w-3xl">
      <div className="flex gap-2 mb-3">
        <SampleBadge show />
      </div>
      <h1 className="text-4xl">{job.title}</h1>
      <p className="notice mt-4 leading-7">
        <T k="demoDashboardNotice" />
      </p>
      <p className="mt-4 text-sm">
        {tradeName(job.trade_slug)} · {job.suburb}, {job.region}
      </p>
      <p className="mt-4 leading-7">{job.description}</p>
      <div className="mt-6 flex flex-wrap gap-3">
        <Link href="/dashboard" className="btn btn-primary">
          <T k="navDashboard" />
        </Link>
        <Link href="/faq" className="btn btn-ghost">
          <T k="demoOpenFaq" />
        </Link>
      </div>
    </div>
  );
}
