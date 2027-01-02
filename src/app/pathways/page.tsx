import Link from "next/link";
import { DisabilitySchemesNotice } from "@/components/DisabilitySchemesNotice";
import { LaunchRoadmap } from "@/components/LaunchRoadmap";
import { PublicJsonLd } from "@/components/PublicJsonLd";
import { T } from "@/components/T";
import { LICENSING_CAVEAT, PATHWAY_DISCLAIMER } from "@/lib/entity";
import { PATHWAYS } from "@/lib/pathways";
import { JURISDICTION_CAVEAT, PLATFORM_LIMITS } from "@/lib/roadmap";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Pathways",
  description:
    "Official Australian starting points including Fair Work, Australian Apprenticeships, training.gov.au and business.gov.au, plus New Zealand and United Kingdom sources and guidance to check the local regulator in any other job location.",
  path: "/pathways",
});

export default function PathwaysPage() {
  return (
    <div className="shell py-10">
      <PublicJsonLd items={[{ name: "Home", path: "/" }, { name: "Pathways", path: "/pathways" }]} />
      <p className="badge badge-warn">
        <T k="pathwaysBadge" />
      </p>
      <h1 className="text-4xl mt-4">
        <T k="pathwaysTitle" />
      </h1>
      <p className="muted mt-3 max-w-3xl leading-7">
        <T k="pathwaysLead" />
      </p>
      <p className="notice mt-4 max-w-3xl leading-7">
        <T k="guideLead" />
      </p>
      <p className="mt-3">
        <Link href="/readiness">
          <T k="openReadinessPathways" />
        </Link>
      </p>
      <div className="mt-6">
        <LaunchRoadmap />
      </div>
      <div className="notice mt-6">
        <p className="font-semibold">Caveat</p>
        <p className="mt-1 leading-6">
          {PATHWAY_DISCLAIMER} {LICENSING_CAVEAT} {JURISDICTION_CAVEAT} {PLATFORM_LIMITS}
        </p>
      </div>
      <DisabilitySchemesNotice />
      <nav className="mt-6 flex flex-wrap gap-2 text-sm" aria-label="Pathway sections">
        {PATHWAYS.map((pathway) => (
          <a key={pathway.id} href={`#${pathway.id}`} className="btn btn-ghost !py-1.5 !px-3">
            {pathway.title}
          </a>
        ))}
      </nav>
      <div className="mt-8 grid gap-6">
        {PATHWAYS.map((pathway) => (
          <section key={pathway.id} id={pathway.id} className="card p-6">
            <p className="text-sm font-semibold text-[var(--forest)]">{pathway.audience}</p>
            <h2 className="text-3xl mt-1">{pathway.title}</h2>
            <p className="muted mt-2 leading-7">{pathway.summary}</p>
            <ul className="mt-4 grid gap-4">
              {pathway.links.map((link) => (
                <li key={link.href}>
                  <a href={link.href} target="_blank" rel="noopener noreferrer" className="font-semibold underline">
                    {link.label}
                  </a>
                  <p className="muted text-sm mt-1 leading-6">{link.note}</p>
                </li>
              ))}
            </ul>
            <p className="notice mt-5">{PATHWAY_DISCLAIMER}</p>
          </section>
        ))}
      </div>
    </div>
  );
}
