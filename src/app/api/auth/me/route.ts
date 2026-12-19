import { getCurrentUser, publicUser } from "@/lib/auth";
import { handleApiError } from "@/lib/api";
import { isOperator } from "@/lib/operator";
import { jsonOk } from "@/lib/validate";

export async function GET(request: Request) {
  try {
    const user = await getCurrentUser(request);
    return jsonOk({ user: user ? publicUser(user) : null, operator: await isOperator(request) });
  } catch (error) {
    return handleApiError(error);
  }
}
