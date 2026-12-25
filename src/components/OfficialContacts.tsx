"use client";

import { OPERATOR } from "@/lib/entity";
import { useI18n } from "./I18nProvider";

export function OfficialContacts({ compact = false }: { compact?: boolean }) {
  const { t } = useI18n();
  const rows = [
    {
      label: t("enquiriesLabel"),
      content: (
        <>
          <a href={`tel:${OPERATOR.phoneTel}`}>
            <bdi dir="ltr">{OPERATOR.phone}</bdi>
          </a>
          {" · "}
          <a href={`mailto:${OPERATOR.emails.enquiries}`}>{OPERATOR.emails.enquiries}</a>
        </>
      ),
    },
    {
      label: t("helpLabel"),
      content: <a href={`mailto:${OPERATOR.emails.help}`}>{OPERATOR.emails.help}</a>,
    },
    {
      label: t("supportLabel"),
      content: <a href={`mailto:${OPERATOR.emails.support}`}>{OPERATOR.emails.support}</a>,
    },
    {
      label: t("administrationLabel"),
      content: <a href={`mailto:${OPERATOR.emails.admin}`}>{OPERATOR.emails.admin}</a>,
    },
    {
      label: t("administrationOperationsLabel"),
      content: <a href={`mailto:${OPERATOR.emails.operations}`}>{OPERATOR.emails.operations}</a>,
    },
    {
      label: t("directOwnerLabel"),
      content: <a href={`mailto:${OPERATOR.emails.owner}`}>{OPERATOR.emails.owner}</a>,
    },
  ];

  return (
    <div className={compact ? "grid gap-1" : "grid gap-3"}>
      {rows.map((row) => (
        <p key={row.label} className={compact ? "muted leading-6" : "leading-7"}>
          <span className="font-semibold">{row.label}</span>
          {": "}
          {row.content}
        </p>
      ))}
    </div>
  );
}
