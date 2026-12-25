import Link from "next/link";
import { T } from "@/components/T";
import type { MessageKey } from "@/lib/i18n/dictionaries";

export function UponPledgeNotice({ k }: { k: MessageKey }) {
  return (
    <p className="notice mt-4 leading-7">
      <T k={k} />{" "}
      <Link href="/upon">
        <T k="uponReadMore" />
      </Link>
    </p>
  );
}
