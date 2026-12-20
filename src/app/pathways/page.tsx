import Link from "next/link";
import { LaunchRoadmap } from "@/components/LaunchRoadmap";
import { LICENSING_CAVEAT, PATHWAY_DISCLAIMER } from "@/lib/entity";
import { PATHWAYS } from "@/lib/pathways";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Pathways",
  description:
    "Official work, training, insurance, licensing, and finance sources for Australia and New Zealand, plus guidance to check the register for any other job location.",
  path: "/pathways",
});

export default function PathwaysPage() {
  return (
    <div className="shell py-10">
      <p className="badge badge-warn">Australia and New Zealand official sources</p>
      <h1 className="text-4xl mt-4">Pathways</h1>
      <p className="muted mt-3 max-w-3xl leading-7">
        Information index for work, workers, training, insurance, licensing, and finance. Australian national sources
        sit beside NSW starting points from the original launch. New Zealand licensing sources include Licensed Building
        Practitioners, the Electrical Workers Registration Board, the Plumbers, Gasfitters and Drainlayers Board, and
        WorkSafe New Zealand. Outside Australia and New Zealand, use the official register for the job location. These
        links do not show that a job, course, insurer, licence outcome, or finance program is currently available.
      </p>
      <p className="mt-3">
        <Link href="/readiness">Open Readiness & Pathways</Link>
      </p>
      <div className="mt-6">
        <LaunchRoadmap />
      </div>
      <div className="notice mt-6">
        <p className="font-semibold">Caveat</p>
        <p className="mt-1 leading-6">
          {PATHWAY_DISCLAIMER} {LICENSING_CAVEAT}
        </p>
      </div>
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
            <p className="text-sm font-semibold text-[var(--copper)]">{pathway.audience}</p>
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
