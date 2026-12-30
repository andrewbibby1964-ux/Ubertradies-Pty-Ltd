import Link from "next/link";
import { JsonLd } from "@/components/JsonLd";
import { T } from "@/components/T";
import { UponPledgeNotice } from "@/components/UponPledgeNotice";
import { PricingChoice } from "@/components/PricingChoice";
import { localeFromPageSearch } from "@/lib/page-locale";
import { howItWorksFaqJsonLd, pageMetadata } from "@/lib/seo";
import { getCurrentUser } from "@/lib/auth";
import { canViewTradiePricing } from "@/lib/tradie-access";

export async function generateMetadata({
  searchParams,
}: {
  searchParams: Promise<{ lang?: string | string[] }>;
}) {
  return pageMetadata({
    title: "How Uber Tradies works",
    description:
      "Customers can post a job for free. Direct contact requests need a paid credit pack. See hiring, payments, complaints, and licence checks.",
    path: "/how-it-works",
    locale: await localeFromPageSearch(searchParams),
  });
}

export default async function HowItWorksPage() {
  const tradieViewer = canViewTradiePricing(await getCurrentUser());
  const steps = [
    { title: "howStep1Title", body: "howStep1Body" },
    { title: "howStep2Title", body: "howStep2Body" },
    { title: "howStep3Title", body: "howStep3Body" },
    { title: "howStep4Title", body: "howStep4Body" },
  ] as const;
  return (
    <div className="shell py-10">
      <JsonLd data={howItWorksFaqJsonLd()} />
      <h1 className="text-4xl">
        <T k="howItWorksTitle" />
      </h1>
      <p className="muted mt-2 max-w-3xl leading-7">
        <T k="howItWorksLead" />
      </p>
      <p className="notice mt-4 max-w-3xl leading-7">
        <T k="homeCostNote" />
      </p>
      <section className="mt-8 grid gap-4">
        {(
          [
            ["plainOperatorTitle", "plainOperatorBody"],
            ["plainJobsTitle", "plainJobsBody"],
            ["plainPayTitle", "plainPayBody"],
            ["plainReviewsTitle", "plainReviewsBody"],
            ["plainPrivacyTitle", "plainPrivacyBody"],
          ] as const
        ).map(([title, body]) => (
          <article key={title} className="card p-5">
            <h2 className="text-2xl">
              <T k={title} />
            </h2>
            <p className="muted mt-2 leading-7">
              <T k={body} />
            </p>
          </article>
        ))}
        <p className="text-sm">
          <Link href="/verification">
            <T k="verificationPageTitle" />
          </Link>
          {" · "}
          <Link href="/complaints">
            <T k="complaintsTitle" />
          </Link>
          {" · "}
          <Link href="/privacy">
            <T k="privacyTitle" />
          </Link>
        </p>
      </section>
      <UponPledgeNotice k="uponHowNote" />
      {tradieViewer ? (
        <div className="mt-6">
          <PricingChoice />
        </div>
      ) : null}
      <section className="mt-8 grid gap-4 md:grid-cols-2">
        {steps.map((step, index) => (
          <div key={step.title} className="card p-6">
            <p className="text-sm font-semibold text-[var(--forest)]">
              <T k="stepN" vars={{ n: index + 1 }} />
            </p>
            <h2 className="text-2xl mt-2">
              <T k={step.title} />
            </h2>
            <p className="muted mt-2 leading-7">
              <T k={step.body} />
            </p>
          </div>
        ))}
      </section>
      <section className="mt-8 grid gap-4 md:grid-cols-2">
        <Link href="/safety" className="card p-5 no-underline">
          <h2 className="text-2xl">
            <T k="navSafety" />
          </h2>
          <p className="muted mt-2 leading-7">
            <T k="howTrustSafety" />
          </p>
        </Link>
        <Link href="/complaints" className="card p-5 no-underline">
          <h2 className="text-2xl">
            <T k="complaintsTitle" />
          </h2>
          <p className="muted mt-2 leading-7">
            <T k="howTrustComplaints" />
          </p>
        </Link>
        <Link href="/contact" className="card p-5 no-underline">
          <h2 className="text-2xl">
            <T k="contactPageTitle" />
          </h2>
          <p className="muted mt-2 leading-7">
            <T k="howTrustSupport" />
          </p>
        </Link>
        <div className="card p-5">
          <h2 className="text-2xl">
            <T k="howTrustPaymentsTitle" />
          </h2>
          <p className="muted mt-2 leading-7">
            <T k="howTrustPayments" />
          </p>
        </div>
      </section>
      <div className="mt-8 flex flex-wrap gap-3">
        <Link href="/jobs/new" className="btn btn-primary">
          <T k="postJob" />
        </Link>
        <Link href="/tradies" className="btn btn-ghost">
          <T k="navFindProviders" />
        </Link>
        {tradieViewer ? (
          <Link href="/tradie/jobs" className="btn btn-ghost">
            <T k="browseOpenJobs" />
          </Link>
        ) : (
          <Link href="/register?role=provider" className="btn btn-forest">
            <T k="homeRegisterFree" />
          </Link>
        )}
      </div>
    </div>
  );
}
