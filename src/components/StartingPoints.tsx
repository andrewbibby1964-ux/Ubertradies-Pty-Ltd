"use client";

import Link from "next/link";
import { useState } from "react";
import { useI18n } from "./I18nProvider";

const STARTING_POINTS = [
  {
    id: "explore",
    step: "01",
    title: "startExploreTitle",
    prompt: "startExplorePrompt",
    heading: "startExploreHeading",
    body: "startExploreBody",
    links: [
      { href: "/categories", label: "exploreCta" },
      { href: "/tradies", label: "browseLiveProviders" },
    ],
  },
  {
    id: "skills",
    step: "02",
    title: "startSkillsTitle",
    prompt: "startSkillsPrompt",
    heading: "startSkillsHeading",
    body: "startSkillsBody",
    links: [
      { href: "/readiness#skill-stages", label: "seeSkillStages" },
      { href: "/pathways", label: "officialTrainingSources" },
    ],
  },
  {
    id: "learn",
    step: "03",
    title: "startLearnTitle",
    prompt: "startLearnPrompt",
    heading: "startLearnHeading",
    body: "startLearnBody",
    links: [
      { href: "/pathways#training", label: "findPathway" },
      { href: "/tradies?trade=nurse-education", label: "browseEducators" },
    ],
  },
  {
    id: "independent",
    step: "04",
    title: "startIndependentTitle",
    prompt: "startIndependentPrompt",
    heading: "startIndependentHeading",
    body: "startIndependentBody",
    links: [
      { href: "/readiness#independent-work", label: "understandWorkChoices" },
      { href: "/register?role=provider", label: "listSkillOrBusiness" },
    ],
  },
  {
    id: "opportunity",
    step: "05",
    title: "startOpportunityTitle",
    prompt: "startOpportunityPrompt",
    heading: "startOpportunityHeading",
    body: "startOpportunityBody",
    links: [
      { href: "/safety", label: "openSafetyGuide" },
      { href: "/#customer-information", label: "openCustomerForm" },
    ],
  },
  {
    id: "project",
    step: "06",
    title: "startProjectTitle",
    prompt: "startProjectPrompt",
    heading: "startProjectHeading",
    body: "startProjectBody",
    links: [
      { href: "/readiness#project-teams", label: "exploreProjectTeams" },
      { href: "/jobs/new", label: "postProjectRequest" },
    ],
  },
] as const;

export function StartingPoints() {
  const { t } = useI18n();
  const [selected, setSelected] = useState<string | null>(null);
  const current = STARTING_POINTS.find((item) => item.id === selected) ?? null;

  return (
    <section className="mt-10" id="starting-points" aria-labelledby="starting-points-heading">
      <h2 id="starting-points-heading" className="text-3xl">
        {t("startWhereYouAre")}
      </h2>
      <p className="muted mt-2 max-w-3xl leading-7">{t("startWhereYouAreLead")}</p>
      <div className="mt-5 grid gap-3 md:grid-cols-2 xl:grid-cols-3">
        {STARTING_POINTS.map((item) => {
          const active = selected === item.id;
          return (
            <button
              key={item.id}
              type="button"
              className={`card p-5 text-left ${active ? "ring-2 ring-[var(--forest)]" : ""}`}
              aria-pressed={active}
              onClick={() => setSelected(active ? null : item.id)}
            >
              <p className="text-sm font-semibold text-[var(--forest)]">
                {item.step} · {t(item.title)}
              </p>
              <p className="mt-2 leading-6">{t(item.prompt)}</p>
            </button>
          );
        })}
      </div>
      <div className="card mt-5 p-6" aria-live="polite">
        {current ? (
          <>
            <p className="text-sm font-semibold text-[var(--forest)]">
              {current.step} · {t("guidance")}
            </p>
            <h3 className="text-2xl mt-1">{t(current.heading)}</h3>
            <p className="muted mt-2 leading-7">{t(current.body)}</p>
            <div className="mt-4 flex flex-wrap gap-3">
              {current.links.map((link) => (
                <Link key={link.href} href={link.href} className="btn btn-primary">
                  {t(link.label)}
                </Link>
              ))}
              <button type="button" className="btn btn-ghost" onClick={() => setSelected(null)}>
                {t("clearChoice")}
              </button>
            </div>
          </>
        ) : (
          <>
            <h3 className="text-2xl">{t("publicNextStep")}</h3>
            <p className="muted mt-2 leading-7">{t("chooseStartingPoint")}</p>
          </>
        )}
      </div>
    </section>
  );
}
