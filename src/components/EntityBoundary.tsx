import { ENTITY_BOUNDARY, OPERATOR, SEPARATE_RECORDS } from "@/lib/entity";

export function EntityBoundary() {
  return (
    <section className="notice mt-6">
      <h2 className="text-lg font-semibold">Entity boundary</h2>
      <p className="mt-2 leading-6">{ENTITY_BOUNDARY}</p>
      <ul className="mt-3 grid gap-1 text-sm leading-6">
        <li>
          Operator for this app: {OPERATOR.legalName}, ABN {OPERATOR.abn}, ACN {OPERATOR.acn}.
        </li>
        {SEPARATE_RECORDS.map((record) => (
          <li key={record.abn}>
            Separate record, not the operator: {record.name} ({record.kind}), ABN {record.abn}.
          </li>
        ))}
      </ul>
    </section>
  );
}
