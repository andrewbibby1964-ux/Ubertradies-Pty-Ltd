import { getTradiePhotoFile } from "@/lib/queries";

export async function GET(_request: Request, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  const photo = await getTradiePhotoFile(id);
  if (!photo || photo.listing_status !== "active") {
    return new Response("Photo not found", { status: 404 });
  }
  return new Response(Buffer.from(photo.image_bytes), {
    headers: {
      "content-type": photo.content_type,
      "cache-control": "public, max-age=3600",
      "x-content-type-options": "nosniff",
    },
  });
}
