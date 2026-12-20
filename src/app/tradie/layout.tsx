import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Provider workspace",
  description: "Provider workspace for Uber Tradies jobs, quotes, and profile details.",
  path: "/tradie",
  index: false,
});

export default function TradieWorkspaceLayout({ children }: { children: React.ReactNode }) {
  return children;
}
