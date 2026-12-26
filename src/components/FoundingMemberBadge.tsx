import { T } from "@/components/T";
import { isFoundingMember } from "@/lib/founding";

export function FoundingMemberBadge({
  foundingMember,
  foundingRank,
  isSample,
}: {
  foundingMember?: boolean | null;
  foundingRank?: number | null;
  isSample?: boolean | null;
}) {
  if (!isFoundingMember({ foundingMember, foundingRank, isSample })) return null;
  return (
    <span className="badge badge-ok">
      <T k="foundingMemberBadge" />
    </span>
  );
}
