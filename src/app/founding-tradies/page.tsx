import Link from "next/link";
import { JsonLd } from "@/components/JsonLd";
import { T } from "@/components/T";
import { foundingTradieCount, FOUNDING_TRADIE_CAP } from "@/lib/founding-tradies";
import { localeFromPageSearch } from "@/lib/page-locale";
import { pageMetadata } from "@/lib/seo";

export async function generateMetadata({
  searchParams,
}: {
  searchParams: Promise<{ lang?: string | string[] }>;
}) {
  return pageMetadata({
    title: "Founding Tradies — register free",
    description:
      "The first 1,000 Australian trade businesses can register free on Uber Tradies, starting with the Central Coast and NSW. No guaranteed work or customers.",
    path: "/founding-tradies",
    locale: await localeFromPageSearch(searchParams),
  });
}

export default async function FoundingTradiesPage() {
  const joined = await foundingTradieCount().catch(() => 0);
  const remaining = Math.max(0, FOUNDING_TRADIE_CAP - joined);
  return (
    <div className="shell py-10 max-w-3xl">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "WebPage",
          name: "Founding Tradies",
          description: "Register a trade business free as a Founding Tradie on Uber Tradies.",
        }}
      />
      <p className="badge badge-ok">
        <T k="foundingCampaignKicker" />
      </p>
      <h1 className="text-4xl mt-3">
        <T k="foundingCampaignTitle" />
      </h1>
      <p className="muted mt-3 leading-7">
        <T k="foundingCampaignLead" />
      </p>
      <p className="notice mt-4 leading-7">
        <T k="foundingCampaignPlaces" vars={{ remaining, cap: FOUNDING_TRADIE_CAP }} />
      </p>
      <ul className="mt-6 grid gap-3">
        <li className="card p-4 leading-7">
          <T k="foundingBenefitRegister" />
        </li>
        <li className="card p-4 leading-7">
          <T k="foundingBenefitListing" />
        </li>
        <li className="card p-4 leading-7">
          <T k="foundingBenefitPresence" />
        </li>
        <li className="card p-4 leading-7">
          <T k="foundingBenefitJobs" />
        </li>
        <li className="card p-4 leading-7">
          <T k="foundingBenefitEarly" />
        </li>
      </ul>
      <p className="muted mt-6 leading-7">
        <T k="foundingCampaignNoGuarantee" />
      </p>
      <p className="muted mt-3 leading-7">
        <T k="foundingCampaignFocus" />
      </p>
      <div className="mt-6 flex flex-wrap gap-3">
        <Link href="/register?role=provider" className="btn btn-primary tap-target">
          <T k="homeRegisterFree" />
        </Link>
        <Link href="/post-job" className="btn btn-ghost tap-target">
          <T k="foundingJobsCta" />
        </Link>
        <Link href="/tradies" className="btn btn-ghost tap-target">
          <T k="navFindProviders" />
        </Link>
      </div>
    </div>
  );
}
