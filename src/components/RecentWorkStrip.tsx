import Link from "next/link";
import { listRecentApprovedWorkPairs } from "@/lib/queries";
import { publicWorkCaption } from "@/lib/work-photos";
import { workPhotoUrl } from "./WorkPhotoGallery";

export async function RecentWorkStrip() {
  const pairs = await listRecentApprovedWorkPairs(8);
  if (pairs.length === 0) return null;
  return (
    <section className="shell py-8">
      <h2 className="text-2xl">Recent work</h2>
      <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {pairs.map((pair) => {
          const after = pair.photos.find((photo) => photo.kind === "after") ?? pair.photos[0];
          const caption = publicWorkCaption(pair.caption);
          if (!after) return null;
          return (
            <Link key={pair.id} href={`/tradies/${pair.tradie_id}`} className="card overflow-hidden no-underline">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={workPhotoUrl(after.id)} alt={caption || pair.business_name} className="w-full h-36 object-cover" />
              <div className="p-3">
                <p className="font-semibold">{pair.business_name}</p>
                {caption ? <p className="muted text-sm mt-1">{caption}</p> : null}
              </div>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
