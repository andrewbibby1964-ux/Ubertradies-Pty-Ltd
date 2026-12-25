import { productionStorageRequired, storageMode } from "@/lib/db";
import { marketplaceCounts } from "@/lib/queries";
import { stripeConfigured, stripeWebhookConfigured } from "@/lib/stripe";
import { jsonOk } from "@/lib/validate";

export async function GET() {
  const payments = stripeConfigured() ? "connected" : "disconnected";
  const webhooks = stripeWebhookConfigured() ? "connected" : "disconnected";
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
          counts: {
            live: counts.live,
            sample: counts.sample,
            note: "live counts are verified marketplace activity. sample counts are labelled Sample / Demo seed records and are not live activity.",
          },
          storage,
          payments,
          webhooks,
          error: "Persistent marketplace storage is not connected.",
        },
        503,
      );
    }
    return jsonOk({
      status: "ok",
      service: "uber-tradies",
      operator: "UBERTRADIES PTY LTD",
      counts: {
        live: counts.live,
        sample: counts.sample,
        note: "live counts are verified marketplace activity. sample counts are labelled Sample / Demo seed records and are not live activity.",
      },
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
