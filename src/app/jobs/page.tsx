import { redirect } from "next/navigation";
import { TradieJobsPrompt } from "@/components/TradieJobsPrompt";
import { getCurrentUser } from "@/lib/auth";
import { canViewTradiePricing } from "@/lib/tradie-access";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Open job leads",
  description:
    "Open Uber Tradies job leads are available after a tradie signs in. Customers post jobs from the front page. Customer contact details stay private.",
  path: "/jobs",
});

export default async function OpenJobsPage() {
  const user = await getCurrentUser();
  if (canViewTradiePricing(user)) {
    redirect("/tradie/jobs");
  }
  return (
    <div className="shell py-10 max-w-3xl">
      <TradieJobsPrompt />
    </div>
  );
}
