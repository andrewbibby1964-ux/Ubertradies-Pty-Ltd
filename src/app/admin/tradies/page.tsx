import { redirect } from "next/navigation";
import { AdminTradieReview } from "@/components/AdminTradieReview";
import { loadReviews } from "@/lib/credential-checks";
import { sql } from "@/lib/db";
import { isOperator } from "@/lib/operator";
import { listTradies } from "@/lib/queries";

export default async function AdminTradiesPage() {
  if (!(await isOperator())) redirect("/");
  const tradies = await listTradies({ includeHidden: true });
  const reviews = await loadReviews(
    sql,
    tradies.map((tradie) => tradie.id),
  );

  return (
    <div className="shell py-10">
      <h1 className="text-4xl">Provider onboarding & compliance</h1>
      <p className="muted mt-2 max-w-2xl">
        Review provider listings across skills, trades, professions, and businesses. Update verification statuses after
        reviewing submitted documents. Compliance Checked means an operator document check only. It is not automatic
        government or professional-registration verification.
      </p>
      <AdminTradieReview tradies={tradies} reviews={reviews} />
    </div>
  );
}
