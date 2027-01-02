import { BenchmarksCta } from "@/components/BenchmarksCta";
import { PublicJsonLd } from "@/components/PublicJsonLd";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Request a quote or sign up for a service",
  description:
    "Post any job for free, request a quote, or sign up for a service. Direct contact requests require a credit pack. Live requests are open worldwide. Sample jobs are never charged.",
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
