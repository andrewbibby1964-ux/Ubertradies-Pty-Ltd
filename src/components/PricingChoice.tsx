import Link from "next/link";
import { MONTHLY_LEAD_PACKS } from "@/lib/credits";
import type { MessageKey } from "@/lib/i18n/dictionaries";
import { PayPerLeadCategoryGuide } from "@/components/PayPerLeadCategoryGuide";
import { T } from "@/components/T";

const MONTHLY_LABEL: Record<(typeof MONTHLY_LEAD_PACKS)[number]["id"], MessageKey> = {
  "monthly-lite": "monthlyPackLite",
  "monthly-starter": "monthlyPackStarter",
  "monthly-advanced": "monthlyPackAdvanced",
  "monthly-premium": "monthlyPackPremium",
  "monthly-platinum": "monthlyPackPlatinum",
};

export function PricingChoice({ compact = false }: { compact?: boolean }) {
  return (
    <section className={compact ? "card p-5 grid gap-4" : "card p-6 grid gap-5"} id="pricing-choice">
      <div>
        <h2 className={compact ? "text-2xl" : "text-3xl"}>
          <T k="pricingChoiceTitle" />
        </h2>
        <p className="muted mt-2 leading-7">
          <T k="pricingChoiceLead" />
        </p>
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        <article className="border border-[var(--line)] rounded-xl p-4">
          <p className="text-sm font-semibold text-[var(--forest)]">
            <T k="pricingUnlimitedKicker" />
          </p>
          <h3 className="text-xl mt-1">
            <T k="pricingUnlimitedTitle" />
          </h3>
          <p className="muted mt-2 leading-7">
            <T k="pricingUnlimitedBody" />
          </p>
        </article>
        <article className="border border-[var(--line)] rounded-xl p-4">
          <p className="text-sm font-semibold text-[var(--forest)]">
            <T k="pricingPayPerLeadKicker" />
          </p>
          <h3 className="text-xl mt-1">
            <T k="pricingPayPerLeadTitle" />
          </h3>
          <p className="muted mt-2 leading-7">
            <T k="pricingPayPerLeadBody" />
          </p>
        </article>
      </div>
      <div>
        <h3 className="text-xl">
          <T k="monthlyPacksTitle" />
        </h3>
        <p className="muted mt-2 leading-7">
          <T k="monthlyPacksLead" />
        </p>
        <div className="mt-4 grid gap-3 md:grid-cols-2">
          {MONTHLY_LEAD_PACKS.map((pack) => (
            <article key={pack.id} className="border border-[var(--line)] rounded-xl p-4">
              <p className="text-sm font-semibold text-[var(--forest)]">
                <T k={MONTHLY_LABEL[pack.id]} />
              </p>
              <p className="text-xl mt-1">
                <T k="monthlyPackPrice" vars={{ price: pack.amountExGst }} />
              </p>
              <p className="muted mt-2">
                <T k="monthlyPackCredits" vars={{ credits: pack.credits }} />
              </p>
              <p className="muted">
                <T k="monthlyPackUnlimitedPostcodes" />
              </p>
            </article>
          ))}
        </div>
      </div>
      <div>
        <h3 className="text-xl">
          <T k="priorityWindowTitle" />
        </h3>
        <ol className="mt-3 grid gap-2 leading-7">
          <li>
            <T k="priorityWindowStep1" />
          </li>
          <li>
            <T k="priorityWindowStep2" />
          </li>
          <li>
            <T k="priorityWindowStep3" />
          </li>
        </ol>
      </div>
      <PayPerLeadCategoryGuide />
      <p className="leading-7">
        <T k="leadPackBuyerDiscountNote" />
      </p>
      <p className="leading-7">
        <T k="quotePriorityNote" />
      </p>
      <p className="muted leading-7">
        <T k="paymentsAnyCurrency" />
      </p>
      <div className="flex flex-wrap gap-3">
        <Link href="/payments" className="btn btn-primary">
          <T k="pricingOpenFees" />
        </Link>
        <Link href="/advertise" className="btn btn-ghost">
          <T k="footerAdvertise" />
        </Link>
      </div>
    </section>
  );
}
