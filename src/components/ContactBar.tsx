"use client";

import { usePathname } from "next/navigation";
import { OPERATOR } from "@/lib/entity";
import { useI18n } from "./I18nProvider";

const AUTH_PATHS = new Set(["/login", "/register"]);

export function ContactBar() {
  const { t } = useI18n();
  const pathname = usePathname();
  if (AUTH_PATHS.has(pathname)) return null;

  return (
    <nav className="contact-bar border-b border-[var(--line)] bg-[var(--sand)]" aria-label={t("officialContactsNav")}>
      <div className="shell py-1 flex flex-wrap items-center gap-x-3 gap-y-0.5 text-xs sm:text-sm">
        <span className="font-semibold">{t("enquiriesLabel")}</span>
        <a href={`tel:${OPERATOR.phoneTel}`}>
          <bdi dir="ltr">{OPERATOR.phone}</bdi>
        </a>
        <a href={`mailto:${OPERATOR.emails.enquiries}`}>{OPERATOR.emails.enquiries}</a>
        <span className="contact-extra font-semibold">{t("administrationLabel")}</span>
        <a className="contact-extra" href={`mailto:${OPERATOR.emails.admin}`}>{OPERATOR.emails.admin}</a>
        <span className="contact-extra font-semibold">{t("administrationOperationsLabel")}</span>
        <a className="contact-extra" href={`mailto:${OPERATOR.emails.operations}`}>{OPERATOR.emails.operations}</a>
      </div>
    </nav>
  );
}
