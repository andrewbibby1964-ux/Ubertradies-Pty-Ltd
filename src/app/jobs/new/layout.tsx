import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Post a job",
  description:
    "Post a request for lawful work on Uber Tradies, then compare provider quotes. Live jobs are open worldwide. Sample jobs are never charged.",
  path: "/jobs/new",
});

export default function NewJobLayout({ children }: { children: React.ReactNode }) {
  return children;
}
