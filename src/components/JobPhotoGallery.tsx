import { photoPublicUrl } from "@/lib/photos";
import type { TradiePhoto } from "@/lib/types";

export function JobPhotoGallery({ photos }: { photos: TradiePhoto[] }) {
  return (
    <section className="mt-8">
      <h2 className="text-2xl">Job photos</h2>
      {photos.length === 0 ? <p className="muted mt-3">No job photos yet.</p> : null}
      <div className="mt-3 grid gap-3 sm:grid-cols-2">
        {photos.map((photo) => (
          <figure key={photo.id} className="border border-[var(--line)] rounded-xl overflow-hidden">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={photoPublicUrl(photo.id)}
              alt={photo.caption || "Job photo"}
              className="w-full h-48 object-cover"
            />
            {photo.caption ? <figcaption className="p-3 text-sm">{photo.caption}</figcaption> : null}
          </figure>
        ))}
      </div>
    </section>
  );
}
