"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { AUTH_CHANGED_EVENT, DEMO_SWITCHED_EVENT } from "@/lib/auth-events";
import { OPERATOR } from "@/lib/entity";
import { OfficialContacts } from "./OfficialContacts";
import { ShareUberTradies } from "./ShareUberTradies";
import { useI18n } from "./I18nProvider";
import { SupportCallLink } from "./SupportCall";

export function SiteFooter() {
  const { t } = useI18n();
  const pathname = usePathname();
  const [tradieViewer, setTradieViewer] = useState(false);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      try {
        const res = await fetch("/api/auth/me");
        const data = await res.json();
        if (cancelled) return;
        setTradieViewer(data.user?.role === "tradie" || data.user?.role === "admin");
      } catch {
        if (!cancelled) setTradieViewer(false);
      }
    }
    load();
    window.addEventListener(AUTH_CHANGED_EVENT, load);
    window.addEventListener(DEMO_SWITCHED_EVENT, load);
    return () => {
      cancelled = true;
      window.removeEventListener(AUTH_CHANGED_EVENT, load);
      window.removeEventListener(DEMO_SWITCHED_EVENT, load);
    };
  }, [pathname]);

  return (
    <footer className="mt-16 border-t border-[var(--line)] bg-[var(--sand)]">
      <div className="shell py-10 grid gap-8 md:grid-cols-3">
        <div>
          <p className="display text-xl">Ubertradies</p>
          <p className="mt-2 text-sm font-semibold">{OPERATOR.legalName}</p>
          <p className="muted mt-1 text-sm leading-6">
            <a href={OPERATOR.abrUrl} rel="noreferrer" target="_blank">{`ABN ${OPERATOR.abn}`}</a>
          </p>
          <p className="muted text-sm leading-6">{`ACN ${OPERATOR.acn}`}</p>
          <p className="muted mt-2 text-sm leading-6">{t("footerTagline")}</p>
          <p className="muted mt-2 text-sm leading-6">{t("guideLead")}</p>
          <p className="muted mt-2 text-sm leading-6">
            {t("uponFooterPledge")}{" "}
            <Link href="/upon">{t("uponReadMore")}</Link>
          </p>
          <p className="mt-2 text-sm leading-6 font-semibold">{t("uponFounderStatement")}</p>
        </div>
        <nav className="footer-nav text-sm grid gap-2" aria-label="Footer">
          <Link href="/tradies">{t("navFindProviders")}</Link>
          <Link href="/founding-tradies">{t("foundingCampaignNav")}</Link>
          <Link href="/grow">{t("growNav")}</Link>
          <Link href="/verification">{t("verificationPageTitle")}</Link>
          <Link href="/find-a-tradie">{t("audienceFindTradie")}</Link>
          <Link href="/find-a-contractor">{t("audienceFindContractor")}</Link>
          <Link href="/find-work">{t("audienceFindWork")}</Link>
          <Link href="/post-a-job">{t("audiencePostJob")}</Link>
          <Link href="/register-your-business">{t("audienceRegisterBusiness")}</Link>
          <Link href="/professional-services">{t("audienceProfessional")}</Link>
          <Link href="/training-and-skills">{t("audienceTraining")}</Link>
          <Link href="/international-marketplace">{t("audienceInternational")}</Link>
          {tradieViewer ? <Link href="/tradie/jobs">{t("openJobs")}</Link> : null}
          <Link href="/markets">{t("navMarkets")}</Link>
          <Link href="/categories">{t("footerDirectory")}</Link>
          {tradieViewer ? <Link href="/advertise">{t("footerAdvertise")}</Link> : null}
          <Link href="/promote">{t("footerPromote")}</Link>
          <Link href="/trades">{t("seoTradeGuides")}</Link>
          <Link href="/regions">{t("seoRegionGuides")}</Link>
          <Link href="/how-it-works">{t("navHowItWorks")}</Link>
          <Link href="/what-is-ubertradies">{t("whatIsUbertradiesNav")}</Link>
          <Link href="/pricing">{t("navPricing")}</Link>
          <Link href="/faq">{t("navFaq")}</Link>
          {tradieViewer ? <Link href="/benchmarks">{t("navBenchmarks")}</Link> : null}
          <Link href="/safety">{t("footerSafety")}</Link>
          <Link href="/complaints">{t("footerComplaints")}</Link>
          <Link href="/readiness">{t("navReadiness")}</Link>
          <Link href="/pathways">{t("navPathways")}</Link>
          <Link href="/secretary">{t("navSecretary")}</Link>
          <Link href="/contact">{t("contactPageTitle")}</Link>
          <Link href="/legal-identification">{t("footerLegalId")}</Link>
          <Link href="/building-contracts">{t("footerContracts")}</Link>
          <Link href="/insurance">{t("footerInsurance")}</Link>
          <Link href="/finance">{t("footerFinance")}</Link>
          {tradieViewer ? <Link href="/payments">{t("navCredits")}</Link> : null}
          <Link href="/upon">{t("uponFooterLink")}</Link>
          <Link href="/recommendations">{t("navRecommendations")}</Link>
          <Link href="/launch-status">{t("footerLaunch")}</Link>
        </nav>
        <div className="text-sm grid gap-2">
          <Link href="/privacy" className="tap-target">
            {t("footerPrivacy")}
          </Link>
          <Link href="/terms" className="tap-target">
            {t("termsOfUse")}
          </Link>
          <p className="muted leading-6">{t("footerLive")}</p>
          <p className="leading-6">
            <span className="font-semibold">{t("enquiriesLabel")}: </span>
            <a href="mailto:enquiries@ubertradies.org">enquiries@ubertradies.org</a>
          </p>
          <p className="leading-6">
            <span className="font-semibold">{t("supportLabel")}: </span>
            <a href="mailto:support@ubertradies.org">support@ubertradies.org</a>
          </p>
          <SupportCallLink />
          <p className="muted leading-6">{t("officialEmailNote")}</p>
          <OfficialContacts compact />
          <p className="muted leading-6">{t("licensingNotice")}</p>
          <p className="muted leading-6">{t("marketplaceDisclaimer")}</p>
          <p className="muted leading-6">
            {OPERATOR.legalName} · ABN {OPERATOR.abn} · ACN {OPERATOR.acn}
          </p>
          <ShareUberTradies compact />
        </div>
      </div>
    </footer>
  );
}
