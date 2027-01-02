import { BenchmarksCta } from "@/components/BenchmarksCta";
import { PublicJsonLd } from "@/components/PublicJsonLd";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Request a quote or sign up for a service",
  description:
    "Post a job for free, request a quote, or sign up for a service. Direct contact requests need a credit pack.",
  path: "/jobs/new",
});

export default function PostJobLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <PublicJsonLd items={[{ name: "Home", path: "/" }, { name: "Post a job", path: "/jobs/new" }]} />
      <div className="shell pt-6">
        <BenchmarksCta />
      </div>
      {children}
    </>
  );
}
