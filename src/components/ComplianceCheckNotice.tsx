import Link from "next/link";
import { T } from "@/components/T";

export function ComplianceCheckNotice() {
  return (
    <p className="notice leading-7">
      <T k="operatorDocumentCheckNote" />{" "}
      <T k="confirmLicencesNote" />{" "}
      <Link href="/safety">
        <T k="safetyDetailsLink" />
      </Link>
    </p>
  );
}
