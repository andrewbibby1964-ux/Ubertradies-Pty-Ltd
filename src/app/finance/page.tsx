import Link from "next/link";
import { ReferralRequestForm } from "@/components/ReferralRequestForm";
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
      <h1 className="text-4xl">Finance</h1>
      <p className="muted mt-3 max-w-3xl leading-7">{FINANCE_REFERRAL_NOTICE}</p>
      <p className="notice mt-4 leading-7">{REFERRAL_COMMISSION_NOTICE}</p>
      <div className="mt-6 flex flex-wrap gap-3">
        <Link href="/tradies?trade=money-broking" className="btn btn-primary">
          Find a finance broker
        </Link>
        <Link href="/tradies?trade=lending" className="btn btn-ghost">
          Find a lender
        </Link>
        <Link href="/insurance" className="btn btn-ghost">
          Insurance
        </Link>
      </div>
      <section className="mt-8">
        <h2 className="text-3xl">Registered finance brokers</h2>
        <div className="grid gap-4 mt-4">
          {brokers.length === 0 ? <p className="muted">No finance brokers are listed yet.</p> : null}
          {brokers.map((tradie) => (
            <TradieCard key={tradie.id} tradie={tradie} />
          ))}
        </div>
      </section>
      <section className="mt-8">
        <h2 className="text-3xl">Registered lenders</h2>
        <div className="grid gap-4 mt-4">
          {lenders.length === 0 ? <p className="muted">No lenders are listed yet.</p> : null}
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
