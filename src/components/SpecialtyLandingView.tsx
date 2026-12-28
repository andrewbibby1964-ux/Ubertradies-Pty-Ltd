import Link from "next/link";
import { JsonLd } from "@/components/JsonLd";
import { ShareUberTradies } from "@/components/ShareUberTradies";
import { T } from "@/components/T";
import { tradeName } from "@/lib/constants";
import { OPERATOR } from "@/lib/entity";
import {
  relatedSpecialties,
  specialtyBrowsePath,
  specialtyJobPath,
  specialtyPath,
  specialtyRegisterPath,
  type Specialty,
  type SpecialtySector,
} from "@/lib/specialties";
import type { MessageKey } from "@/lib/i18n/dictionaries";

function sectorLabelKey(sector: SpecialtySector): MessageKey {
  switch (sector) {
    case "trades":
      return "sectorTrades";
    case "medical":
      return "sectorMedical";
    case "disability":
      return "sectorDisability";
    case "professions":
      return "sectorProfessions";
    case "training":
      return "sectorTraining";
    case "labour":
      return "sectorLabour";
    default: {
      const exhaustive: never = sector;
      return exhaustive;
    }
  }
}

export function SpecialtyLandingView({ specialty, jsonLd }: { specialty: Specialty; jsonLd: unknown }) {
  const related = relatedSpecialties(specialty);
  return (
    <div className="shell py-10 pb-24">
      <JsonLd data={jsonLd} />
      <p className="text-sm">
        <Link href="/trades">
          <T k="seoTradeGuides" />
        </Link>
      </p>
      <h1 className="text-4xl mt-3">{specialty.name}</h1>
      <p className="muted mt-3 max-w-3xl leading-7">{specialty.description}</p>
      <p className="muted mt-2 max-w-3xl leading-7">
        <T k="tradeLocationNote" />
      </p>
      <p className="mt-2">
        <T k="specialtyParentCategory" />: {tradeName(specialty.parentCategory)}
      </p>
      <p className="mt-1">
        <T k="specialtySectorLabel" />: <T k={sectorLabelKey(specialty.sector)} />
      </p>
      {specialty.licenceReminder ? (
        <p className="notice mt-4 leading-7">
          <T k="specialtyLicenceReminder" />
        </p>
      ) : null}
      {specialty.sector === "medical" ? (
        <p className="notice mt-4 leading-7">
          <T k="medicalMarketplaceDisclaimer" />
        </p>
      ) : null}
      {specialty.sector === "disability" ? (
        <p className="notice mt-4 leading-7">
          <T k="disabilityMarketplaceDisclaimer" />
        </p>
      ) : null}
      <div className="mt-6 flex flex-wrap gap-3">
        <Link href={specialtyJobPath(specialty)} className="btn btn-primary">
          <T k="postJob" />
        </Link>
        <Link href={specialtyRegisterPath(specialty)} className="btn btn-forest">
          <T k="seoRegisterWork" />
        </Link>
        <Link href={specialtyBrowsePath(specialty)} className="btn btn-ghost">
          <T k="browseListings" />
        </Link>
      </div>
      <section className="card p-6 mt-8">
        <h2 className="text-2xl">
          <T k="specialtyJobExamples" />
        </h2>
        <ul className="mt-3 grid gap-1">
          {specialty.jobExamples.map((example) => (
            <li key={example}>{example}</li>
          ))}
        </ul>
        <p className="muted mt-3 text-sm leading-6">
          <T k="specialtyKeywords" />: {specialty.keywords.join(", ")}
        </p>
      </section>
      <section className="card p-6 mt-8">
        <h2 className="text-2xl">
          <T k="seoHowTitle" />
        </h2>
        <p className="mt-3 leading-7">
          <T k="seoHowBody" />
        </p>
        <p className="muted mt-3 leading-7">
          <T k="seoWorldwideNote" />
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
      {related.length > 0 ? (
        <section className="mt-8">
          <h2 className="text-2xl">
            <T k="specialtyRelated" />
          </h2>
          <div className="mt-4 flex flex-wrap gap-2">
            {related.map((item) => (
              <Link key={item.slug} href={specialtyPath(item.slug)} className="btn btn-ghost tap-target">
                {item.name}
              </Link>
            ))}
          </div>
        </section>
      ) : null}
      <div className="mt-8">
        <ShareUberTradies compact />
      </div>
    </div>
  );
}
