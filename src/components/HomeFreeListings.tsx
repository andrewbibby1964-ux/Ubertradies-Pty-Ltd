"use client";

import Link from "next/link";
import { useI18n } from "@/components/I18nProvider";
import { FREE_LISTING_COPY } from "@/lib/i18n/free-listings";

export function HomeFreeListings({ role }: { role?: string }) {
  const { locale } = useI18n();
  const copy = FREE_LISTING_COPY[locale];
  const providerHref = role === "tradie" ? "/tradie/profile" : "/register?role=provider";

  return (
    <section className="shell home-wide pb-6" aria-label={`${copy.register} ${copy.post}`}>
      <div className="grid gap-4 md:grid-cols-2">
        <div className="card p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <h2 className="text-2xl leading-tight">{copy.register}</h2>
          <Link href={providerHref} className="btn btn-forest shrink-0">
            {copy.registerCta}
          </Link>
        </div>
        <div className="card p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <h2 className="text-2xl leading-tight">{copy.post}</h2>
          <Link href="/jobs/new" className="btn btn-primary shrink-0">
            {copy.postCta}
          </Link>
        </div>
      </div>
    </section>
  );
}
