"use client";

import Link from "next/link";
import { verificationBadgeState } from "@/lib/verification-badges";
import { useI18n } from "./I18nProvider";

export function TrustBadges({
  abn,
  licenceNumber,
  verificationStatus,
  abnChecked,
  licenceChecked,
  insuranceChecked,
  identityChecked,
}: {
  abn?: string | null;
  licenceNumber?: string | null;
  verificationStatus?: string | null;
  abnChecked?: boolean | null;
  licenceChecked?: boolean | null;
  insuranceChecked?: boolean | null;
  identityChecked?: boolean | null;
}) {
  const { t } = useI18n();
  const state = verificationBadgeState({
    abn,
    licenceNumber,
    verificationStatus,
    abnChecked,
    licenceChecked,
    insuranceChecked,
    identityChecked,
  });
  return (
    <div className="flex flex-wrap gap-2">
      <span className={`badge ${state.abnChecked ? "badge-ok" : "badge-muted"}`} title={state.abnChecked ? t("badgeAbnHint") : undefined}>
        {state.abnChecked ? t("badgeAbnChecked") : t("badgeAbnMissing")}
      </span>
      <span className={`badge ${state.licenceChecked ? "badge-ok" : "badge-muted"}`} title={state.licenceChecked ? t("badgeLicenceHint") : undefined}>
        {state.licenceChecked ? t("badgeLicenceChecked") : t("badgeLicenceMissing")}
      </span>
      <span className={`badge ${state.insuranceChecked ? "badge-ok" : "badge-muted"}`} title={state.insuranceChecked ? t("badgeInsuranceHint") : undefined}>
        {state.insuranceChecked ? t("badgeInsuranceChecked") : t("badgeInsuranceMissing")}
      </span>
      <span className={`badge ${state.identityChecked ? "badge-ok" : "badge-muted"}`} title={state.identityChecked ? t("badgeIdentityHint") : undefined}>
        {state.identityChecked ? t("badgeIdentityChecked") : t("badgeIdentityMissing")}
      </span>
      {state.operatorReviewed ? (
        <span className="badge badge-ok" title={t("badgeOperatorHint")}>
          {t("badgeOperatorReviewed")}
        </span>
      ) : null}
      <Link href="/verification" className="text-sm font-semibold tap-target">
        {t("verificationPageTitle")}
      </Link>
    </div>
  );
}
