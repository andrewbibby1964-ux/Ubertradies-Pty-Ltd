import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { pageMetadata } from "@/lib/seo";
import { FAIR_TRADING_STYLE_CLAUSES } from "@/lib/building-contracts";
import { moneyForRegion } from "@/lib/format";
import { canAccessJob, getJob, getTradieByUserId, listDocumentsForJob } from "@/lib/queries";
import { isUuid } from "@/lib/validate";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string; documentId: string }>;
}): Promise<Metadata> {
  const { id, documentId } = await params;
  return pageMetadata({
    title: "Job document",
    description: "Private Uber Tradies job document for an accepted quote or building contract.",
    path: `/jobs/${id}/documents/${documentId}`,
    index: false,
  });
}

export default async function JobDocumentPage({
  params,
}: {
  params: Promise<{ id: string; documentId: string }>;
}) {
  const { id, documentId } = await params;
  if (!isUuid(id) || !isUuid(documentId)) notFound();
  const user = await getCurrentUser();
  if (!user) redirect(`/login?next=/jobs/${id}/documents/${documentId}`);
  const job = await getJob(id);
  if (!job) notFound();
  const profile = user.role === "tradie" ? await getTradieByUserId(user.id) : null;
  if (!(await canAccessJob(job, user.id, user.role, profile?.id))) notFound();
  const document = (await listDocumentsForJob(job.id)).find((item) => item.id === documentId);
  if (!document) notFound();
  const details = document.details || {};
  const heading =
    document.kind === "invoice"
      ? "Invoice form"
      : document.kind === "contract"
        ? "Fair Trading home building contract"
        : "Stage payment form";

  return (
    <div className="shell py-10 max-w-3xl">
      <p className="badge badge-ok">{heading}</p>
      <div className="card p-6 mt-4 grid gap-4">
        {document.logo_url ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={document.logo_url} alt="" className="h-16 w-auto" />
        ) : null}
        <h1 className="text-4xl">{document.business_name}</h1>
        <p className="muted">{document.document_number}</p>
        {document.kind === "contract" ? (
          <>
            <p className="font-semibold">{details.contractName || "Building contract"}</p>
            <p>
              Client: {details.customerName || job.customer_name || "Client"}
              <br />
              Provider: {details.providerLegalName || document.business_name}
              {details.licenceNumber ? ` · Licence ${details.licenceNumber}` : ""}
              {details.abn ? ` · ABN ${details.abn}` : ""}
            </p>
            <p>
              Job: {job.title} · {job.suburb}, {job.region}
            </p>
            <p className="text-2xl">{moneyForRegion(document.amount, job.region, job.country)}</p>
            {details.timeframe ? <p className="muted">{details.timeframe}</p> : null}
            {details.workDescription ? <p className="leading-7">{details.workDescription}</p> : null}
            {details.ruleSummary ? <p className="leading-7">{details.ruleSummary}</p> : null}
            {details.coolingOff ? <p>Cooling-off: {details.coolingOff}.</p> : null}
            {details.officialContractUrl ? (
              <p>
                <a href={details.officialContractUrl} rel="noreferrer" target="_blank">
                  {details.authority?.includes("Fair Trading") || details.authority?.includes("Building Commission NSW")
                    ? "Download the official Fair Trading contract"
                    : "Open the official contract or guide"}
                </a>
              </p>
            ) : null}
            {details.consumerGuideUrl ? (
              <p>
                <a href={details.consumerGuideUrl} rel="noreferrer" target="_blank">
                  Consumer Building Guide
                </a>
                {details.ownerChecklistUrl ? (
                  <>
                    {" · "}
                    <a href={details.ownerChecklistUrl} rel="noreferrer" target="_blank">
                      Owner checklist
                    </a>
                  </>
                ) : null}
              </p>
            ) : null}
            <div className="grid gap-3">
              <h2 className="text-2xl">Contract terms</h2>
              {FAIR_TRADING_STYLE_CLAUSES.map((clause) => (
                <article key={clause.title}>
                  <h3 className="text-lg">{clause.title}</h3>
                  <p className="muted leading-7">{clause.body}</p>
                </article>
              ))}
            </div>
          </>
        ) : (
          <>
            <p>
              Job: {job.title} · {job.suburb}, {job.region}
            </p>
            <p className="text-2xl">{moneyForRegion(document.amount, job.region, job.country)}</p>
          </>
        )}
        {document.stages.length > 0 ? (
          <ul className="grid gap-1">
            {document.stages.map((stage) => (
              <li key={`${stage.label}-${stage.amount}`} className="flex justify-between gap-3">
                <span>
                  {stage.label}
                  {stage.due ? ` · ${stage.due}` : ""}
                </span>
                <span>{moneyForRegion(stage.amount, job.region, job.country)}</span>
              </li>
            ))}
          </ul>
        ) : null}
        {document.notes ? <p className="leading-7">{document.notes}</p> : null}
        {document.kind === "contract" ? (
          <p className="muted text-sm leading-6">
            Uber Tradies is not a party to this contract. The client and provider sign and settle the work directly.
            {details.officialUrl ? (
              <>
                {" "}
                <a href={details.officialUrl} rel="noreferrer" target="_blank">
                  Check the official contract rules
                </a>
                {details.officialContractUrl ? (
                  <>
                    {" "}
                    and the{" "}
                    <a href={details.officialContractUrl} rel="noreferrer" target="_blank">
                      official contract or guide
                    </a>
                  </>
                ) : null}
                .
              </>
            ) : null}
          </p>
        ) : (
          <p className="muted text-sm leading-6">
            Uber Tradies does not collect this payment. The client and provider settle it directly.
          </p>
        )}
        <Link href={`/jobs/${job.id}`} className="btn btn-ghost w-fit">
          Back to the job
        </Link>
      </div>
    </div>
  );
}
