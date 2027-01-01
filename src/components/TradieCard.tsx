"use client";

import Link from "next/link";
import { sharedCurrencyRegion } from "@/lib/constants";
import { rateRange, stars } from "@/lib/format";
import { TRADE_KEYS } from "@/lib/i18n/catalog";
import { photoPublicUrl, publicWebsiteHref } from "@/lib/photos";
import { tradiePublicPath } from "@/lib/tradie-urls";
import type { TradieCard as TradieCardType } from "@/lib/types";
import { AvailabilityBadge, VerificationBadge } from "./Badges";
import { TrustBadges } from "./TrustBadges";
import { useI18n } from "./I18nProvider";

export function TradieCard({ tradie }: { tradie: TradieCardType }) {
  const { t } = useI18n();
  const website = publicWebsiteHref(tradie.website_url);
  const rateRegion = sharedCurrencyRegion(tradie.regions, tradie.country);
  return (
    <article className="card p-5">
      {tradie.cover_photo_id ? (
        <>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={photoPublicUrl(tradie.cover_photo_id)}
            alt=""
            width={640}
            height={144}
            loading="lazy"
            decoding="async"
            className="w-full h-36 object-cover rounded-xl mb-3"
          />
        </>
      ) : null}
      <div className="flex flex-wrap gap-2 mb-3">
        <VerificationBadge status={tradie.verification_status} />
        <AvailabilityBadge value={tradie.availability} />
        <TrustBadges
          abn={tradie.abn}
          licenceNumber={tradie.licence_number}
          verificationStatus={tradie.verification_status}
          abnChecked={tradie.abn_checked}
          licenceChecked={tradie.licence_checked}
          insuranceChecked={tradie.insurance_checked}
          identityChecked={tradie.identity_checked}
        />
        {tradie.advertised ? <span className="badge badge-ok">{t("advertised")}</span> : null}
        {tradie.subscription_plan === "pro" ? <span className="badge badge-ok">{t("planBadgePro")}</span> : null}
        {tradie.subscription_plan === "business" ? <span className="badge badge-ok">{t("planBadgeBusiness")}</span> : null}
      </div>
      <h3 className="text-xl leading-tight">
        <Link href={tradiePublicPath(tradie.id, tradie.business_name)}>{tradie.business_name}</Link>
      </h3>
      <div className="mt-3 flex flex-wrap gap-2">
        <Link href={tradiePublicPath(tradie.id, tradie.business_name)} className="btn btn-primary">
          {t("viewInformation")}
        </Link>
        {website ? (
          <a href={website} className="btn btn-ghost" rel="noreferrer" target="_blank">
            {t("visitWebsite")}
          </a>
        ) : null}
      </div>
      <p className="muted text-sm mt-2 line-clamp-3">{tradie.bio}</p>
      <p className="mt-3 text-sm font-medium">
        {tradie.trades.map((slug) => (TRADE_KEYS[slug] ? t(TRADE_KEYS[slug]) : slug)).join(" · ")}
      </p>
      <p className="muted text-sm mt-1">
        {[tradie.country, tradie.regions.join(" · "), tradie.languages?.slice(0, 3).join(", ")].filter(Boolean).join(" · ")}
      </p>
      <div className="mt-4 flex items-center justify-between text-sm">
        <span>
          {rateRegion
            ? rateRange(tradie.hourly_rate_min, tradie.hourly_rate_max, rateRegion, tradie.country)
            : t("ratesOnRequest")}
        </span>
        <span className="font-semibold">{stars(tradie.rating_avg)}</span>
      </div>
    </article>
  );
}
