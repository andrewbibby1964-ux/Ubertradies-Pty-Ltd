import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Page not found",
  description: "That Uber Tradies listing or page is not available.",
  robots: { index: false, follow: true },
};

export default function NotFound() {
  return (
    <div className="shell py-16">
      <h1 className="text-4xl">Page not found</h1>
      <p className="muted mt-3">That listing or page is not available.</p>
      <Link href="/" className="btn btn-primary mt-6">
        Back to marketplace
      </Link>
    </div>
  );
}
