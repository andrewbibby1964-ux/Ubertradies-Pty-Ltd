"use client";

import { useMemo, useState } from "react";
import { tradeName } from "@/lib/constants";
import type { MessageKey } from "@/lib/i18n/dictionaries";
import {
  searchSpecialties,
  specialtiesGroupedBySector,
  specialtyBySlug,
  type Specialty,
  type SpecialtySector,
} from "@/lib/specialties";
import { useI18n } from "./I18nProvider";

function sectorLabelKey(sector: SpecialtySector): MessageKey {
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

export function SpecialtyPicker({
  specialtySlug,
  onSelect,
  onClear,
}: {
  specialtySlug: string;
  onSelect: (specialty: Specialty) => void;
  onClear: () => void;
}) {
  const { t } = useI18n();
  const [query, setQuery] = useState("");
  const selected = specialtySlug ? specialtyBySlug(specialtySlug) : undefined;
  const matches = useMemo(() => searchSpecialties(query).slice(0, 24), [query]);
  const grouped = useMemo(() => specialtiesGroupedBySector(matches), [matches]);

  return (
    <div className="grid gap-2">
      <label className="field">
        <span>{t("specialtyPickerLabel")}</span>
        <input
          className="input"
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder={t("specialtyPickerPlaceholder")}
          autoComplete="off"
        />
      </label>
      {selected ? (
        <p className="text-sm">
          {t("specialtySelected")}: <strong>{selected.name}</strong> ({tradeName(selected.parentCategory)} ·{" "}
          {t(sectorLabelKey(selected.sector))}){" "}
          <button type="button" className="btn btn-ghost !py-1 !px-2 text-sm" onClick={onClear}>
            {t("specialtyClear")}
          </button>
        </p>
      ) : (
        <p className="muted text-sm leading-6">{t("specialtyOtherSkillsHelp")}</p>
      )}
      {query.trim() ? (
        <div className="card p-2 grid gap-2 max-h-72 overflow-auto">
          {matches.length === 0 ? (
            <p className="muted px-2 py-2 text-sm">{t("specialtyNoResults")}</p>
          ) : (
            grouped.map((group) => (
              <div key={group.sector}>
                <p className="muted px-2 pt-1 text-xs font-semibold uppercase tracking-wide">{t(sectorLabelKey(group.sector))}</p>
                <ul className="grid gap-1">
                  {group.items.map((item) => (
                    <li key={item.slug}>
                      <button
                        type="button"
                        className="w-full text-left rounded-lg px-3 py-2 hover:bg-[var(--sand)]"
                        onClick={() => {
                          onSelect(item);
                          setQuery("");
                        }}
                      >
                        <span className="font-semibold">{item.name}</span>
                        <span className="muted block text-sm">
                          {tradeName(item.parentCategory)} · {item.keywords.slice(0, 3).join(", ")}
                        </span>
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            ))
          )}
        </div>
      ) : null}
    </div>
  );
}

export const PENDING_SPECIALTY_KEY = "ut_pending_specialty";
