import Link from "next/link";
import { T } from "@/components/T";

export function TradieJobsPrompt() {
  return (
    <section className="card p-6 grid gap-4" id="tradie-jobs-gate">
      <h1 className="text-3xl">
        <T k="tradieJobsGateTitle" />
      </h1>
      <p className="muted leading-7">
        <T k="tradieJobsGateLead" />
      </p>
      <div className="flex flex-wrap gap-3">
        <Link href="/login?role=tradie&next=/tradie/jobs" className="btn btn-primary">
          <T k="tradiePricingGateSignIn" />
        </Link>
        <Link href="/register?role=provider&next=/tradie/jobs" className="btn btn-forest">
          <T k="tradiePricingGateRegister" />
        </Link>
        <Link href="/jobs/new" className="btn btn-ghost">
          <T k="postJob" />
        </Link>
      </div>
    </section>
  );
}
