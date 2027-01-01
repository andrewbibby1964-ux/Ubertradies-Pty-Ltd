import { dispatchCredentialExpiryReminders } from "@/lib/credential-expiry";
import { jsonError, jsonOk } from "@/lib/validate";

function cronAuthorized(request: Request): boolean {
  const secret = process.env.CRON_SECRET?.trim() ?? "";
  if (!secret) return false;
  const header = request.headers.get("authorization") ?? "";
  return header === `Bearer ${secret}`;
}

export async function GET(request: Request) {
  if (!cronAuthorized(request)) return jsonError("You do not have access to this action", 403);
  const result = await dispatchCredentialExpiryReminders();
  return jsonOk({ ok: true, ...result });
}

export async function POST(request: Request) {
  return GET(request);
}
