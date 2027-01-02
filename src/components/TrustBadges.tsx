"use client";

import Link from "next/link";
import { verificationBadgeState } from "@/lib/verification-badges";
import { useI18n } from "./I18nProvider";

export function TrustBadges({
  abn,
  licenceNumber,
  verificationStatus,
}: {
  abn?: string | null;
  licenceNumber?: string | null;
  verificationStatus?: string | null;
}) {
  const { t } = useI18n();
  const state = verificationBadgeState({ abn, licenceNumber, verificationStatus });
  return (
    <div className="flex flex-wrap gap-2">
      <span className={`badge ${state.abnFormatChecked && state.operatorReviewed ? "badge-ok" : "badge-muted"}`} title={t("badgeAbnHint")}>
        {state.abnFormatChecked && state.operatorReviewed ? t("badgeAbnChecked") : t("badgeAbnMissing")}
      </span>
      <span className={`badge ${state.licenceDetailsSupplied && state.operatorReviewed ? "badge-ok" : "badge-muted"}`} title={t("badgeLicenceHint")}>
        {state.licenceDetailsSupplied ? t("badgeLicenceSupplied") : t("badgeLicenceMissing")}
      </span>
      {state.operatorReviewed ? (
        <span className="badge badge-ok" title={t("badgeOperatorHint")}>
          {t("badgeOperatorReviewed")}
        </span>
      ) : null}
      <Link href="/verification" className="text-sm font-semibold">
        {t("verificationPageTitle")}
      </Link>
    </div>
  );
}
