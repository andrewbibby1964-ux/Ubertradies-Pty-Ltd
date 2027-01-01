import type { TradieWorkPair } from "@/lib/types";
import { publicWorkCaption } from "@/lib/work-photos";

export function workPhotoUrl(id: string): string {
  return `/api/work-photos/${id}`;
}

export function WorkPhotoGallery({ pairs }: { pairs: TradieWorkPair[] }) {
  if (pairs.length === 0) return null;
  return (
    <section className="mt-8">
      <h2 className="text-2xl">Before and after</h2>
      <div className="mt-3 grid gap-4">
        {pairs.map((pair) => {
          const before = pair.photos.find((photo) => photo.kind === "before");
          const after = pair.photos.find((photo) => photo.kind === "after");
          const caption = publicWorkCaption(pair.caption);
          return (
            <figure key={pair.id} className="border border-[var(--line)] rounded-xl overflow-hidden">
              <div className="grid sm:grid-cols-2">
                {before ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={workPhotoUrl(before.id)} alt={caption ? `Before: ${caption}` : "Before photo"} className="w-full h-48 object-cover" />
                ) : null}
                {after ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={workPhotoUrl(after.id)} alt={caption ? `After: ${caption}` : "After photo"} className="w-full h-48 object-cover" />
                ) : null}
              </div>
              {caption ? <figcaption className="p-3 text-sm">{caption}</figcaption> : null}
            </figure>
          );
        })}
      </div>
    </section>
  );
}
