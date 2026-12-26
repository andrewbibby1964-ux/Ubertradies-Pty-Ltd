"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { FormEvent, Suspense, useEffect, useMemo, useState } from "react";
import { LocationFields } from "@/components/LocationFields";
import { PrivacyConsentField, privacyAcceptedFromForm } from "@/components/PrivacyConsentField";
import { PENDING_SPECIALTY_KEY, SpecialtyPicker } from "@/components/SpecialtyPicker";
import { useI18n } from "@/components/I18nProvider";
import { PricingChoice } from "@/components/PricingChoice";
import { ComplianceCheckNotice } from "@/components/ComplianceCheckNotice";
import { VerifyScopeSummary } from "@/components/VerifyScopeNotice";
import { LeadDeliveryFields } from "@/components/LeadDeliveryFields";
import { CategoryOptions } from "@/components/CategoryOptions";
import { readStoredReferralCode } from "@/components/ReferralCapture";
import type { LeadDeliveryChannel } from "@/lib/lead-delivery";
import { resolveRegionParam, REFERRAL_STORAGE_KEY, normalizeReferralCode } from "@/lib/founding";
import { resolveTradeSelection } from "@/lib/specialties";

function RegisterForm() {
  const router = useRouter();
  const { t } = useI18n();
  const params = useSearchParams();
  const requestedRole = params.get("role");
  const regionParam = resolveRegionParam(params.get("region"));
  const defaultRole =
    requestedRole === "customer" ? "customer" : requestedRole === "provider" || requestedRole === "tradie" || regionParam
      ? "tradie"
      : "customer";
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
  const [referralCode, setReferralCode] = useState(normalizeReferralCode(params.get("ref")));

  useEffect(() => {
    const fromQuery = normalizeReferralCode(params.get("ref"));
    const stored = readStoredReferralCode();
    const next = fromQuery || stored;
    if (!next) return;
    setReferralCode(next);
    try {
      sessionStorage.setItem(REFERRAL_STORAGE_KEY, next);
    } catch {
      // Ignore private-mode storage failures.
    }
  }, [params]);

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
    const selectedTrade = String(form.get("trade") || trade || "");
    const res = await fetch("/api/auth/register", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        name: form.get("name"),
        email: form.get("email"),
        password: form.get("password"),
        role: form.get("role"),
        phone: form.get("phone"),
        leadDeliveryChannel: form.get("leadDeliveryChannel") || deliveryChannel,
        suburb: form.get("suburb"),
        region: form.get("region"),
        country: form.get("country"),
        timezone: form.get("timezone"),
        clientType: form.get("clientType"),
        trade: selectedTrade,
        specialty:
          specialtySlug && resolveTradeSelection({ specialty: specialtySlug }).trade === selectedTrade
            ? specialtySlug
            : "",
        abn: form.get("abn"),
        licenceNumber: form.get("licenceNumber"),
        referralCode: form.get("referralCode") || referralCode,
        privacyAccepted: true,
      }),
    });
    const data = await res.json();
    setBusy(false);
    if (!res.ok) {
      setError(data.code === "privacy_consent_required" ? t("privacyConsentRequired") : data.error || t("couldNotCreateAccount"));
      return;
    }
    if (trade || specialtySlug) {
      try {
        sessionStorage.setItem(PENDING_SPECIALTY_KEY, JSON.stringify({ trade, specialty: specialtySlug }));
      } catch {
        // Ignore private-mode storage failures.
      }
    }
    const next = params.get("next");
    const safeNext = next && next.startsWith("/") && !next.startsWith("//") ? next : null;
    router.push(safeNext || (data.user.role === "tradie" ? "/dashboard?welcome=1" : "/dashboard"));
    router.refresh();
  }

  return (
    <div className="shell py-3 sm:py-10 max-w-4xl">
      <h1 className="text-3xl sm:text-4xl">{role === "tradie" ? t("foundingSignupTitle") : t("joinTitle")}</h1>
      <p className="muted mt-1 hidden sm:mt-2 sm:block text-sm sm:text-base">
        {role === "tradie" ? t("foundingSignupLead") : t("joinLead")}
      </p>
      <p className="muted mt-2 text-sm leading-6">{t("joinComplianceNote")}</p>
      <div className="mt-4 grid gap-3">
        <PricingChoice compact />
        <ComplianceCheckNotice />
        <VerifyScopeSummary />
      </div>
      <form method="post" onSubmit={onSubmit} className="auth-form card p-3 sm:p-6 mt-3 sm:mt-4 grid gap-2 sm:gap-4">
        <div className="grid grid-cols-2 gap-2.5 sm:gap-4">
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
        </div>
        {role !== "customer" ? (
          <div className="grid gap-2">
            <label className="field">
              <span>{t("foundingPrimaryTrade")}</span>
              <select
                className="input"
                name="trade"
                required
                value={trade}
                onChange={(event) => {
                  const nextTrade = resolveTradeSelection({ trade: event.target.value }).trade;
                  setTrade(nextTrade);
                  if (specialtySlug) {
                    const selected = resolveTradeSelection({ specialty: specialtySlug });
                    if (selected.trade !== nextTrade) setSpecialtySlug("");
                  }
                }}
              >
                <option value="">{t("foundingPrimaryTrade")}</option>
                <CategoryOptions />
              </select>
            </label>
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
        ) : (
          <input type="hidden" name="trade" value="" />
        )}
        <LocationFields defaultRegion={regionParam || "Sydney"} />
        <div className="grid grid-cols-2 gap-2.5 sm:gap-4">
          <label className="field">
            <span>{role === "tradie" ? t("foundingBusinessName") : t("formName")}</span>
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
          <label className="field">
            <span>{role === "tradie" ? t("foundingSuburbPostcode") : t("suburbArea")}</span>
            <input className="input" name="suburb" autoComplete="address-level2" required={role === "tradie"} />
          </label>
        </div>
        {role === "tradie" ? (
          <div className="grid grid-cols-2 gap-2.5 sm:gap-4">
            <label className="field">
              <span>{t("foundingOptionalAbn")}</span>
              <input className="input" name="abn" />
            </label>
            <label className="field">
              <span>{t("foundingOptionalLicence")}</span>
              <input className="input" name="licenceNumber" />
            </label>
          </div>
        ) : null}
        {role === "tradie" ? (
          <label className="field">
            <span>{t("foundingReferralCode")}</span>
            <input
              className="input"
              name="referralCode"
              value={referralCode}
              onChange={(event) => setReferralCode(normalizeReferralCode(event.target.value))}
            />
          </label>
        ) : null}
        {role === "tradie" ? <p className="muted text-sm leading-6">{t("foundingEnrichLater")}</p> : null}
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
        <PrivacyConsentField id="registerPrivacyAccepted" />
        {error ? <p className="text-sm text-red-700">{error}</p> : null}
        <button className="btn btn-primary" disabled={busy} type="submit">
          {busy ? "…" : role === "tradie" ? t("foundingQuickSignup") : t("formCreateAccount")}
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
