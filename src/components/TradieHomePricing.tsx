import Link from "next/link";
import { PricingChoice } from "@/components/PricingChoice";
import { T } from "@/components/T";

export function TradieHomePricing() {
  return (
    <>
      <section className="shell py-6">
        <PricingChoice />
      </section>
      <section className="shell py-6">
        <h2 className="text-3xl">
          <T k="homepagePricingFaqTitle" />
        </h2>
        <p className="muted mt-2 max-w-3xl leading-7">
          <T k="homepagePricingFaqLead" />
        </p>
        <p className="mt-3">
          <Link href="/payments" className="btn btn-primary">
            <T k="pricingOpenFees" />
          </Link>
        </p>
      </section>
    </>
  );
}
