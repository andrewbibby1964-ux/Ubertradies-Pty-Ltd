import Link from "next/link";
import { MARKETPLACE_DISCLAIMER, OPERATOR } from "@/lib/entity";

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
            Live marketplace for lawful skills, trades, professions, and businesses. Launched first in New South Wales,
            then Australia, New Zealand, the United Kingdom, Canada, the United States, and listed world markets. Sample
            listings are labelled and are not real providers.
          </p>
        </div>
        <div className="text-sm grid gap-2">
          <Link href="/tradies">Find providers</Link>
          <Link href="/markets">Markets</Link>
          <Link href="/categories">Skills and business directory</Link>
          <Link href="/advertise">Advertise</Link>
          <Link href="/how-it-works">How it works</Link>
          <Link href="/safety">Safety & compliance</Link>
          <Link href="/pathways">NSW Pathways</Link>
          <Link href="/secretary">Secretary</Link>
          <Link href="/payments">Payments</Link>
          <Link href="/launch-status">Launch status</Link>
        </div>
        <div className="text-sm grid gap-2">
          <Link href="/privacy">Privacy Policy</Link>
          <Link href="/terms">Terms of Use</Link>
          <p className="muted leading-6">
            Primary live area: Sydney, Central Coast, and Newcastle, NSW. Live jobs are also open across Australia, New
            Zealand, the United Kingdom, Canada, the United States, and listed world markets. Sample listings stay
            labelled.
          </p>
          <p className="muted leading-6">{MARKETPLACE_DISCLAIMER}</p>
          <p className="muted leading-6">
            {OPERATOR.legalName} · ABN {OPERATOR.abn} · ACN {OPERATOR.acn}
          </p>
        </div>
      </div>
    </footer>
  );
}
