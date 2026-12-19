import { PATHWAY_DISCLAIMER } from "@/lib/entity";
import { PATHWAYS } from "@/lib/pathways";

export default function PathwaysPage() {
  return (
    <div className="shell py-10">
      <p className="badge badge-warn">Sydney / NSW domestic pathways</p>
      <h1 className="text-4xl mt-4">NSW Pathways</h1>
      <p className="muted mt-3 max-w-3xl leading-7">
        Information index for the six domestic pathways researched for Sydney and New South Wales: work, workers,
        training, insurance, licensing, and finance. The global catalogue is a private/team sample market list, not an
        international licensing or visa pathway. These sources are NSW-wide or national. They do not show that a job,
        course, insurer, licence outcome, or finance program is currently available in Sydney.
      </p>
      <div className="notice mt-6">
        <p className="font-semibold">Caveat</p>
        <p className="mt-1 leading-6">{PATHWAY_DISCLAIMER}</p>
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
