"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { FormEvent, Suspense, useState } from "react";
import { LocationFields } from "@/components/LocationFields";
import { PrivacyConsentField, privacyAcceptedFromForm } from "@/components/PrivacyConsentField";
import { useI18n } from "@/components/I18nProvider";

function RegisterForm() {
  const router = useRouter();
  const { t } = useI18n();
  const params = useSearchParams();
  const requestedRole = params.get("role");
  const defaultRole = requestedRole && requestedRole !== "customer" ? "tradie" : "customer";
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError("");
    const form = new FormData(event.currentTarget);
    if (!privacyAcceptedFromForm(form)) {
      setBusy(false);
      setError(t("privacyConsentRequired"));
      return;
    }
    const res = await fetch("/api/auth/register", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        name: form.get("name"),
        email: form.get("email"),
        password: form.get("password"),
        role: form.get("role"),
        phone: form.get("phone"),
        suburb: form.get("suburb"),
        region: form.get("region"),
        country: form.get("country"),
        timezone: form.get("timezone"),
        clientType: form.get("clientType"),
        privacyAccepted: true,
      }),
    });
    const data = await res.json();
    setBusy(false);
    if (!res.ok) {
      setError(data.code === "privacy_consent_required" ? t("privacyConsentRequired") : data.error || t("couldNotCreateAccount"));
      return;
    }
    const next = params.get("next");
    const safeNext = next && next.startsWith("/") && !next.startsWith("//") ? next : null;
    router.push(safeNext || (data.user.role === "tradie" ? "/tradie/profile" : "/dashboard"));
    router.refresh();
  }

  return (
    <div className="shell py-3 sm:py-10 max-w-lg">
      <h1 className="text-3xl sm:text-4xl">{t("joinTitle")}</h1>
      <p className="muted mt-1 hidden sm:mt-2 sm:block text-sm sm:text-base">{t("joinLead")}</p>
      <p className="muted mt-2 text-sm leading-6">{t("joinComplianceNote")}</p>
      <form method="post" onSubmit={onSubmit} className="auth-form card p-3 sm:p-6 mt-3 sm:mt-4 grid gap-2 sm:gap-4">
        <div className="grid grid-cols-2 gap-2.5 sm:gap-4">
          <label className="field">
            <span>{t("iAmA")}</span>
            <select className="input" name="role" defaultValue={defaultRole}>
              <option value="customer">{t("roleCustomer")}</option>
              <option value="tradie">{t("roleProvider")}</option>
            </select>
          </label>
          <label className="field">
            <span>{t("clientOrProviderType")}</span>
            <select className="input" name="clientType" defaultValue="homeowner">
              <option value="homeowner">{t("typeHomeowner")}</option>
              <option value="business">{t("typeBusiness")}</option>
              <option value="institution">{t("typeInstitution")}</option>
              <option value="government">{t("typeGovernment")}</option>
              <option value="provider">{t("typeProvider")}</option>
            </select>
          </label>
        </div>
        <LocationFields />
        <div className="grid grid-cols-2 gap-2.5 sm:gap-4">
          <label className="field">
            <span>{t("formName")}</span>
            <input className="input" name="name" autoComplete="name" required />
          </label>
          <label className="field">
            <span>{t("formEmail")}</span>
            <input className="input" name="email" type="email" autoComplete="email" required />
          </label>
        </div>
        <label className="field">
          <span>{t("formPassword")}</span>
          <input className="input" name="password" type="password" autoComplete="new-password" minLength={8} required />
        </label>
        <div className="grid grid-cols-2 gap-2.5 sm:gap-4">
          <label className="field">
            <span>{t("phone")}</span>
            <input className="input" name="phone" autoComplete="tel" required />
          </label>
          <label className="field">
            <span>{t("suburbArea")}</span>
            <input className="input" name="suburb" autoComplete="address-level2" />
          </label>
        </div>
        <PrivacyConsentField id="registerPrivacyAccepted" />
        {error ? <p className="text-sm text-red-700">{error}</p> : null}
        <button className="btn btn-primary" disabled={busy} type="submit">
          {busy ? "…" : t("formCreateAccount")}
        </button>
      </form>
      <p className="muted mt-4 text-sm leading-6">{t("joinWhoNote")}</p>
      <p className="mt-4 text-sm">
        {t("alreadyRegistered")} <Link href="/login">{t("formSignIn")}</Link>
      </p>
    </div>
  );
}

export default function RegisterPage() {
  return (
    <Suspense>
      <RegisterForm />
    </Suspense>
  );
}
