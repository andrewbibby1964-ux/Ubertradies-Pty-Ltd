import Link from "next/link";
import { JsonLd } from "@/components/JsonLd";
import { LeadCostComparisonNote } from "@/components/LeadCostComparisonNote";
import { ShareUberTradies } from "@/components/ShareUberTradies";
import { T } from "@/components/T";
import { AUDIENCE_LANDINGS, type AudienceLanding } from "@/lib/audience-landings";
import { OPERATOR } from "@/lib/entity";

export function AudienceLandingView({ landing, jsonLd }: { landing: AudienceLanding; jsonLd: unknown }) {
  return (
    <div className="shell py-10 pb-24">
      <JsonLd data={jsonLd} />
      <p className="text-sm">
        <Link href="/">Ubertradies</Link>
      </p>
      <h1 className="text-4xl mt-3">
        <T k={landing.titleKey} />
      </h1>
      <p className="muted mt-3 max-w-3xl leading-7">
        <T k={landing.leadKey} />
      </p>
      <div className="mt-6 flex flex-wrap gap-3">
        <Link href={landing.primaryHref} className="btn btn-primary">
          <T k={landing.primaryKey} />
        </Link>
        <Link href={landing.secondaryHref} className="btn btn-forest">
          <T k={landing.secondaryKey} />
        </Link>
        <Link href={landing.registerHref} className="btn btn-ghost">
          <T k="audienceRegisterCta" />
        </Link>
      </div>
      <p className="muted mt-3 leading-7">
        <T k={landing.registerHintKey} />
      </p>
      {landing.path === "/register-your-business" ? (
        <LeadCostComparisonNote className="card p-6 mt-6" />
      ) : null}
      <section className="card p-6 mt-8">
        <h2 className="text-2xl">
          <T k="audienceOverviewTitle" />
        </h2>
        <p className="mt-3 leading-7">
          <T k={landing.overviewKey} />
        </p>
        <ul className="mt-4 grid gap-2 list-disc pl-5 leading-7">
          {landing.pointKeys.map((key) => (
            <li key={key}>
              <T k={key} />
            </li>
          ))}
        </ul>
      </section>
      <section className="card p-6 mt-6">
        <h2 className="text-2xl">
          <T k="audienceLocationTitle" />
        </h2>
        <p className="mt-3 leading-7">
          <T k="audienceLocationBody" />
        </p>
        <p className="muted mt-3 leading-7">
          <T k="audienceVerifyNote" />
        </p>
        <p className="muted mt-3 leading-7">
          <T
            k="seoOperatorLine"
            vars={{
              entity: OPERATOR.legalName,
              abn: OPERATOR.abn,
              acn: OPERATOR.acn,
              phone: OPERATOR.phone,
              email: OPERATOR.emails.enquiries,
            }}
          />
        </p>
      </section>
      {landing.extra === "international" ? (
        <>
          <section className="card p-6 mt-6">
            <h2 className="text-2xl">
              <T k="internationalLiveTitle" />
            </h2>
            <p className="mt-3 leading-7">
              <T k="internationalLiveBody" />
            </p>
          </section>
          <section className="card p-6 mt-6">
            <h2 className="text-2xl">
              <T k="internationalProposedTitle" />
            </h2>
            <p className="mt-3 leading-7">
              <T k="internationalProposedBody" />
            </p>
            <ul className="mt-4 grid gap-2 list-disc pl-5 leading-7">
              <li>
                <Link href="/regions/new-zealand">
                  <T k="internationalProposedNz" />
                </Link>
              </li>
              <li>
                <Link href="/regions/united-kingdom">
                  <T k="internationalProposedUk" />
                </Link>
              </li>
              <li>
                <Link href="/regions/united-states">
                  <T k="internationalProposedUs" />
                </Link>
              </li>
              <li>
                <Link href="/regions/canada">
                  <T k="seoCanada" />
                </Link>
              </li>
            </ul>
            <p className="notice mt-4 leading-7">
              <T k="internationalNoOffices" />
            </p>
          </section>
        </>
      ) : null}
      <section className="mt-8">
        <h2 className="text-2xl">
          <T k="audienceRelatedTitle" />
        </h2>
        <div className="mt-4 flex flex-wrap gap-2">
          {AUDIENCE_LANDINGS.filter((item) => item.path !== landing.path).map((item) => (
            <Link key={item.path} href={item.path} className="btn btn-ghost tap-target">
              <T k={item.navKey} />
            </Link>
          ))}
        </div>
      </section>
      <div className="mt-8">
        <ShareUberTradies compact />
      </div>
    </div>
  );
}
