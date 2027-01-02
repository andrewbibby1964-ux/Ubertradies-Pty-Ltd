"use client";

import { FormEvent, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { BeforeAfterPhotoManager } from "@/components/BeforeAfterPhotoManager";
import { JobPhotoManager } from "@/components/JobPhotoManager";
import { TradieDocumentUpload } from "@/components/TradieDocumentUpload";
import { TradieBadgePanel } from "@/components/TradieBadgePanel";
import { ACTIVE_REGIONS, AVAILABILITY, CATEGORY_GROUPS, TRADES } from "@/lib/constants";
import { credentialsForTrades, isNotApplicable, NOT_APPLICABLE } from "@/lib/credentials";
import { COUNTRIES, SPECIAL_LOCATIONS, WORK_MODES } from "@/lib/geo";
import { LOCALES } from "@/lib/i18n/locales";
import { TRADE_KEYS } from "@/lib/i18n/catalog";
import { useI18n } from "@/components/I18nProvider";
import { PrivacyConsentField, privacyAcceptedFromForm } from "@/components/PrivacyConsentField";
import { PENDING_SPECIALTY_KEY } from "@/components/SpecialtyPicker";
import { LeadDeliveryFields } from "@/components/LeadDeliveryFields";
import type { LeadDeliveryChannel } from "@/lib/lead-delivery";
import { resolveTradeSelection } from "@/lib/specialties";
import type { TradieProfile } from "@/lib/types";

type JobAlertChannel = "off" | "email" | "sms" | "both";

export default function TradieProfilePage() {
  const { t } = useI18n();
  const router = useRouter();
  const [profile, setProfile] = useState<TradieProfile | null>(null);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [ready, setReady] = useState(false);
  const [selectedTrades, setSelectedTrades] = useState<string[]>([]);
  const [contactPhone, setContactPhone] = useState("");
  const [contactEmail, setContactEmail] = useState("");
  const [websiteNa, setWebsiteNa] = useState(false);
  const [websiteUrl, setWebsiteUrl] = useState("");
  const [deliveryChannel, setDeliveryChannel] = useState<LeadDeliveryChannel>("email");
  const [jobAlertChannel, setJobAlertChannel] = useState<JobAlertChannel>("email");
  const [jobAlertEmail, setJobAlertEmail] = useState(true);

  useEffect(() => {
    fetch("/api/auth/me")
      .then((res) => res.json())
      .then(async (data) => {
        if (!data.user) {
          const next = `${window.location.pathname}${window.location.hash}`;
          router.push(`/login?next=${encodeURIComponent(next)}`);
          return;
        }
        if (data.user.role !== "tradie") {
          setError("Switch to a provider account to edit a profile.");
          return;
        }
        setContactPhone(data.user.phone || "");
        setContactEmail(data.user.email || "");
        const res = await fetch("/api/tradie/profile");
        const payload = await res.json();
        setProfile(payload.profile);
        const savedChannel = payload.profile?.job_alert_channel;
        setJobAlertChannel(
          savedChannel === "sms" || savedChannel === "both" || savedChannel === "off" ? savedChannel : "email",
        );
        setJobAlertEmail(
          payload.profile?.job_alert_email !== false && savedChannel !== "sms" && savedChannel !== "off",
        );
        setDeliveryChannel(
          payload.profile?.lead_delivery_channel === "sms" || payload.profile?.lead_delivery_channel === "both"
            ? payload.profile.lead_delivery_channel
            : data.user.leadDeliveryChannel === "sms" || data.user.leadDeliveryChannel === "both"
              ? data.user.leadDeliveryChannel
              : "email",
        );
        const existingTrades = payload.profile?.trades ?? [];
        const params = new URLSearchParams(window.location.search);
        let pendingTrade = "";
        try {
          const raw = sessionStorage.getItem(PENDING_SPECIALTY_KEY);
          if (raw) {
            const pending = JSON.parse(raw) as { trade?: string; specialty?: string };
            pendingTrade = resolveTradeSelection(pending).trade;
            sessionStorage.removeItem(PENDING_SPECIALTY_KEY);
          }
        } catch {
          sessionStorage.removeItem(PENDING_SPECIALTY_KEY);
        }
        const fromQuery = resolveTradeSelection({
          trade: params.get("trade"),
          specialty: params.get("specialty"),
        }).trade;
        const nextTrade = fromQuery || pendingTrade;
        setSelectedTrades(nextTrade ? [...new Set([...existingTrades, nextTrade])] : existingTrades);
        setWebsiteNa(isNotApplicable(payload.profile?.website_url));
        setWebsiteUrl(isNotApplicable(payload.profile?.website_url) ? "" : payload.profile?.website_url || "");
        try {
          const rawDraft = sessionStorage.getItem("ut_listing_draft");
          if (rawDraft && payload.profile && !payload.profile.bio) {
            const draft = JSON.parse(rawDraft) as { about?: string; services?: string };
            const bio = [draft.about, draft.services].filter(Boolean).join(" ");
            if (bio) setProfile({ ...payload.profile, bio });
            else setProfile(payload.profile);
          } else {
            setProfile(payload.profile);
          }
        } catch {
          setProfile(payload.profile);
        }
        setReady(true);
      });
  }, [router]);

  useEffect(() => {
    if (!ready || window.location.hash !== "#job-alerts") return;
    document.getElementById("job-alerts")?.scrollIntoView({ block: "start" });
  }, [ready]);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setNotice("");
    const form = new FormData(event.currentTarget);
    if ((jobAlertEmail || jobAlertChannel !== "off") && !privacyAcceptedFromForm(form)) {
      setError(t("privacyConsentRequired"));
      return;
    }
    const regions = form.getAll("regions").filter((region): region is string => typeof region === "string");
    const phoneRes = await fetch("/api/auth/contact", {
      method: "PATCH",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ phone: form.get("contactPhone") }),
    });
    const phoneData = await phoneRes.json();
    if (!phoneRes.ok) {
      setError(phoneData.error || "Could not save contact phone number");
      return;
    }
    setContactPhone(phoneData.user?.phone || "");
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
        legalName: form.get("legalName"),
        abn: form.get("abn"),
        licenceNumber: form.get("licenceNumber"),
        licenceType: form.get("licenceType"),
        licenceExpiry: form.get("licenceExpiry"),
        qualificationExpiry: form.get("qualificationExpiry"),
        publicLiabilityInsurer: form.get("publicLiabilityInsurer"),
        publicLiabilityPolicy: form.get("publicLiabilityPolicy"),
        publicLiabilityExpiry: form.get("publicLiabilityExpiry"),
        hbcfProvider: form.get("hbcfProvider"),
        hbcfPolicy: form.get("hbcfPolicy"),
        qualificationName: form.get("qualificationName"),
        qualificationInstitution: form.get("qualificationInstitution"),
        qualificationNumber: form.get("qualificationNumber"),
        registrationBody: form.get("registrationBody"),
        registrationProfession: form.get("registrationProfession"),
        registrationNumber: form.get("registrationNumber"),
        registrationExpiry: form.get("registrationExpiry"),
        medicareProviderNumber: form.get("medicareProviderNumber"),
        ndisScreeningNumber: form.get("ndisScreeningNumber"),
        ndisScreeningExpiry: form.get("ndisScreeningExpiry"),
        wwccNumber: form.get("wwccNumber"),
        wwccExpiry: form.get("wwccExpiry"),
        policeCheckReference: form.get("policeCheckReference"),
        whiteCardNumber: form.get("whiteCardNumber"),
        arcLicenceNumber: form.get("arcLicenceNumber"),
        practisingCertificateNumber: form.get("practisingCertificateNumber"),
        tpbRegistrationNumber: form.get("tpbRegistrationNumber"),
        afslNumber: form.get("afslNumber"),
        creditLicenceNumber: form.get("creditLicenceNumber"),
        rtoNumber: form.get("rtoNumber"),
        trainerCredentialName: form.get("trainerCredentialName"),
        trainerCredentialNumber: form.get("trainerCredentialNumber"),
        trainingScope: form.get("trainingScope"),
        foodRegistrationNumber: form.get("foodRegistrationNumber"),
        workersCompInsurer: form.get("workersCompInsurer"),
        workersCompPolicy: form.get("workersCompPolicy"),
        websiteUrl: websiteNa ? NOT_APPLICABLE : form.get("websiteUrl"),
        logoUrl: form.get("logoUrl"),
        quoteFormMode: form.get("quoteFormMode"),
        ownQuoteFormUrl: form.get("ownQuoteFormUrl"),
        jobAlertChannel,
        jobAlertRadiusKm: form.get("jobAlertRadiusKm"),
        jobAlertEmail,
        leadDeliveryChannel: deliveryChannel,
        privacyAccepted: jobAlertEmail || jobAlertChannel !== "off" ? true : undefined,
        professionalIndemnityInsurer: form.get("professionalIndemnityInsurer"),
        professionalIndemnityPolicy: form.get("professionalIndemnityPolicy"),
        submitDocuments: form.get("submitDocuments") === "on",
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      setError(data.code === "privacy_consent_required" ? t("privacyConsentRequired") : data.error || "Could not save profile");
      return;
    }
    setProfile(data.profile);
    setNotice("Profile saved.");
  }

  if (error && !ready) return <div className="shell py-10 notice">{error}</div>;
  if (!ready) return <div className="shell py-10 muted">{t("loadingRecords")}</div>;

  return (
    <div className="shell py-10 max-w-3xl">
      <h1 className="text-4xl">{t("editProfile")}</h1>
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
      <div className="mt-6">
        <TradieDocumentUpload />
      </div>
      <form onSubmit={onSubmit} className="card p-6 mt-6 grid gap-4">
        <label className="field">
          <span>Contact email</span>
          <input className="input" name="contactEmail" type="email" required value={contactEmail} readOnly />
        </label>
        <label className="field">
          <span>Contact phone number</span>
          <input
            className="input"
            name="contactPhone"
            autoComplete="tel"
            required
            value={contactPhone}
            onChange={(event) => setContactPhone(event.target.value)}
          />
        </label>
        <label className="field">
          <span>Legal name</span>
          <input className="input" name="legalName" required defaultValue={profile?.legal_name || profile?.owner_name || ""} />
        </label>
        <label className="field">
          <span>Business name</span>
          <input className="input" name="businessName" required defaultValue={profile?.business_name || ""} />
        </label>
        <label className="field">
          <span>Bio</span>
          <textarea
            className="input min-h-28"
            name="bio"
            required
            maxLength={4000}
            defaultValue={profile?.bio || ""}
            placeholder="Tell clients who you are, the work you do, and what they can expect."
          />
          <span className="muted text-sm leading-6">
            Clients see this bio on the public listing, with the rest of the profile details.
          </span>
        </label>
        <label className="field">
          <span>Website</span>
          <input
            className="input"
            name="websiteUrl"
            type="text"
            inputMode="url"
            placeholder="https://example.com"
            required={!websiteNa}
            value={websiteNa ? NOT_APPLICABLE : websiteUrl}
            disabled={websiteNa}
            onChange={(event) => setWebsiteUrl(event.target.value)}
          />
          <span className="muted text-sm leading-6">
            Register the website here. Clients can open it from the public listing. Enter the website, or mark N/A if
            this person, company, or business does not have one.
          </span>
        </label>
        <label className="flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            checked={websiteNa}
            onChange={(event) => setWebsiteNa(event.target.checked)}
          />
          N/A — website not applicable to this person, company, or business
        </label>
        <label className="field">
          <span>Logo address</span>
          <input
            className="input"
            name="logoUrl"
            type="text"
            inputMode="url"
            placeholder="https://example.com/logo.png"
            defaultValue={profile?.logo_url || ""}
          />
          <span className="muted text-sm leading-6">
            The standard quote, stage payment, and invoice forms show this logo with the business details.
          </span>
        </label>
        <fieldset className="grid gap-2">
          <legend className="label">Quote form</legend>
          <label className="flex items-center gap-2 text-sm">
            <input
              type="radio"
              name="quoteFormMode"
              value="standard"
              defaultChecked={profile?.quote_form_mode !== "own"}
            />
            Use the standard Ubertradies quote form
          </label>
          <label className="flex items-center gap-2 text-sm">
            <input type="radio" name="quoteFormMode" value="own" defaultChecked={profile?.quote_form_mode === "own"} />
            Use my own quote form
          </label>
        </fieldset>
        <label className="field">
          <span>Own quote form address</span>
          <input
            className="input"
            name="ownQuoteFormUrl"
            type="text"
            inputMode="url"
            placeholder="https://example.com/my-quote.pdf"
            defaultValue={profile?.own_quote_form_url || ""}
          />
        </label>
        {selectedTrades.includes("landscaping-pools") ? (
          <p className="muted text-sm leading-6">
            Structural landscaping and swimming pool work lists Landscaping &amp; Pools. Add the contractor licence,
            public and products liability insurer and policy number, white card, and HBCF provider. Add the HBCF policy
            number when quoting a residential job over $20,000. After the profile is saved, pay per lead or buy a quote
            pack on the payments page before quoting.
          </p>
        ) : null}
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
                        defaultChecked={selectedTrades.includes(trade.slug)}
                        onChange={(event) => {
                          const slug = trade.slug;
                          setSelectedTrades((current) =>
                            event.target.checked ? [...new Set([...current, slug])] : current.filter((item) => item !== slug),
                          );
                        }}
                      />
                      {TRADE_KEYS[trade.slug] ? t(TRADE_KEYS[trade.slug]) : trade.name}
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
            {[...new Set([...ACTIVE_REGIONS, ...(profile?.regions ?? [])])].map((region) => (
              <label key={region} className="flex items-center gap-2 text-sm">
                <input type="checkbox" name="regions" value={region} defaultChecked={profile?.regions.includes(region)} />
                {region}
              </label>
            ))}
          </div>
        </fieldset>
        <fieldset className="grid gap-3" id="job-alerts">
          <legend className="label">{t("jobAlertsLegend")}</legend>
          <p className="muted text-sm leading-6">{t("jobAlertsHelp")}</p>
          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              name="jobAlertEmail"
              checked={jobAlertEmail}
              onChange={(event) => {
                const enabled = event.target.checked;
                setJobAlertEmail(enabled);
                if (!enabled && jobAlertChannel === "email") setJobAlertChannel("off");
                if (!enabled && jobAlertChannel === "both") setJobAlertChannel("sms");
                if (enabled && jobAlertChannel === "off") setJobAlertChannel("email");
                if (enabled && jobAlertChannel === "sms") setJobAlertChannel("both");
              }}
            />
            {t("jobAlertEmailToggle")}
          </label>
          <p className="muted text-sm leading-6">{t("jobAlertEmailHelp")}</p>
          <label className="field">
            <span>{t("jobAlertsContact")}</span>
            <select
              className="input"
              name="jobAlertChannel"
              value={jobAlertChannel}
              onChange={(event) => {
                const next = event.target.value;
                const channel = next === "sms" || next === "both" || next === "off" ? next : "email";
                setJobAlertChannel(channel);
                setJobAlertEmail(channel === "email" || channel === "both");
              }}
            >
              <option value="email">{t("jobAlertsEmail")}</option>
              <option value="sms">{t("jobAlertsSms")}</option>
              <option value="both">{t("jobAlertsBoth")}</option>
              <option value="off">{t("jobAlertsOff")}</option>
            </select>
          </label>
          <label className="field">
            <span>{t("jobAlertsRadius")}</span>
            <select className="input" name="jobAlertRadiusKm" defaultValue={String(profile?.job_alert_radius_km || 25)}>
              <option value="10">10 km</option>
              <option value="25">25 km</option>
              <option value="50">50 km</option>
              <option value="100">100 km</option>
              <option value="250">250 km</option>
            </select>
          </label>
          <PrivacyConsentField id="jobAlertsPrivacyAccepted" />
        </fieldset>
        <LeadDeliveryFields
          channel={deliveryChannel}
          onChannelChange={setDeliveryChannel}
          email={contactEmail}
          phone={contactPhone}
          onPhoneChange={setContactPhone}
        />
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
      {profile ? (
        <p className="mt-4 text-sm">
          <Link href={`/tradies/${profile.id}`}>View the public listing</Link>
        </p>
      ) : null}
      <JobPhotoManager />
      <BeforeAfterPhotoManager />
      {profile ? <TradieBadgePanel tradieId={profile.id} businessName={profile.business_name} /> : null}
    </div>
  );
}

function CredentialFields({ profile, trades }: { profile: TradieProfile | null; trades: string[] }) {
  const requirements = credentialsForTrades(trades);
  const needed = new Set(requirements.map((item) => item.field));
  const showTradeLicence = true;
  const showProfessionalRegistration = needed.has("professionalRegistration");
  const showLicence = true;
  const showPublicLiability = true;
  const showHbcf = true;
  const showQualification = true;
  const showMedical = true;
  const showMedicare = true;
  const showNdis = true;
  const showWwcc = true;
  const showPolice = true;
  const showIndemnity = true;
  const showWhiteCard = true;
  const showArc = true;
  const showPractising = true;
  const showTpb = true;
  const showAfsl = true;
  const showCredit = true;
  const showRto = true;
  const showTrainerCredential = true;
  const showTrainingScope = true;
  const showFood = true;
  const showWorkersComp = true;

  return (
    <section className="grid gap-4">
      <div>
        <h2 className="text-2xl">Licences, insurance, qualifications, and identity details</h2>
        <p className="muted text-sm mt-2 leading-6">
          These details are listed so a client or operator can cross-check the official register. Ubertradies records
          what you supply. It does not automatically verify a licence, registration, ABN, qualification, or insurance
          policy. Provide every item in this section, or mark it N/A if it does not apply to this person, company, or
          business.
        </p>
      </div>
      {requirements.length > 0 ? (
        <ul className="text-sm grid gap-2">
          {requirements.map((item) => (
            <li key={`${item.field}-${item.label}`}>
              <strong>{item.label}</strong>
              {" — provide or mark N/A"}
              <span className="muted"> · {item.note}</span>
            </li>
          ))}
        </ul>
      ) : null}
      <label className="field">
        <span>ABN or business registration</span>
        <input className="input" name="abn" defaultValue={profile?.abn || ""} />
      </label>
      <NaToggle names={["abn"]} active={isNotApplicable(profile?.abn)} />
      {showLicence ? (
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="field">
            <span>
              {showProfessionalRegistration && !showTradeLicence
                ? "Licence, registration, or practising type"
                : "Trade or building licence type"}
            </span>
            <input
              className="input"
              name="licenceType"
              defaultValue={
                showProfessionalRegistration && !showTradeLicence
                  ? profile?.registration_profession || ""
                  : profile?.licence_type || ""
              }
            />
          </label>
          <label className="field">
            <span>
              {showProfessionalRegistration && !showTradeLicence
                ? "Licence, registration, or practising number"
                : "Trade or building licence number"}
            </span>
            <input
              className="input"
              name="licenceNumber"
              defaultValue={
                showProfessionalRegistration && !showTradeLicence
                  ? profile?.registration_number || ""
                  : profile?.licence_number || ""
              }
            />
          </label>
          <label className="field">
            <span>Licence expiry</span>
            <input className="input" type="date" name="licenceExpiry" defaultValue={profile?.licence_expiry || ""} />
          </label>
        </div>
      ) : (
        <>
          <input type="hidden" name="licenceType" value={profile?.licence_type || ""} />
          <input type="hidden" name="licenceNumber" value={profile?.licence_number || ""} />
        </>
      )}
      <NaToggle names={["licenceType", "licenceNumber"]} active={isNotApplicable(profile?.licence_number)} />
      {showPublicLiability ? (
        <fieldset className="grid gap-3">
          <legend className="label mb-2">Public and products liability</legend>
          <div className="grid gap-3 sm:grid-cols-3">
            <label className="field">
              <span>Insurer name</span>
              <input
                className="input"
                name="publicLiabilityInsurer"
                defaultValue={profile?.public_liability_insurer || profile?.insurance_provider || ""}
              />
            </label>
            <label className="field">
              <span>Policy number</span>
              <input
                className="input"
                name="publicLiabilityPolicy"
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
          <NaToggle
            names={["publicLiabilityInsurer", "publicLiabilityPolicy"]}
            active={isNotApplicable(profile?.public_liability_insurer || profile?.insurance_provider)}
          />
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
          <legend className="label mb-2">HBCF for residential jobs over $20,000</legend>
          <p className="muted text-sm leading-6">
            List the Home Building Compensation Fund provider and policy number, or mark N/A. HBCF applies to residential
            jobs over $20,000. Commercial jobs do not need HBCF. The policy number is needed when quoting a residential
            job over $20,000 unless HBCF is N/A.
          </p>
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="field">
              <span>HBCF provider</span>
              <input className="input" name="hbcfProvider" defaultValue={profile?.hbcf_provider || ""} />
            </label>
            <label className="field">
              <span>HBCF policy number</span>
              <input className="input" name="hbcfPolicy" defaultValue={profile?.hbcf_policy || ""} />
            </label>
          </div>
          <NaToggle names={["hbcfProvider", "hbcfPolicy"]} active={isNotApplicable(profile?.hbcf_provider)} />
        </fieldset>
      ) : (
        <>
          <input type="hidden" name="hbcfProvider" value={profile?.hbcf_provider || ""} />
          <input type="hidden" name="hbcfPolicy" value={profile?.hbcf_policy || ""} />
        </>
      )}
      {showMedical ? (
        <fieldset className="grid gap-3">
          <legend className="label mb-2">Medical registration</legend>
          <p className="muted text-sm leading-6">
            List the Ahpra or local medical registration body, profession, and registration number. Clients should
            cross-check the official register before care starts.
          </p>
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="field">
              <span>Registration body</span>
              <input
                className="input"
                name="registrationBody"
                placeholder="Ahpra or local medical register"
                defaultValue={profile?.registration_body || ""}
              />
            </label>
            <label className="field">
              <span>Profession or registration type</span>
              <input
                className="input"
                name="registrationProfession"
                placeholder="Registered nurse, medical practitioner, physiotherapist"
                defaultValue={profile?.registration_profession || ""}
              />
            </label>
            <label className="field">
              <span>Registration number</span>
              <input
                className="input"
                name="registrationNumber"
                defaultValue={profile?.registration_number || ""}
              />
            </label>
            <label className="field">
              <span>Registration expiry</span>
              <input
                className="input"
                name="registrationExpiry"
                type="date"
                defaultValue={profile?.registration_expiry || ""}
              />
            </label>
          </div>
          <NaToggle
            names={["registrationBody", "registrationProfession", "registrationNumber"]}
            active={isNotApplicable(profile?.registration_number)}
          />
        </fieldset>
      ) : (
        <>
          <input type="hidden" name="registrationBody" value={profile?.registration_body || ""} />
          <input type="hidden" name="registrationProfession" value={profile?.registration_profession || ""} />
          <input type="hidden" name="registrationNumber" value={profile?.registration_number || ""} />
          <input type="hidden" name="registrationExpiry" value={profile?.registration_expiry || ""} />
        </>
      )}
      {showMedicare ? (
        <label className="field">
          <span>Medicare provider number</span>
          <input
            className="input"
            name="medicareProviderNumber"
            defaultValue={profile?.medicare_provider_number || ""}
          />
          <NaToggle names={["medicareProviderNumber"]} active={isNotApplicable(profile?.medicare_provider_number)} />
        </label>
      ) : (
        <input type="hidden" name="medicareProviderNumber" value={profile?.medicare_provider_number || ""} />
      )}
      {showQualification ? (
        <fieldset className="grid gap-3">
          <legend className="label mb-2">Qualification</legend>
          <div className="grid gap-3 sm:grid-cols-3">
            <label className="field">
              <span>Qualification</span>
              <input
                className="input"
                name="qualificationName"
                defaultValue={profile?.qualification_name || ""}
              />
            </label>
            <label className="field">
              <span>Issuing institution</span>
              <input
                className="input"
                name="qualificationInstitution"
                defaultValue={profile?.qualification_institution || ""}
              />
            </label>
            <label className="field">
              <span>Qualification or certificate number</span>
              <input
                className="input"
                name="qualificationNumber"
                defaultValue={profile?.qualification_number || ""}
              />
            </label>
            <label className="field">
              <span>Qualification expiry</span>
              <input
                className="input"
                type="date"
                name="qualificationExpiry"
                defaultValue={profile?.qualification_expiry || ""}
              />
            </label>
          </div>
          <NaToggle
            names={["qualificationName", "qualificationInstitution", "qualificationNumber"]}
            active={isNotApplicable(profile?.qualification_number)}
          />
        </fieldset>
      ) : (
        <>
          <input type="hidden" name="qualificationName" value={profile?.qualification_name || ""} />
          <input type="hidden" name="qualificationInstitution" value={profile?.qualification_institution || ""} />
          <input type="hidden" name="qualificationNumber" value={profile?.qualification_number || ""} />
        </>
      )}
      {showNdis ? (
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="field">
            <span>NDIS Worker Screening Check number</span>
            <input className="input" name="ndisScreeningNumber" defaultValue={profile?.ndis_screening_number || ""} />
            <NaToggle names={["ndisScreeningNumber"]} active={isNotApplicable(profile?.ndis_screening_number)} />
          </label>
          <label className="field">
            <span>NDIS screening expiry</span>
            <input
              className="input"
              name="ndisScreeningExpiry"
              type="date"
              defaultValue={profile?.ndis_screening_expiry || ""}
            />
          </label>
        </div>
      ) : (
        <>
          <input type="hidden" name="ndisScreeningNumber" value={profile?.ndis_screening_number || ""} />
          <input type="hidden" name="ndisScreeningExpiry" value={profile?.ndis_screening_expiry || ""} />
        </>
      )}
      {showWwcc ? (
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="field">
            <span>Working With Children Check number</span>
            <input className="input" name="wwccNumber" defaultValue={profile?.wwcc_number || ""} />
            <NaToggle names={["wwccNumber"]} active={isNotApplicable(profile?.wwcc_number)} />
          </label>
          <label className="field">
            <span>Working With Children Check expiry</span>
            <input className="input" name="wwccExpiry" type="date" defaultValue={profile?.wwcc_expiry || ""} />
          </label>
        </div>
      ) : (
        <>
          <input type="hidden" name="wwccNumber" value={profile?.wwcc_number || ""} />
          <input type="hidden" name="wwccExpiry" value={profile?.wwcc_expiry || ""} />
        </>
      )}
      {showPolice ? (
        <label className="field">
          <span>National Police Check reference</span>
          <input className="input" name="policeCheckReference" defaultValue={profile?.police_check_reference || ""} />
          <NaToggle names={["policeCheckReference"]} active={isNotApplicable(profile?.police_check_reference)} />
        </label>
      ) : (
        <input type="hidden" name="policeCheckReference" value={profile?.police_check_reference || ""} />
      )}
      {showWhiteCard ? (
        <label className="field">
          <span>White card number</span>
          <input className="input" name="whiteCardNumber" defaultValue={profile?.white_card_number || ""} />
          <NaToggle names={["whiteCardNumber"]} active={isNotApplicable(profile?.white_card_number)} />
        </label>
      ) : (
        <input type="hidden" name="whiteCardNumber" value={profile?.white_card_number || ""} />
      )}
      {showArc ? (
        <label className="field">
          <span>ARC refrigerant handling licence number</span>
          <input className="input" name="arcLicenceNumber" defaultValue={profile?.arc_licence_number || ""} />
          <NaToggle names={["arcLicenceNumber"]} active={isNotApplicable(profile?.arc_licence_number)} />
        </label>
      ) : (
        <input type="hidden" name="arcLicenceNumber" value={profile?.arc_licence_number || ""} />
      )}
      {showPractising ? (
        <label className="field">
          <span>Practising certificate number</span>
          <input
            className="input"
            name="practisingCertificateNumber"
            defaultValue={profile?.practising_certificate_number || ""}
          />
          <NaToggle names={["practisingCertificateNumber"]} active={isNotApplicable(profile?.practising_certificate_number)} />
        </label>
      ) : (
        <input type="hidden" name="practisingCertificateNumber" value={profile?.practising_certificate_number || ""} />
      )}
      {showTpb ? (
        <label className="field">
          <span>Tax Practitioners Board registration number</span>
          <input className="input" name="tpbRegistrationNumber" defaultValue={profile?.tpb_registration_number || ""} />
          <NaToggle names={["tpbRegistrationNumber"]} active={isNotApplicable(profile?.tpb_registration_number)} />
        </label>
      ) : (
        <input type="hidden" name="tpbRegistrationNumber" value={profile?.tpb_registration_number || ""} />
      )}
      {showAfsl ? (
        <label className="field">
          <span>AFSL, authorised representative, or local insurance licence number</span>
          <input className="input" name="afslNumber" defaultValue={profile?.afsl_number || ""} />
          <NaToggle names={["afslNumber"]} active={isNotApplicable(profile?.afsl_number)} />
        </label>
      ) : (
        <input type="hidden" name="afslNumber" value={profile?.afsl_number || ""} />
      )}
      {showCredit ? (
        <label className="field">
          <span>Credit licence, credit representative, or local finance licence number</span>
          <input className="input" name="creditLicenceNumber" defaultValue={profile?.credit_licence_number || ""} />
          <NaToggle names={["creditLicenceNumber"]} active={isNotApplicable(profile?.credit_licence_number)} />
        </label>
      ) : (
        <input type="hidden" name="creditLicenceNumber" value={profile?.credit_licence_number || ""} />
      )}
      {showRto ? (
        <label className="field">
          <span>
            RTO or training provider number
          </span>
          <input
            className="input"
            name="rtoNumber"
            defaultValue={profile?.rto_number || ""}
          />
          <NaToggle names={["rtoNumber"]} active={isNotApplicable(profile?.rto_number)} />
        </label>
      ) : (
        <input type="hidden" name="rtoNumber" value={profile?.rto_number || ""} />
      )}
      {showTrainerCredential ? (
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="field">
            <span>Trainer and assessor credential</span>
            <input
              className="input"
              name="trainerCredentialName"
              placeholder="TAE40122 Certificate IV in Training and Assessment"
              defaultValue={profile?.trainer_credential_name || ""}
            />
          </label>
          <label className="field">
            <span>Trainer credential certificate number</span>
            <input
              className="input"
              name="trainerCredentialNumber"
              defaultValue={profile?.trainer_credential_number || ""}
            />
          </label>
          <NaToggle
            names={["trainerCredentialName", "trainerCredentialNumber"]}
            active={isNotApplicable(profile?.trainer_credential_number)}
          />
        </div>
      ) : (
        <>
          <input type="hidden" name="trainerCredentialName" value={profile?.trainer_credential_name || ""} />
          <input type="hidden" name="trainerCredentialNumber" value={profile?.trainer_credential_number || ""} />
        </>
      )}
      {showTrainingScope ? (
        <label className="field">
          <span>Training scope or units delivered</span>
          <textarea
            className="input min-h-24"
            name="trainingScope"
            defaultValue={profile?.training_scope || ""}
          />
          <NaToggle names={["trainingScope"]} active={isNotApplicable(profile?.training_scope)} />
        </label>
      ) : (
        <input type="hidden" name="trainingScope" value={profile?.training_scope || ""} />
      )}
      {showFood ? (
        <label className="field">
          <span>Food business registration or notification number</span>
          <input
            className="input"
            name="foodRegistrationNumber"
            defaultValue={profile?.food_registration_number || ""}
          />
          <NaToggle names={["foodRegistrationNumber"]} active={isNotApplicable(profile?.food_registration_number)} />
        </label>
      ) : (
        <input type="hidden" name="foodRegistrationNumber" value={profile?.food_registration_number || ""} />
      )}
      {showWorkersComp ? (
        <fieldset className="grid gap-3">
          <legend className="label mb-2">Workers compensation (if you employ workers)</legend>
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="field">
              <span>Insurer name</span>
              <input className="input" name="workersCompInsurer" defaultValue={profile?.workers_comp_insurer || ""} />
            </label>
            <label className="field">
              <span>Policy number</span>
              <input className="input" name="workersCompPolicy" defaultValue={profile?.workers_comp_policy || ""} />
            </label>
          </div>
          <NaToggle names={["workersCompInsurer", "workersCompPolicy"]} active={isNotApplicable(profile?.workers_comp_policy)} />
        </fieldset>
      ) : (
        <>
          <input type="hidden" name="workersCompInsurer" value={profile?.workers_comp_insurer || ""} />
          <input type="hidden" name="workersCompPolicy" value={profile?.workers_comp_policy || ""} />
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
                defaultValue={profile?.professional_indemnity_insurer || ""}
              />
            </label>
            <label className="field">
              <span>Policy number</span>
              <input
                className="input"
                name="professionalIndemnityPolicy"
                defaultValue={profile?.professional_indemnity_policy || ""}
              />
            </label>
          </div>
          <NaToggle
            names={["professionalIndemnityInsurer", "professionalIndemnityPolicy"]}
            active={isNotApplicable(profile?.professional_indemnity_policy)}
          />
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

function NaToggle({ names, active = false }: { names: string[]; active?: boolean }) {
  return (
    <label className="flex items-center gap-2 text-sm">
      <input
        type="checkbox"
        defaultChecked={active}
        onChange={(event) => {
          const form = event.currentTarget.form;
          if (!form) return;
          for (const name of names) {
            const field = form.elements.namedItem(name);
            if (field instanceof HTMLInputElement || field instanceof HTMLTextAreaElement) {
              if (event.currentTarget.checked) field.value = NOT_APPLICABLE;
              else if (isNotApplicable(field.value)) field.value = "";
            }
          }
        }}
      />
      N/A — not applicable to this person, company, or business
    </label>
  );
}
