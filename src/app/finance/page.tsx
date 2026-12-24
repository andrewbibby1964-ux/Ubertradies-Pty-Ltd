import Link from "next/link";
import { ReferralRequestForm } from "@/components/ReferralRequestForm";
import { PublicJsonLd } from "@/components/PublicJsonLd";
import { T } from "@/components/T";
import { TradieCard } from "@/components/TradieCard";
import { listTradies } from "@/lib/queries";
import { FINANCE_REFERRAL_NOTICE, REFERRAL_COMMISSION_NOTICE } from "@/lib/referrals";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Finance",
  description:
    "Clients and contractors can ask a finance company, broker, or lender registered on Uber Tradies about finance for any lawful purpose, anywhere in the world.",
  path: "/finance",
});

export default async function FinancePage() {
  const brokers = await listTradies({ trade: "money-broking" });
  const lenders = await listTradies({ trade: "lending" });

  return (
    <div className="shell py-10">
      <PublicJsonLd items={[{ name: "Home", path: "/" }, { name: "Finance", path: "/finance" }]} />
      <h1 className="text-4xl">
        <T k="financeTitle" />
      </h1>
      <p className="muted mt-3 max-w-3xl leading-7">{FINANCE_REFERRAL_NOTICE}</p>
      <p className="notice mt-4 leading-7">{REFERRAL_COMMISSION_NOTICE}</p>
      <div className="mt-6 flex flex-wrap gap-3">
        <Link href="/tradies?trade=money-broking" className="btn btn-primary">
          <T k="findFinanceBroker" />
        </Link>
        <Link href="/tradies?trade=lending" className="btn btn-ghost">
          <T k="findLender" />
        </Link>
        <Link href="/insurance" className="btn btn-ghost">
          <T k="insuranceTitle" />
        </Link>
      </div>
      <section className="mt-8">
        <h2 className="text-3xl">
          <T k="registeredFinanceBrokers" />
        </h2>
        <div className="grid gap-4 mt-4">
          {brokers.length === 0 ? (
            <p className="muted">
              <T k="noFinanceBrokers" />
            </p>
          ) : null}
          {brokers.map((tradie) => (
            <TradieCard key={tradie.id} tradie={tradie} />
          ))}
        </div>
      </section>
      <section className="mt-8">
        <h2 className="text-3xl">
          <T k="registeredLenders" />
        </h2>
        <div className="grid gap-4 mt-4">
          {lenders.length === 0 ? (
            <p className="muted">
              <T k="noLenders" />
            </p>
          ) : null}
          {lenders.map((tradie) => (
            <TradieCard key={tradie.id} tradie={tradie} />
          ))}
        </div>
      </section>
      <div className="mt-8 max-w-xl">
        <ReferralRequestForm defaultKind="finance" />
      </div>
    </div>
  );
}
