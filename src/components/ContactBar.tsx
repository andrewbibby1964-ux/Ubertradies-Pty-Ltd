"use client";

import { OPERATOR } from "@/lib/entity";
import { useI18n } from "./I18nProvider";

export function ContactBar() {
  const { t } = useI18n();
  return (
    <div className="border-b border-[var(--line)] bg-[var(--sand)]">
      <div className="shell py-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm">
        <span className="font-semibold">{t("enquiriesLabel")}</span>
        <a href={`tel:${OPERATOR.phoneTel}`}>{OPERATOR.phone}</a>
        <a href={`mailto:${OPERATOR.emails.enquiries}`}>{OPERATOR.emails.enquiries}</a>
        <span className="font-semibold">{t("administrationLabel")}</span>
        <a href={`mailto:${OPERATOR.emails.admin}`}>{OPERATOR.emails.admin}</a>
        <span className="font-semibold">{t("administrationOperationsLabel")}</span>
        <a href={`mailto:${OPERATOR.emails.operations}`}>{OPERATOR.emails.operations}</a>
      </div>
    </div>
  );
}
