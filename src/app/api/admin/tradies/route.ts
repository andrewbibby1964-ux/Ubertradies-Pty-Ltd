import { withOperator } from "@/lib/api";
import { listTradies } from "@/lib/queries";
import { jsonOk } from "@/lib/validate";

export async function GET(request: Request) {
  return withOperator(request, async () => {
    const tradies = await listTradies({ includeHidden: true });
    return jsonOk({ tradies });
  });
}
