"use client";

import Link from "next/link";
import { FormEvent, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { FreeLeadBadge, SampleBadge, StatusBadge, VerificationBadge } from "@/components/Badges";
import { useI18n } from "@/components/I18nProvider";
import { LeadDeliveryFields } from "@/components/LeadDeliveryFields";
import type { LeadDeliveryChannel } from "@/lib/lead-delivery";
import { URGENCY, currencyForRegion, isActiveRegion, tradeName } from "@/lib/constants";
import { jobCanBeClosed, jobCanBeEdited } from "@/lib/job-owner";
import { buildingContractForJob } from "@/lib/building-contracts";
import { FINANCE_REFERRAL_NOTICE, INSURANCE_REFERRAL_NOTICE, REFERRAL_COMMISSION_NOTICE } from "@/lib/referrals";
import { jobNeedsHbcf } from "@/lib/credentials";
import { quoteNeedsStagePayments } from "@/lib/quote-documents";
import { formatDateTime, moneyForRegion, moneyRange, stars } from "@/lib/format";
import { customerFirstName } from "@/lib/customer-name";
import { formatQuoteDate, QUOTE_INCLUDE_LABELS, quoteIncludeFromJob } from "@/lib/quote-include";
import type { Job, JobDocument, Message, Quote, Review, TradieProfile } from "@/lib/types";
import type { JobReviewState } from "@/lib/review-types";
import { GetMoreQuotesButton } from "@/components/GetMoreQuotesButton";
import { JobPhotoGalleryPrivate } from "@/components/JobPhotoGalleryPrivate";
import { trackMarketplaceEvent } from "@/lib/analytics";

type Me = { id: string; role: string; name: string; email?: string; phone?: string | null; isDemo?: boolean; leadDeliveryChannel?: LeadDeliveryChannel };
type Payment = { status: string; amount_cents: number; currency: string; payout_status: string };

export function JobWorkspace({ jobId }: { jobId: string }) {
  const { t } = useI18n();
  const [me, setMe] = useState<Me | null>(null);
  const [operator, setOperator] = useState(false);
  const [job, setJob] = useState<Job | null>(null);
  const [quotes, setQuotes] = useState<Quote[]>([]);
  const [documents, setDocuments] = useState<JobDocument[]>([]);
  const [quoteFormMode, setQuoteFormMode] = useState<"standard" | "own">("standard");
  const [review, setReview] = useState<Review | null>(null);
  const [reviewState, setReviewState] = useState<JobReviewState | null>(null);
  const [profile, setProfile] = useState<TradieProfile | null>(null);
  const [threadId, setThreadId] = useState<string>("");
  const [messages, setMessages] = useState<Message[]>([]);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const sending = useRef(false);
  const [busy, setBusy] = useState(false);
  const [payment, setPayment] = useState<Payment | null>(null);
  const [creditBalance, setCreditBalance] = useState<number | null>(null);
  const [unlockCredits, setUnlockCredits] = useState(0);
  const [advertising, setAdvertising] = useState(false);
  const [listingModel, setListingModel] = useState<"trade" | "directory">("trade");
  const [leadUnlocked, setLeadUnlocked] = useState(false);
  const [contactUnlocked, setContactUnlocked] = useState(false);
  const [quoteLimitCopy, setQuoteLimitCopy] = useState("");
  const [customerQuoteLimitCopy, setCustomerQuoteLimitCopy] = useState("");
  const [canRequestMoreQuotes, setCanRequestMoreQuotes] = useState(false);
  const [deliveryChannel, setDeliveryChannel] = useState<LeadDeliveryChannel>("email");
  const [deliveryPhone, setDeliveryPhone] = useState("");
  const [saveDeliveryDefault, setSaveDeliveryDefault] = useState(true);
  const [confirmClose, setConfirmClose] = useState(false);
  const [editing, setEditing] = useState(false);

  const load = useCallback(async () => {
    const meRes = await fetch("/api/auth/me", { cache: "no-store" });
    const meData = await meRes.json();
    if (!meData.user && !meData.operator) {
      setError(t("formSignIn"));
      return;
    }
    setMe(meData.user);
    setOperator(Boolean(meData.operator));
    const res = await fetch(`/api/jobs/${jobId}`, { cache: "no-store" });
    const data = await res.json();
    if (!res.ok) {
      setError(data.error || "Could not load job");
      return;
    }
    setJob(data.job);
    setQuotes(data.quotes || []);
    setDocuments(data.documents || []);
    setReview(data.review);
    setReviewState(data.reviewState ?? null);
    setProfile(data.profile);
    if (data.profile?.quote_form_mode === "own") setQuoteFormMode("own");
    setPayment(data.payment || null);
    setCreditBalance(typeof data.creditBalance === "number" ? data.creditBalance : null);
    setUnlockCredits(typeof data.unlockCredits === "number" ? data.unlockCredits : 0);
    setAdvertising(Boolean(data.advertising));
    setListingModel(data.listingModel === "directory" ? "directory" : "trade");
    setLeadUnlocked(Boolean(data.leadUnlocked));
    setContactUnlocked(Boolean(data.contactUnlocked));
    setQuoteLimitCopy(typeof data.quoteLimitCopy === "string" ? data.quoteLimitCopy : "");
    setCustomerQuoteLimitCopy(typeof data.customerQuoteLimitCopy === "string" ? data.customerQuoteLimitCopy : "");
    setCanRequestMoreQuotes(Boolean(data.canRequestMoreQuotes));
    const savedChannel =
      data.profile?.lead_delivery_channel === "sms" || data.profile?.lead_delivery_channel === "both"
        ? data.profile.lead_delivery_channel
        : meData.user?.leadDeliveryChannel === "sms" || meData.user?.leadDeliveryChannel === "both"
          ? meData.user.leadDeliveryChannel
          : "email";
    setDeliveryChannel(savedChannel);
    setDeliveryPhone(meData.user?.phone || "");
    const firstThread = data.quotes?.[0]?.tradie_user_id || (meData.user?.role === "tradie" ? meData.user.id : "");
    setThreadId((current) => current || firstThread || "");
  }, [jobId, t]);

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    try {
      const failedPhotos = sessionStorage.getItem("ut_photo_upload_failed");
      if (failedPhotos) {
        sessionStorage.removeItem("ut_photo_upload_failed");
        setError(`${t("jobPhotosUploadFailed")} ${failedPhotos}`);
      }
    } catch {
      sessionStorage.removeItem("ut_photo_upload_failed");
    }
  }, [t]);

  useEffect(() => {
    try {
      const raw = sessionStorage.getItem("ut_delivery_notice");
      if (!raw) return;
      sessionStorage.removeItem("ut_delivery_notice");
      const parsed = JSON.parse(raw) as { channel?: string; deliveries?: Array<{ channel: string; status: string }> };
      const channelLabel =
        parsed.channel === "sms" ? t("leadDeliverySms") : parsed.channel === "both" ? t("leadDeliveryBoth") : t("leadDeliveryEmail");
      const queued = parsed.deliveries?.some((item) => item.status === "queued_provider_not_configured");
      const sent = parsed.deliveries?.some((item) => item.status === "sent");
      const failed = parsed.deliveries?.some((item) => item.status === "failed");
      if (sent) setNotice(t("customerDeliveryStatusSent", { channel: channelLabel }));
      else if (queued) setNotice(t("customerDeliveryStatusQueued", { channel: channelLabel }));
      else if (failed) setNotice(t("customerDeliveryStatusFailed", { channel: channelLabel }));
    } catch {
      sessionStorage.removeItem("ut_delivery_notice");
    }
  }, [t]);

  useEffect(() => {
    if (!threadId || !job) return;
    fetch(`/api/jobs/${job.id}/messages?tradieUserId=${threadId}`)
      .then((res) => res.json())
      .then((data) => setMessages(data.messages || []));
  }, [threadId, job]);

  const myQuote = useMemo(
    () => quotes.find((quote) => quote.tradie_id === profile?.id),
    [quotes, profile],
  );

  /** Runs one action at a time, so a double click cannot send it twice, and reports a lost connection. */
  async function runOnce(action: () => Promise<void>) {
    if (sending.current) return;
    sending.current = true;
    setBusy(true);
    try {
      await action();
    } catch {
      setError("The connection dropped, so this may or may not have gone through. Refresh the page and check before you try again.");
    } finally {
      sending.current = false;
      setBusy(false);
    }
  }

  async function acceptQuote(quoteId: string) {
    const res = await fetch(`/api/jobs/${jobId}/accept`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ quoteId }),
    });
    const data = await res.json();
    if (!res.ok) setError(data.error || "Could not accept quote");
    else {
      trackMarketplaceEvent("quote_accepted");
      setNotice("Connection accepted. Settle scope, invoicing, and payment directly with the provider.");
      await load();
    }
  }

  async function updateStatus(status: string) {
    const res = await fetch(`/api/jobs/${jobId}`, {
      method: "PATCH",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ status }),
    });
    const data = await res.json();
    if (!res.ok) setError(data.error || "Could not update status");
    else {
      if (status === "Completed") trackMarketplaceEvent("job_completed");
      await load();
    }
  }

  async function closeJob() {
    const res = await fetch(`/api/jobs/${jobId}`, {
      method: "PATCH",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ action: "close" }),
    });
    const data = await res.json();
    if (!res.ok) setError(data.error || "Could not close this job");
    else {
      setConfirmClose(false);
      setEditing(false);
      setCanRequestMoreQuotes(false);
      setJob((current) =>
        current
          ? { ...current, ...(data.job ?? {}), status: data.job?.status ?? "Cancelled" }
          : current,
      );
      setNotice("This job is closed. Providers will no longer see it as an open lead.");
      await load();
      setJob((current) => (current ? { ...current, status: "Cancelled" } : current));
      setCanRequestMoreQuotes(false);
    }
  }

  async function saveEdit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const res = await fetch(`/api/jobs/${jobId}`, {
      method: "PATCH",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        action: "edit",
        title: form.get("title"),
        description: form.get("description"),
        budgetMin: form.get("budgetMin"),
        budgetMax: form.get("budgetMax"),
        urgency: form.get("urgency"),
      }),
    });
    const data = await res.json();
    if (!res.ok) setError(data.error || "Could not save this job");
    else {
      setEditing(false);
      setNotice("Job details updated.");
      await load();
    }
  }

  async function updateCompletion(action: "request_completion" | "confirm_completion" | "dispute_completion") {
    const res = await fetch(`/api/jobs/${jobId}`, {
      method: "PATCH",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ action }),
    });
    const data = await res.json();
    if (!res.ok) setError(data.error || "Could not update completion");
    else {
      if (action === "confirm_completion") trackMarketplaceEvent("job_completed");
      await load();
    }
  }

  async function sendMessage(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formEl = event.currentTarget;
    const form = new FormData(formEl);
    const res = await fetch(`/api/jobs/${jobId}/messages`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ body: form.get("body"), tradieUserId: threadId }),
    });
    const data = await res.json();
    if (!res.ok) setError(data.error || "Could not send message");
    else {
      formEl.reset();
      const refreshed = await fetch(`/api/jobs/${jobId}/messages?tradieUserId=${threadId}`);
      const payload = await refreshed.json();
      setMessages(payload.messages || []);
    }
  }

  async function submitQuote(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    const form = new FormData(event.currentTarget);
    const res = await fetch(`/api/jobs/${jobId}/quotes`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        price: form.get("price"),
        timeframe: form.get("timeframe"),
        availableOn: form.get("availableOn"),
        extraFees: form.get("extraFees"),
        extraFeesNote: form.get("extraFeesNote"),
        licenceInsuranceNote: form.get("licenceInsuranceNote"),
        scopeNotes: form.get("scopeNotes"),
        lineItems: [
          { label: form.get("item1"), amount: form.get("amount1") },
          { label: form.get("item2"), amount: form.get("amount2") },
          { label: form.get("item3"), amount: form.get("amount3") },
          { label: form.get("item4"), amount: form.get("amount4") },
        ],
        formMode: form.get("formMode"),
        ownFormUrl: form.get("ownFormUrl"),
        stagePayments: [
          { label: form.get("stage1"), amount: form.get("stageAmount1"), due: form.get("stageDue1") },
          { label: form.get("stage2"), amount: form.get("stageAmount2"), due: form.get("stageDue2") },
          { label: form.get("stage3"), amount: form.get("stageAmount3"), due: form.get("stageDue3") },
        ],
        hbcfPolicy: form.get("hbcfPolicy"),
        leadDeliveryChannel: deliveryChannel,
        leadDeliveryPhone: deliveryPhone,
        saveLeadDeliveryDefault: saveDeliveryDefault,
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      setError(data.error || "Could not submit quote");
      if (data.buyCreditsUrl) setNotice("Buy credits, then submit the quote again.");
    } else {
      setError("");
      setNotice(
        data.leadDeliverySummary ||
          "Quote submitted. Job settlement stays between you and the customer. Lead details are shown on this page.",
      );
      await load();
    }
  }

  async function submitReview(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const res = await fetch(`/api/jobs/${jobId}/reviews`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ rating: Number(form.get("rating")), comment: form.get("comment") }),
    });
    const data = await res.json();
    if (!res.ok) setError(data.error || "Could not save review");
    else await load();
  }

  if (error && !job) {
    return (
      <div className="shell py-10">
        <p className="notice">{error}</p>
        {me || operator ? (
          <div className="mt-4 flex flex-wrap gap-3">
            <Link href={me?.role === "tradie" ? "/tradie/jobs" : "/dashboard"} className="btn btn-primary">
              {me?.role === "tradie" ? t("browseOpenJobs") : t("navDashboard")}
            </Link>
            <Link href={me?.role === "tradie" ? "/tradie/jobs" : "/dashboard"} className="btn btn-ghost">
              {me?.role === "tradie" ? t("matchingOpenJobs") : t("navDashboard")}
            </Link>
          </div>
        ) : (
          <Link href="/login" className="btn btn-primary mt-4">
            {t("formSignIn")}
          </Link>
        )}
      </div>
    );
  }
  if (!job || (!me && !operator)) return <div className="shell py-10 muted">{t("loadingRecords")}</div>;

  const isCustomer = me?.role === "customer" && job.customer_id === me.id;
  const isTradie = me?.role === "tradie";
  const currency = currencyForRegion(job.region);
  const heldMarket = !isActiveRegion(job.region);
  const sampleBooking = job.is_sample || Boolean(me?.isDemo) || heldMarket;
  const accepted = job.status === "Booked" || job.status === "In Progress" || job.status === "Completed";

  return (
    <div className="shell py-10 grid gap-6">
      <div className="card p-6">
        <div className="flex flex-wrap gap-2">
          <SampleBadge show={job.is_sample} />
          <StatusBadge status={job.status} />
          <FreeLeadBadge show={isTradie && !sampleBooking && unlockCredits === 0} />
        </div>
        {isTradie && !sampleBooking ? (
          <p className="muted mt-2 text-sm">
            {unlockCredits === 0
              ? t("freeLead")
              : `${unlockCredits} credit${unlockCredits === 1 ? "" : "s"} to ${listingModel === "directory" ? "respond" : "unlock this lead"}`}
          </p>
        ) : null}
        <h1 className="text-4xl mt-3">{job.title}</h1>
        {isCustomer && (jobCanBeClosed(job.status) || jobCanBeEdited(job.status, quotes.length)) ? (
          <div className="mt-4 flex flex-wrap gap-2">
            {jobCanBeEdited(job.status, quotes.length) ? (
              <button className="btn btn-ghost" type="button" disabled={busy} onClick={() => setEditing((current) => !current)}>
                {editing ? "Cancel edit" : "Edit job"}
              </button>
            ) : null}
            {jobCanBeClosed(job.status) && !confirmClose ? (
              <button className="btn btn-ghost" type="button" disabled={busy} onClick={() => setConfirmClose(true)}>
                Close job
              </button>
            ) : null}
          </div>
        ) : null}
        {isCustomer && confirmClose && jobCanBeClosed(job.status) ? (
          <div className="notice mt-4">
            <p>Close this job? Providers will stop seeing it as an open lead.</p>
            <div className="mt-3 flex flex-wrap gap-2">
              <button className="btn btn-primary" type="button" disabled={busy} onClick={() => void runOnce(() => closeJob())}>
                Confirm close
              </button>
              <button className="btn btn-ghost" type="button" disabled={busy} onClick={() => setConfirmClose(false)}>
                Keep job open
              </button>
            </div>
          </div>
        ) : null}
        {isCustomer && editing && jobCanBeEdited(job.status, quotes.length) ? (
          <form className="mt-4 grid gap-3" onSubmit={(event) => void runOnce(() => saveEdit(event))}>
            <label className="field">
              <span>Title</span>
              <input className="input" name="title" defaultValue={job.title} required maxLength={120} />
            </label>
            <label className="field">
              <span>Description</span>
              <textarea className="input" name="description" defaultValue={job.description} required minLength={20} rows={5} />
            </label>
            <label className="field">
              <span>Timing</span>
              <select className="input" name="urgency" defaultValue={job.urgency}>
                {URGENCY.map((item) => (
                  <option key={item.value} value={item.value}>
                    {item.label}
                  </option>
                ))}
              </select>
            </label>
            <div className="grid gap-3 sm:grid-cols-2">
              <label className="field">
                <span>Budget min ({currency})</span>
                <input className="input" name="budgetMin" type="number" min={0} defaultValue={job.budget_min ?? ""} />
              </label>
              <label className="field">
                <span>Budget max ({currency})</span>
                <input className="input" name="budgetMax" type="number" min={0} defaultValue={job.budget_max ?? ""} />
              </label>
            </div>
            <button className="btn btn-primary" type="submit" disabled={busy}>
              Save changes
            </button>
          </form>
        ) : null}
        {job.status === "Cancelled" ? (
          <p className="notice mt-4">This job is closed. It is no longer listed for providers.</p>
        ) : null}
        <dl className="mt-4 grid gap-2 text-sm">
          <div>
            <dt className="font-semibold">{t("jobDetailNeed")}</dt>
            <dd className="muted">
              {tradeName(job.trade_slug)}
              {job.property_kind === "commercial" ? ` · ${t("commercialJob")}` : ` · ${t("residentialJob")}`}
              {job.payment_schedule === "stages" ? ` · ${t("stagePayments")}` : ` · ${t("onePayment")}`}
            </dd>
          </div>
          <div>
            <dt className="font-semibold">{t("jobDetailWhere")}</dt>
            <dd className="muted">
              {job.suburb}, {job.region}
              {job.country ? `, ${job.country}` : ""}
              {job.work_mode && job.work_mode !== "onsite" ? ` · ${job.work_mode.replace("_", " ")}` : ""}
            </dd>
          </div>
          <div>
            <dt className="font-semibold">{t("jobDetailWhen")}</dt>
            <dd className="muted">
              {job.urgency === "urgent" ? "Urgent" : job.urgency === "this_week" ? "This week" : "Flexible timing"}
              {job.timezone ? ` · ${job.timezone}` : ""}
            </dd>
          </div>
          {isTradie ? (
            <div>
              <dt className="font-semibold">{t("jobCustomerFirstName")}</dt>
              <dd className="muted">{customerFirstName(job.customer_name)}</dd>
            </div>
          ) : null}
        </dl>
        <p className="mt-4 leading-7">{job.description}</p>
        <p className="mt-3 font-medium">{moneyRange(job.budget_min, job.budget_max, job.region)}</p>
        <div className="notice mt-4 text-sm leading-6">
          <p className="font-semibold">{t("quoteIncludeLegend")}</p>
          <ul className="mt-2 grid gap-1">
            {quoteIncludeFromJob(job.quote_include).map((key) => (
              <li key={key}>{QUOTE_INCLUDE_LABELS[key]}</li>
            ))}
          </ul>
        </div>
        {(() => {
          const rule = buildingContractForJob({
            trade: job.trade_slug,
            budgetMin: job.budget_min ? Number(job.budget_min) : null,
            budgetMax: job.budget_max ? Number(job.budget_max) : null,
            country: job.country,
            region: job.region,
            propertyKind: job.property_kind,
          });
          if (rule.requirement !== "required") return null;
          return (
            <p className="notice mt-4 text-sm leading-6">
              {rule.summary}{" "}
              {rule.jurisdiction === "New South Wales" ? null : (
                <>The on-site contract follows the Fair Trading home building contract. </>
              )}
              After the quote is accepted, the provider can issue the contract on this job.{" "}
              <Link href="/building-contracts">{t("footerContracts")}</Link>
            </p>
          );
        })()}
        <p className="notice mt-4 text-sm leading-6">
          Chat, quotes, the Fair Trading home building contract, invoices, and stage payments are all done on this job
          page.
        </p>
        {isCustomer && customerQuoteLimitCopy ? <p className="notice mt-4">{customerQuoteLimitCopy}</p> : null}
        {isCustomer && canRequestMoreQuotes ? (
          <div className="mt-4">
            <GetMoreQuotesButton
              jobId={job.id}
              onUpdated={(payload) => {
                setNotice("This job can receive more quotes.");
                if (payload.customerQuoteLimitCopy) setCustomerQuoteLimitCopy(payload.customerQuoteLimitCopy);
                setJob((current) =>
                  current && payload.job
                    ? {
                        ...current,
                        max_quotes: payload.job.max_quotes ?? current.max_quotes,
                        allow_more_quotes: payload.job.allow_more_quotes ?? current.allow_more_quotes,
                      }
                    : current,
                );
                setCanRequestMoreQuotes(false);
                void load().then(() => {
                  if (payload.customerQuoteLimitCopy) setCustomerQuoteLimitCopy(payload.customerQuoteLimitCopy);
                  setJob((current) =>
                    current && payload.job
                      ? {
                          ...current,
                          max_quotes: payload.job.max_quotes ?? current.max_quotes,
                          allow_more_quotes: payload.job.allow_more_quotes ?? current.allow_more_quotes,
                        }
                      : current,
                  );
                  setCanRequestMoreQuotes(false);
                });
              }}
            />
          </div>
        ) : null}
        {!isCustomer && quoteLimitCopy ? <p className="notice mt-4">{quoteLimitCopy}</p> : null}
        {isCustomer || isTradie ? (
          <div className="mt-4 text-sm leading-6">
            {isTradie ? (
              <p className="mb-2">
                <Link href={`/clients/${job.customer_id}`} className="btn btn-ghost">
                  View client information
                </Link>
              </p>
            ) : null}
            {contactUnlocked ? (
              <>
                <p className="font-semibold">Contact details</p>
                {isCustomer ? (
                  <p className="muted">
                    Open a provider’s information or website from each quote. Phone and email appear after payment.
                  </p>
                ) : (
                  <p>
                    Customer: {job.customer_name || "Client"}
                    {job.customer_phone ? ` · ${job.customer_phone}` : ""}
                    {job.customer_email ? ` · ${job.customer_email}` : ""}
                  </p>
                )}
              </>
            ) : (
              <p className="notice">
                Phone numbers and email addresses unlock after a platform fee, credit, or credit pack is paid.{" "}
                <Link href="/payments">{t("buyCredits")}</Link>
              </p>
            )}
          </div>
        ) : null}
        {heldMarket ? (
          <p className="notice mt-4">
            This job is in a market that is not open for live trading yet.
          </p>
        ) : (
          <p className="notice mt-4">
            Ubertradies does not collect the job payment. After you accept a quote, agree scope, invoicing, and payment
            directly with the provider.
          </p>
        )}
        <ol className="mt-5 flex flex-wrap gap-2 text-sm">
          {["Open", "Quoted", "Booked", "In Progress", "Completed"].map((step) => (
            <li
              key={step}
              className={`badge ${job.status === step ? "badge-ok" : "badge-muted"}`}
            >
              {step}
            </li>
          ))}
        </ol>
        <div className="mt-4 flex flex-wrap gap-2">
          {job.status === "Booked" && (isCustomer || (isTradie && profile && quotes.some((quote) => quote.id === job.booked_quote_id && quote.tradie_id === profile.id))) ? (
            <button className="btn btn-forest" type="button" disabled={busy} onClick={() => void runOnce(() => updateStatus("In Progress"))}>
              Mark in progress
            </button>
          ) : null}
          {job.status === "In Progress" && isTradie && profile && quotes.some((quote) => quote.id === job.booked_quote_id && quote.tradie_id === profile.id) && (!job.completion_requested_at || job.completion_disputed_at) ? (
            <button className="btn btn-forest" type="button" disabled={busy} onClick={() => void runOnce(() => updateCompletion("request_completion"))}>
              Ask customer to confirm completion
            </button>
          ) : null}
          {job.status === "In Progress" && isCustomer && job.completion_requested_at && !job.completion_disputed_at ? (
            <>
              <button className="btn btn-forest" type="button" disabled={busy} onClick={() => void runOnce(() => updateCompletion("confirm_completion"))}>
                Confirm completed
              </button>
              <button className="btn btn-ghost" type="button" disabled={busy} onClick={() => void runOnce(() => updateCompletion("dispute_completion"))}>
                Dispute completion
              </button>
            </>
          ) : null}
          {job.status === "In Progress" && job.completion_requested_at && !job.completion_disputed_at ? (
            <p className="muted text-sm">Waiting for the customer to confirm completion. If there is no dispute, the job can complete after 7 days.</p>
          ) : null}
          {job.status === "In Progress" && job.completion_disputed_at ? (
            <p className="muted text-sm">The customer disputed completion. The provider can ask again after the work is finished.</p>
          ) : null}
        </div>
        {accepted ? (
          <p className="notice mt-4">
            Connection accepted. Work, invoicing, and payment are settled directly between the customer and the provider.
            Ubertradies is not a party to that contract.
          </p>
        ) : null}
        {payment ? (
          <p className="muted mt-3 text-sm">
            A historical platform payment record exists for this job ({payment.status},{" "}
            {(payment.amount_cents / 100).toFixed(2)} {(payment.currency || "aud").toUpperCase()}). New job settlements
            are handled off-platform.
          </p>
        ) : null}
        {notice ? <p className="mt-3 text-sm text-[var(--forest)]">{notice}</p> : null}
        {error ? (
          <p className="mt-3 text-sm text-red-700">
            {error}{" "}
            {notice.includes("Buy credits") ? (
              <Link href="/payments" className="font-semibold">
                Buy credits
              </Link>
            ) : null}
          </p>
        ) : null}
      </div>

      <section>
        <h2 className="text-2xl mb-3">Quotes</h2>
        {quotes.length === 0 ? <p className="muted">{t("noQuotesYet")}</p> : null}
        <div className="grid gap-4 md:grid-cols-2">
          {quotes.map((quote) => (
            <article key={quote.id} className="card p-5">
              <div className="flex flex-wrap gap-2">
                <SampleBadge show={quote.is_sample} />
                {quote.verification_status ? <VerificationBadge status={quote.verification_status} /> : null}
                {quote.lead_pack_priority ? <span className="badge badge-ok">{t("leadPackPriorityBadge")}</span> : null}
                <span className="badge badge-muted">{quote.status}</span>
              </div>
              <h3 className="text-xl mt-3">
                <Link href={`/tradies/${quote.tradie_id}`}>{quote.business_name}</Link>
              </h3>
              <div className="mt-3 flex flex-wrap gap-2">
                <Link href={`/tradies/${quote.tradie_id}`} className="btn btn-ghost">
                  View provider information
                </Link>
                {quote.website_url && quote.website_url.toUpperCase() !== "N/A" ? (
                  <a href={quote.website_url} className="btn btn-ghost" rel="noreferrer" target="_blank">
                    {t("visitWebsite")}
                  </a>
                ) : null}
              </div>
              {contactUnlocked ? (
                <p className="text-sm mt-2">
                  {quote.contact_phone || "Phone not supplied"}
                  {quote.contact_email ? ` · ${quote.contact_email}` : ""}
                </p>
              ) : isTradie && quote.tradie_id === profile?.id ? (
                <p className="muted text-sm mt-2">Phone and email unlock for the client after payment.</p>
              ) : (
                <p className="muted text-sm mt-2">Phone and email unlock after payment.</p>
              )}
              <p className="text-2xl mt-2">{moneyForRegion(quote.price, job.region)}</p>
              <p className="muted text-sm">{quote.timeframe} · {stars(quote.rating_avg || 0)}</p>
              <ul className="mt-2 text-sm grid gap-1">
                {quote.available_on ? (
                  <li>
                    {t("quoteCompareAvailability")}: {formatQuoteDate(quote.available_on) || String(quote.available_on)}
                  </li>
                ) : null}
                {quote.extra_fees != null && quote.extra_fees !== "" ? (
                  <li>
                    {t("quoteCompareFees")}: {moneyForRegion(quote.extra_fees, job.region)}
                    {quote.extra_fees_note ? ` · ${quote.extra_fees_note}` : ""}
                  </li>
                ) : null}
                {quote.licence_insurance_note ? <li>{quote.licence_insurance_note}</li> : null}
              </ul>
              <ul className="mt-3 text-sm grid gap-1">
                <li>
                  {t("formName")}: {quote.legal_name || t("notSupplied")}
                </li>
                <li>ABN: {quote.abn || "Not supplied"}</li>
                <li>
                  Licence: {quote.licence_type || "Not supplied"}
                  {quote.licence_number ? ` · ${quote.licence_number}` : ""}
                </li>
                <li>
                  Public and products liability: {quote.public_liability_insurer || "Not supplied"}
                  {quote.public_liability_policy ? ` · ${quote.public_liability_policy}` : ""}
                </li>
                {quote.hbcf_provider || quote.hbcf_policy ? (
                  <li>
                    HBCF: {quote.hbcf_provider || "Not supplied"}
                    {quote.hbcf_policy ? ` · ${quote.hbcf_policy}` : ""}
                  </li>
                ) : null}
                {quote.registration_body || quote.registration_number ? (
                  <li>
                    Medical registration: {quote.registration_body || "Not supplied"}
                    {quote.registration_profession ? ` · ${quote.registration_profession}` : ""}
                    {quote.registration_number ? ` · ${quote.registration_number}` : ""}
                  </li>
                ) : null}
                {quote.medicare_provider_number ? <li>Medicare provider number: {quote.medicare_provider_number}</li> : null}
                {quote.qualification_name || quote.qualification_number ? (
                  <li>
                    Qualification: {quote.qualification_name || "Not supplied"}
                    {quote.qualification_institution ? ` · ${quote.qualification_institution}` : ""}
                    {quote.qualification_number ? ` · ${quote.qualification_number}` : ""}
                  </li>
                ) : null}
                {quote.ndis_screening_number ? <li>NDIS Worker Screening Check: {quote.ndis_screening_number}</li> : null}
                {quote.wwcc_number ? <li>Working With Children Check: {quote.wwcc_number}</li> : null}
                {quote.police_check_reference ? <li>National Police Check: {quote.police_check_reference}</li> : null}
                {quote.white_card_number ? <li>White card: {quote.white_card_number}</li> : null}
                {quote.arc_licence_number ? <li>ARC licence: {quote.arc_licence_number}</li> : null}
                {quote.practising_certificate_number ? (
                  <li>Practising certificate: {quote.practising_certificate_number}</li>
                ) : null}
                {quote.tpb_registration_number ? <li>TPB registration: {quote.tpb_registration_number}</li> : null}
                {quote.afsl_number ? <li>Insurance or financial services licence: {quote.afsl_number}</li> : null}
                {quote.credit_licence_number ? <li>Credit licence: {quote.credit_licence_number}</li> : null}
                {quote.rto_number ? <li>RTO or training provider number: {quote.rto_number}</li> : null}
                {quote.trainer_credential_name || quote.trainer_credential_number ? (
                  <li>
                    Trainer credential: {quote.trainer_credential_name || "Not supplied"}
                    {quote.trainer_credential_number ? ` · ${quote.trainer_credential_number}` : ""}
                  </li>
                ) : null}
                {quote.training_scope ? <li>Training scope: {quote.training_scope}</li> : null}
                {quote.food_registration_number ? <li>Food registration: {quote.food_registration_number}</li> : null}
                {quote.professional_indemnity_insurer || quote.professional_indemnity_policy ? (
                  <li>
                    Professional indemnity: {quote.professional_indemnity_insurer || "Not supplied"}
                    {quote.professional_indemnity_policy ? ` · ${quote.professional_indemnity_policy}` : ""}
                  </li>
                ) : null}
              </ul>
              {quote.logo_url ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={quote.logo_url} alt="" className="mt-3 h-12 w-auto" />
              ) : null}
              <p className="mt-3 text-sm leading-6">{quote.scope_notes}</p>
              {quote.form_mode === "own" && quote.own_form_url ? (
                <p className="mt-2 text-sm">
                  <a href={quote.own_form_url} rel="noreferrer" target="_blank">
                    Open the provider’s own quote form
                  </a>
                </p>
              ) : null}
              {(quote.stage_payments || []).length > 0 ? (
                <ul className="mt-3 text-sm grid gap-1">
                  {(quote.stage_payments || []).map((stage) => (
                    <li key={`${stage.label}-${stage.amount}`} className="flex justify-between gap-3">
                      <span>
                        {stage.label}
                        {stage.due ? ` · ${stage.due}` : ""}
                      </span>
                      <span>{moneyForRegion(stage.amount, job.region)}</span>
                    </li>
                  ))}
                </ul>
              ) : null}
              <p className="mt-3">
                <Link href={`/jobs/${job.id}/quotes/${quote.id}`} className="btn btn-ghost">
                  Open quote form
                </Link>
              </p>
              <ul className="mt-3 text-sm grid gap-1">
                {(quote.line_items || []).map((item) => (
                  <li key={item.label} className="flex justify-between gap-3">
                    <span>{item.label}</span>
                    <span>{moneyForRegion(item.amount, job.region)}</span>
                  </li>
                ))}
              </ul>
              {isCustomer && quote.status === "submitted" && (job.status === "Open" || job.status === "Quoted") ? (
                <div className="mt-4 grid gap-2">
                  <button className="btn btn-primary" type="button" disabled={busy} onClick={() => void runOnce(() => acceptQuote(quote.id))}>
                    Accept quote and connect
                  </button>
                  <p className="text-sm muted">
                    {sampleBooking
                      ? "Sample and demo bookings are never charged."
                      : "Accepting records the connection. Pay the provider directly. Ubertradies does not collect the quote amount."}
                  </p>
                </div>
              ) : null}
              {quote.tradie_user_id ? (
                <button className="btn btn-ghost mt-3" type="button" onClick={() => setThreadId(quote.tradie_user_id || "")}>
                  Message this tradie
                </button>
              ) : null}
            </article>
          ))}
        </div>
      </section>

      {isTradie && !myQuote && (job.status === "Open" || job.status === "Quoted") ? (
        <form onSubmit={(event) => {
            event.preventDefault();
            void runOnce(() => submitQuote(event));
          }} className="card p-6 grid gap-3">
          <h2 className="text-2xl">{listingModel === "directory" ? "Respond to this enquiry and quote" : "Accept this lead and quote"}</h2>
          <p className="notice text-sm leading-6">
            {quoteLimitCopy || "This job accepts up to 3 quotes unless the client asks for more."}
          </p>
          {sampleBooking ? (
            <p className="muted text-sm">Sample jobs are never charged.</p>
          ) : (
            <p className="muted text-sm">
              {advertising
                ? listingModel === "directory"
                  ? "Business advertising covers unlimited directory enquiries."
                  : "Business advertising covers unlimited quotes and leads on live jobs."
                : unlockCredits === 0
                  ? `This is a Free lead${leadUnlocked ? " and it is already unlocked" : ""}. Balance: ${creditBalance ?? 0}.`
                  : listingModel === "directory"
                    ? `Responding to this live enquiry uses ${unlockCredits} credit${unlockCredits === 1 ? "" : "s"}${
                        leadUnlocked ? " and this enquiry is already unlocked" : ""
                      }. Balance: ${creditBalance ?? 0}.`
                    : `Unlocking this live lead uses ${unlockCredits} credit${unlockCredits === 1 ? "" : "s"}${
                        leadUnlocked ? " and this lead is already unlocked" : ""
                      }. Balance: ${creditBalance ?? 0}.`}{" "}
              <Link href="/payments">
                {listingModel === "directory"
                  ? "Advertise, pay the connection fee, or buy a credit pack"
                  : "Advertise, pay per lead, or buy a credit pack"}
              </Link>{" "}
              if needed. Quote amounts are settled directly with the customer. Ubertradies does not take a commission.
            </p>
          )}
          <fieldset className="grid gap-2">
            <legend className="label">Quote form</legend>
            <label className="flex items-center gap-2 text-sm">
              <input
                type="radio"
                name="formMode"
                value="standard"
                checked={quoteFormMode === "standard"}
                onChange={() => setQuoteFormMode("standard")}
              />
              Standard quote form with logo and business details
            </label>
            <label className="flex items-center gap-2 text-sm">
              <input
                type="radio"
                name="formMode"
                value="own"
                checked={quoteFormMode === "own"}
                onChange={() => setQuoteFormMode("own")}
              />
              My own quote form
            </label>
          </fieldset>
          {quoteFormMode === "own" ? (
            <label className="field">
              <span>Own quote form address</span>
              <input
                className="input"
                name="ownFormUrl"
                type="text"
                inputMode="url"
                defaultValue={profile?.own_quote_form_url || ""}
                placeholder="https://example.com/my-quote.pdf"
              />
            </label>
          ) : (
            <input type="hidden" name="ownFormUrl" value="" />
          )}
          <div className="notice text-sm leading-6">
            <p className="font-semibold">{t("quoteIncludeLegend")}</p>
            <ul className="mt-2 grid gap-1">
              {quoteIncludeFromJob(job.quote_include).map((key) => (
                <li key={key}>{QUOTE_INCLUDE_LABELS[key]}</li>
              ))}
            </ul>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="field">
              <span>Total price ({currency})</span>
              <input className="input" name="price" type="number" min={1} required />
            </label>
            <label className="field">
              <span>Estimated timeframe</span>
              <input className="input" name="timeframe" required placeholder="e.g. 2 days" />
            </label>
            <label className="field">
              <span>{t("quoteAvailableOn")}</span>
              <input
                className="input"
                name="availableOn"
                type="date"
                required={quoteIncludeFromJob(job.quote_include).includes("availability")}
              />
            </label>
            <label className="field">
              <span>
                {t("quoteExtraFees")} ({currency})
              </span>
              <input className="input" name="extraFees" type="number" min={0} placeholder="0" />
            </label>
          </div>
          <label className="field">
            <span>{t("quoteExtraFeesNote")}</span>
            <input className="input" name="extraFeesNote" maxLength={160} placeholder="Call-out, delivery, or pickup" />
          </label>
          <label className="field">
            <span>{t("quoteLicenceNote")}</span>
            <input className="input" name="licenceInsuranceNote" maxLength={200} placeholder="Licence and insurance are on your profile" />
          </label>
          <label className="field">
            <span>Scope notes</span>
            <textarea className="input min-h-24" name="scopeNotes" />
          </label>
          {jobNeedsHbcf(job.trade_slug, null, 20001, null, {
            country: job.country,
            region: job.region,
            propertyKind: job.property_kind,
          }) && !job.is_sample ? (
            <label className="field">
              <span>
                {jobNeedsHbcf(
                  job.trade_slug,
                  job.budget_min ? Number(job.budget_min) : null,
                  job.budget_max ? Number(job.budget_max) : null,
                  null,
                  { country: job.country, region: job.region, propertyKind: job.property_kind },
                )
                  ? "HBCF policy number for this residential job over $20,000"
                  : "HBCF policy number, required if this residential quote is over $20,000"}
              </span>
              <input
                className="input"
                name="hbcfPolicy"
                required={jobNeedsHbcf(
                  job.trade_slug,
                  job.budget_min ? Number(job.budget_min) : null,
                  job.budget_max ? Number(job.budget_max) : null,
                  null,
                  { country: job.country, region: job.region, propertyKind: job.property_kind },
                )}
                defaultValue={profile?.hbcf_policy || ""}
                placeholder="Required for residential jobs over $20,000"
              />
            </label>
          ) : (
            <input type="hidden" name="hbcfPolicy" value={profile?.hbcf_policy || ""} />
          )}
          <div className="grid gap-3 sm:grid-cols-2">
            <input className="input" name="item1" placeholder="Line item 1" />
            <input className="input" name="amount1" type="number" placeholder="Amount" />
            <input className="input" name="item2" placeholder="Line item 2" />
            <input className="input" name="amount2" type="number" placeholder="Amount" />
            <input className="input" name="item3" placeholder="Line item 3" />
            <input className="input" name="amount3" type="number" placeholder="Amount" />
            <input className="input" name="item4" placeholder="Line item 4" />
            <input className="input" name="amount4" type="number" placeholder="Amount" />
          </div>
          <div className="grid gap-3">
            <p className="font-semibold">Stage payments</p>
            <p className="muted text-sm">
              {quoteNeedsStagePayments(job.payment_schedule, job.budget_max ? Number(job.budget_max) : null)
                ? "This job uses stage payments. Add at least two stages, such as a deposit and completion. The full amount does not have to be paid at the front. Stage amounts must add up to the quote price."
                : "Add stage payments if the job is paid in stages rather than one amount. A quote of $20,000 or more needs stage payments."}
            </p>
            <div className="grid gap-3 sm:grid-cols-3">
              <input className="input" name="stage1" placeholder="Deposit" />
              <input className="input" name="stageAmount1" type="number" placeholder="Amount" />
              <input className="input" name="stageDue1" placeholder="Due on acceptance" />
              <input className="input" name="stage2" placeholder="Progress" />
              <input className="input" name="stageAmount2" type="number" placeholder="Amount" />
              <input className="input" name="stageDue2" placeholder="Due at progress" />
              <input className="input" name="stage3" placeholder="Completion" />
              <input className="input" name="stageAmount3" type="number" placeholder="Amount" />
              <input className="input" name="stageDue3" placeholder="Due on completion" />
            </div>
          </div>
          <LeadDeliveryFields
            channel={deliveryChannel}
            onChannelChange={setDeliveryChannel}
            email={me?.email}
            phone={deliveryPhone}
            onPhoneChange={setDeliveryPhone}
            saveDefault={saveDeliveryDefault}
            onSaveDefaultChange={setSaveDeliveryDefault}
            showSaveDefault
          />
          <button className="btn btn-primary" type="submit" disabled={busy}>
            {listingModel === "directory" ? "Respond and send quote" : "Accept lead and send quote"}
          </button>
        </form>
      ) : null}

      {documents.length > 0 || (isTradie && (job.status === "Booked" || job.status === "In Progress" || job.status === "Completed")) ? (
        <section className="card p-6 grid gap-4">
          <h2 className="text-2xl">Contract, stage payments, and invoices</h2>
          {documents.length === 0 ? <p className="muted">No contract, stage payment, or invoice forms yet.</p> : null}
          {documents.map((document) => (
            <article key={document.id} className="border border-[var(--line)] rounded-xl p-4">
              <p className="font-semibold">
                {document.kind === "invoice" ? "Invoice" : document.kind === "contract" ? "Contract" : "Stage payment"} ·{" "}
                {document.document_number}
              </p>
              <p className="muted text-sm">{moneyForRegion(document.amount, job.region)}</p>
              <Link href={`/jobs/${job.id}/documents/${document.id}`} className="btn btn-ghost mt-3">
                Open form
              </Link>
            </article>
          ))}
          {isTradie && (job.status === "Booked" || job.status === "In Progress" || job.status === "Completed") ? (
            <form
              className="grid gap-3"
              onSubmit={(event) => {
                event.preventDefault();
                const form = new FormData(event.currentTarget);
                void runOnce(async () => {
                const res = await fetch(`/api/jobs/${jobId}/documents`, {
                  method: "POST",
                  headers: { "content-type": "application/json" },
                  body: JSON.stringify({
                    kind: form.get("kind"),
                    amount: form.get("amount"),
                    notes: form.get("notes"),
                    stages: [
                      { label: form.get("docStage1"), amount: form.get("docStageAmount1"), due: form.get("docStageDue1") },
                      { label: form.get("docStage2"), amount: form.get("docStageAmount2"), due: form.get("docStageDue2") },
                      { label: form.get("docStage3"), amount: form.get("docStageAmount3"), due: form.get("docStageDue3") },
                    ],
                  }),
                });
                const data = await res.json();
                if (!res.ok) {
                  setError(data.error || "Could not issue that form");
                  return;
                }
                setNotice("Form issued on the website.");
                await load();
                });
              }}
            >
              <label className="field">
                <span>Form</span>
                <select className="input" name="kind" defaultValue="contract">
                  <option value="contract">Fair Trading home building contract</option>
                  <option value="stage_payment">Stage payment form</option>
                  <option value="invoice">Invoice form</option>
                </select>
              </label>
              <label className="field">
                <span>Amount ({currency})</span>
                <input className="input" name="amount" type="number" min={1} required />
              </label>
              <div className="grid gap-3 sm:grid-cols-3">
                <input className="input" name="docStage1" placeholder="Deposit" />
                <input className="input" name="docStageAmount1" type="number" placeholder="Amount" />
                <input className="input" name="docStageDue1" placeholder="Due" />
                <input className="input" name="docStage2" placeholder="Progress" />
                <input className="input" name="docStageAmount2" type="number" placeholder="Amount" />
                <input className="input" name="docStageDue2" placeholder="Due" />
                <input className="input" name="docStage3" placeholder="Completion" />
                <input className="input" name="docStageAmount3" type="number" placeholder="Amount" />
                <input className="input" name="docStageDue3" placeholder="Due" />
              </div>
              <p className="muted text-sm leading-6">
                The Fair Trading home building contract is the default. It records the parties, licence, scope, price,
                and any stage payments, and it is meant to be fair for the client and the contractor. Large residential
                jobs need that contract before work starts. Ubertradies is not a party to the contract.
              </p>
              <textarea className="input min-h-20" name="notes" placeholder="Notes for the client" />
              <button className="btn btn-primary" type="submit" disabled={busy}>
                Issue form on the website
              </button>
            </form>
          ) : null}
        </section>
      ) : null}

      {isCustomer || isTradie ? (
        <section className="card p-6 grid gap-3">
          <h2 className="text-2xl">Insurance and finance</h2>
          <p className="leading-7">{INSURANCE_REFERRAL_NOTICE}</p>
          <p className="leading-7">{FINANCE_REFERRAL_NOTICE}</p>
          <p className="muted text-sm leading-6">{REFERRAL_COMMISSION_NOTICE}</p>
          <div className="flex flex-wrap gap-3">
            <Link href="/insurance" className="btn btn-primary">
              Insurance
            </Link>
            <Link href="/finance" className="btn btn-ghost">
              Finance
            </Link>
          </div>
        </section>
      ) : null}

      <JobPhotoGalleryPrivate jobId={job.id} refreshKey={`${leadUnlocked}:${myQuote?.id ?? ""}:${quotes.length}`} />

      {threadId ? (
        <section className="card p-6">
          <h2 className="text-2xl">Job messages</h2>
          <div className="mt-4 grid gap-3">
            {messages.map((message) => (
              <div key={message.id} className="border border-[var(--line)] rounded-xl p-3">
                <p className="text-sm font-semibold">{message.sender_name}</p>
                <p className="mt-1">{message.body}</p>
                <p className="text-xs muted mt-1">{formatDateTime(message.created_at)}</p>
              </div>
            ))}
          </div>
          <form onSubmit={(event) => {
            event.preventDefault();
            void runOnce(() => sendMessage(event));
          }} className="mt-4 grid gap-3">
            <textarea className="input min-h-20" name="body" required placeholder="Write a message" />
            <button className="btn btn-forest" type="submit" disabled={busy}>
              Send message
            </button>
          </form>
        </section>
      ) : null}

      {(isCustomer || (isTradie && profile && quotes.some((quote) => quote.id === job.booked_quote_id && quote.tradie_id === profile.id))) &&
      job.status === "Completed" &&
      (reviewState?.canSubmit || reviewState?.canEdit) ? (
        <form onSubmit={(event) => {
            event.preventDefault();
            void runOnce(() => submitReview(event));
          }} className="card p-6 grid gap-3">
          <h2 className="text-2xl">{reviewState?.canEdit ? "Update your review" : "Leave a review"}</h2>
          <p className="muted text-sm leading-6">
            Reviews stay hidden from the other person and the public until both of you submit, or until 14 days after
            the job was completed. Then both reviews publish together. Published reviews cannot be edited.
          </p>
          <label className="field">
            <span>Rating</span>
            <select className="input" name="rating" defaultValue={String(reviewState?.myReview?.rating ?? 5)}>
              {[5, 4, 3, 2, 1].map((n) => (
                <option key={n} value={n}>
                  {n} stars
                </option>
              ))}
            </select>
          </label>
          <textarea
            className="input min-h-20"
            name="comment"
            defaultValue={reviewState?.myReview?.comment ?? ""}
            placeholder="How did the job go?"
          />
          <button className="btn btn-primary" type="submit" disabled={busy}>
            {reviewState?.canEdit ? "Save review" : "Submit review"}
          </button>
        </form>
      ) : null}
      {reviewState?.myReview ? (
        <div className="card p-6">
          <h2 className="text-2xl">Your review</h2>
          <p className="mt-2">
            {reviewState.myReview.rating} ★ · {reviewState.myReview.comment}
          </p>
          <p className="muted text-sm mt-2">
            {reviewState.myReview.published_at
              ? "This review is published."
              : "This review stays hidden until the other review is in, or 14 days have passed."}
          </p>
        </div>
      ) : null}
      {reviewState?.counterpartReview ? (
        <div className="card p-6">
          <h2 className="text-2xl">Review from the other party</h2>
          <p className="mt-2">
            {reviewState.counterpartReview.rating} ★ · {reviewState.counterpartReview.comment}
          </p>
        </div>
      ) : null}
      {review ? (
        <div className="card p-6">
          <h2 className="text-2xl">Review</h2>
          <p className="mt-2">
            {review.rating} ★ · {review.comment}
          </p>
        </div>
      ) : null}
      {operator && reviewState?.partyReviews?.length ? (
        <div className="card p-6 grid gap-3">
          <h2 className="text-2xl">Party reviews</h2>
          {reviewState.partyReviews.map((item) => (
            <p key={item.id}>
              {item.reviewer_role}: {item.rating} ★ · {item.comment}
              {item.published_at ? " · published" : " · hidden"}
            </p>
          ))}
        </div>
      ) : null}
      {isTradie && reviewState?.customerRating && reviewState.customerRating.review_count > 0 ? (
        <div className="card p-6">
          <h2 className="text-2xl">Customer rating</h2>
          <p className="mt-2">
            {stars(reviewState.customerRating.rating_avg)} · {reviewState.customerRating.review_count} published review
            {reviewState.customerRating.review_count === 1 ? "" : "s"}
          </p>
          <p className="muted text-sm mt-2">Customer ratings are shown to providers only. They are not public.</p>
        </div>
      ) : null}
    </div>
  );
}
