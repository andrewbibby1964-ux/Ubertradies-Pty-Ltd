import Link from "next/link";
import { sharedCurrencyRegion, tradeName } from "@/lib/constants";
import { rateRange, stars } from "@/lib/format";
import { photoPublicUrl, publicWebsiteHref } from "@/lib/photos";
import type { TradieCard as TradieCardType } from "@/lib/types";
import { AvailabilityBadge, SampleBadge, VerificationBadge } from "./Badges";

export function TradieCard({ tradie }: { tradie: TradieCardType }) {
  const website = publicWebsiteHref(tradie.website_url);
  return (
    <article className="card p-5">
      {tradie.cover_photo_id ? (
        <>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={photoPublicUrl(tradie.cover_photo_id)}
            alt=""
            className="w-full h-36 object-cover rounded-xl mb-3"
          />
        </>
      ) : null}
      <div className="flex flex-wrap gap-2 mb-3">
        <SampleBadge show={tradie.is_sample} />
        <VerificationBadge status={tradie.verification_status} />
        <AvailabilityBadge value={tradie.availability} />
        {tradie.advertised ? <span className="badge badge-ok">Advertised</span> : null}
      </div>
      <h3 className="text-xl leading-tight">
        <Link href={`/tradies/${tradie.id}`}>{tradie.business_name}</Link>
      </h3>
      <div className="mt-3 flex flex-wrap gap-2">
        <Link href={`/tradies/${tradie.id}`} className="btn btn-primary">
          View information
        </Link>
        {website ? (
          <a href={website} className="btn btn-ghost" rel="noreferrer" target="_blank">
            Visit website
          </a>
        ) : null}
      </div>
      <p className="muted text-sm mt-2 line-clamp-3">{tradie.bio}</p>
      <p className="mt-3 text-sm font-medium">{tradie.trades.map(tradeName).join(" · ")}</p>
      <p className="muted text-sm mt-1">
        {[tradie.country, tradie.regions.join(" · "), tradie.languages?.slice(0, 3).join(", ")].filter(Boolean).join(" · ")}
      </p>
      <div className="mt-4 flex items-center justify-between text-sm">
        <span>
          {sharedCurrencyRegion(tradie.regions)
            ? rateRange(tradie.hourly_rate_min, tradie.hourly_rate_max, sharedCurrencyRegion(tradie.regions))
            : "Rates on request"}
        </span>
        <span className="font-semibold">{stars(tradie.rating_avg)}</span>
      </div>
    </article>
  );
}
