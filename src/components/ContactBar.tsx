"use client";

import { OPERATOR } from "@/lib/entity";
import { useI18n } from "./I18nProvider";

export function ContactBar() {
  const { t } = useI18n();
  return (
    <nav className="contact-bar border-b border-[var(--line)] bg-[var(--sand)]" aria-label={t("officialContactsNav")}>
      <div className="shell py-1 flex flex-wrap items-center gap-x-3 gap-y-0.5 text-xs sm:text-sm">
        <span className="contact-pair">
          <span className="font-semibold">{t("enquiriesLabel")}</span>
          <a href={`mailto:${OPERATOR.emails.enquiries}`}>{OPERATOR.emails.enquiries}</a>
        </span>
        <span className="contact-pair">
          <span className="font-semibold">{t("supportLabel")}</span>
          <a href={`mailto:${OPERATOR.emails.support}`}>{OPERATOR.emails.support}</a>
        </span>
        <span className="contact-extra font-semibold">{t("administrationLabel")}</span>
        <a className="contact-extra" href={`tel:${OPERATOR.phoneTel}`}>
          <bdi dir="ltr">{OPERATOR.phone}</bdi>
        </a>
      </div>
    </nav>
  );
}
