"use client";

import { ENTITY_BOUNDARY, OPERATOR } from "@/lib/entity";
import { useI18n } from "./I18nProvider";

export function EntityBoundary() {
  const { t } = useI18n();
  return (
    <section className="notice mt-6">
      <h2 className="text-lg font-semibold">{t("marketplaceOperator")}</h2>
      <p className="mt-2 leading-6">{ENTITY_BOUNDARY}</p>
      <p className="mt-3 text-sm leading-6">
        Operator for this app: {OPERATOR.legalName}, ABN {OPERATOR.abn}, ACN {OPERATOR.acn}. Contact:{" "}
        <a href={`mailto:${OPERATOR.contactEmail}`}>{OPERATOR.contactEmail}</a>. Backup contact:{" "}
        <a href={`mailto:${OPERATOR.backupEmail}`}>{OPERATOR.backupEmail}</a>.
      </p>
    </section>
  );
}
