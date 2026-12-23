"use client";

import { FormEvent, useState } from "react";
import type { ReferralKind, ReferralSide } from "@/lib/referrals";
import { useI18n } from "./I18nProvider";

export function ReferralRequestForm({
  defaultKind,
  defaultSide = "client",
  jobId,
}: {
  defaultKind: ReferralKind;
  defaultSide?: ReferralSide;
  jobId?: string;
}) {
  const { t } = useI18n();
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setNotice("");
    const formEl = event.currentTarget;
    const form = new FormData(formEl);
    const res = await fetch("/api/referrals", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        kind: form.get("kind"),
        side: form.get("side"),
        name: form.get("name"),
        email: form.get("email"),
        phone: form.get("phone"),
        message: form.get("message"),
        jobId,
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      setError(data.error || t("couldNotSendRequest"));
      return;
    }
    setNotice(data.notice || t("requestRecorded"));
    formEl.reset();
  }

  return (
    <form onSubmit={onSubmit} className="card p-6 grid gap-3">
      <h2 className="text-2xl">{t("askDirectTitle")}</h2>
      <label className="field">
        <span>{t("iAmThe")}</span>
        <select className="input" name="side" defaultValue={defaultSide}>
          <option value="client">{t("client")}</option>
          <option value="contractor">{t("contractor")}</option>
        </select>
      </label>
      <label className="field">
        <span>{t("iNeed")}</span>
        <select className="input" name="kind" defaultValue={defaultKind}>
          <option value="public_liability">{t("publicLiabilityInsurance")}</option>
          <option value="hbcf">{t("hbcfInsurance")}</option>
          <option value="insurance">{t("otherInsurance")}</option>
          <option value="finance">{t("finance")}</option>
        </select>
      </label>
      <label className="field">
        <span>{t("formName")}</span>
        <input className="input" name="name" required />
      </label>
      <label className="field">
        <span>{t("formEmail")}</span>
        <input className="input" name="email" type="email" />
      </label>
      <label className="field">
        <span>{t("phone")}</span>
        <input className="input" name="phone" />
      </label>
      <label className="field">
        <span>{t("whatDoYouNeed")}</span>
        <textarea className="input min-h-24" name="message" required />
      </label>
      {error ? <p className="text-sm text-red-700">{error}</p> : null}
      {notice ? <p className="text-sm text-[var(--forest)]">{notice}</p> : null}
      <button className="btn btn-primary" type="submit">
        {t("sendRequest")}
      </button>
    </form>
  );
}
