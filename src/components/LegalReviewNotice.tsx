"use client";

import { useI18n } from "./I18nProvider";

export function LegalReviewNotice() {
  const { t } = useI18n();
  return (
    <div className="legal-review-notice" role="status">
      <div className="shell legal-review-notice-inner">
        <p className="legal-review-notice-status">{t("legalReviewStatus")}</p>
        <p className="legal-review-notice-copy">{t("legalReviewNotice")}</p>
      </div>
    </div>
  );
}

export function LegalReviewPageNotice() {
  const { t } = useI18n();
  return (
    <aside className="notice legal-review-page-notice mt-6 leading-7" role="note">
      <p className="font-semibold">{t("legalReviewStatus")}</p>
      <p className="mt-1">{t("legalReviewNotice")}</p>
    </aside>
  );
}
