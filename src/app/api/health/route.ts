import { jsonOk } from "@/lib/validate";
import { marketplaceCounts } from "@/lib/queries";

export async function GET() {
  const counts = await marketplaceCounts();
  return jsonOk({
    status: "ok",
    service: "uber-tradies",
    operator: "UBERTRADIES PTY LTD",
    counts,
  });
}
