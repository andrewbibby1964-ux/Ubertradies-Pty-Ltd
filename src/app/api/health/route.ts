import { storageMode } from "@/lib/db";
import { marketplaceCounts } from "@/lib/queries";
import { stripeConfigured, stripeWebhookConfigured } from "@/lib/stripe";
import { jsonOk } from "@/lib/validate";

export async function GET() {
  const payments = stripeConfigured() ? "connected" : "disconnected";
  const webhooks = stripeWebhookConfigured() ? "connected" : "disconnected";
  const storage = storageMode() === "postgres" ? "postgres" : "ephemeral";
  try {
    const counts = await marketplaceCounts();
    return jsonOk({
      status: "ok",
      service: "uber-tradies",
      operator: "UBERTRADIES PTY LTD",
      counts,
      storage,
      payments,
      webhooks,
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
        error: "Marketplace records are temporarily unavailable.",
      },
      503,
    );
  }
}
