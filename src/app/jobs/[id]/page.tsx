import type { Metadata } from "next";
import { JobWorkspace } from "@/components/JobWorkspace";
import { pageMetadata } from "@/lib/seo";

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  return pageMetadata({
    title: "Job workspace",
    description: "Private Uber Tradies job workspace for quotes, messages, and booking status.",
    path: `/jobs/${id}`,
    index: false,
  });
}

export default async function JobPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <JobWorkspace jobId={id} />;
}
