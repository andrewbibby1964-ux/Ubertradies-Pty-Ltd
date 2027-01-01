import Link from "next/link";
import { redirect } from "next/navigation";
import { AdminTradieReview } from "@/components/AdminTradieReview";
import { loadReviews } from "@/lib/credential-checks";
import { sql } from "@/lib/db";
import { isOperator } from "@/lib/operator";
import { listTradies, TRADIES_PER_PAGE } from "@/lib/queries";

export default async function AdminTradiesPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string | string[]; page?: string | string[] }>;
}) {
  if (!(await isOperator())) redirect("/");
  const params = await searchParams;
  const q = typeof params.q === "string" ? params.q.trim().slice(0, 80) : "";
  const page = Math.min(Math.max(Number.parseInt(String(params.page), 10) || 1, 1), 10000);
  const tradies = await listTradies({ includeHidden: true, q, page });
  const reviews = await loadReviews(
    sql,
    tradies.map((tradie) => tradie.id),
  );

  const pageHref = (target: number) => `/admin/tradies?${new URLSearchParams({ q, page: String(target) })}`;

  return (
    <div className="shell py-10">
      <h1 className="text-4xl">Provider onboarding & compliance</h1>
      <p className="muted mt-2 max-w-2xl">
        Review provider listings across skills, trades, professions, and businesses. Update verification statuses after
        reviewing submitted documents. Compliance Checked means an operator document check only. It is not automatic
        government or professional-registration verification.
      </p>
      <form action="/admin/tradies" className="mt-6 flex flex-wrap items-end gap-3">
        <label className="field">
          <span>Search by business, trade or place</span>
          <input className="input" type="search" name="q" defaultValue={q} />
        </label>
        <button type="submit" className="btn btn-primary">
          Search
        </button>
      </form>
      {tradies.length === 0 ? <p className="muted mt-6">No providers found.</p> : null}
      <AdminTradieReview key={`${q}-${page}`} tradies={tradies} reviews={reviews} />
      <nav aria-label="Pages" className="mt-6 flex gap-4">
        {page > 1 ? <Link href={pageHref(page - 1)}>Previous page</Link> : null}
        {tradies.length === TRADIES_PER_PAGE ? <Link href={pageHref(page + 1)}>Next page</Link> : null}
      </nav>
    </div>
  );
}
