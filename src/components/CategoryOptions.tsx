import { CATEGORY_GROUPS, TRADES } from "@/lib/constants";

export function CategoryOptions({ includeAll = false }: { includeAll?: boolean }) {
  return (
    <>
      {includeAll ? <option value="">All trades and training</option> : null}
      {CATEGORY_GROUPS.map((group) => (
        <optgroup key={group.id} label={group.label}>
          {TRADES.filter((item) => item.group === group.id).map((item) => (
            <option key={item.slug} value={item.slug}>
              {item.name}
            </option>
          ))}
        </optgroup>
      ))}
    </>
  );
}
