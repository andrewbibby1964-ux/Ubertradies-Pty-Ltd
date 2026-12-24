import Link from "next/link";
import { ReferralRequestForm } from "@/components/ReferralRequestForm";
import { PublicJsonLd } from "@/components/PublicJsonLd";
import { T } from "@/components/T";
import { TradieCard } from "@/components/TradieCard";
import { listTradies } from "@/lib/queries";
import { INSURANCE_REFERRAL_NOTICE, REFERRAL_COMMISSION_NOTICE } from "@/lib/referrals";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Insurance",
  description:
    "Get public liability, HBCF, and other insurance through an independent broker or insurer registered on Uber Tradies, in any country where that cover is legal.",
  path: "/insurance",
});

export default async function InsurancePage() {
  const brokers = await listTradies({ trade: "insurance-broking" });
  const insurers = await listTradies({ trade: "insurer" });

  return (
    <div className="shell py-10">
      <PublicJsonLd items={[{ name: "Home", path: "/" }, { name: "Insurance", path: "/insurance" }]} />
      <h1 className="text-4xl">
        <T k="insuranceTitle" />
      </h1>
      <p className="muted mt-3 max-w-3xl leading-7">{INSURANCE_REFERRAL_NOTICE}</p>
      <p className="notice mt-4 leading-7">{REFERRAL_COMMISSION_NOTICE}</p>
      <div className="mt-6 flex flex-wrap gap-3">
        <Link href="/tradies?trade=insurance-broking" className="btn btn-primary">
          <T k="findBroker" />
        </Link>
        <Link href="/tradies?trade=insurer" className="btn btn-ghost">
          <T k="findInsurer" />
        </Link>
        <Link href="/finance" className="btn btn-ghost">
          <T k="financeTitle" />
        </Link>
      </div>
      <section className="mt-8">
        <h2 className="text-3xl">
          <T k="registeredBrokers" />
        </h2>
        <div className="grid gap-4 mt-4">
          {brokers.length === 0 ? (
            <p className="muted">
              <T k="noBrokers" />
            </p>
          ) : null}
          {brokers.map((tradie) => (
            <TradieCard key={tradie.id} tradie={tradie} />
          ))}
        </div>
      </section>
      <section className="mt-8">
        <h2 className="text-3xl">
          <T k="registeredInsurers" />
        </h2>
        <div className="grid gap-4 mt-4">
          {insurers.length === 0 ? (
            <p className="muted">
              <T k="noInsurers" />
            </p>
          ) : null}
          {insurers.map((tradie) => (
            <TradieCard key={tradie.id} tradie={tradie} />
          ))}
        </div>
      </section>
      <div className="mt-8 max-w-xl">
        <ReferralRequestForm defaultKind="public_liability" />
      </div>
    </div>
  );
}
