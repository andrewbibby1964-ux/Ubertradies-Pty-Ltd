"use client";

import Link from "next/link";
import { useI18n } from "./I18nProvider";

const NEED_WORKERS = [
  { href: "/jobs/new", title: "gateHomeownerTitle", body: "gateHomeownerBody", cta: "gateHomeownerCta" },
  { href: "/jobs/new?intent=quote", title: "gateBusinessTitle", body: "gateBusinessBody", cta: "gateBusinessCta" },
  { href: "/jobs/new?listing=tender", title: "gateGovernmentTitle", body: "gateGovernmentBody", cta: "gateGovernmentCta" },
] as const;

const NEED_WORK = [
  { href: "/register?role=provider", title: "gateWorkerTitle", body: "gateWorkerBody", cta: "gateWorkerCta" },
  { href: "/pathways", title: "gateCareerTitle", body: "gateCareerBody", cta: "gateCareerCta" },
  { href: "/tradies?workMode=international", title: "gateWorldwideTitle", body: "gateWorldwideBody", cta: "gateWorldwideCta" },
] as const;

const CHOICES = [
  { href: "/tradie/jobs", title: "choiceWorkTitle", body: "choiceWorkBody", cta: "choiceWorkCta" },
  { href: "/tradies", title: "choicePeopleTitle", body: "choicePeopleBody", cta: "choicePeopleCta" },
  { href: "/tradie/profile", title: "choicePlaceTitle", body: "choicePlaceBody", cta: "choicePlaceCta" },
  { href: "/tradie/profile#job-alerts", title: "choiceTermsTitle", body: "choiceTermsBody", cta: "choiceTermsCta" },
] as const;

const ONE_STOP = [
  { href: "/pathways", title: "oneStopLicenceTitle", body: "oneStopLicenceBody" },
  { href: "/categories#training", title: "oneStopTrainingTitle", body: "oneStopTrainingBody" },
  { href: "/finance", title: "oneStopFinanceTitle", body: "oneStopFinanceBody" },
  { href: "/insurance", title: "oneStopInsuranceTitle", body: "oneStopInsuranceBody" },
] as const;

export function StartingGate({ showTradiePaths = true }: { showTradiePaths?: boolean }) {
  const { t } = useI18n();
  const choices = showTradiePaths ? CHOICES : CHOICES.filter((item) => item.href === "/tradies");
  return (
    <section className="shell py-8" id="starting-gate" aria-labelledby="starting-gate-heading">
      <div className="flex flex-wrap gap-2">
        <p className="badge badge-ok">{t("heroOpenGate")}</p>
        <p className="badge badge-muted">{t("guideBadge")}</p>
      </div>
      <h2 id="starting-gate-heading" className="text-3xl mt-3">
        {t("startGateTitle")}
      </h2>
      <p className="muted mt-2 max-w-3xl leading-7">{t("startGateLead")}</p>
      <div className="mt-5" id="pathway-guide">
        <h3 className="text-2xl">{t("guideTitle")}</h3>
        <p className="muted mt-2 max-w-3xl leading-7">{t("guideLead")}</p>
        <div className={`mt-4 grid gap-3${showTradiePaths ? " md:grid-cols-2" : ""}`}>
          <article className="card p-5">
            <h4 className="text-xl">{t("guideNeedWorkersTitle")}</h4>
            <p className="muted text-sm mt-2 leading-6">{t("guideNeedWorkersBody")}</p>
            <ol className="mt-3 grid list-decimal gap-2 pl-5 text-sm leading-6">
              <li>{t("guideWorkersStep1")}</li>
              <li>{t("guideWorkersStep2")}</li>
              <li>{t("guideWorkersStep3")}</li>
              <li>{t("guideWorkersStep4")}</li>
            </ol>
          </article>
          {showTradiePaths ? (
            <article className="card p-5">
              <h4 className="text-xl">{t("guideNeedWorkTitle")}</h4>
              <p className="muted text-sm mt-2 leading-6">{t("guideNeedWorkBody")}</p>
              <ol className="mt-3 grid list-decimal gap-2 pl-5 text-sm leading-6">
                <li>{t("guideWorkStep1")}</li>
                <li>{t("guideWorkStep2")}</li>
                <li>{t("guideWorkStep3")}</li>
                <li>{t("guideWorkStep4")}</li>
              </ol>
            </article>
          ) : null}
        </div>
        <p className="notice mt-4 leading-7">{t("guideNextBody")}</p>
        <div className="mt-4 flex flex-wrap gap-3">
          <Link href="/how-it-works" className="btn btn-ghost">{t("guideHowCta")}</Link>
          <Link href="/pathways" className="btn btn-ghost">{t("guidePathwaysCta")}</Link>
          <Link href="/readiness" className="btn btn-ghost">{t("guideReadinessCta")}</Link>
        </div>
      </div>
      <div className="mt-5">
        <h3 className="text-2xl">{t("easyStartTitle")}</h3>
        <p className="muted mt-2 max-w-3xl leading-7">{t("easyStartLead")}</p>
        <ol className="mt-4 grid gap-3 md:grid-cols-3">
          <li className="card p-4">
            <p className="text-sm font-semibold text-[var(--forest)]">1</p>
            <p className="mt-1 font-semibold">{t("easyStepLanguage")}</p>
          </li>
          <li className="card p-4">
            <p className="text-sm font-semibold text-[var(--forest)]">2</p>
            <p className="mt-1 font-semibold">{t("easyStepChoose")}</p>
          </li>
          <li className="card p-4">
            <p className="text-sm font-semibold text-[var(--forest)]">3</p>
            <p className="mt-1 font-semibold">{t("easyStepDetails")}</p>
          </li>
        </ol>
      </div>
      <div className="card panel-forest mt-4 p-5">
        <h3 className="text-2xl">{t("gateIndependentTitle")}</h3>
        <p className="mt-2 leading-7 opacity-90">{t("gateIndependentBody")}</p>
      </div>
      <div className="notice mt-4 leading-7">{t("gateOwnConditions")}</div>

      <div className="mt-8" id="your-choices">
        <h3 className="text-2xl">{t("choiceTitle")}</h3>
        <p className="muted mt-2 max-w-3xl leading-7">{t("choiceLead")}</p>
        <div className="grid-cards mt-4">
          {choices.map((item) => (
            <Link key={item.title} href={item.href} className="card p-5 no-underline">
              <h4 className="text-xl">{t(item.title)}</h4>
              <p className="muted text-sm mt-2 leading-6">{t(item.body)}</p>
              <p className="mt-3 text-sm font-semibold text-[var(--forest)]">{t(item.cta)}</p>
            </Link>
          ))}
        </div>
      </div>

      <div className={`mt-6 grid gap-4${showTradiePaths ? " md:grid-cols-2" : ""}`}>
        <a href="#need-workers" className="card panel-forest p-6 no-underline">
          <h3 className="text-2xl">{t("needWorkersTitle")}</h3>
          <p className="mt-2 leading-7 opacity-90">{t("needWorkersBody")}</p>
          <p className="mt-4 text-sm font-semibold">{t("heroOpenGate")}</p>
        </a>
        {showTradiePaths ? (
          <a href="#need-work" className="card p-6 no-underline">
            <h3 className="text-2xl">{t("needWorkTitle")}</h3>
            <p className="muted mt-2 leading-7">{t("needWorkBody")}</p>
            <p className="mt-4 text-sm font-semibold text-[var(--forest)]">{t("heroOpenGate")}</p>
          </a>
        ) : null}
      </div>

      <div className={`mt-8 grid gap-6${showTradiePaths ? " lg:grid-cols-2" : ""}`}>
        <div id="need-workers">
          <h3 className="text-2xl">{t("needWorkersTitle")}</h3>
          <p className="muted mt-2 leading-7">{t("needWorkersBody")}</p>
          <div className="mt-4 grid gap-3">
            {NEED_WORKERS.map((item) => (
              <Link key={item.href} href={item.href} className="card p-5 no-underline">
                <h4 className="text-xl">{t(item.title)}</h4>
                <p className="muted text-sm mt-2 leading-6">{t(item.body)}</p>
                <p className="mt-3 text-sm font-semibold text-[var(--forest)]">{t(item.cta)}</p>
              </Link>
            ))}
          </div>
        </div>
        {showTradiePaths ? (
          <div id="need-work">
            <h3 className="text-2xl">{t("needWorkTitle")}</h3>
            <p className="muted mt-2 leading-7">{t("needWorkBody")}</p>
            <div className="mt-4 grid gap-3">
              {NEED_WORK.map((item) => (
                <Link key={item.href} href={item.href} className="card p-5 no-underline">
                  <h4 className="text-xl">{t(item.title)}</h4>
                  <p className="muted text-sm mt-2 leading-6">{t(item.body)}</p>
                  <p className="mt-3 text-sm font-semibold text-[var(--forest)]">{t(item.cta)}</p>
                </Link>
              ))}
            </div>
          </div>
        ) : null}
      </div>

      <div className="mt-8">
        <h3 className="text-2xl">{t("oneStopTitle")}</h3>
        <p className="muted mt-2 max-w-3xl leading-7">{t("oneStopLead")}</p>
        <div className="grid-cards mt-4">
          {ONE_STOP.map((item) => (
            <Link key={item.href} href={item.href} className="card p-5 no-underline">
              <h4 className="text-xl">{t(item.title)}</h4>
              <p className="muted text-sm mt-2 leading-6">{t(item.body)}</p>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
