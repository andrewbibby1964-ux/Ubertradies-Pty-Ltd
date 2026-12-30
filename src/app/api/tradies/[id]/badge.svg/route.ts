import { getTradieById } from "@/lib/queries";
import { tradieBadgeSvg } from "@/lib/tradie-badge";
import { cleanBusinessName } from "@/lib/validate";

export async function GET(_request: Request, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  const tradie = await getTradieById(id);
  if (!tradie) return new Response("Not found", { status: 404 });
  return new Response(tradieBadgeSvg(cleanBusinessName(tradie.business_name, 80) || "Provider"), {
    headers: {
      "content-type": "image/svg+xml; charset=utf-8",
      "cache-control": "public, max-age=3600",
      "x-content-type-options": "nosniff",
    },
  });
}
