import Link from "next/link";
import { T } from "@/components/T";
import { CURRENT_LAUNCH_PHASE, launchSequenceCopy, phaseLabel } from "@/lib/constants";
import { storageMode } from "@/lib/db";
import { LIVE_MARKETPLACE_NOTICE, MARKETPLACE_DISCLAIMER, OPERATOR, SAMPLE_DATA_NOTICE } from "@/lib/entity";
import { stripeConfigured, stripeWebhookConfigured } from "@/lib/stripe";
import { pageMetadata } from "@/lib/seo";

export const dynamic = "force-dynamic";

export const metadata = pageMetadata({
  title: "Launch status",
  description:
    "Operational status for the Uber Tradies marketplace operated by UBERTRADIES PTY LTD, including live trading and Checkout connectivity.",
  path: "/launch-status",
  index: false,
});

export default function LaunchStatusPage() {
  const checkoutReady = stripeConfigured();
  const webhookReady = stripeWebhookConfigured();
  const persistentStorage = storageMode() === "postgres";

  return (
    <div className="shell py-10 max-w-3xl">
      <p className="badge badge-ok">
        <T k="livePublicTrading" />
      </p>
      <h1 className="text-4xl mt-4">
        <T k="launchStatus" />
      </h1>
      <p className="muted mt-3 leading-7">
        {OPERATOR.legalName}, ABN {OPERATOR.abn}, ACN {OPERATOR.acn}, operates Uber Tradies as a worldwide live
        marketplace for labour, skills, trades, training, and professional services.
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
          Stripe Checkout: {checkoutReady ? "connected. Signed-in users can buy credit packs on the Credits & Platform Fees page in any currency supported by Stripe, converted using daily exchange rates." : "not connected yet. No charge is taken until Checkout is connected."}
        </p>
        <p>
          Stripe webhooks: {webhookReady ? "connected. Stripe confirms credit pack purchases after Checkout." : "not connected yet. After Checkout, the signed-in buyer returns to the Credits page so the pack can be confirmed."}
        </p>
        <p>Uber Tradies does not collect job payments or hold provider payouts. Work settlements stay off-platform.</p>
        <p>{launchSequenceCopy()}</p>
        <p>
          Current live phase: {phaseLabel(CURRENT_LAUNCH_PHASE)}. Quotes use the job market currency. Platform credits
          are sold in any currency supported by Stripe, converted using daily exchange rates.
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
