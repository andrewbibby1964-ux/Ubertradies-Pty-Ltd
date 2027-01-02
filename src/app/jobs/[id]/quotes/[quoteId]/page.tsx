import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { T } from "@/components/T";
import { getCurrentUser } from "@/lib/auth";
import { pageMetadata } from "@/lib/seo";
import { moneyForRegion } from "@/lib/format";
import { hasLeadUnlock, hasPaidCreditPack } from "@/lib/credit-ledger";
import { redactPublicContactDetails } from "@/lib/public-jobs";
import { canAccessJob, getJob, getTradieByUserId, listQuotesForJob } from "@/lib/queries";
import { formatQuoteDate } from "@/lib/quote-include";
import { isUuid } from "@/lib/validate";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string; quoteId: string }>;
}): Promise<Metadata> {
  const { id, quoteId } = await params;
  return pageMetadata({
    title: "Quote form",
    description: "Private Ubertradies quote form for a listed job.",
    path: `/jobs/${id}/quotes/${quoteId}`,
    index: false,
  });
}

export default async function QuoteFormPage({
  params,
}: {
  params: Promise<{ id: string; quoteId: string }>;
}) {
  const { id, quoteId } = await params;
  if (!isUuid(id) || !isUuid(quoteId)) notFound();
  const user = await getCurrentUser();
  if (!user) redirect(`/login?next=/jobs/${id}/quotes/${quoteId}`);
  const job = await getJob(id);
  if (!job) notFound();
  const profile = user.role === "tradie" ? await getTradieByUserId(user.id) : null;
  if (!(await canAccessJob(job, user.id, user.role, profile?.id))) notFound();
  const quote = (await listQuotesForJob(job.id)).find((item) => item.id === quoteId);
  if (!quote) notFound();
  if (user.role === "tradie" && profile && quote.tradie_id !== profile.id && job.customer_id !== user.id) notFound();
  const contactVisible = Boolean(
    user.is_demo ||
      (user.role === "tradie" && profile?.id === quote.tradie_id) ||
      job.booked_quote_id === quote.id ||
      (await hasPaidCreditPack(user.id)) ||
      (await hasLeadUnlock(job.id, user.id)),
  );
  const scopeNotes = contactVisible ? quote.scope_notes : redactPublicContactDetails(quote.scope_notes || "");
  const extraFeesNote = quote.extra_fees_note
    ? contactVisible
      ? quote.extra_fees_note
      : redactPublicContactDetails(quote.extra_fees_note)
    : "";
  const licenceNote = quote.licence_insurance_note
    ? contactVisible
      ? quote.licence_insurance_note
      : redactPublicContactDetails(quote.licence_insurance_note)
    : "";

  return (
    <div className="shell py-10 max-w-3xl">
      <p className="badge badge-ok">Quote form</p>
      <div className="card p-6 mt-4 grid gap-4">
        {quote.logo_url ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={quote.logo_url} alt="" className="h-16 w-auto" />
        ) : null}
        <h1 className="text-4xl">{quote.business_name}</h1>
        <div className="flex flex-wrap gap-2">
          <Link href={`/tradies/${quote.tradie_id}`} className="btn btn-ghost">
            <T k="viewInformation" />
          </Link>
          {quote.website_url && quote.website_url.toUpperCase() !== "N/A" ? (
            <a href={quote.website_url} className="btn btn-ghost" rel="noreferrer" target="_blank">
              <T k="visitWebsite" />
            </a>
          ) : null}
        </div>
        <p className="muted">
          {quote.legal_name || "Legal name not supplied"}
          {quote.abn ? ` · ABN ${quote.abn}` : ""}
        </p>
        <p>
          Job: {job.title} · {job.suburb}, {job.region}
        </p>
        <p className="text-2xl">{moneyForRegion(quote.price, job.region)}</p>
        <p className="muted">{quote.timeframe}</p>
        {formatQuoteDate(quote.available_on) ? <p>Available from {formatQuoteDate(quote.available_on)}</p> : null}
        {quote.extra_fees != null && quote.extra_fees !== "" ? (
          <p>
            Extra fees: {moneyForRegion(quote.extra_fees, job.region)}
            {extraFeesNote ? ` · ${extraFeesNote}` : ""}
          </p>
        ) : null}
        {licenceNote ? <p>{licenceNote}</p> : null}
        {quote.form_mode === "own" && quote.own_form_url ? (
          <p>
            <a href={quote.own_form_url} rel="noreferrer" target="_blank">
              Open the provider’s own quote form
            </a>
          </p>
        ) : null}
        <p className="leading-7">{scopeNotes}</p>
        <ul className="grid gap-1">
          {(quote.line_items || []).map((item) => (
            <li key={item.label} className="flex justify-between gap-3">
              <span>{item.label}</span>
              <span>{moneyForRegion(item.amount, job.region)}</span>
            </li>
          ))}
        </ul>
        {(quote.stage_payments || []).length > 0 ? (
          <div>
            <h2 className="text-2xl">Stage payments</h2>
            <p className="muted mt-2 text-sm leading-6">
              This job is paid in stages. The full amount is not due at the front.
            </p>
            <ul className="mt-3 grid gap-1">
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
          </div>
        ) : null}
        <p className="muted text-sm leading-6">
          Licence: {quote.licence_type || "Not supplied"} {quote.licence_number || ""}
          <br />
          Public liability: {quote.public_liability_insurer || "Not supplied"} {quote.public_liability_policy || ""}
          {quote.website_url && quote.website_url.toUpperCase() !== "N/A" ? (
            <>
              <br />
              Website:{" "}
              <a href={quote.website_url} rel="noreferrer" target="_blank">
                {quote.website_url}
              </a>
            </>
          ) : null}
        </p>
        <Link href={`/jobs/${job.id}`} className="btn btn-ghost w-fit">
          Back to the job
        </Link>
      </div>
    </div>
  );
}
