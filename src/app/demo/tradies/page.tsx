import Link from "next/link";
import { redirect } from "next/navigation";
import { SampleBadge } from "@/components/Badges";
import { T } from "@/components/T";
import { getCurrentUser } from "@/lib/auth";
import { tradeName } from "@/lib/constants";
import { DEMO_TRADIES, mergeDemoTradies } from "@/lib/demo-tradies";
import { listDemoTradies } from "@/lib/queries";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Demo providers",
  description: "Demo-only sample provider listings. These never appear on the live public directory.",
  path: "/demo/tradies",
  index: false,
});

export default async function DemoTradiesPage() {
  const user = await getCurrentUser();
  if (!user?.is_demo) redirect("/login");
  let seeded: Awaited<ReturnType<typeof listDemoTradies>> = [];
  try {
    seeded = await listDemoTradies();
  } catch {
    seeded = [];
  }
  const tradies = mergeDemoTradies(seeded, DEMO_TRADIES);
  return (
    <div className="shell py-10">
      <div className="flex gap-2 mb-3">
        <SampleBadge show />
      </div>
      <h1 className="text-4xl">
        <T k="demoProvidersTitle" />
      </h1>
      <p className="notice mt-4 leading-7">
        <T k="demoProvidersLead" />
      </p>
      <p className="mt-4">
        <Link href="/readiness" className="btn btn-ghost">
          <T k="demoOpenReadiness" />
        </Link>
      </p>
      <div className="grid-cards mt-6">
        {tradies.map((tradie) => (
          <article key={tradie.id} className="card p-5">
            <div className="flex gap-2 mb-2">
              <SampleBadge show />
            </div>
            <h2 className="text-xl">{tradie.business_name}</h2>
            <p className="muted text-sm mt-2 line-clamp-3">{tradie.bio}</p>
            <p className="mt-3 text-sm font-medium">
              {tradie.trades.map((slug) => tradeName(slug)).join(" · ")}
            </p>
            <p className="muted text-sm mt-1">{tradie.regions.join(" · ")}</p>
            <Link href={`/demo/tradies/${tradie.id}`} className="btn btn-primary mt-4">
              <T k="demoViewProvider" />
            </Link>
          </article>
        ))}
      </div>
    </div>
  );
}
