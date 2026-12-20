import { withRole } from "@/lib/api";
import { jsonError } from "@/lib/validate";

export async function POST() {
  return withRole(["customer"], async () => {
    return jsonError(
      "Uber Tradies does not collect job or service payments. Accept the quote, then settle scope, invoicing, and payment directly with the provider. Platform credits are purchased on /payments.",
      410,
    );
  });
}
