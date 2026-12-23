"use client";

import Link from "next/link";
import { MARKETPLACE_DISCLAIMER, OPERATOR, SECRETARY } from "@/lib/entity";
import { useI18n } from "./I18nProvider";

export function SiteFooter() {
  const { t } = useI18n();
  return (
    <footer className="mt-16 border-t border-[var(--line)] bg-[var(--sand)]">
      <div className="shell py-10 grid gap-8 md:grid-cols-3">
        <div>
          <p className="display text-xl">Uber Tradies</p>
          <p className="mt-2 text-sm font-semibold">{OPERATOR.legalName}</p>
          <p className="muted mt-1 text-sm leading-6">
            <a href={OPERATOR.abrUrl} rel="noreferrer" target="_blank">{`ABN ${OPERATOR.abn}`}</a>
          </p>
          <p className="muted text-sm leading-6">{`ACN ${OPERATOR.acn}`}</p>
          <p className="muted mt-2 text-sm leading-6">{t("footerTagline")}</p>
        </div>
        <nav className="text-sm grid gap-2" aria-label="Footer">
          <Link href="/tradies">{t("navFindProviders")}</Link>
          <Link href="/markets">{t("navMarkets")}</Link>
          <Link href="/categories">{t("footerDirectory")}</Link>
          <Link href="/advertise">{t("footerAdvertise")}</Link>
          <Link href="/how-it-works">{t("navHowItWorks")}</Link>
          <Link href="/safety">{t("footerSafety")}</Link>
          <Link href="/readiness">{t("trustTitle")}</Link>
          <Link href="/pathways">{t("navPathways")}</Link>
          <Link href="/secretary">{t("navSecretary")}</Link>
          <Link href="/legal-identification">Legal identification</Link>
          <Link href="/building-contracts">Building contracts</Link>
          <Link href="/insurance">Insurance</Link>
          <Link href="/finance">Finance</Link>
          <Link href="/payments">{t("navCredits")}</Link>
          <Link href="/launch-status">{t("footerLaunch")}</Link>
        </nav>
        <div className="text-sm grid gap-2">
          <Link href="/privacy">{t("footerPrivacy")}</Link>
          <Link href="/terms">{t("footerTerms")}</Link>
          <p className="muted leading-6">{t("footerLive")}</p>
          <p className="muted leading-6">{OPERATOR.contactEmail}</p>
          <p className="muted leading-6">
            {SECRETARY.name}: {SECRETARY.email}
          </p>
          <p className="muted leading-6">
            {SECRETARY.name} phone: <a href={`tel:${SECRETARY.phoneTel}`}>{SECRETARY.phone}</a>
          </p>
          <p className="muted leading-6">{t("licensingNotice")}</p>
          <p className="muted leading-6">{MARKETPLACE_DISCLAIMER}</p>
          <p className="muted leading-6">
            {OPERATOR.legalName} · ABN {OPERATOR.abn} · ACN {OPERATOR.acn}
          </p>
        </div>
      </div>
    </footer>
  );
}
