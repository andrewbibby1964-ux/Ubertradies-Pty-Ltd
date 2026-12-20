"use client";

import { FormEvent, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ACTIVE_REGIONS, AVAILABILITY, CATEGORY_GROUPS, TRADES } from "@/lib/constants";
import { COUNTRIES, SPECIAL_LOCATIONS, WORK_MODES } from "@/lib/geo";
import { LOCALES } from "@/lib/i18n/locales";
import type { TradieProfile } from "@/lib/types";

export default function TradieProfilePage() {
  const router = useRouter();
  const [profile, setProfile] = useState<TradieProfile | null>(null);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [ready, setReady] = useState(false);

  useEffect(() => {
    fetch("/api/auth/me")
      .then((res) => res.json())
      .then(async (data) => {
        if (!data.user) {
          router.push("/login");
          return;
        }
        if (data.user.role !== "tradie") {
          setError("Switch to a provider account to edit a profile.");
          return;
        }
        const res = await fetch("/api/tradie/profile");
        const payload = await res.json();
        setProfile(payload.profile);
        setReady(true);
      });
  }, [router]);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setNotice("");
    const form = new FormData(event.currentTarget);
    const regions = form.getAll("regions").filter((region): region is string => typeof region === "string");
    const res = await fetch("/api/tradie/profile", {
      method: "PUT",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        businessName: form.get("businessName"),
        bio: form.get("bio"),
        trades: form.getAll("trades"),
        regions,
        country: form.get("country"),
        city: form.get("city"),
        languages: form.getAll("languages"),
        workModes: form.getAll("workModes"),
        rateCurrency: form.get("rateCurrency"),
        availability: form.get("availability"),
        hourlyRateMin: form.get("hourlyRateMin"),
        hourlyRateMax: form.get("hourlyRateMax"),
        calloutFee: form.get("calloutFee"),
        abn: form.get("abn"),
        licenceNumber: form.get("licenceNumber"),
        licenceType: form.get("licenceType"),
        insuranceProvider: form.get("insuranceProvider"),
        insurancePolicy: form.get("insurancePolicy"),
        insuranceExpiry: form.get("insuranceExpiry"),
        submitDocuments: form.get("submitDocuments") === "on",
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      setError(data.error || "Could not save profile");
      return;
    }
    setProfile(data.profile);
    setNotice("Profile saved.");
  }

  if (error && !ready) return <div className="shell py-10 notice">{error}</div>;
  if (!ready) return <div className="shell py-10 muted">Loading profile…</div>;

  return (
    <div className="shell py-10 max-w-3xl">
      <h1 className="text-4xl">Provider profile</h1>
      <p className="muted mt-2">
        Keep your details current for worldwide live jobs. Anyone offering lawful work can list a trade, labourer or
        apprentice role, licensed profession, training service, or business. You can serve more than one country and
        offer remote or cross-border work. Rates are stored once, so choose the currency you quote in. Verification stays
        an operator document check and is never described as automatic government approval. A licence or registration in
        one country is not treated as approval in another. Do not send identity documents by ordinary email or social
        media.
      </p>
      {profile ? (
        <p className="mt-3 text-sm">
          Current status: <strong>{profile.verification_status}</strong>
        </p>
      ) : null}
      <form onSubmit={onSubmit} className="card p-6 mt-6 grid gap-4">
        <label className="field">
          <span>Business name</span>
          <input className="input" name="businessName" required defaultValue={profile?.business_name || ""} />
        </label>
        <label className="field">
          <span>Bio</span>
          <textarea className="input min-h-28" name="bio" defaultValue={profile?.bio || ""} />
        </label>
        <fieldset>
          <legend className="label mb-2">Trades and training</legend>
          <div className="grid gap-4">
            {CATEGORY_GROUPS.map((group) => (
              <div key={group.id}>
                <p className="text-sm font-semibold mb-2">{group.label}</p>
                <div className="grid gap-2 sm:grid-cols-2">
                  {TRADES.filter((trade) => trade.group === group.id).map((trade) => (
                    <label key={trade.slug} className="flex items-center gap-2 text-sm">
                      <input
                        type="checkbox"
                        name="trades"
                        value={trade.slug}
                        defaultChecked={profile?.trades.includes(trade.slug)}
                      />
                      {trade.name}
                    </label>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </fieldset>
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="field">
            <span>Primary country</span>
            <select className="input" name="country" defaultValue={profile?.country || "Australia"}>
              {COUNTRIES.map((item) => (
                <option key={item.code} value={item.name}>
                  {item.name}
                </option>
              ))}
              {SPECIAL_LOCATIONS.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </label>
          <label className="field">
            <span>Additional city or region</span>
            <input className="input" name="city" placeholder="Any city worldwide" />
          </label>
        </div>
        <label className="field">
          <span>Rate currency</span>
          <input className="input" name="rateCurrency" defaultValue={profile?.rate_currency || "AUD"} maxLength={8} />
        </label>
        <fieldset>
          <legend className="label mb-2">Languages</legend>
          <div className="grid gap-2 sm:grid-cols-3">
            {LOCALES.map((locale) => (
              <label key={locale.code} className="flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  name="languages"
                  value={locale.label}
                  defaultChecked={profile?.languages?.includes(locale.label)}
                />
                {locale.label}
              </label>
            ))}
          </div>
        </fieldset>
        <fieldset>
          <legend className="label mb-2">Work modes</legend>
          <div className="grid gap-2 sm:grid-cols-3">
            {WORK_MODES.map((mode) => (
              <label key={mode.value} className="flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  name="workModes"
                  value={mode.value}
                  defaultChecked={profile?.work_modes?.includes(mode.value)}
                />
                {mode.label}
              </label>
            ))}
          </div>
        </fieldset>
        <fieldset>
          <legend className="label mb-2">Featured service regions</legend>
          <div className="grid gap-2 sm:grid-cols-3">
            {ACTIVE_REGIONS.map((region) => (
              <label key={region} className="flex items-center gap-2 text-sm">
                <input type="checkbox" name="regions" value={region} defaultChecked={profile?.regions.includes(region)} />
                {region}
              </label>
            ))}
          </div>
        </fieldset>
        <div className="grid gap-3 sm:grid-cols-3">
          <label className="field">
            <span>Hourly min</span>
            <input className="input" name="hourlyRateMin" type="number" defaultValue={profile?.hourly_rate_min || ""} />
          </label>
          <label className="field">
            <span>Hourly max</span>
            <input className="input" name="hourlyRateMax" type="number" defaultValue={profile?.hourly_rate_max || ""} />
          </label>
          <label className="field">
            <span>Call-out or session fee</span>
            <input className="input" name="calloutFee" type="number" defaultValue={profile?.callout_fee || ""} />
          </label>
        </div>
        <label className="field">
          <span>Availability</span>
          <select className="input" name="availability" defaultValue={profile?.availability || "available"}>
            {AVAILABILITY.map((item) => (
              <option key={item.value} value={item.value}>
                {item.label}
              </option>
            ))}
          </select>
        </label>
        <label className="field">
          <span>ABN / business registration</span>
          <input className="input" name="abn" defaultValue={profile?.abn || ""} />
        </label>
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="field">
            <span>Licence or registration type</span>
            <input className="input" name="licenceType" defaultValue={profile?.licence_type || ""} />
          </label>
          <label className="field">
            <span>Licence number</span>
            <input className="input" name="licenceNumber" defaultValue={profile?.licence_number || ""} />
          </label>
        </div>
        <div className="grid gap-3 sm:grid-cols-3">
          <label className="field">
            <span>Insurance provider</span>
            <input className="input" name="insuranceProvider" defaultValue={profile?.insurance_provider || ""} />
          </label>
          <label className="field">
            <span>Policy number</span>
            <input className="input" name="insurancePolicy" defaultValue={profile?.insurance_policy || ""} />
          </label>
          <label className="field">
            <span>Insurance expiry</span>
            <input className="input" name="insuranceExpiry" type="date" defaultValue={profile?.insurance_expiry || ""} />
          </label>
        </div>
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" name="submitDocuments" />
          Submit these compliance details for operator review
        </label>
        {error ? <p className="text-sm text-red-700">{error}</p> : null}
        {notice ? <p className="text-sm text-[var(--forest)]">{notice}</p> : null}
        <button className="btn btn-primary" type="submit">
          Save profile
        </button>
      </form>
    </div>
  );
}
