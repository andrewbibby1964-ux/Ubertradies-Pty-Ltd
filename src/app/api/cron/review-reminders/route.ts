import { timingSafeEqual } from "node:crypto";
import { sendPendingReviewReminders } from "@/lib/review-reminders";
import { jsonError, jsonOk } from "@/lib/validate";

function cronAuthorized(request: Request): boolean {
  const secret = process.env.CRON_SECRET?.trim() ?? "";
  const auth = request.headers.get("authorization") ?? "";
  if (!secret) return false;
  const expected = Buffer.from(`Bearer ${secret}`);
  const received = Buffer.from(auth);
  return expected.length === received.length && timingSafeEqual(expected, received);
}

export async function GET(request: Request) {
  if (!cronAuthorized(request)) {
    return jsonError("Unauthorized", 401);
  }
  const result = await sendPendingReviewReminders();
  return jsonOk(result);
}
