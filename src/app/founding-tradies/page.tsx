import Link from "next/link";
import { JsonLd } from "@/components/JsonLd";
import { T } from "@/components/T";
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
      "Australian trade businesses can register free as Founding Tradies on Uber Tradies, starting with the Central Coast and NSW. No guaranteed work or customers.",
    path: "/founding-tradies",
    locale: await localeFromPageSearch(searchParams),
  });
}

export default async function FoundingTradiesPage() {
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
      <div className="mt-5">
        <Link href="/register?role=provider" className="btn btn-primary tap-target">
          <T k="foundingRegisterNow" />
        </Link>
      </div>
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
          <T k="foundingRegisterNow" />
        </Link>
        <Link href="/find-work" className="btn btn-ghost tap-target">
          <T k="audienceFindWork" />
        </Link>
      </div>
    </div>
  );
}
