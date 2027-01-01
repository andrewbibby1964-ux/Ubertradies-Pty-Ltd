import { photoPublicUrl } from "@/lib/photos";
import type { WorkPair } from "@/lib/work-photos";
import { T } from "./T";

export function BeforeAfterGallery({ pairs }: { pairs: WorkPair[] }) {
  if (pairs.length === 0) return null;
  return (
    <section className="mt-8">
      <h2 className="text-2xl">
        <T k="beforeAfterTitle" />
      </h2>
      <div className="mt-3 grid gap-4">
        {pairs.map((pair) => (
          <figure key={pair.id} className="border border-[var(--line)] rounded-xl overflow-hidden">
            <div className="grid sm:grid-cols-2">
              <div>
                <p className="px-3 pt-3 text-xs font-semibold uppercase tracking-wide muted">
                  <T k="beforePhoto" />
                </p>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={photoPublicUrl(pair.before_photo_id)}
                  alt={pair.caption || "Before photo"}
                  width={640}
                  height={192}
                  loading="lazy"
                  decoding="async"
                  className="w-full h-48 object-cover"
                />
              </div>
              <div>
                <p className="px-3 pt-3 text-xs font-semibold uppercase tracking-wide muted">
                  <T k="afterPhoto" />
                </p>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={photoPublicUrl(pair.after_photo_id)}
                  alt={pair.caption || "After photo"}
                  width={640}
                  height={192}
                  loading="lazy"
                  decoding="async"
                  className="w-full h-48 object-cover"
                />
              </div>
            </div>
            {pair.caption ? <figcaption className="p-3 text-sm">{pair.caption}</figcaption> : null}
          </figure>
        ))}
      </div>
    </section>
  );
}
