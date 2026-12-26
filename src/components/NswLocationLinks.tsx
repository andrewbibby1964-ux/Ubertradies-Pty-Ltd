import Link from "next/link";
import { NSW_LOCATIONS } from "@/lib/founding";
import { T } from "@/components/T";

const LABEL_KEYS = {
  sydney: "locationsFooterSydney",
  "central-coast": "locationsFooterCentralCoast",
  newcastle: "locationsFooterNewcastle",
} as const;

export function NswLocationLinks({ compact = false }: { compact?: boolean }) {
  return (
    <nav className={compact ? "flex flex-wrap gap-2" : "grid gap-2"} aria-label="NSW locations">
      {compact ? null : (
        <p className="text-sm font-semibold">
          <T k="locationsNavTitle" />
        </p>
      )}
      {NSW_LOCATIONS.map((location) => (
        <Link
          key={location.slug}
          href={location.path}
          className={compact ? "btn btn-ghost tap-target text-sm" : undefined}
        >
          <T k={LABEL_KEYS[location.slug]} />
        </Link>
      ))}
    </nav>
  );
}
