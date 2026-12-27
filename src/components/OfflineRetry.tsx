"use client";

import { useI18n } from "./I18nProvider";

export function OfflineRetry() {
  const { t } = useI18n();
  return (
    <button type="button" className="btn btn-forest" onClick={() => window.location.reload()}>
      {t("offlineRetry")}
    </button>
  );
}
