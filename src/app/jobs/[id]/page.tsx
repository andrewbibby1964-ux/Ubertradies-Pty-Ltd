import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { JobWorkspace } from "@/components/JobWorkspace";
import { PublicJobPreview } from "@/components/PublicJobPreview";
import { getCurrentUser } from "@/lib/auth";
import { isOperator } from "@/lib/operator";
import { canAccessJob, getJob, getTradieByUserId, jobCustomerIsDemo } from "@/lib/queries";
import { isPublicOpenJob, toPublicJob } from "@/lib/public-jobs";
import { pageMetadata } from "@/lib/seo";

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  const job = await getJob(id);
  if (job && isPublicOpenJob(job) && !(await jobCustomerIsDemo(job.id))) {
    return pageMetadata({
      title: toPublicJob(job).title,
      description: "Public Uber Tradies job listing. Customer contact details stay private.",
      path: `/jobs/${id}`,
      index: false,
    });
  }
  return pageMetadata({
    title: "Job workspace",
    description: "Private Uber Tradies job workspace for quotes, messages, and booking status.",
    path: `/jobs/${id}`,
    index: false,
  });
}

export default async function JobPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const job = await getJob(id);
  const user = await getCurrentUser();
  const operator = await isOperator();

  if (user) {
    if (!job) notFound();
    const profile = user.role === "tradie" ? await getTradieByUserId(user.id) : null;
    if (await canAccessJob(job, user.id, user.role, profile?.id)) {
      return <JobWorkspace jobId={id} />;
    }
    if (isPublicOpenJob(job) && !(await jobCustomerIsDemo(job.id))) {
      return <PublicJobPreview job={toPublicJob(job)} signedInRole={user.role} />;
    }
    notFound();
  }

  if (operator) {
    if (!job) notFound();
    return <JobWorkspace jobId={id} />;
  }

  if (job?.status === "Completed") {
    redirect(`/login?next=${encodeURIComponent(`/jobs/${job.id}`)}`);
  }

  if (!job || !isPublicOpenJob(job) || (await jobCustomerIsDemo(job.id))) notFound();
  return <PublicJobPreview job={toPublicJob(job)} />;
}
