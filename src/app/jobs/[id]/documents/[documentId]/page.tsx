import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { moneyForRegion } from "@/lib/format";
import { canAccessJob, getJob, getTradieByUserId, listDocumentsForJob } from "@/lib/queries";
import { isUuid } from "@/lib/validate";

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

  return (
    <div className="shell py-10 max-w-3xl">
      <p className="badge badge-ok">{document.kind === "invoice" ? "Invoice form" : "Stage payment form"}</p>
      <div className="card p-6 mt-4 grid gap-4">
        {document.logo_url ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={document.logo_url} alt="" className="h-16 w-auto" />
        ) : null}
        <h1 className="text-4xl">{document.business_name}</h1>
        <p className="muted">{document.document_number}</p>
        <p>
          Job: {job.title} · {job.suburb}, {job.region}
        </p>
        <p className="text-2xl">{moneyForRegion(document.amount, job.region)}</p>
        {document.stages.length > 0 ? (
          <ul className="grid gap-1">
            {document.stages.map((stage) => (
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
        {document.notes ? <p className="leading-7">{document.notes}</p> : null}
        <p className="muted text-sm leading-6">
          Uber Tradies does not collect this payment. The client and provider settle it directly.
        </p>
        <Link href={`/jobs/${job.id}`} className="btn btn-ghost w-fit">
          Back to the job
        </Link>
      </div>
    </div>
  );
}
