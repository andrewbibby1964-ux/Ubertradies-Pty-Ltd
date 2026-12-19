import { destroySession } from "@/lib/auth";
import { handleApiError } from "@/lib/api";
import { jsonOk } from "@/lib/validate";

export async function POST() {
  try {
    await destroySession();
    return jsonOk({ ok: true });
  } catch (error) {
    return handleApiError(error);
  }
}
