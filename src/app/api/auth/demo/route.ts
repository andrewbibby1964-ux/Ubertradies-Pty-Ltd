import { createSession, findDemoUser, publicUser, resolveSessionViewer } from "@/lib/auth";
import { handleApiError, rateLimit, readJson } from "@/lib/api";
import { jsonError, jsonOk } from "@/lib/validate";
import type { Role } from "@/lib/constants";

export async function POST(request: Request) {
  try {
    const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
    if (!(await rateLimit(`demo:${ip}`, 40))) return jsonError("Too many attempts. Try again later.", 429);

    const body = await readJson(request);
    const role = body?.role;
    if (role !== "customer" && role !== "tradie") {
      return jsonError("Choose a customer or tradie demo.", 403);
    }
    await resolveSessionViewer(request);
    const user = await findDemoUser(role as Role);
    if (!user) return jsonError("Demo account is not available.", 500);
    await createSession(user.id, request);
    return jsonOk({ user: publicUser(user) });
  } catch (error) {
    return handleApiError(error);
  }
}
