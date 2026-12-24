import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Customer profile",
  description: "Customer profile details for Uber Tradies jobs, quotes, and contact information.",
  path: "/customer/profile",
  index: false,
});

export default function CustomerProfileLayout({ children }: { children: React.ReactNode }) {
  return children;
}
