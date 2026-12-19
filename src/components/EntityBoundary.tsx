import { ENTITY_BOUNDARY, OPERATOR } from "@/lib/entity";

export function EntityBoundary() {
  return (
    <section className="notice mt-6">
      <h2 className="text-lg font-semibold">Marketplace operator</h2>
      <p className="mt-2 leading-6">{ENTITY_BOUNDARY}</p>
      <p className="mt-3 text-sm leading-6">
        Operator for this app: {OPERATOR.legalName}, ABN {OPERATOR.abn}, ACN {OPERATOR.acn}. Contact:{" "}
        {OPERATOR.contactEmail}.
      </p>
    </section>
  );
}
