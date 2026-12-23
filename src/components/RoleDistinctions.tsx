"use client";

import { useI18n } from "./I18nProvider";

const ROLES = [
  { title: "roleIndependentTitle", body: "roleIndependentBody" },
  { title: "roleClientsTitle", body: "roleClientsBody" },
  { title: "roleEmployersTitle", body: "roleEmployersBody" },
  { title: "roleApplicantsTitle", body: "roleApplicantsBody" },
  { title: "roleGovernmentTitle", body: "roleGovernmentBody" },
  { title: "roleEducatorsTitle", body: "roleEducatorsBody" },
] as const;

export function RoleDistinctions() {
  const { t } = useI18n();
  return (
    <section className="mt-10" id="roles" aria-labelledby="roles-heading">
      <h2 id="roles-heading" className="text-3xl">
        {t("rolesTitle")}
      </h2>
      <p className="muted mt-2 max-w-3xl leading-7">{t("rolesLead")}</p>
      <div className="grid-cards mt-5">
        {ROLES.map((role) => (
          <article key={role.title} className="card p-5">
            <h3 className="text-xl">{t(role.title)}</h3>
            <p className="muted text-sm mt-2 leading-6">{t(role.body)}</p>
          </article>
        ))}
      </div>
      <p className="notice mt-5 leading-7">{t("platformLimits")}</p>
    </section>
  );
}
