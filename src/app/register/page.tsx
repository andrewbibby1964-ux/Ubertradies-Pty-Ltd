"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { FormEvent, Suspense, useEffect, useMemo, useState } from "react";
import { LocationFields } from "@/components/LocationFields";
import { PrivacyConsentField, privacyAcceptedFromForm } from "@/components/PrivacyConsentField";
import { PENDING_SPECIALTY_KEY, SpecialtyPicker } from "@/components/SpecialtyPicker";
import { useI18n } from "@/components/I18nProvider";
import { ComplianceCheckNotice } from "@/components/ComplianceCheckNotice";
import { notifyAuthChanged } from "@/lib/auth-events";
import { VerifyScopeSummary } from "@/components/VerifyScopeNotice";
import { LeadCostComparisonNote } from "@/components/LeadCostComparisonNote";
import { LeadDeliveryFields } from "@/components/LeadDeliveryFields";
import type { LeadDeliveryChannel } from "@/lib/lead-delivery";
import { isTradeSlug } from "@/lib/constants";
import { resolveTradeSelection } from "@/lib/specialties";
import { TRADES } from "@/lib/constants";
import { trackMarketplaceEvent } from "@/lib/analytics";
import { authApiErrorMessage, readAuthApiResponse } from "@/lib/auth-response";

function RegisterForm() {
  const router = useRouter();
  const { t } = useI18n();
  const params = useSearchParams();
  const requestedRole = params.get("role");
  const defaultRole = requestedRole && requestedRole !== "customer" ? "tradie" : "customer";
  const initialSelection = useMemo(
    () => resolveTradeSelection({ trade: params.get("trade"), specialty: params.get("specialty") }),
    [params],
  );
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [role, setRole] = useState(defaultRole);
  const [specialtySlug, setSpecialtySlug] = useState(initialSelection.specialty?.slug ?? "");
  const [trade, setTrade] = useState(initialSelection.trade);
  const [deliveryChannel, setDeliveryChannel] = useState<LeadDeliveryChannel>("email");
  const [phone, setPhone] = useState("");
  const [draftSuburb, setDraftSuburb] = useState("");
  const referralCode = params.get("ref") || "";

  useEffect(() => {
    const raw = sessionStorage.getItem("ut_provider_draft");
    if (!raw) return;
    try {
      const draft = JSON.parse(raw) as { trade?: string; serviceAreas?: string };
      if (draft.trade && isTradeSlug(draft.trade) && !params.get("trade")) setTrade(draft.trade);
      if (draft.serviceAreas) setDraftSuburb(draft.serviceAreas.split(",")[0]?.trim() || "");
    } catch {
      sessionStorage.removeItem("ut_provider_draft");
    }
  }, [params]);

  useEffect(() => {
    if (!referralCode) return;
    fetch("/api/invite/visit", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ code: referralCode }),
    }).catch(() => undefined);
  }, [referralCode]);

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
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          name: form.get("name"),
          email: form.get("email"),
          password: form.get("password"),
          role: form.get("role"),
          phone: form.get("phone"),
          businessName: form.get("businessName"),
          abn: form.get("abn"),
          trade: form.get("trade") || trade,
          bio: form.get("bio"),
          leadDeliveryChannel: form.get("leadDeliveryChannel") || deliveryChannel,
          suburb: form.get("suburb"),
          region: form.get("region"),
          country: form.get("country"),
          timezone: form.get("timezone"),
          clientType: form.get("clientType") || (form.get("role") === "tradie" ? "provider" : "homeowner"),
          referralCode,
          privacyAccepted: true,
        }),
      });
      const data = await readAuthApiResponse(res);
      setBusy(false);
      if (!res.ok || !data.user) {
        setError(
          data.code === "privacy_consent_required"
            ? t("privacyConsentRequired")
            : authApiErrorMessage(res, data, t("couldNotCreateAccount"), t("siteTemporarilyUnavailable")),
        );
        return;
      }
      if (trade || specialtySlug) {
        try {
          sessionStorage.setItem(
            PENDING_SPECIALTY_KEY,
            JSON.stringify({ trade, specialty: specialtySlug }),
          );
        } catch {
          // Ignore private-mode storage failures.
        }
      }
      trackMarketplaceEvent(data.user.role === "tradie" ? "tradie_registration" : "customer_registration");
      notifyAuthChanged();
      const next = params.get("next");
      const safeNext = next && next.startsWith("/") && !next.startsWith("//") ? next : null;
      router.push(safeNext || (data.user.role === "tradie" ? "/tradie/profile" : "/dashboard"));
      router.refresh();
    } catch {
      setBusy(false);
      setError(t("couldNotCreateAccount"));
    }
  }

  return (
    <div className="shell py-3 sm:py-10 max-w-4xl">
      <h1 className="text-3xl sm:text-4xl">{t("joinTitle")}</h1>
      <p className="muted mt-1 hidden sm:mt-2 sm:block text-sm sm:text-base">{t("joinLead")}</p>
      <p className="muted mt-2 text-sm leading-6">{t("registerEssentialsLead")}</p>
      {role !== "customer" ? <LeadCostComparisonNote className="mt-3" /> : null}
      <p className="muted mt-2 hidden text-sm leading-6 sm:block">{t("joinComplianceNote")}</p>
      <div className="mt-4 hidden gap-3 sm:grid">
        <ComplianceCheckNotice />
        <VerifyScopeSummary />
      </div>
      <p className="mt-3 text-sm sm:hidden">
        <a className="tap-target" href="/safety">{t("footerSafety")}</a>
      </p>
      <form method="post" onSubmit={onSubmit} className="auth-form card p-3 sm:p-6 mt-3 sm:mt-4 grid gap-2 sm:gap-4">
        <label className="field">
          <span>{t("iAmA")}</span>
          <select
            className="input"
            name="role"
            defaultValue={defaultRole}
            onChange={(event) => {
              setRole(event.target.value);
              setError("");
            }}
          >
            <option value="customer">{t("roleCustomer")}</option>
            <option value="tradie">{t("roleProvider")}</option>
          </select>
        </label>
        <LocationFields compact />
        <div className="grid gap-2.5 sm:grid-cols-2 sm:gap-4">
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
        {role === "tradie" ? (
          <div className="grid gap-2.5 sm:gap-4">
            <p className="muted text-sm leading-6">{t("tradieStartLead")}</p>
            <label className="field">
              <span>{t("setupBusinessName")}</span>
              <input className="input tap-target" name="businessName" required />
            </label>
            <label className="field">
              <span>{t("setupAbn")}</span>
              <input className="input tap-target" name="abn" required aria-describedby="abn-hint" />
              <span id="abn-hint" className="muted text-sm font-normal">
                {t("setupAbnHint")}
              </span>
            </label>
            <label className="field">
              <span>{t("setupTrade")}</span>
              <select
                className="input tap-target"
                name="trade"
                value={trade || "plumbing"}
                onChange={(event) => {
                  setTrade(event.target.value as typeof trade);
                  // A specialty belongs to one trade, and the profile page would add that trade back.
                  setSpecialtySlug("");
                }}
              >
                {TRADES.map((item) => (
                  <option key={item.slug} value={item.slug}>
                    {item.name}
                  </option>
                ))}
              </select>
            </label>
            <label className="field">
              <span>{t("tradieStartBio")}</span>
              <textarea className="input tap-target" name="bio" minLength={20} required rows={3} />
            </label>
          </div>
        ) : null}
        <label className="field">
          <span>{t("phone")}</span>
          <input
            className="input"
            name="phone"
            autoComplete="tel"
            dir="ltr"
            required
            value={phone}
            onChange={(event) => setPhone(event.target.value)}
          />
        </label>
        <details className="card p-3">
          <summary className="tap-target cursor-pointer font-semibold">{t("registerMoreOptions")}</summary>
          <div className="mt-3 grid gap-3">
            <label className="field">
              <span>{t("clientOrProviderType")}</span>
              <select className="input" name="clientType" defaultValue={role === "tradie" ? "provider" : "homeowner"}>
                <option value="homeowner">{t("typeHomeowner")}</option>
                <option value="business">{t("typeBusiness")}</option>
                <option value="institution">{t("typeInstitution")}</option>
                <option value="government">{t("typeGovernment")}</option>
                <option value="provider">{t("typeProvider")}</option>
              </select>
            </label>
            {role !== "customer" ? (
              <div className="grid gap-2">
                <p className="muted text-sm leading-6">{t("registerSpecialtyLead")}</p>
                <SpecialtyPicker
                  specialtySlug={specialtySlug}
                  onSelect={(specialty) => {
                    setSpecialtySlug(specialty.slug);
                    setTrade(specialty.parentCategory);
                  }}
                  onClear={() => {
                    setSpecialtySlug("");
                  }}
                />
              </div>
            ) : null}
            <label className="field">
              <span>{t("suburbArea")}</span>
              <input className="input" name="suburb" autoComplete="address-level2" defaultValue={draftSuburb} />
            </label>
            <p className="muted text-sm leading-6">{t("registerOptionalNote")}</p>
          </div>
        </details>
        <LeadDeliveryFields
          channel={deliveryChannel}
          onChannelChange={(channel) => {
            setDeliveryChannel(channel);
            setError("");
          }}
          phone={phone}
          onPhoneChange={setPhone}
          variant={role === "customer" ? "customer" : "lead"}
          showPhoneInput={false}
        />
        <p className="muted text-sm leading-6">
          {role === "customer" ? t("customerDeliveryRegisterHelp") : t("leadDeliveryRegisterHelp")}
        </p>
        <p className="text-sm">
          <Link href="/how-it-works">{t("navHowItWorks")}</Link>
          {" · "}
          <Link href="/privacy">{t("privacyTitle")}</Link>
        </p>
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
