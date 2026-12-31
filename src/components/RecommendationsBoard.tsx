"use client";

import { FormEvent, useEffect, useState } from "react";
import type { Recommendation } from "@/lib/recommendations";
import { PrivacyConsentField, privacyAcceptedFromForm } from "./PrivacyConsentField";
import { useI18n } from "./I18nProvider";

export function RecommendationsBoard({ compact = false }: { compact?: boolean }) {
  const { t } = useI18n();
  const [items, setItems] = useState<Recommendation[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    fetch("/api/recommendations")
      .then(async (res) => {
        const payload = (await res.json()) as { recommendations?: Recommendation[]; error?: string };
        if (!res.ok) throw new Error(payload.error || "load failed");
        setItems(payload.recommendations ?? []);
        setLoaded(true);
      })
      .catch(() => {
        setError(t("recommendationsLoadError"));
        setLoaded(true);
      });
  }, [t]);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError("");
    setNotice("");
    const form = new FormData(event.currentTarget);
    if (!privacyAcceptedFromForm(form)) {
      setBusy(false);
      setError(t("privacyConsentRequired"));
      return;
    }
    const res = await fetch("/api/recommendations", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        authorName: form.get("authorName"),
        authorRole: form.get("authorRole"),
        location: form.get("location"),
        trade: form.get("trade"),
        body: form.get("body"),
        rating: form.get("rating"),
        companyWebsite: form.get("companyWebsite"),
        privacyAccepted: true,
      }),
    });
    const payload = await res.json();
    setBusy(false);
    if (!res.ok) {
      setError(payload.code === "privacy_consent_required" ? t("privacyConsentRequired") : payload.error || t("recommendationError"));
      return;
    }
    setNotice(t("recommendationThanks"));
    event.currentTarget.reset();
    const list = await fetch("/api/recommendations").then((response) => response.json());
    setItems(list.recommendations ?? []);
  }

  return (
    <section className={compact ? "shell py-8" : "grid gap-6"} aria-labelledby="recommendations-heading">
      <div>
        {compact ? (
          <h2 id="recommendations-heading" className="text-3xl">
            {t("recommendationsTitle")}
          </h2>
        ) : (
          <h1 id="recommendations-heading" className="text-4xl">
            {t("recommendationsTitle")}
          </h1>
        )}
        <p className="muted mt-2 max-w-3xl leading-7">{t("recommendationsLead")}</p>
      </div>
      <div className="grid gap-4">
        {!loaded ? <p className="muted">{t("recommendationsLoading")}</p> : null}
        {loaded && error && items.length === 0 ? <p className="notice">{error}</p> : null}
        {loaded && !error && items.length === 0 ? <p className="notice">{t("recommendationsEmpty")}</p> : null}
        {items.map((item) => (
          <article key={item.id} className="card p-5">
            <p className="font-semibold">{item.author_name}</p>
            <p className="muted text-sm mt-1">
              {item.author_role}
              {item.location ? ` · ${item.location}` : ""}
              {item.trade ? ` · ${item.trade}` : ""}
              {item.rating ? ` · ${t("ratingOutOf", { rating: item.rating })}` : ""}
            </p>
            <p className="mt-3 leading-7">{item.body}</p>
          </article>
        ))}
      </div>
      <form className="card p-6 grid gap-3 recommendations-form" onSubmit={onSubmit}>
        <h3 className="text-2xl">{t("recommendationsFormTitle")}</h3>
        <p className="muted text-sm leading-6">{t("recommendationsHonesty")}</p>
        <label className="field">
          <span>{t("authorName")}</span>
          <input className="input" name="authorName" required minLength={2} maxLength={80} />
        </label>
        <label className="field">
          <span>{t("authorRole")}</span>
          <select className="input" name="authorRole" defaultValue="customer" required>
            <option value="customer">{t("demoCustomer")}</option>
            <option value="tradie">{t("demoTradie")}</option>
            <option value="professional">{t("partnersProfessionals")}</option>
            <option value="partner">{t("rolePartner")}</option>
          </select>
        </label>
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="field">
            <span>{t("optionalLocation")}</span>
            <input className="input" name="location" maxLength={80} />
          </label>
          <label className="field">
            <span>{t("optionalTrade")}</span>
            <input className="input" name="trade" maxLength={80} />
          </label>
        </div>
        <label className="field">
          <span>{t("recommendationText")}</span>
          <textarea className="input min-h-28" name="body" required minLength={20} maxLength={2000} />
        </label>
        <label className="field">
          <span>{t("optionalRating")}</span>
          <select className="input" name="rating" defaultValue="">
            <option value="">{t("any")}</option>
            {[1, 2, 3, 4, 5].map((value) => (
              <option key={value} value={value}>
                {t("ratingOutOf", { rating: value })}
              </option>
            ))}
          </select>
        </label>
        <label className="sr-only" aria-hidden="true" style={{ position: "absolute", left: "-10000px", width: 1, height: 1, overflow: "hidden" }}>
          {t("honeypotLabel")}
          <input tabIndex={-1} autoComplete="off" name="companyWebsite" />
        </label>
        <PrivacyConsentField id="recommendationPrivacyAccepted" />
        <button className="btn btn-primary" type="submit" disabled={busy}>
          {busy ? "…" : t("submitRecommendation")}
        </button>
        {notice ? <p className="text-sm text-[var(--forest)]">{notice}</p> : null}
        {error ? <p className="text-sm text-red-700">{error}</p> : null}
      </form>
    </section>
  );
}
