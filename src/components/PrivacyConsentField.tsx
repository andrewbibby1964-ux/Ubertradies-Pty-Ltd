"use client";

import { useI18n } from "./I18nProvider";

export function PrivacyConsentField({ id = "privacyAccepted" }: { id?: string }) {
  const { t } = useI18n();
  const after = t("consentAgreeAfter");

  return (
    <label className="privacy-consent" htmlFor={id}>
      <input id={id} name="privacyAccepted" type="checkbox" value="true" required />
      <span>
        {t("consentAgreeBefore")}{" "}
        <a
          href="/privacy"
          target="_blank"
          rel="noopener noreferrer"
          onClick={(event) => event.stopPropagation()}
        >
          {t("privacyPolicy")}
        </a>{" "}
        {t("consentAgreeJoin")}
        {/[’']$/.test(t("consentAgreeJoin")) ? "" : " "}
        <a href="/terms" target="_blank" rel="noopener noreferrer" onClick={(event) => event.stopPropagation()}>
          {t("termsOfUse")}
        </a>
        {after ? ` ${after}` : ""}
      </span>
    </label>
  );
}

export function privacyAcceptedFromForm(form: FormData): boolean {
  return form.get("privacyAccepted") === "true" || form.get("privacyAccepted") === "on";
}
