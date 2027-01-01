import Link from "next/link";
import { JsonLd } from "@/components/JsonLd";
import { T } from "@/components/T";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "What verification badges mean",
  description:
    "Plain-English explanation of Uber Tradies verification badges, including what an ABN format check and a licence review do and do not mean.",
  path: "/verification",
});

const ITEMS = [
  ["badgeAbnChecked", "badgeAbnExplain"],
  ["badgeLicenceChecked", "badgeLicenceExplain"],
  ["badgeInsuranceChecked", "badgeInsuranceExplain"],
  ["badgeIdentityChecked", "badgeIdentityExplain"],
  ["badgeOperatorReviewed", "badgeOperatorExplain"],
] as const;

export default function VerificationPage() {
  return (
    <div className="shell py-10 max-w-3xl">
      <JsonLd data={{ "@context": "https://schema.org", "@type": "WebPage", name: "Verification badges" }} />
      <h1 className="text-4xl">
        <T k="verificationPageTitle" />
      </h1>
      <p className="muted mt-3 leading-7">
        <T k="verificationPageLead" />
      </p>
      <div className="mt-6 grid gap-4">
        {ITEMS.map(([title, body]) => (
          <section key={title} className="card p-5">
            <h2 className="text-2xl">
              <T k={title} />
            </h2>
            <p className="muted mt-2 leading-7">
              <T k={body} />
            </p>
          </section>
        ))}
      </div>
      <p className="mt-6 leading-7">
        <T k="verificationNoGuarantee" />
      </p>
      <p className="mt-4">
        <Link href="/how-it-works" className="font-semibold">
          <T k="navHowItWorks" />
        </Link>
        {" · "}
        <Link href="/complaints" className="font-semibold">
          <T k="complaintsTitle" />
        </Link>
        {" · "}
        <Link href="/contact" className="font-semibold">
          <T k="contactPageTitle" />
        </Link>
      </p>
    </div>
  );
}
