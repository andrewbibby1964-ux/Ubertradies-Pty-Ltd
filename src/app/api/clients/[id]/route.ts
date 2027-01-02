import { withUser } from "@/lib/api";
import { canViewClient, getClientProfileFor, getTradieByUserId } from "@/lib/queries";
import { jsonError, jsonOk } from "@/lib/validate";

export async function GET(_request: Request, context: { params: Promise<{ id: string }> }) {
  return withUser(async (user) => {
    const { id } = await context.params;
    const profile = user.role === "tradie" ? await getTradieByUserId(user.id) : null;
    if (!(await canViewClient(id, user.id, user.role, profile?.id))) {
      return jsonError("You do not have access to this client information.", 403);
    }
    const client = await getClientProfileFor(id, { id: user.id, role: user.role, tradieProfileId: profile?.id });
    if (!client) return jsonError("Client not found.", 404);
    return jsonOk({ client });
  });
}
