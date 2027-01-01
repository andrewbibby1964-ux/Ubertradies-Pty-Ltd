import Image from "next/image";
import Link from "next/link";
import { photoPublicUrl } from "@/lib/photos";
import type { WorkPair } from "@/lib/work-photos";
import { T } from "./T";

export function RecentWorkStrip({ pairs }: { pairs: WorkPair[] }) {
  if (pairs.length === 0) return null;
  return (
    <section className="shell py-6">
      <h2 className="text-3xl">
        <T k="recentWorkTitle" />
      </h2>
      <p className="muted mt-1 mb-5">
        <T k="recentWorkLead" />
      </p>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {pairs.map((pair) => (
          <Link
            key={pair.id}
            href={`/tradies/${pair.tradie_id}`}
            className="card overflow-hidden no-underline text-inherit"
          >
            <div className="grid grid-cols-2">
              <Image
                src={photoPublicUrl(pair.after_photo_id)}
                alt={pair.caption || `${pair.business_name || "Provider"} recent work`}
                width={640}
                height={280}
                className="col-span-2 w-full h-36 object-cover"
                sizes="(max-width: 768px) 100vw, 25vw"
                unoptimized
              />
            </div>
            <div className="p-3">
              <p className="font-semibold text-sm">{pair.business_name}</p>
              {pair.caption ? <p className="muted text-sm mt-1">{pair.caption}</p> : null}
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}
