import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { SampleBadge } from "@/components/Badges";
import { T } from "@/components/T";
import { getCurrentUser } from "@/lib/auth";
import { tradeName } from "@/lib/constants";
import { getDemoTradie, isDemoTradieId } from "@/lib/demo-tradies";
import { getTradieById } from "@/lib/queries";
import { pageMetadata } from "@/lib/seo";
import type { TradieCard } from "@/lib/types";

export const metadata = pageMetadata({
  title: "Demo provider",
  description: "Demo-only sample provider profile. Not a live public listing.",
  path: "/demo/tradies",
  index: false,
});

export default async function DemoTradieProfilePage({ params }: { params: Promise<{ id: string }> }) {
  const user = await getCurrentUser();
  if (!user?.is_demo) redirect("/login");
  const { id } = await params;
  let tradie: TradieCard | null = isDemoTradieId(id) ? getDemoTradie(id) : null;
  if (!tradie && !isDemoTradieId(id)) {
    try {
      tradie = await getTradieById(id, true);
    } catch {
      tradie = null;
    }
  }
  if (!tradie || (!isDemoTradieId(id) && !tradie.is_sample)) notFound();
  return (
    <div className="shell py-10 max-w-3xl">
      <div className="flex gap-2 mb-3">
        <SampleBadge show />
      </div>
      <h1 className="text-4xl">{tradie.business_name}</h1>
      <p className="notice mt-4 leading-7">
        <T k="demoProvidersLead" />
      </p>
      <p className="mt-4 leading-7">{tradie.bio}</p>
      <p className="mt-3 text-sm font-medium">{tradie.trades.map((slug) => tradeName(slug)).join(" · ")}</p>
      <p className="muted text-sm mt-1">{tradie.regions.join(" · ")}</p>
      <div className="mt-6">
        <Link href="/demo/tradies" className="btn btn-primary">
          <T k="demoProvidersTitle" />
        </Link>
      </div>
    </div>
  );
}
