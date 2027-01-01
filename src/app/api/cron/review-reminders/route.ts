import { sendPendingReviewReminders } from "@/lib/review-reminders";
import { jsonError, jsonOk } from "@/lib/validate";

export async function GET(request: Request) {
  const secret = process.env.CRON_SECRET?.trim() ?? "";
  const auth = request.headers.get("authorization") ?? "";
  if (!secret || auth !== `Bearer ${secret}`) {
    return jsonError("Unauthorized", 401);
  }
  const result = await sendPendingReviewReminders();
  return jsonOk(result);
}
