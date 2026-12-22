"use client";

import { FormEvent, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ACTIVE_REGIONS, AVAILABILITY, CATEGORY_GROUPS, TRADES } from "@/lib/constants";
import { credentialsForTrades } from "@/lib/credentials";
import { COUNTRIES, SPECIAL_LOCATIONS, WORK_MODES } from "@/lib/geo";
import { LOCALES } from "@/lib/i18n/locales";
import type { TradieProfile } from "@/lib/types";

export default function TradieProfilePage() {
  const router = useRouter();
  const [profile, setProfile] = useState<TradieProfile | null>(null);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [ready, setReady] = useState(false);
  const [selectedTrades, setSelectedTrades] = useState<string[]>([]);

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
        setSelectedTrades(payload.profile?.trades ?? []);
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
        publicLiabilityInsurer: form.get("publicLiabilityInsurer"),
        publicLiabilityPolicy: form.get("publicLiabilityPolicy"),
        publicLiabilityExpiry: form.get("publicLiabilityExpiry"),
        hbcfProvider: form.get("hbcfProvider"),
        hbcfPolicy: form.get("hbcfPolicy"),
        qualificationName: form.get("qualificationName"),
        qualificationNumber: form.get("qualificationNumber"),
        professionalIndemnityInsurer: form.get("professionalIndemnityInsurer"),
        professionalIndemnityPolicy: form.get("professionalIndemnityPolicy"),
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
                        onChange={(event) => {
                          const slug = trade.slug;
                          setSelectedTrades((current) =>
                            event.target.checked ? [...new Set([...current, slug])] : current.filter((item) => item !== slug),
                          );
                        }}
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
        <CredentialFields profile={profile} trades={selectedTrades} />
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

function CredentialFields({ profile, trades }: { profile: TradieProfile | null; trades: string[] }) {
  const requirements = credentialsForTrades(trades);
  const needed = new Set(requirements.map((item) => item.field));
  const showLicence = needed.has("licence") || needed.has("professionalRegistration") || trades.length === 0;
  const showPublicLiability = needed.has("publicLiability") || trades.length === 0;
  const showHbcf = needed.has("hbcf");
  const showQualification = needed.has("qualification");
  const showIndemnity = needed.has("professionalIndemnity");

  return (
    <section className="grid gap-4">
      <div>
        <h2 className="text-2xl">Licences, insurance, and business details</h2>
        <p className="muted text-sm mt-2 leading-6">
          These details are listed for the categories you selected. Uber Tradies records what you supply. It does not
          automatically verify a licence, ABN, or insurance policy.
        </p>
      </div>
      {requirements.length > 0 ? (
        <ul className="text-sm grid gap-2">
          {requirements.map((item) => (
            <li key={`${item.field}-${item.label}`}>
              <strong>{item.label}</strong>
              {item.required ? " — required" : " — if it applies"}
              <span className="muted"> · {item.note}</span>
            </li>
          ))}
        </ul>
      ) : null}
      <label className="field">
        <span>ABN or business registration</span>
        <input className="input" name="abn" required defaultValue={profile?.abn || ""} />
      </label>
      {showLicence ? (
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="field">
            <span>
              {needed.has("professionalRegistration")
                ? "Licence, registration, or practising type"
                : "Trade or building licence type"}
            </span>
            <input className="input" name="licenceType" defaultValue={profile?.licence_type || ""} />
          </label>
          <label className="field">
            <span>
              {needed.has("professionalRegistration")
                ? "Licence, registration, or practising number"
                : "Trade or building licence number"}
            </span>
            <input
              className="input"
              name="licenceNumber"
              required={needed.has("licence") || needed.has("professionalRegistration")}
              defaultValue={profile?.licence_number || ""}
            />
          </label>
        </div>
      ) : (
        <>
          <input type="hidden" name="licenceType" value={profile?.licence_type || ""} />
          <input type="hidden" name="licenceNumber" value={profile?.licence_number || ""} />
        </>
      )}
      {showPublicLiability ? (
        <fieldset className="grid gap-3">
          <legend className="label mb-2">Public and products liability</legend>
          <div className="grid gap-3 sm:grid-cols-3">
            <label className="field">
              <span>Insurer name</span>
              <input
                className="input"
                name="publicLiabilityInsurer"
                required={needed.has("publicLiability")}
                defaultValue={profile?.public_liability_insurer || profile?.insurance_provider || ""}
              />
            </label>
            <label className="field">
              <span>Policy number</span>
              <input
                className="input"
                name="publicLiabilityPolicy"
                required={needed.has("publicLiability")}
                defaultValue={profile?.public_liability_policy || profile?.insurance_policy || ""}
              />
            </label>
            <label className="field">
              <span>Expiry</span>
              <input
                className="input"
                name="publicLiabilityExpiry"
                type="date"
                defaultValue={profile?.public_liability_expiry || profile?.insurance_expiry || ""}
              />
            </label>
          </div>
        </fieldset>
      ) : (
        <>
          <input
            type="hidden"
            name="publicLiabilityInsurer"
            value={profile?.public_liability_insurer || profile?.insurance_provider || ""}
          />
          <input
            type="hidden"
            name="publicLiabilityPolicy"
            value={profile?.public_liability_policy || profile?.insurance_policy || ""}
          />
          <input
            type="hidden"
            name="publicLiabilityExpiry"
            value={profile?.public_liability_expiry || profile?.insurance_expiry || ""}
          />
        </>
      )}
      {showHbcf ? (
        <fieldset className="grid gap-3">
          <legend className="label mb-2">HBCF for jobs over $20,000</legend>
          <p className="muted text-sm leading-6">
            Home Building Compensation Fund cover is required for residential building jobs over $20,000. List the
            provider and the policy number.
          </p>
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="field">
              <span>HBCF provider</span>
              <input className="input" name="hbcfProvider" required defaultValue={profile?.hbcf_provider || ""} />
            </label>
            <label className="field">
              <span>HBCF policy number</span>
              <input className="input" name="hbcfPolicy" required defaultValue={profile?.hbcf_policy || ""} />
            </label>
          </div>
        </fieldset>
      ) : (
        <>
          <input type="hidden" name="hbcfProvider" value={profile?.hbcf_provider || ""} />
          <input type="hidden" name="hbcfPolicy" value={profile?.hbcf_policy || ""} />
        </>
      )}
      {showQualification ? (
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="field">
            <span>Qualification</span>
            <input
              className="input"
              name="qualificationName"
              required={requirements.some((item) => item.field === "qualification" && item.required)}
              defaultValue={profile?.qualification_name || ""}
            />
          </label>
          <label className="field">
            <span>Qualification or certificate number</span>
            <input
              className="input"
              name="qualificationNumber"
              required={requirements.some((item) => item.field === "qualification" && item.required)}
              defaultValue={profile?.qualification_number || ""}
            />
          </label>
        </div>
      ) : (
        <>
          <input type="hidden" name="qualificationName" value={profile?.qualification_name || ""} />
          <input type="hidden" name="qualificationNumber" value={profile?.qualification_number || ""} />
        </>
      )}
      {showIndemnity ? (
        <fieldset className="grid gap-3">
          <legend className="label mb-2">Professional indemnity</legend>
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="field">
              <span>Insurer name</span>
              <input
                className="input"
                name="professionalIndemnityInsurer"
                required
                defaultValue={profile?.professional_indemnity_insurer || ""}
              />
            </label>
            <label className="field">
              <span>Policy number</span>
              <input
                className="input"
                name="professionalIndemnityPolicy"
                required
                defaultValue={profile?.professional_indemnity_policy || ""}
              />
            </label>
          </div>
        </fieldset>
      ) : (
        <>
          <input
            type="hidden"
            name="professionalIndemnityInsurer"
            value={profile?.professional_indemnity_insurer || ""}
          />
          <input type="hidden" name="professionalIndemnityPolicy" value={profile?.professional_indemnity_policy || ""} />
        </>
      )}
    </section>
  );
}
