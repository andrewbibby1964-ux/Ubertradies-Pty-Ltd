import Link from "next/link";
import { CustomerInformationForm } from "@/components/CustomerInformationForm";
import { DemoVideos } from "@/components/DemoVideos";
import { StartingGate } from "@/components/StartingGate";
import { FourStepRoute } from "@/components/FourStepRoute";
import { RoleDistinctions } from "@/components/RoleDistinctions";
import { StartingPoints } from "@/components/StartingPoints";
import { JsonLd } from "@/components/JsonLd";
import { T } from "@/components/T";
import { UponPledgeNotice } from "@/components/UponPledgeNotice";
import { PricingChoice } from "@/components/PricingChoice";
import { ComplianceCheckNotice } from "@/components/ComplianceCheckNotice";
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
      "See how customers post jobs and providers quote on the worldwide Uber Tradies marketplace. Uber Tradies does not employ people or guarantee work.",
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
        <T k="guideLead" />
      </p>
      <div className="notice mt-6">
        <T k="liveTradingBody" />
      </div>
      <p className="muted mt-4 max-w-3xl leading-7">
        <T k="marketplaceDisclaimer" />
      </p>
      <p className="notice mt-4 leading-7">
        <T k="platformLimits" />
      </p>
      <UponPledgeNotice k="uponHowNote" />
      {tradieViewer ? (
        <>
          <div className="mt-6">
            <PricingChoice />
          </div>
          <div className="mt-4">
            <ComplianceCheckNotice />
          </div>
        </>
      ) : (
        <div className="mt-4">
          <ComplianceCheckNotice />
        </div>
      )}
      <StartingGate showTradiePaths={tradieViewer} />
      <DemoVideos />
      <StartingPoints />
      <CustomerInformationForm />
      <FourStepRoute />
      <RoleDistinctions />
      <section className="mt-10">
        <h2 className="text-3xl">
          <T k="liveMarketplaceSteps" />
        </h2>
        <p className="muted mt-2 max-w-3xl leading-7">
          <T k="liveMarketplaceStepsLead" />
        </p>
        <div className="grid gap-4 mt-8 md:grid-cols-2">
          {steps.map((step, index) => (
            <div key={step.title} className="card p-6">
              <p className="text-sm font-semibold text-[var(--forest)]">
                <T k="stepN" vars={{ n: index + 1 }} />
              </p>
              <h3 className="text-2xl mt-2">
                <T k={step.title} />
              </h3>
              <p className="muted mt-2 leading-7">
                <T k={step.body} />
              </p>
            </div>
          ))}
        </div>
      </section>
      <div className="mt-8 flex flex-wrap gap-3">
        {tradieViewer ? (
          <Link href="/tradie/jobs" className="btn btn-ghost">
            <T k="browseOpenJobs" />
          </Link>
        ) : null}
        <Link href="/jobs/new" className="btn btn-primary">
          <T k="postJob" />
        </Link>
        {tradieViewer ? (
          <>
            <Link href="/register?role=provider" className="btn btn-forest">
              <T k="listSkillOrBusiness" />
            </Link>
            <Link href="/payments" className="btn btn-ghost">
              <T k="credits" />
            </Link>
          </>
        ) : (
          <Link href="/login?next=/payments" className="btn btn-ghost">
            <T k="navTradieSignIn" />
          </Link>
        )}
      </div>
    </div>
  );
}
