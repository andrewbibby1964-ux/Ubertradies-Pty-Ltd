import { cronAuthorized } from "@/lib/cron-auth";
import { dispatchReviewReminders } from "@/lib/review-reminders";
import { jsonError, jsonOk } from "@/lib/validate";

export async function GET(request: Request) {
  if (!cronAuthorized(request)) return jsonError("You do not have access to this action", 403);
  const result = await dispatchReviewReminders();
  return jsonOk({ ok: true, ...result });
}

export async function POST(request: Request) {
  return GET(request);
}
