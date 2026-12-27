import type { Metadata } from "next";
import Link from "next/link";
import { OfflineRetry } from "@/components/OfflineRetry";
import { T } from "@/components/T";
import { OPERATOR } from "@/lib/entity";

export const metadata: Metadata = {
  title: "Offline",
  description: "Uber Tradies is unavailable while this device has no internet connection.",
  robots: { index: false, follow: false },
};

export default function OfflinePage() {
  return (
    <div className="shell py-16">
      <p className="muted text-sm">{OPERATOR.legalName}</p>
      <h1 className="mt-2 text-4xl">
        <T k="offlineTitle" />
      </h1>
      <p className="muted mt-3 max-w-2xl leading-7">
        <T k="offlineLead" />
      </p>
      <div className="mt-6 flex flex-wrap gap-3">
        <OfflineRetry />
        <Link href="/" className="btn btn-primary">
          <T k="offlineHome" />
        </Link>
        <Link href="/contact" className="btn btn-ghost">
          <T k="contactPageTitle" />
        </Link>
      </div>
    </div>
  );
}
