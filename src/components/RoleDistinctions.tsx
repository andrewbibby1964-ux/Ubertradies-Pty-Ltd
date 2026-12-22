import { PLATFORM_LIMITS, ROLE_DISTINCTIONS } from "@/lib/roadmap";

export function RoleDistinctions() {
  return (
    <section className="mt-10" id="roles" aria-labelledby="roles-heading">
      <h2 id="roles-heading" className="text-3xl">
        Clear roles. Honest limits.
      </h2>
      <p className="muted mt-2 max-w-3xl leading-7">
        A business quote, employee vacancy, apprenticeship, candidate application and professional introduction are
        different relationships. Each pathway must identify who is accountable and which rules apply.
      </p>
      <div className="grid-cards mt-5">
        {ROLE_DISTINCTIONS.map((role) => (
          <article key={role.title} className="card p-5">
            <h3 className="text-xl">{role.title}</h3>
            <p className="muted text-sm mt-2 leading-6">{role.body}</p>
          </article>
        ))}
      </div>
      <p className="notice mt-5 leading-7">{PLATFORM_LIMITS}</p>
    </section>
  );
}
