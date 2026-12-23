import { productionStorageRequired, storageMode } from "@/lib/db";
import { jobAlertProviderStatus } from "@/lib/job-alerts";
import { marketplaceCounts } from "@/lib/queries";
import { stripeConfigured, stripeWebhookConfigured } from "@/lib/stripe";
import { jsonOk } from "@/lib/validate";

export async function GET() {
  const payments = stripeConfigured() ? "connected" : "disconnected";
  const webhooks = stripeWebhookConfigured() ? "connected" : "disconnected";
  const alerts = jobAlertProviderStatus();
  const storage = storageMode() === "postgres" ? "postgres" : "ephemeral";
  const storageReady = storage === "postgres" || !productionStorageRequired();
  try {
    const counts = await marketplaceCounts();
    if (!storageReady) {
      return jsonOk(
        {
          status: "degraded",
          service: "uber-tradies",
          operator: "UBERTRADIES PTY LTD",
          counts,
          storage,
          payments,
          webhooks,
          emailAlerts: alerts.email,
          smsAlerts: alerts.sms,
          error: "Persistent marketplace storage is not connected.",
        },
        503,
      );
    }
    return jsonOk({
      status: "ok",
      service: "uber-tradies",
      operator: "UBERTRADIES PTY LTD",
      counts,
      storage,
      payments,
      webhooks,
      emailAlerts: alerts.email,
      smsAlerts: alerts.sms,
    });
  } catch {
    return jsonOk(
      {
        status: "degraded",
        service: "uber-tradies",
        operator: "UBERTRADIES PTY LTD",
        counts: null,
        storage,
        payments,
        webhooks,
        emailAlerts: alerts.email,
        smsAlerts: alerts.sms,
        error: "Marketplace records are temporarily unavailable.",
      },
      503,
    );
  }
}
