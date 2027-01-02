"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { tradeName } from "@/lib/constants";
import {
  SPECIALTIES,
  SPECIALTY_LETTERS,
  searchSpecialties,
  specialtiesGroupedByLetter,
  specialtyPath,
  type SpecialtySectorFilter,
} from "@/lib/specialties";
import { useI18n } from "./I18nProvider";
import type { MessageKey } from "@/lib/i18n/dictionaries";

const SECTOR_PILLS: { id: SpecialtySectorFilter; labelKey: MessageKey }[] = [
  { id: "all", labelKey: "sectorAll" },
  { id: "trades", labelKey: "sectorTrades" },
  { id: "medical", labelKey: "sectorMedical" },
  { id: "disability", labelKey: "sectorDisability" },
  { id: "professions", labelKey: "sectorProfessions" },
  { id: "training", labelKey: "sectorTraining" },
  { id: "labour", labelKey: "sectorLabour" },
];

export function SpecialtyDirectory() {
  const { t } = useI18n();
  const [query, setQuery] = useState("");
  const [sector, setSector] = useState<SpecialtySectorFilter>("all");
  const matches = useMemo(() => searchSpecialties(query, SPECIALTIES, sector), [query, sector]);
  const groups = useMemo(() => specialtiesGroupedByLetter(matches), [matches]);
  const visibleLetters = new Set(groups.map((group) => group.letter));

  return (
    <section className="mt-8" id="specialty-directory">
      <h2 className="text-2xl">{t("specialtyDirectoryTitle")}</h2>
      <p className="muted mt-2 max-w-3xl leading-7">{t("specialtyDirectoryLead")}</p>
      <label className="field mt-4">
        <span>{t("specialtySearchLabel")}</span>
        <input
          className="input"
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder={t("specialtySearchPlaceholder")}
          autoComplete="off"
          enterKeyHint="search"
        />
      </label>
      <div className="sector-pills mt-4" role="group" aria-label={t("sectorFilterLabel")}>
        {SECTOR_PILLS.map((pill) => {
          const selected = sector === pill.id;
          return (
            <button
              key={pill.id}
              type="button"
              className={`sector-pill tap-target${selected ? " is-selected" : ""}`}
              aria-pressed={selected}
              onClick={() => setSector(pill.id)}
            >
              {t(pill.labelKey)}
            </button>
          );
        })}
      </div>
      <p className="muted mt-2 text-sm" aria-live="polite">
        {t("specialtyCount", { count: matches.length, total: SPECIALTIES.length })}
      </p>
      <nav className="az-bar mt-4" aria-label={t("specialtyAzJump")}>
        {SPECIALTY_LETTERS.map((letter) => {
          const enabled = visibleLetters.has(letter);
          return enabled ? (
            <a key={letter} href={`#specialty-letter-${letter}`} className="az-letter tap-target">
              {letter}
            </a>
          ) : (
            <span key={letter} className="az-letter is-disabled" aria-hidden="true">
              {letter}
            </span>
          );
        })}
      </nav>
      {groups.length === 0 ? (
        <p className="notice mt-6">{t("specialtyNoResults")}</p>
      ) : (
        groups.map((group) => (
          <section key={group.letter} id={`specialty-letter-${group.letter}`} className="specialty-letter-section mt-8">
            <h3 className="text-xl">{group.letter}</h3>
            <div className="grid-cards mt-3">
              {group.items.map((item) => (
                <Link key={item.slug} href={specialtyPath(item.slug)} className="card p-5 no-underline">
                  <h4 className="text-xl">{item.name}</h4>
                  <p className="muted mt-2 text-sm leading-6">{item.description}</p>
                  <p className="mt-3 text-sm">
                    {t("specialtyParentCategory")}: {tradeName(item.parentCategory)}
                  </p>
                  <p className="muted mt-1 text-sm">
                    {t("specialtySectorLabel")}: {t(sectorLabelKey(item.sector))}
                  </p>
                  {item.licenceReminder ? (
                    <p className="muted mt-2 text-sm leading-6">{t("specialtyLicenceReminder")}</p>
                  ) : null}
                </Link>
              ))}
            </div>
          </section>
        ))
      )}
    </section>
  );
}

function sectorLabelKey(sector: Exclude<SpecialtySectorFilter, "all">): MessageKey {
  switch (sector) {
    case "trades":
      return "sectorTrades";
    case "medical":
      return "sectorMedical";
    case "disability":
      return "sectorDisability";
    case "professions":
      return "sectorProfessions";
    case "training":
      return "sectorTraining";
    case "labour":
      return "sectorLabour";
    default: {
      const exhaustive: never = sector;
      return exhaustive;
    }
  }
}
