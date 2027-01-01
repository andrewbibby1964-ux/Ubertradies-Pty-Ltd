import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Choose a new password",
  description: "Choose a new password for your Uber Tradies account.",
  path: "/reset-password",
  index: false,
});

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
