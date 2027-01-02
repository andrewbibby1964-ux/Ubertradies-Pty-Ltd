"use client";

import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { FormEvent, Suspense, useEffect, useRef, useState } from "react";
import { LocationFields } from "@/components/LocationFields";
import { CategoryOptions } from "@/components/CategoryOptions";
import { PrivacyConsentField, privacyAcceptedFromForm } from "@/components/PrivacyConsentField";
import { SpecialtyPicker } from "@/components/SpecialtyPicker";
import { useI18n } from "@/components/I18nProvider";
import { FREE_LISTING_COPY } from "@/lib/i18n/free-listings";
import { LeadDeliveryFields } from "@/components/LeadDeliveryFields";
import type { LeadDeliveryChannel } from "@/lib/lead-delivery";
import { TRADES, URGENCY, countryForRegion, currencyForRegion, isActiveRegion, isTradeSlug } from "@/lib/constants";
import { resolveTradeSelection } from "@/lib/specialties";
import { buildingContractForJob } from "@/lib/building-contracts";
import { jobNeedsHbcf } from "@/lib/credentials";
import { jobPrefersStagePayments } from "@/lib/quote-documents";
import { JobPhotoAttach, uploadJobPhotos } from "@/components/JobPhotoAttach";
import { VoiceDictateButton } from "@/components/VoiceDictateButton";
import { clearJobPhotoDraft, loadJobPhotoDraft, saveJobPhotoDraft } from "@/lib/job-photo-draft";
import { trackMarketplaceEvent } from "@/lib/analytics";
import {
  customerIntentFromSearch,
  jobPostCredits,
  listingKindForTrade,
  LISTING_KINDS,
  type ListingKind,
} from "@/lib/credits";
import { DEFAULT_QUOTE_INCLUDE, QUOTE_INCLUDE_KEYS, type QuoteIncludeKey } from "@/lib/quote-include";

const ACCOUNT_CHECK_TIMEOUT_MS = 5000;

type JobDraft = {
  title?: string;
  trade?: string;
  suburb?: string;
  region?: string;
  country?: string;
  workMode?: string;
  description?: string;
  urgency?: string;
  budget?: string;
  quoteInclude?: QuoteIncludeKey[];
  /** Set when the customer typed the draft here. Drafts from the secretary do not have it. */
  typedByCustomer?: boolean;
  budgetMin?: string;
  budgetMax?: string;
  propertyKind?: string;
  paymentSchedule?: string;
  listingKind?: string;
  specialty?: string;
  allowMoreQuotes?: boolean;
  maxQuotes?: string;
  deliveryChannel?: string;
  deliveryPhone?: string;
};

function NewJobForm() {
  const { t, locale } = useI18n();
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const intent = customerIntentFromSearch(params.get("intent"));
  const [error, setError] = useState("");
  const submitting = useRef(false);
  const submission = useRef<{ contents: string; photos: File[]; id?: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const [needsCredits, setNeedsCredits] = useState(false);
  const [ready, setReady] = useState(false);
  const [draft, setDraft] = useState<JobDraft | null>(null);
  const [region, setRegion] = useState("Sydney");
  const [country, setCountry] = useState("Australia");
  const [accountRegion, setAccountRegion] = useState("Sydney");
  const [trade, setTrade] = useState<string>(TRADES[0].slug);
  const [specialtySlug, setSpecialtySlug] = useState("");
  const [jobTitle, setJobTitle] = useState("");
  const [description, setDescription] = useState("");
  const [budgetMax, setBudgetMax] = useState("");
  const [propertyKind, setPropertyKind] = useState<"residential" | "commercial">("residential");
  const [paymentSchedule, setPaymentSchedule] = useState<"full" | "stages">("full");
  const [allowMoreQuotes, setAllowMoreQuotes] = useState(false);
  const requestedListing = params.get("listing");
  const requestedTrade = params.get("trade") ?? "";
  const requestedSpecialty = params.get("specialty") ?? "";
  const requestedRegion = params.get("region") ?? "";
  const [listingKind, setListingKind] = useState<ListingKind>(
    LISTING_KINDS.includes(requestedListing as ListingKind)
      ? (requestedListing as ListingKind)
      : intent === "service"
        ? "service"
        : "job",
  );
  const [creditBalance, setCreditBalance] = useState<number | null>(null);
  const [demo, setDemo] = useState(false);
  const [signedIn, setSignedIn] = useState(false);
  const [paidPack, setPaidPack] = useState(false);
  const [deliveryChannel, setDeliveryChannel] = useState<LeadDeliveryChannel>("email");
  const [deliveryPhone, setDeliveryPhone] = useState("");
  const [deliveryEmail, setDeliveryEmail] = useState("");
  const [jobPhotos, setJobPhotos] = useState<File[]>([]);
  const [quoteInclude, setQuoteInclude] = useState<QuoteIncludeKey[]>([...DEFAULT_QUOTE_INCLUDE]);
  const currency = currencyForRegion(region);
  const resolvedKind = listingKindForTrade(trade, listingKind);
  const creditsRequired = demo ? 0 : jobPostCredits();
  const contractRule = buildingContractForJob({
    trade,
    budgetMax: budgetMax ? Number(budgetMax) : null,
    country,
    region,
    propertyKind,
  });

  useEffect(() => {
    // The link a visitor arrives on fills in the trade and region, signed in or not.
    const applyLink = () => {
      const resolved = resolveTradeSelection({ trade: requestedTrade, specialty: requestedSpecialty });
      if (resolved.trade) setTrade(resolved.trade);
      else if (isTradeSlug(requestedTrade)) setTrade(requestedTrade);
      if (resolved.specialty) {
        setSpecialtySlug(resolved.specialty.slug);
        setJobTitle((current) => current || resolved.specialty?.name || "");
      }
      if (isActiveRegion(requestedRegion)) {
        setAccountRegion(requestedRegion);
        setRegion(requestedRegion);
        setCountry(countryForRegion(requestedRegion) || "Australia");
      }
    };
    // Guests can fill in the form, so a slow or failed account check must never hide it.
    fetch("/api/auth/me", { signal: AbortSignal.timeout(ACCOUNT_CHECK_TIMEOUT_MS) })
      .then((res) => res.json())
      .catch(() => ({ user: null }))
      .then((data) => {
        if (!data.user) {
          applyLink();
          setSignedIn(false);
          setReady(true);
        }
        else if (data.user.role !== "customer") setError(t("switchToCustomer"));
        else {
          if (typeof data.user.region === "string" && isActiveRegion(data.user.region)) {
            setAccountRegion(data.user.region);
            setRegion(data.user.region);
            setCountry(countryForRegion(data.user.region) || "Australia");
          }
          applyLink();
          setSignedIn(true);
          setDemo(Boolean(data.user.isDemo));
          setDeliveryPhone(data.user.phone || "");
          setDeliveryEmail(data.user.email || "");
          setDeliveryChannel(
            data.user.leadDeliveryChannel === "sms" || data.user.leadDeliveryChannel === "both"
              ? data.user.leadDeliveryChannel
              : "email",
          );
          setReady(true);
          fetch("/api/credits")
            .then((res) => res.json())
            .then((credits) => {
              if (typeof credits.balance === "number") setCreditBalance(credits.balance);
              setPaidPack(Boolean(credits.paidPack));
            })
            .catch(() => undefined);
        }
      });
  }, [router, pathname, intent, t, params, requestedRegion, requestedTrade, requestedSpecialty]);

  useEffect(() => {
    if (!ready) return;
    const raw = sessionStorage.getItem("ut_job_draft");
    if (!raw) return;
    try {
      const parsed = JSON.parse(raw) as JobDraft;
      setDraft(parsed);
      if (parsed?.description) setDescription(parsed.description);
      // What the customer typed wins over the link they arrived on. A secretary draft does not.
      const typed = parsed.typedByCustomer === true;
      if (parsed.region && (typed || !isActiveRegion(requestedRegion))) {
        setRegion(parsed.region);
        setCountry(parsed.country || countryForRegion(parsed.region) || "Australia");
      } else if (parsed.country) {
        setCountry(parsed.country);
      }
      if (parsed.title) setJobTitle(parsed.title);
      if (parsed.trade && (typed || (!isTradeSlug(requestedTrade) && !requestedSpecialty))) setTrade(parsed.trade);
      if (typed) {
        setBudgetMax(parsed.budgetMax || "");
        setPropertyKind(parsed.propertyKind === "commercial" ? "commercial" : "residential");
        setPaymentSchedule(parsed.paymentSchedule === "stages" ? "stages" : "full");
        setAllowMoreQuotes(parsed.allowMoreQuotes === true);
        if (LISTING_KINDS.includes(parsed.listingKind as ListingKind)) setListingKind(parsed.listingKind as ListingKind);
        setSpecialtySlug(parsed.specialty || "");
        if (parsed.deliveryChannel === "email" || parsed.deliveryChannel === "sms" || parsed.deliveryChannel === "both") {
          setDeliveryChannel(parsed.deliveryChannel);
        }
        if (parsed.deliveryPhone) setDeliveryPhone(parsed.deliveryPhone);
      } else if (parsed.budgetMax) {
        // An assistant draft can still suggest a budget for the customer to check.
        setBudgetMax(String(parsed.budgetMax));
      } else if (parsed.budget && parsed.budget !== "Not provided") {
        const amount = parsed.budget.replace(/[^\d.]/g, "");
        if (amount) setBudgetMax(amount);
      }
      if (Array.isArray(parsed.quoteInclude) && parsed.quoteInclude.length) {
        setQuoteInclude(QUOTE_INCLUDE_KEYS.filter((key) => parsed.quoteInclude?.includes(key)));
      }
    } catch {
      sessionStorage.removeItem("ut_job_draft");
    }
    loadJobPhotoDraft()
      .then((files) => {
        if (files.length) setJobPhotos(files);
      })
      .catch(() => undefined);
  }, [ready, requestedRegion, requestedTrade, requestedSpecialty]);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    // A second click while the first is still sending must not post the job twice.
    if (submitting.current) return;
    setError("");
    setNeedsCredits(false);
    const form = new FormData(event.currentTarget);
    if (!privacyAcceptedFromForm(form)) {
      setError(t("privacyConsentRequired"));
      return;
    }
    submitting.current = true;
    setBusy(true);
    let leaving = false;
    try {
      leaving = await sendJob(form);
    } catch {
      setError("Could not reach the site. Check your connection and try again.");
    } finally {
      if (!leaving) {
        submitting.current = false;
        setBusy(false);
      }
    }
  }

  /** Returns true when the customer is being sent to another page. */
  async function sendJob(form: FormData): Promise<boolean> {
    const me = await fetch("/api/auth/me").then((response) => response.json());
    if (!me.user) {
      try {
        sessionStorage.setItem(
          "ut_job_draft",
          JSON.stringify({
            title: form.get("title"),
            trade: form.get("trade"),
            suburb: form.get("suburb"),
            region: form.get("region"),
            country: form.get("country"),
            workMode: form.get("workMode"),
            description: form.get("description"),
            urgency: form.get("urgency"),
            quoteInclude,
            typedByCustomer: true,
            budgetMin: form.get("budgetMin"),
            budgetMax: form.get("budgetMax"),
            propertyKind: form.get("propertyKind"),
            paymentSchedule: form.get("paymentSchedule"),
            listingKind: resolvedKind,
            specialty: specialtySlug,
            allowMoreQuotes: form.get("allowMoreQuotes") === "on",
            maxQuotes: form.get("maxQuotes"),
            deliveryChannel,
            deliveryPhone,
          }),
        );
      } catch {
        // Ignore private-mode storage failures.
      }
      if (jobPhotos.length) {
        try {
          await saveJobPhotoDraft(jobPhotos);
        } catch {
          setError(t("jobPhotosHelp"));
          return false;
        }
      }
      const query = params.toString();
      const postPath = pathname === "/post-job" ? "/post-job" : "/jobs/new";
      const next = query ? `${postPath}?${query}` : postPath;
      router.push(`/register?next=${encodeURIComponent(next)}`);
      return true;
    }
    const job = {
      title: form.get("title"),
      trade: form.get("trade"),
      suburb: form.get("suburb"),
      region: form.get("region"),
      country: form.get("country"),
      timezone: form.get("timezone"),
      workMode: form.get("workMode"),
      description: form.get("description"),
      budgetMin: form.get("budgetMin"),
      budgetMax: form.get("budgetMax"),
      urgency: form.get("urgency"),
      propertyKind: form.get("propertyKind"),
      paymentSchedule: form.get("paymentSchedule"),
      listingKind: resolvedKind,
      intent,
      allowMoreQuotes: form.get("allowMoreQuotes") === "on",
      maxQuotes: form.get("maxQuotes"),
      privacyAccepted: true,
      quoteInclude,
    };
    // The same job keeps its id, so trying again after a lost reply does not post it twice. Any change makes a new one.
    const contents = JSON.stringify(job);
    const last = submission.current;
    const unchanged =
      last?.contents === contents &&
      last.photos.length === jobPhotos.length &&
      last.photos.every((file, index) => file === jobPhotos[index]);
    const current = unchanged ? last : { contents, photos: jobPhotos, id: crypto.randomUUID?.() };
    submission.current = current;
    const res = await fetch("/api/jobs", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        ...job,
        submissionId: current.id,
        leadDeliveryChannel: deliveryChannel,
        leadDeliveryPhone: deliveryPhone,
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      setError(data.code === "privacy_consent_required" ? t("privacyConsentRequired") : data.error || "Could not post job");
      setNeedsCredits(Boolean(data.buyCreditsUrl));
      return false;
    }
    if (jobPhotos.length) {
      try {
        const uploaded = await uploadJobPhotos(data.job.id, jobPhotos);
        if (uploaded.failed.length) {
          sessionStorage.setItem("ut_photo_upload_failed", uploaded.failed.join(", "));
        }
      } catch {
        try {
          sessionStorage.setItem(
            "ut_photo_upload_failed",
            jobPhotos.map((file) => file.name).join(", "),
          );
        } catch {
          // Ignore private-mode storage failures.
        }
      }
    }
    trackMarketplaceEvent("job_posted");
    sessionStorage.removeItem("ut_job_draft");
    void clearJobPhotoDraft().catch(() => undefined);
    if (data.customerDelivery) {
      try {
        sessionStorage.setItem("ut_delivery_notice", JSON.stringify(data.customerDelivery));
      } catch {
        // Ignore private-mode storage failures.
      }
    }
    router.push(`/jobs/${data.job.id}`);
    return true;
  }

  return (
    <div className="shell py-10 max-w-2xl">
      <h1 className="text-4xl">
        {intent === "quote"
          ? t("requestQuote")
          : intent === "service"
            ? t("signUpService")
            : intent === "contact"
              ? t("requestContact")
              : t("postJobTitle")}
      </h1>
      <p className="muted mt-2 leading-7">{t("postJobLead")}</p>
      {ready && !signedIn ? <p className="notice mt-4">{t("postJobNeedsAccount")}</p> : null}
      {intent === "contact" && ready && !demo && !paidPack ? (
        <p className="notice mt-6">
          {t("contactClosed")}{" "}
          <Link href="/payments?intent=contact" className="font-semibold">
            {t("buyCreditPack")}
          </Link>
        </p>
      ) : null}
      {ready && !demo && (creditBalance ?? 0) < creditsRequired ? (
        <p className="notice mt-6">
          {t(creditsRequired === 1 ? "liveRequestNeeds" : "liveRequestNeedsPlural", {
            credits: creditsRequired,
            balance: creditBalance ?? 0,
          })}{" "}
          <Link href="/payments" className="font-semibold">
            {t("buyCredits")}
          </Link>{" "}
          before you submit.
        </p>
      ) : null}
      {!ready && !error ? <p className="mt-6 muted">{t("checkingAccount")}</p> : null}
      {error ? (
        <p className="notice mt-6">
          {error}{" "}
          {needsCredits ? (
            <Link href="/payments" className="font-semibold">
              {t("buyCredits")}
            </Link>
          ) : null}
        </p>
      ) : null}
      {ready ? (
        <form key={`${draft ? "draft" : "blank"}-${accountRegion}`} onSubmit={onSubmit} className="card p-6 mt-6 grid gap-4">
          {draft && !draft.typedByCustomer ? (
            <p className="notice">{t("secretaryDraftNotice")}</p>
          ) : null}
          <label className="field">
            <span>{t("title")}</span>
            <input
              className="input"
              name="title"
              required
              maxLength={120}
              value={jobTitle}
              onChange={(event) => setJobTitle(event.target.value)}
            />
          </label>
          <label className="field">
            <span>{t("category")}</span>
            <select
              className="input"
              name="trade"
              required
              value={trade}
              onChange={(event) => {
                setTrade(event.target.value);
                setSpecialtySlug("");
              }}
            >
              {draft && !draft.trade ? <option value="">{t("confirmCategory")}</option> : null}
              <CategoryOptions />
            </select>
          </label>
          {specialtySlug ? <input type="hidden" name="specialty" value={specialtySlug} /> : null}
          <input type="hidden" name="listingKind" value={resolvedKind} />
          <p className="muted text-sm">
            {demo ? t("demoJobsFree") : FREE_LISTING_COPY[locale].post}
            {intent === "contact" && !demo ? (
              <>
                {" "}
                {FREE_LISTING_COPY[locale].contact}{" "}
                <Link href="/payments">{t("buyCredits")}</Link>
              </>
            ) : null}
          </p>
          <label className="field">
            <span>{t("suburbSite")}</span>
            <input className="input" name="suburb" required defaultValue={draft?.suburb ?? ""} />
          </label>
          <LocationFields
            compact
            defaultCountry={draft?.country || countryForRegion(draft?.region || accountRegion) || "Australia"}
            defaultRegion={draft?.region || accountRegion}
            defaultWorkMode={draft?.workMode || "onsite"}
            onRegionChange={(nextRegion, nextCountry) => {
              setRegion(nextRegion);
              setCountry(nextCountry);
            }}
          />
          <label className="field">
            <span>{t("description")}</span>
            <textarea
              className="input min-h-32"
              name="description"
              required
              minLength={20}
              value={description}
              onChange={(event) => setDescription(event.target.value)}
            />
            <VoiceDictateButton
              label="Dictate the job description"
              onText={(text) => setDescription((current) => (current ? `${current} ${text}` : text))}
            />
            <span className="muted text-sm">{t("jobDescriptionMin")}</span>
          </label>
          <JobPhotoAttach files={jobPhotos} onChange={setJobPhotos} />
          <label className="field">
            <span>{t("urgency")}</span>
            <select className="input" name="urgency" defaultValue={draft?.urgency || "flexible"}>
              {URGENCY.map((item) => (
                <option key={item.value} value={item.value}>
                  {urgencyLabel(item.value, t)}
                </option>
              ))}
            </select>
          </label>
          <fieldset className="grid gap-2">
            <legend className="label">{t("quoteIncludeLegend")}</legend>
            <p className="muted text-sm leading-6">{t("quoteIncludeHelp")}</p>
            {QUOTE_INCLUDE_KEYS.map((key) => (
              <label key={key} className="flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  checked={quoteInclude.includes(key)}
                  onChange={(event) => {
                    setQuoteInclude((current) =>
                      event.target.checked ? [...new Set([...current, key])] : current.filter((item) => item !== key),
                    );
                  }}
                />
                {quoteIncludeLabel(key, t)}
              </label>
            ))}
          </fieldset>
          <p className="text-sm">
            <Link href="/how-it-works">{t("howItWorksTitle")}</Link>
            {" · "}
            <Link href="/verification">{t("verificationPageTitle")}</Link>
          </p>
          <details className="card p-3">
            <summary className="tap-target cursor-pointer font-semibold">{t("jobMoreOptions")}</summary>
            <div className="mt-3 grid gap-4">
          <SpecialtyPicker
            specialtySlug={specialtySlug}
            onSelect={(specialty) => {
              setSpecialtySlug(specialty.slug);
              setTrade(specialty.parentCategory);
              setJobTitle((current) => current || specialty.name);
            }}
            onClear={() => setSpecialtySlug("")}
          />
          <label className="field">
            <span>{t("listingType")}</span>
            <select
              className="input"
              name="listingKindVisible"
              value={resolvedKind}
              onChange={(event) => setListingKind(event.target.value as ListingKind)}
            >
              <option value="job">{t("listingJob")}</option>
              <option value="service">{t("listingService")}</option>
              <option value="training">{t("listingTraining")}</option>
              <option value="tender">{t("listingTender")}</option>
            </select>
          </label>
          <fieldset className="grid gap-2">
            <legend className="label">{t("jobType")}</legend>
            <label className="flex items-center gap-2 text-sm">
              <input
                type="radio"
                name="propertyKind"
                value="residential"
                checked={propertyKind === "residential"}
                onChange={() => setPropertyKind("residential")}
              />
              {t("residentialJob")}
            </label>
            <label className="flex items-center gap-2 text-sm">
              <input
                type="radio"
                name="propertyKind"
                value="commercial"
                checked={propertyKind === "commercial"}
                onChange={() => setPropertyKind("commercial")}
              />
              {t("commercialJob")}
            </label>
            <p className="muted text-sm leading-6">
              {t("hbcfNote")}
            </p>
          </fieldset>
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="field">
              <span>{t("budgetMin", { currency })}</span>
              <input
                className="input"
                name="budgetMin"
                type="number"
                min={0}
                defaultValue={draft?.budgetMin ?? ""}
                onChange={(event) => {
                  if (jobPrefersStagePayments(budgetMax ? Number(budgetMax) : null, event.target.value ? Number(event.target.value) : null)) {
                    setPaymentSchedule("stages");
                  }
                }}
              />
            </label>
            <label className="field">
              <span>{t("budgetMax", { currency })}</span>
              <input
                className="input"
                name="budgetMax"
                type="number"
                min={0}
                value={budgetMax}
                onChange={(event) => {
                  const next = event.target.value;
                  setBudgetMax(next);
                  if (jobPrefersStagePayments(next ? Number(next) : null)) setPaymentSchedule("stages");
                }}
              />
            </label>
          </div>
          <fieldset className="grid gap-2">
            <legend className="label">{t("payment")}</legend>
            <label className="flex items-center gap-2 text-sm">
              <input
                type="radio"
                name="paymentSchedule"
                value="full"
                checked={paymentSchedule === "full"}
                onChange={() => setPaymentSchedule("full")}
              />
              {t("onePayment")}
            </label>
            <label className="flex items-center gap-2 text-sm">
              <input
                type="radio"
                name="paymentSchedule"
                value="stages"
                checked={paymentSchedule === "stages"}
                onChange={() => setPaymentSchedule("stages")}
              />
              {t("stagePayments")}
            </label>
            <p className="muted text-sm leading-6">
              {t("stagePaymentsNote")}
            </p>
          </fieldset>
          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              name="allowMoreQuotes"
              checked={allowMoreQuotes}
              onChange={(event) => setAllowMoreQuotes(event.target.checked)}
            />
            {t("moreThan3Quotes")}
          </label>
          {allowMoreQuotes ? (
            <label className="field">
              <span>{t("maximumQuotes")}</span>
              <input className="input" name="maxQuotes" type="number" min={4} max={10} defaultValue={draft?.allowMoreQuotes ? draft.maxQuotes || 5 : 5} />
            </label>
          ) : (
            <input type="hidden" name="maxQuotes" value="3" />
          )}
          <p className="muted text-sm leading-6">
            {t("quoteLimitNote")}
          </p>
          {contractRule.requirement === "required" ? (
            <p className="notice text-sm leading-6">
              {contractRule.summary}{" "}
              {contractRule.jurisdiction === "New South Wales" ? null : (
                <>
                  {t("onsiteContractNote")}{" "}
                </>
              )}
              <Link href="/building-contracts">{t("footerContracts")}</Link>
            </p>
          ) : null}
          {jobNeedsHbcf(trade, null, budgetMax ? Number(budgetMax) : null, null, { country, region, propertyKind }) ? (
            <p className="notice text-sm leading-6">
              Australian residential building jobs over $20,000 need Home Building Compensation Fund cover. Check that
              the provider lists the HBCF provider, and the HBCF policy number for this job, before work starts.
            </p>
          ) : null}
          <LeadDeliveryFields
            channel={deliveryChannel}
            onChannelChange={setDeliveryChannel}
            email={deliveryEmail}
            phone={deliveryPhone}
            onPhoneChange={setDeliveryPhone}
            variant="customer"
          />
            </div>
          </details>
          <PrivacyConsentField id="jobPrivacyAccepted" />
          <button className="btn btn-primary" type="submit" disabled={busy || (intent === "contact" && !demo && !paidPack)}>
            {intent === "quote"
              ? t("sendQuoteRequest")
              : intent === "service"
                ? t("signUpThisService")
                : intent === "contact"
                  ? t("sendContactRequest")
                  : t("publishJobRequest")}
          </button>
        </form>
      ) : null}
    </div>
  );
}

function quoteIncludeLabel(
  key: QuoteIncludeKey,
  t: (key: "quoteIncludeAvailability" | "quoteIncludePrice" | "quoteIncludeFees" | "quoteIncludeLicence" | "quoteIncludeTimeframe") => string,
) {
  switch (key) {
    case "availability":
      return t("quoteIncludeAvailability");
    case "price":
      return t("quoteIncludePrice");
    case "fees":
      return t("quoteIncludeFees");
    case "licence_insurance":
      return t("quoteIncludeLicence");
    case "timeframe":
      return t("quoteIncludeTimeframe");
    default: {
      const exhaustive: never = key;
      return exhaustive;
    }
  }
}

function urgencyLabel(
  value: (typeof URGENCY)[number]["value"],
  t: (key: "urgencyFlexible" | "urgencyWeek" | "urgencyUrgent") => string,
) {
  switch (value) {
    case "flexible":
      return t("urgencyFlexible");
    case "this_week":
      return t("urgencyWeek");
    case "urgent":
      return t("urgencyUrgent");
    default: {
      const exhaustive: never = value;
      return exhaustive;
    }
  }
}

export default function NewJobPage() {
  return (
    <Suspense>
      <NewJobForm />
    </Suspense>
  );
}
