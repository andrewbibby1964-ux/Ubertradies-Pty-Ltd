"use client";

import { FormEvent, useState } from "react";
import { REPORT_REASONS } from "@/lib/account-reports";
import { useI18n } from "./I18nProvider";

export function ReportAccountForm({ tradieId }: { tradieId: string }) {
  const { t } = useI18n();
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);
  const [busy, setBusy] = useState(false);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError("");
    const form = new FormData(event.currentTarget);
    const res = await fetch(`/api/tradies/${tradieId}/report`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        reason: form.get("reason"),
        details: form.get("details"),
        email: form.get("email"),
        companyWebsite: form.get("companyWebsite"),
      }),
    });
    const data = await res.json();
    setBusy(false);
    if (!res.ok) {
      setError(data.error || t("reportFailed"));
      return;
    }
    setDone(true);
  }

  if (done) return <p className="notice mt-4">{t("reportThanks")}</p>;

  return (
    <form onSubmit={onSubmit} className="card p-6 mt-6 grid gap-3">
      <h2 className="text-2xl">{t("reportAccount")}</h2>
      <p className="muted text-sm leading-6">{t("reportAccountLead")}</p>
      <label className="field">
        <span>{t("reportReason")}</span>
        <select className="input" name="reason" required defaultValue="spam">
          {REPORT_REASONS.map((reason) => (
            <option key={reason} value={reason}>
              {t(
                reason === "spam"
                  ? "reportSpam"
                  : reason === "impersonation"
                    ? "reportImpersonation"
                    : reason === "scam"
                      ? "reportScam"
                      : reason === "unsafe"
                        ? "reportUnsafe"
                        : reason === "misleading"
                          ? "reportMisleading"
                          : "reportOther",
              )}
            </option>
          ))}
        </select>
      </label>
      <label className="field">
        <span>{t("reportDetails")}</span>
        <textarea className="input min-h-24" name="details" required minLength={12} />
      </label>
      <label className="field">
        <span>{t("formEmail")}</span>
        <input className="input" name="email" type="email" autoComplete="email" />
      </label>
      <label className="sr-only">
        Company website
        <input name="companyWebsite" tabIndex={-1} autoComplete="off" />
      </label>
      {error ? <p className="text-sm text-red-700">{error}</p> : null}
      <button className="btn btn-ghost" type="submit" disabled={busy}>
        {t("reportSubmit")}
      </button>
    </form>
  );
}
