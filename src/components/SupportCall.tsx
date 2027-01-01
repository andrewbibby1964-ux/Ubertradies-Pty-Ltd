"use client";

import { supportContactFromEnv } from "@/lib/support-contact";
import { useI18n } from "./I18nProvider";

export function SupportCallLink({ compact = false }: { compact?: boolean }) {
  const { t } = useI18n();
  const contact = supportContactFromEnv();
  if (!contact) return null;
  return (
    <span className={compact ? "inline-flex flex-wrap items-center gap-x-2 gap-y-0.5" : "grid gap-1"}>
      <a href={contact.telHref} className="font-semibold">
        {t("callUberTradies")}
      </a>
      {contact.hours ? <span className="muted text-sm">{contact.hours}</span> : null}
    </span>
  );
}

export function FloatingSupportCall() {
  const { t } = useI18n();
  const contact = supportContactFromEnv();
  if (!contact) return null;
  return (
    <a
      href={contact.telHref}
      className="support-call-fab md:hidden"
      aria-label={t("callUberTradies")}
    >
      {t("callUberTradies")}
    </a>
  );
}
