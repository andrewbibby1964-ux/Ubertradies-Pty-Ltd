"use client";

import Link from "next/link";
import { FormEvent, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { JobPhotoManager } from "@/components/JobPhotoManager";
import { countryForRegion, TRADES } from "@/lib/constants";
import { MARKETPLACE_COUNTRIES } from "@/lib/geo";
import { useI18n } from "@/components/I18nProvider";

const STEPS = ["business", "abn", "trade", "areas", "photos", "contact", "publish"] as const;

export default function TradieSetupPage() {
  const { t } = useI18n();
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [error, setError] = useState("");
  const [businessName, setBusinessName] = useState("");
  const [abn, setAbn] = useState("");
  const [trade, setTrade] = useState("plumbing");
  const [suburb, setSuburb] = useState("");
  const [region, setRegion] = useState("Sydney");
  const [country, setCountry] = useState("Australia");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [profileReady, setProfileReady] = useState(false);

  useEffect(() => {
    Promise.all([
      fetch("/api/auth/me").then((res) => res.json()),
      fetch("/api/tradie/profile").then((res) => res.json()).catch(() => ({ profile: null })),
    ])
      .then(([data, profileData]) => {
        if (!data.user || data.user.role !== "tradie") {
          router.push("/login?role=tradie&next=/tradie/setup");
          return;
        }
        const profile = profileData.profile;
        setPhone(data.user.phone || "");
        setEmail(data.user.email || "");
        setSuburb(profile?.suburbs?.[0] || data.user.suburb || "");
        const area = profile?.regions?.[0] || data.user.region || "Sydney";
        const saved = profile?.regions?.[0] ? profile.region_countries?.[area] || profile.country : data.user.country;
        setRegion(area);
        setCountry(countryForRegion(area, saved) || "Australia");
        if (profile?.trades?.[0]) setTrade(profile.trades[0]);
        if (profile?.business_name) setBusinessName(profile.business_name);
        if (profile?.abn) setAbn(profile.abn);
        if (profile?.id) setProfileReady(true);
        try {
          const raw = sessionStorage.getItem("ut_listing_draft") || sessionStorage.getItem("ut_provider_draft");
          if (raw) {
            const draft = JSON.parse(raw) as { trade?: string; serviceAreas?: string; businessName?: string };
            if (!profile?.trades?.[0] && draft.trade) setTrade(draft.trade);
            if (draft.serviceAreas && draft.serviceAreas !== "Not provided") {
              const parts = draft.serviceAreas.split(",").map((part) => part.trim()).filter(Boolean);
              const draftSuburb = parts[0];
              const draftRegion = parts[1] || parts[0];
              if (!profile?.suburbs?.[0] && draftSuburb) setSuburb(draftSuburb);
              if (!profile?.regions?.[0] && draftRegion) setRegion(draftRegion);
            }
            if (!profile?.business_name && draft.businessName && draft.businessName !== "Not provided") {
              setBusinessName(draft.businessName);
            }
          }
        } catch {
          sessionStorage.removeItem("ut_listing_draft");
          sessionStorage.removeItem("ut_provider_draft");
        }
      })
      .catch(() => setError(t("setupLoadError")));
  }, [router, t]);

  async function saveEssentials() {
    const res = await fetch("/api/tradie/setup", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ businessName, abn, trade, suburb, region, country, phone, email }),
    });
    const data = await res.json();
    if (!res.ok) {
      setError(data.error || t("setupSaveError"));
      return false;
    }
    setProfileReady(true);
    return true;
  }

  async function onNext(event: FormEvent | { preventDefault?: () => void }) {
    event.preventDefault?.();
    setError("");
    if (step < STEPS.length - 1) {
      if (step <= 3 || step === 5) {
        const saved = await saveEssentials();
        if (!saved && step < 5) return;
      }
      setStep((current) => current + 1);
      return;
    }
    const saved = await saveEssentials();
    if (!saved) return;
    router.push("/tradie/profile");
  }

  const current = STEPS[step];

  return (
    <div className="shell py-10 max-w-2xl">
      <h1 className="text-4xl">{t("setupTitle")}</h1>
      <p className="muted mt-2 leading-7">{t("setupLead")}</p>
      <p className="muted mt-2 text-sm">
        {t("setupStep", { n: step + 1, total: STEPS.length })}
      </p>
      {error ? <p className="notice mt-4">{error}</p> : null}
      <div className="card p-6 mt-6 grid gap-4">
        {current === "business" ? (
          <label className="field">
            <span>{t("setupBusinessName")}</span>
            <input className="input" value={businessName} onChange={(event) => setBusinessName(event.target.value)} required />
          </label>
        ) : null}
        {current === "abn" ? (
          <label className="field">
            <span>{t("setupAbn")}</span>
            <input className="input" value={abn} onChange={(event) => setAbn(event.target.value)} />
          </label>
        ) : null}
        {current === "trade" ? (
          <label className="field">
            <span>{t("setupTrade")}</span>
            <select className="input" value={trade} onChange={(event) => setTrade(event.target.value)}>
              {TRADES.map((item) => (
                <option key={item.slug} value={item.slug}>
                  {item.name}
                </option>
              ))}
            </select>
          </label>
        ) : null}
        {current === "areas" ? (
          <>
            <label className="field">
              <span>{t("setupSuburb")}</span>
              <input className="input" value={suburb} onChange={(event) => setSuburb(event.target.value)} />
            </label>
            <label className="field">
              <span>{t("setupRegion")}</span>
              <input
                className="input"
                value={region}
                onChange={(event) => {
                  setRegion(event.target.value);
                  // A listed city suggests its country. The provider can still choose another one below.
                  setCountry((current) => countryForRegion(event.target.value) || current);
                }}
                required
              />
            </label>
            <label className="field">
              <span>{t("country")}</span>
              <select className="input" value={country} onChange={(event) => setCountry(event.target.value)}>
                {MARKETPLACE_COUNTRIES.map((name) => (
                  <option key={name} value={name}>
                    {name}
                  </option>
                ))}
              </select>
            </label>
          </>
        ) : null}
        {current === "photos" ? (
          profileReady ? <JobPhotoManager /> : <p className="muted">{t("setupPhotosAfterSave")}</p>
        ) : null}
        {current === "contact" ? (
          <>
            <label className="field">
              <span>{t("setupPhone")}</span>
              <input className="input" value={phone} onChange={(event) => setPhone(event.target.value)} />
            </label>
            <label className="field">
              <span>{t("setupEmail")}</span>
              <input className="input" value={email} onChange={(event) => setEmail(event.target.value)} />
            </label>
            <p className="muted text-sm leading-6">{t("setupContactPrivate")}</p>
          </>
        ) : null}
        {current === "publish" ? <p className="leading-7">{t("setupPublishLead")}</p> : null}
        <div className="flex flex-wrap gap-3">
          <button className="btn btn-primary tap-target" type="button" onClick={(event) => void onNext(event)}>
            {current === "publish" ? t("setupPublish") : t("setupContinue")}
          </button>
          <Link href="/tradie/profile" className="btn btn-ghost tap-target">
            {t("setupSkip")}
          </Link>
        </div>
      </div>
    </div>
  );
}
