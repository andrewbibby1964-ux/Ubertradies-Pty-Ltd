"use client";

import Link from "next/link";
import { FOUR_STEP_ROUTE } from "@/lib/roadmap";
import { useI18n } from "./I18nProvider";

const STEP_CTA = {
  explore: "exploreOccupationFamilies",
  prepare: "openWorkReadiness",
  check: "useSafetyChecklist",
  connect: "requestQuoteOrService",
} as const;

export function FourStepRoute() {
  const { t } = useI18n();
  return (
    <section className="mt-10" id="four-steps" aria-labelledby="four-steps-heading">
      <h2 id="four-steps-heading" className="text-3xl">
        {t("fourStepsTitle")}
      </h2>
      <p className="muted mt-2 max-w-3xl leading-7">{t("fourStepsLead")}</p>
      <ol className="mt-5 grid gap-4 md:grid-cols-2">
        {FOUR_STEP_ROUTE.map((step) => (
          <li key={step.id} className="card p-6">
            <p className="text-sm font-semibold text-[var(--forest)]">
              {step.step} · {step.status}
            </p>
            <h3 className="text-2xl mt-2">{step.title}</h3>
            <p className="mt-1 font-semibold">{step.heading}</p>
            <p className="muted mt-2 leading-7">{step.body}</p>
            <Link href={step.href} className="btn btn-ghost mt-4">
              {t(STEP_CTA[step.id])}
            </Link>
          </li>
        ))}
      </ol>
    </section>
  );
}
