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
            Live marketplace for lawful skills, trades, professions, and businesses. Launched first in New South Wales
            and now live across Australia, New Zealand, and the United Kingdom. Next: Global. Sample listings are
            labelled and are not real providers.
          </p>
        </div>
        <div className="text-sm grid gap-2">
          <Link href="/tradies">Find providers</Link>
          <Link href="/markets">Markets</Link>
          <Link href="/categories">Skills and business directory</Link>
          <Link href="/advertise">Advertise</Link>
          <Link href="/how-it-works">How it works</Link>
          <Link href="/safety">Safety & compliance</Link>
          <Link href="/readiness">Readiness & Pathways</Link>
          <Link href="/pathways">Official pathways</Link>
          <Link href="/secretary">Secretary</Link>
          <Link href="/payments">Payments</Link>
          <Link href="/launch-status">Launch status</Link>
        </div>
        <div className="text-sm grid gap-2">
          <Link href="/privacy">Privacy Policy</Link>
          <Link href="/terms">Terms of Use</Link>
          <p className="muted leading-6">
            Live now: Australia, New Zealand, and the United Kingdom. Australia covers NSW, VIC, QLD, WA, SA, TAS, ACT,
            and NT. New Zealand covers Auckland, Wellington, Christchurch, Hamilton, Tauranga, Queenstown, and Dunedin.
            The United Kingdom covers London, Manchester, Birmingham, Edinburgh, Glasgow, Cardiff, and Belfast. Next:
            Global. Sample listings stay labelled.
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
