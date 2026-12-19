import Link from "next/link";
import { OPERATOR } from "@/lib/entity";

export function SiteFooter() {
  return (
    <footer className="mt-16 border-t border-[var(--line)] bg-[#efe6d6]">
      <div className="shell py-10 grid gap-8 md:grid-cols-3">
        <div>
          <p className="display text-xl">Uber Tradies</p>
          <p className="mt-2 text-sm font-semibold">{OPERATOR.legalName}</p>
          <p className="muted mt-1 text-sm leading-6">{`ABN ${OPERATOR.abn}`}</p>
          <p className="muted text-sm leading-6">{`ACN ${OPERATOR.acn}`}</p>
          <p className="muted mt-2 text-sm leading-6">
            Private trading website and app. Synthetic sample listings are labelled and are not real providers.
          </p>
        </div>
        <div className="text-sm grid gap-2">
          <Link href="/tradies">Find tradies</Link>
          <Link href="/markets">Markets</Link>
          <Link href="/categories">Trade directory</Link>
          <Link href="/how-it-works">How it works</Link>
          <Link href="/safety">Safety & compliance</Link>
          <Link href="/pathways">NSW Pathways</Link>
          <Link href="/secretary">Secretary</Link>
          <Link href="/payments">Payments</Link>
        </div>
        <div className="text-sm grid gap-2">
          <Link href="/privacy">Privacy Policy (draft)</Link>
          <Link href="/terms">Terms of Use (draft)</Link>
          <p className="muted leading-6">
            Primary launch area: Sydney, Central Coast, and Newcastle, NSW. Wider Australia and the global catalogue are
            open for private/team testing. Public cross-border launch stays held.
          </p>
          <p className="muted leading-6">
            {OPERATOR.legalName} is separate from the sole-trader record Uber Tradies / Andrew James Bibby (ABN 81 849
            194 804) and from Structural Landscaping & Swimming Pool Builders Pty Ltd (ABN 59 633 765 992).
          </p>
        </div>
      </div>
    </footer>
  );
}
