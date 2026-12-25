import { Suspense } from "react";
import { OpenJobsBoard } from "@/components/OpenJobsBoard";
import { T } from "@/components/T";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Open jobs worldwide",
  description:
    "Browse open Uber Tradies jobs in any city, country, or remote location. Customer contact details stay private. Sign in as a provider to quote the lawful work you choose.",
  path: "/jobs",
});

export default function OpenJobsPage() {
  return (
    <Suspense
      fallback={
        <div className="shell py-10 muted">
          <T k="loadingOpenJobs" />
        </div>
      }
    >
      <OpenJobsBoard />
    </Suspense>
  );
}
