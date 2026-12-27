import type { Metadata } from "next";
import Link from "next/link";
import { T } from "@/components/T";

export const metadata: Metadata = {
  title: "Page not found",
  description: "That Uber Tradies listing or page is not available.",
  robots: { index: false, follow: true },
};

export default function NotFound() {
  return (
    <div className="shell py-16">
      <h1 className="text-4xl">
        <T k="pageNotFound" />
      </h1>
      <p className="muted mt-3 leading-7">
        <T k="pageNotFoundLead" />
      </p>
      <div className="mt-6 flex flex-wrap gap-3">
        <Link href="/" className="btn btn-primary">
          <T k="backToMarketplace" />
        </Link>
        <Link href="/tradies" className="btn btn-forest">
          <T k="navFindProviders" />
        </Link>
        <Link href="/login?role=tradie&next=/tradie/jobs" className="btn btn-ghost">
          <T k="navTradieSignIn" />
        </Link>
        <Link href="/jobs/new" className="btn btn-ghost">
          <T k="postJob" />
        </Link>
        <Link href="/contact" className="btn btn-ghost">
          <T k="contactPageTitle" />
        </Link>
      </div>
    </div>
  );
}
