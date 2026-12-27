import Link from "next/link";
import { T } from "@/components/T";

export function TradiePricingPrompt() {
  return (
    <section className="card p-6 grid gap-4" id="tradie-pricing-gate">
      <h1 className="text-3xl">
        <T k="tradiePricingGateTitle" />
      </h1>
      <p className="muted leading-7">
        <T k="tradiePricingGateLead" />
      </p>
      <div className="flex flex-wrap gap-3">
        <Link href="/login?next=/payments" className="btn btn-primary">
          <T k="tradiePricingGateSignIn" />
        </Link>
        <Link href="/register?role=provider&next=/payments" className="btn btn-forest">
          <T k="tradiePricingGateRegister" />
        </Link>
      </div>
    </section>
  );
}
