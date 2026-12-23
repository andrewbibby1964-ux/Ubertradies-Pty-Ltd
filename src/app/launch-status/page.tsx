import Link from "next/link";
import { T } from "@/components/T";
import { CURRENT_LAUNCH_PHASE, launchSequenceCopy, phaseLabel } from "@/lib/constants";
import { storageMode } from "@/lib/db";
import { OPERATOR } from "@/lib/entity";
import { jobAlertProviderStatus } from "@/lib/job-alerts";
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
  const alerts = jobAlertProviderStatus();

  return (
    <div className="shell py-10 max-w-3xl">
      <p className="badge badge-ok">
        <T k="livePublicTrading" />
      </p>
      <h1 className="text-4xl mt-4">
        <T k="launchStatus" />
      </h1>
      <p className="muted mt-3 leading-7">
        <T k="launchOperates" vars={{ entity: OPERATOR.legalName, abn: OPERATOR.abn, acn: OPERATOR.acn }} />
      </p>
      <div className="card p-6 mt-6 grid gap-4 leading-7">
        <p>
          <T k="liveTradingBody" />
        </p>
        <p>
          <T k="sampleDataNotice" />
        </p>
        <p>
          <T k="marketplaceDisclaimer" />
        </p>
        <p>
          <T k={persistentStorage ? "recordsPersistent" : "recordsTemporary"} />
        </p>
        <p>
          <T k={checkoutReady ? "checkoutConnected" : "checkoutNotConnected"} />
        </p>
        <p>
          <T k={webhookReady ? "webhookConnectedLaunch" : "webhookNotConnectedLaunch"} />
        </p>
        <p>
          <T k={alerts.email === "connected" ? "emailAlertsConnected" : "emailAlertsQueued"} />
        </p>
        <p>
          <T k={alerts.sms === "connected" ? "smsAlertsConnected" : "smsAlertsQueued"} />
        </p>
        <p>
          <T k="noJobPayments" />
        </p>
        <p>{launchSequenceCopy()}</p>
        <p>
          <T k="currentLivePhase" vars={{ phase: phaseLabel(CURRENT_LAUNCH_PHASE) }} />
        </p>
        <p>
          <Link href="/jobs/new">
            <T k="postJob" />
          </Link>
          {" · "}
          <Link href="/jobs">
            <T k="browseOpenJobs" />
          </Link>
          {" · "}
          <Link href="/register?role=provider">
            <T k="listSkillOrBusiness" />
          </Link>
          {" · "}
          <Link href="/terms">
            <T k="termsOfUse" />
          </Link>
          {" · "}
          <Link href="/privacy">
            <T k="privacyPolicy" />
          </Link>
        </p>
      </div>
    </div>
  );
}
