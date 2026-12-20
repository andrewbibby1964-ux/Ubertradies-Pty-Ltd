import Link from "next/link";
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
        {OPERATOR.legalName}, ABN {OPERATOR.abn}, ACN {OPERATOR.acn}, operates Uber Tradies as a live NSW marketplace.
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
          Persistent trading host:{" "}
          <a href="https://app.ubertradies.site">https://app.ubertradies.site</a>
          {persistentStorage
            ? ". This host keeps accounts, jobs, quotes, and bookings in the shared database."
            : ". ubertradies.site sends live trading here while this deployment is still on temporary storage."}
        </p>
        <p>
          Stripe Checkout: {checkoutReady ? "connected. Customers can pay an accepted Australian quote from the job page." : "not connected yet. No charge is taken until Checkout is connected."}
        </p>
        <p>
          Stripe webhooks: {webhookReady ? "connected. Stripe confirms the booking after Checkout." : "not connected yet. After Checkout, the signed-in customer returns to the job page so the booking can be confirmed."}
        </p>
        <p>Tradie payouts stay held and are not sent automatically.</p>
        <p>
          The global catalogue lists labelled sample markets beyond Australia. Cross-border live pathways stay deferred.
        </p>
        <p>
          <Link href="/jobs/new">Post a job</Link>
          {" · "}
          <Link href="/register?role=tradie">Join as a tradie</Link>
          {" · "}
          <Link href="/terms">Terms of Use</Link>
          {" · "}
          <Link href="/privacy">Privacy Policy</Link>
        </p>
      </div>
    </div>
  );
}
