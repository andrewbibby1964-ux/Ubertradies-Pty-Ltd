"use client";

import { EntityBoundary } from "@/components/EntityBoundary";
import { LegalReviewPageNotice } from "@/components/LegalReviewNotice";
import { T } from "@/components/T";
import { useI18n } from "@/components/I18nProvider";
import { OPERATOR, PRIVACY_EFFECTIVE_DATE } from "@/lib/entity";

export function PrivacyPolicyBody() {
  const { t } = useI18n();
  const vars = {
    operator: OPERATOR.legalName,
    abn: OPERATOR.abn,
    acn: OPERATOR.acn,
    phone: OPERATOR.phone,
    enquiries: OPERATOR.emails.enquiries,
    admin: OPERATOR.emails.admin,
    operations: OPERATOR.emails.operations,
    date: PRIVACY_EFFECTIVE_DATE,
  };

  return (
    <div className="shell py-10 max-w-3xl">
      <p className="badge badge-ok">{t("privacyEffective", vars)}</p>
      <h1 className="text-4xl mt-4">
        <T k="privacyTitle" />
      </h1>
      <p className="muted mt-3 leading-7">{t("privacyLead", vars)}</p>
      <LegalReviewPageNotice />
      <div className="card p-6 mt-6 grid gap-4 leading-7">
        <p>{t("privacyOperatorBody", vars)}</p>
        <p>{t("privacyStripeBody", vars)}</p>
        <p>{t("privacyNoSellBody")}</p>
        <p>{t("privacyQuestionsBody", vars)}</p>
        <section>
          <h2 className="text-2xl">{t("privacyVoiceTitle")}</h2>
          <p className="mt-2">{t("privacyVoiceBody", vars)}</p>
        </section>
        <section>
          <h2 className="text-2xl">{t("privacyAlertsTitle")}</h2>
          <p className="mt-2">{t("privacyAlertsBody")}</p>
        </section>
        <section>
          <h2 className="text-2xl">{t("privacyCookiesTitle")}</h2>
          <p className="mt-2">{t("privacyCookiesBody")}</p>
        </section>
        <section>
          <h2 className="text-2xl">{t("privacyOverseasTitle")}</h2>
          <p className="mt-2">{t("privacyOverseasBody")}</p>
        </section>
        <section>
          <h2 className="text-2xl">{t("privacyRetentionTitle")}</h2>
          <p className="mt-2">{t("privacyRetentionBody")}</p>
        </section>
        <section>
          <h2 className="text-2xl">{t("privacyRightsTitle")}</h2>
          <p className="mt-2">{t("privacyRightsBody", vars)}</p>
        </section>
        <section>
          <h2 className="text-2xl">{t("privacyComplaintsTitle")}</h2>
          <p className="mt-2">{t("privacyComplaintsBody", vars)}</p>
        </section>
      </div>
      <EntityBoundary />
    </div>
  );
}
