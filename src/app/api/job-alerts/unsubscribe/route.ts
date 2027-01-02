import { handleApiError, rateLimit, readJson, rejectOversizedBody } from "@/lib/api";
import { unsubscribeJobAlertEmails } from "@/lib/job-alerts";
import { isJobAlertUnsubscribeToken } from "@/lib/job-alert-email";
import { jsonError, jsonOk } from "@/lib/validate";

function tokenFromRequest(request: Request): string {
  const url = new URL(request.url);
  return url.searchParams.get("token")?.trim() ?? "";
}

async function limited(request: Request): Promise<boolean> {
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  return rateLimit(`job-alert-unsub:${ip}`, 20, 10 * 60 * 1000);
}

export async function GET(request: Request) {
  if (!(await limited(request))) return jsonError("Too many unsubscribe attempts. Try again later.", 429);
  const token = tokenFromRequest(request);
  if (!isJobAlertUnsubscribeToken(token)) return jsonError("This unsubscribe link is not valid.", 400);
  const page = new URL("/job-alerts/unsubscribe", request.url);
  page.searchParams.set("token", token);
  return Response.redirect(page, 303);
}

export async function POST(request: Request) {
  try {
    if (!(await limited(request))) return jsonError("Too many unsubscribe attempts. Try again later.", 429);
    const oversized = rejectOversizedBody(request, 64 * 1024);
    if (oversized) return oversized;
    const contentType = request.headers.get("content-type") ?? "";
    let token = tokenFromRequest(request);
    if (!token && contentType.includes("application/json")) {
      const body = await readJson(request);
      token = typeof body?.token === "string" ? body.token.trim() : "";
    } else if (!token && (contentType.includes("application/x-www-form-urlencoded") || contentType.includes("multipart/form-data"))) {
      const form = await request.formData().catch(() => null);
      const posted = form?.get("token");
      token = typeof posted === "string" ? posted.trim() : tokenFromRequest(request);
    }
    if (!isJobAlertUnsubscribeToken(token)) return jsonError("This unsubscribe link is not valid.", 400);
    const updated = await unsubscribeJobAlertEmails(token);
    if (!updated) return jsonError("This unsubscribe link is not valid.", 400);
    return jsonOk({ unsubscribed: true });
  } catch (error) {
    return handleApiError(error);
  }
}
