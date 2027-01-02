import { clientIp, rateLimit, readJson } from "@/lib/api";
import { recordInviteVisit } from "@/lib/invite-referrals";
import { jsonError, jsonOk } from "@/lib/validate";

export async function POST(request: Request) {
  const ip = clientIp(request);
  if (!(await rateLimit(`invite-visit:${ip}`, 30))) return jsonError("Too many requests.", 429);
  const body = await readJson(request);
  const code = typeof body?.code === "string" ? body.code : "";
  if (!code) return jsonError("Invite code required.");
  await recordInviteVisit(code);
  return jsonOk({ recorded: true });
}
