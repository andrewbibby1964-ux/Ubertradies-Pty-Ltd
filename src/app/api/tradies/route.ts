import { listTradies } from "@/lib/queries";
import { handleApiError } from "@/lib/api";
import { getCurrentUser } from "@/lib/auth";
import { isOperator } from "@/lib/operator";
import { jsonError, jsonOk } from "@/lib/validate";

export async function GET(request: Request) {
  try {
    const user = await getCurrentUser(request);
    if (!user && !(await isOperator(request))) {
      return jsonError("Sign in to search tradie listings.", 401);
    }
    const url = new URL(request.url);
    const minRating = Number(url.searchParams.get("minRating") || "0");
    const tradies = await listTradies({
      trade: url.searchParams.get("trade") || undefined,
      region: url.searchParams.get("region") || undefined,
      country: url.searchParams.get("country") || undefined,
      language: url.searchParams.get("language") || undefined,
      workMode: url.searchParams.get("workMode") || undefined,
      availability: url.searchParams.get("availability") || undefined,
      minRating: Number.isFinite(minRating) ? minRating : 0,
      q: url.searchParams.get("q") || undefined,
    });
    return jsonOk({ tradies });
  } catch (error) {
    return handleApiError(error);
  }
}
