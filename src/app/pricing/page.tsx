import Link from "next/link";
import { PublicJsonLd } from "@/components/PublicJsonLd";
import { ADVERTISING_PLAN, CREDIT_PACKS, FEE_TIERS, YEARLY_LEAD_PACKS } from "@/lib/credits";
import { MONTHLY_PLANS } from "@/lib/subscription-plans";
import { OPERATOR } from "@/lib/entity";
import { pageMetadata } from "@/lib/seo";
import { getCurrentUser } from "@/lib/auth";
import { canViewTradiePricing } from "@/lib/tradie-access";

export const metadata = pageMetadata({
  title: "Pricing",
  description:
    "What is free on Uber Tradies, what uses credits, current credit pack and plan prices from the live code, whether credits expire, and what happens when a customer receives a quote.",
  path: "/pricing",
});

function aud(amount: number): string {
  return `A$${amount.toFixed(amount % 1 === 0 ? 0 : 2)}`;
}

export default async function PricingPage() {
  const user = await getCurrentUser();
  const tradieViewer = canViewTradiePricing(user);
  const paygPacks = CREDIT_PACKS.filter((pack) => pack.group !== "yearly");

  return (
    <div className="shell py-10 max-w-4xl">
      <PublicJsonLd items={[{ name: "Home", path: "/" }, { name: "Pricing", path: "/pricing" }]} />
      <h1 className="text-4xl">Pricing</h1>
      <p className="muted mt-3 leading-7">
        These figures come from the live Uber Tradies price list operated by {OPERATOR.legalName}. Prices are in
        Australian dollars. GST treatment follows the existing checkout. This page does not change any price.
      </p>

      <section className="card p-6 mt-6">
        <h2 className="text-2xl">What is free</h2>
        <ul className="mt-3 grid gap-2 leading-7">
          <li>Customers can post a job for free.</li>
          <li>Browsing public provider listings is free.</li>
          <li>Receiving a quote does not charge the customer a marketplace fee. Job payment stays between the customer and the provider.</li>
          <li>
            The current site copy says trade businesses can register for free. Whether that stays free is an owner
            decision. This page does not change registration pricing.
          </li>
        </ul>
      </section>

      <section className="card p-6 mt-6">
        <h2 className="text-2xl">What needs credits</h2>
        <ul className="mt-3 grid gap-2 leading-7">
          {FEE_TIERS.map((tier) => (
            <li key={tier.id}>
              {tier.label}: {tier.credits === 0 ? "no platform credits" : `${tier.credits} credits`} — {tier.action}.
            </li>
          ))}
          <li>A customer who wants a direct contact request pays for a credit pack first.</li>
          <li>Providers spend credits to unlock or quote on a live lead, unless an active lead pack or plan covers that lead.</li>
        </ul>
      </section>

      <section className="card p-6 mt-6">
        <h2 className="text-2xl">Credit packs</h2>
        <p className="muted mt-2 leading-7">Pay-as-you-go packs. Amounts are the current coded checkout amounts.</p>
        <ul className="mt-3 grid gap-2">
          {paygPacks.map((pack) => (
            <li key={pack.id}>
              {pack.name}: {pack.credits} {pack.credits === 1 ? "credit" : "credits"} for {aud(pack.amount)}
            </li>
          ))}
        </ul>
        <h3 className="text-xl mt-5">Yearly lead packs</h3>
        <ul className="mt-3 grid gap-2">
          {YEARLY_LEAD_PACKS.map((pack) => (
            <li key={pack.id}>
              {pack.name}: {pack.credits} credits for {aud(pack.amountExGst)} + GST ({aud(pack.amount)}), lasting{" "}
              {pack.durationMonths} months.
            </li>
          ))}
          <li>
            {ADVERTISING_PLAN.name}: {aud(ADVERTISING_PLAN.amountExGst)} + GST ({aud(ADVERTISING_PLAN.amount)}) for{" "}
            {ADVERTISING_PLAN.durationMonths} months.
          </li>
        </ul>
      </section>

      <section className="card p-6 mt-6">
        <h2 className="text-2xl">Monthly plans</h2>
        <ul className="mt-3 grid gap-2">
          {MONTHLY_PLANS.map((plan) => (
            <li key={plan.id}>
              {plan.name}: {aud(plan.amountExGst)} + GST ({aud(plan.amount)}) per month, {plan.credits} credits, up to{" "}
              {plan.maxTrades} {plan.maxTrades === 1 ? "trade" : "trades"} and {plan.maxRegions}{" "}
              {plan.maxRegions === 1 ? "region" : "regions"}.
            </li>
          ))}
        </ul>
      </section>

      <section className="card p-6 mt-6">
        <h2 className="text-2xl">Do credits expire?</h2>
        <ul className="mt-3 grid gap-2 leading-7">
          <li>Pay-as-you-go credit balances stay on the account. The code does not expire those balances.</li>
          <li>Yearly lead pack benefits last 12 months from payment.</li>
          <li>Legacy monthly lead packs last 31 days.</li>
          <li>Unused monthly plan credits expire when the plan renews.</li>
          <li>Annual Unlimited Lead Pack benefits last 12 months.</li>
          <li>An open job with no quotes can drop by 1 credit per day after 7 days until it becomes a free lead.</li>
        </ul>
      </section>

      <section className="card p-6 mt-6">
        <h2 className="text-2xl">When a customer receives a quote</h2>
        <p className="mt-3 leading-7">
          The customer can compare quotes on the job, message the provider, and accept one quote. Accepting a quote books
          that provider. Uber Tradies does not take the job payment. The customer and provider settle the work between
          themselves.
        </p>
      </section>

      <section className="card p-6 mt-6">
        <h2 className="text-2xl">Do providers pay for leads or registration?</h2>
        <p className="mt-3 leading-7">
          Providers pay credits to unlock or quote on leads, or they can use a yearly lead pack, Annual Unlimited, or a
          monthly plan. Registration is currently described on the site as free for trade businesses. This page does not
          change that.
        </p>
      </section>

      <p className="mt-6 leading-7">
        {tradieViewer ? (
          <Link href="/payments" className="font-semibold tap-target">
            Open checkout and credit packs
          </Link>
        ) : (
          <Link href="/login?role=tradie&next=/payments" className="font-semibold tap-target">
            Sign in as a tradie to buy credits or a plan
          </Link>
        )}
      </p>
    </div>
  );
}
