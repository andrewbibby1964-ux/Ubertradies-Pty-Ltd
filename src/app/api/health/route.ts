import { storageMode } from "@/lib/db";
import { marketplaceCounts } from "@/lib/queries";
import { stripeConfigured, stripeWebhookConfigured } from "@/lib/stripe";
import { jsonOk } from "@/lib/validate";

export async function GET() {
  const counts = await marketplaceCounts();
  return jsonOk({
    status: "ok",
    service: "uber-tradies",
    operator: "UBERTRADIES PTY LTD",
    counts,
    storage: storageMode() === "postgres" ? "postgres" : "ephemeral",
    payments: stripeConfigured() ? "connected" : "disconnected",
    webhooks: stripeWebhookConfigured() ? "connected" : "disconnected",
  });
}
