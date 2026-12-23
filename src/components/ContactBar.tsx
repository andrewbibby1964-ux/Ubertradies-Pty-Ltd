"use client";

import { OPERATOR } from "@/lib/entity";
import { useI18n } from "./I18nProvider";

export function ContactBar() {
  const { t } = useI18n();
  return (
    <div className="border-b border-[var(--line)] bg-[var(--sand)]">
      <div className="shell py-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm">
        <span className="font-semibold">{t("contactLabel")}</span>
        <a href={`mailto:${OPERATOR.contactEmail}`}>{OPERATOR.contactEmail}</a>
        <span className="muted">
          {t("backupContact")}: <a href={`mailto:${OPERATOR.backupEmail}`}>{OPERATOR.backupEmail}</a>
        </span>
      </div>
    </div>
  );
}
