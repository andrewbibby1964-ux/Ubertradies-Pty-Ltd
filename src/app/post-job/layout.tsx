import { BenchmarksCta } from "@/components/BenchmarksCta";
import { NswLocationLinks } from "@/components/NswLocationLinks";
import { PublicJsonLd } from "@/components/PublicJsonLd";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Request a quote or sign up for a service",
  description:
    "Customers request a quote, sign up for a service, or request contact after a credit pack is purchased. Live requests are open worldwide. Sample jobs are never charged.",
  path: "/jobs/new",
});

export default function PostJobLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <PublicJsonLd items={[{ name: "Home", path: "/" }, { name: "Post a job", path: "/jobs/new" }]} />
      <div className="shell pt-6">
        <BenchmarksCta />
        <div className="mt-3">
          <NswLocationLinks compact />
        </div>
      </div>
      {children}
    </>
  );
}
