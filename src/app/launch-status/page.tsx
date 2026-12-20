import Link from "next/link";
import { CURRENT_LAUNCH_PHASE, launchSequenceCopy, phaseLabel } from "@/lib/constants";
import { storageMode } from "@/lib/db";
import { LIVE_MARKETPLACE_NOTICE, MARKETPLACE_DISCLAIMER, OPERATOR, SAMPLE_DATA_NOTICE } from "@/lib/entity";
import { stripeConfigured, stripeWebhookConfigured } from "@/lib/stripe";

export const dynamic = "force-dynamic";

export default function LaunchStatusPage() {
  const checkoutReady = stripeConfigured();
  const webhookReady = stripeWebhookConfigured();
  const persistentStorage = storageMode() === "postgres";

  return (
    <div className="shell py-10 max-w-3xl">
      <p className="badge badge-ok">Live public trading</p>
      <h1 className="text-4xl mt-4">Launch status</h1>
      <p className="muted mt-3 leading-7">
        {OPERATOR.legalName}, ABN {OPERATOR.abn}, ACN {OPERATOR.acn}, operates Uber Tradies as a live marketplace that
        launched first in New South Wales and is now live across Australia, New Zealand, and the United Kingdom.
      </p>
      <div className="card p-6 mt-6 grid gap-4 leading-7">
        <p>{LIVE_MARKETPLACE_NOTICE}</p>
        <p>{SAMPLE_DATA_NOTICE}</p>
        <p>{MARKETPLACE_DISCLAIMER}</p>
        <p>
          Marketplace records:{" "}
          {persistentStorage
            ? "stored in the persistent database."
            : "temporary storage only. New accounts, jobs, and quotes may disappear after a restart."}
        </p>
        <p>
          Stripe Checkout: {checkoutReady ? "connected. Customers can pay an accepted live quote from the job page in the market currency." : "not connected yet. No charge is taken until Checkout is connected."}
        </p>
        <p>
          Stripe webhooks: {webhookReady ? "connected. Stripe confirms the booking after Checkout." : "not connected yet. After Checkout, the signed-in customer returns to the job page so the booking can be confirmed."}
        </p>
        <p>Tradie payouts stay held and are not sent automatically.</p>
        <p>Roadmap: {launchSequenceCopy()}.</p>
        <p>
          Current live phase: {phaseLabel(CURRENT_LAUNCH_PHASE)}. Quotes are charged in the job market currency. Tradie
          payouts stay held.
        </p>
        <p>
          <Link href="/jobs/new">Post a job</Link>
          {" · "}
          <Link href="/register?role=provider">List a skill or business</Link>
          {" · "}
          <Link href="/terms">Terms of Use</Link>
          {" · "}
          <Link href="/privacy">Privacy Policy</Link>
        </p>
      </div>
    </div>
  );
}
