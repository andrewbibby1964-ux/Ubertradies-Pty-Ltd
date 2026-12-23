"use client";

import Link from "next/link";
import { useI18n } from "./I18nProvider";

const STEPS = [
  {
    id: "explore",
    step: "1",
    title: "stepExplore",
    status: "availableNow",
    heading: "exploreHeading",
    body: "exploreBody",
    href: "/categories",
    label: "exploreCta",
  },
  {
    id: "prepare",
    step: "2",
    title: "stepPrepare",
    status: "availableNow",
    heading: "prepareHeading",
    body: "prepareBody",
    href: "/readiness",
    label: "prepareCta",
  },
  {
    id: "check",
    step: "3",
    title: "stepCheck",
    status: "availableNow",
    heading: "checkHeading",
    body: "checkBody",
    href: "/safety",
    label: "checkCta",
  },
  {
    id: "connect",
    step: "4",
    title: "stepConnect",
    status: "liveWorldwide",
    heading: "connectHeading",
    body: "connectBody",
    href: "/#customer-information",
    label: "connectCta",
  },
] as const;

export function FourStepRoute() {
  const { t } = useI18n();
  return (
    <section className="mt-10" id="four-steps" aria-labelledby="four-steps-heading">
      <h2 id="four-steps-heading" className="text-3xl">
        {t("fourStepsTitle")}
      </h2>
      <p className="muted mt-2 max-w-3xl leading-7">{t("fourStepsLead")}</p>
      <ol className="mt-5 grid gap-4 md:grid-cols-2">
        {STEPS.map((step) => (
          <li key={step.id} className="card p-6">
            <p className="text-sm font-semibold text-[var(--forest)]">
              {step.step} · {t(step.status)}
            </p>
            <h3 className="text-2xl mt-2">{t(step.title)}</h3>
            <p className="mt-1 font-semibold">{t(step.heading)}</p>
            <p className="muted mt-2 leading-7">{t(step.body)}</p>
            <Link href={step.href} className="btn btn-ghost mt-4">
              {t(step.label)}
            </Link>
          </li>
        ))}
      </ol>
    </section>
  );
}
