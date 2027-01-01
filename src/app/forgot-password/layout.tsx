import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Forgot password",
  description: "your",
  path: "/forgot-password",
  index: false,
});

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
