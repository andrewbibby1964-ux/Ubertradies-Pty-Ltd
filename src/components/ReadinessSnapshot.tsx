"use client";

import { useEffect, useState } from "react";
import { READINESS_PRIVACY_NOTE } from "@/lib/entity";
import {
  READINESS_CHECKS,
  READINESS_STORAGE_KEY,
  completedReadinessCount,
  emptyReadinessState,
} from "@/lib/readiness";
import { useI18n } from "./I18nProvider";

const CHECK_KEYS = {
  purpose: { title: "checkPurpose", prompt: "checkPurposePrompt" },
  location: { title: "checkLocation", prompt: "checkLocationPrompt" },
  scope: { title: "checkScope", prompt: "checkScopePrompt" },
  evidence: { title: "checkEvidence", prompt: "checkEvidencePrompt" },
  "official-source": { title: "checkOfficial", prompt: "checkOfficialPrompt" },
  readability: { title: "checkReadability", prompt: "checkReadabilityPrompt" },
  privacy: { title: "checkPrivacy", prompt: "checkPrivacyPrompt" },
  "final-check": { title: "checkFinal", prompt: "checkFinalPrompt" },
} as const;

export function ReadinessSnapshot() {
  const { t } = useI18n();
  const [checks, setChecks] = useState<Record<string, boolean>>(emptyReadinessState);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    try {
      const raw = sessionStorage.getItem(READINESS_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Record<string, unknown>;
        const next = emptyReadinessState();
        for (const check of READINESS_CHECKS) {
          next[check.id] = parsed[check.id] === true;
        }
        setChecks(next);
      }
    } catch {
      sessionStorage.removeItem(READINESS_STORAGE_KEY);
    }
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    sessionStorage.setItem(READINESS_STORAGE_KEY, JSON.stringify(checks));
  }, [checks, ready]);

  const complete = completedReadinessCount(checks);

  return (
    <section className="card p-6" aria-labelledby="readiness-snapshot-heading">
      <p className="text-sm font-semibold text-[var(--forest)]">{t("readinessSnapshot")}</p>
      <h2 id="readiness-snapshot-heading" className="text-3xl mt-1">
        {t("readinessSnapshotTitle")}
      </h2>
      <p className="muted mt-2 leading-7">{t("readinessSnapshotLead")}</p>
      <p className="notice mt-4">
        {READINESS_PRIVACY_NOTE} {t("readinessSessionNote")}
      </p>
      <p className="mt-4 text-sm font-semibold">
        {t("checksComplete", { complete, total: READINESS_CHECKS.length })}
      </p>
      <ul className="mt-4 grid gap-3">
        {READINESS_CHECKS.map((check, index) => (
          <li key={check.id}>
            <label className="flex items-start gap-3 text-sm leading-6">
              <input
                type="checkbox"
                className="mt-1"
                checked={Boolean(checks[check.id])}
                onChange={(event) =>
                  setChecks((current) => ({
                    ...current,
                    [check.id]: event.target.checked,
                  }))
                }
              />
              <span>
                <span className="font-semibold">
                  {String(index + 1).padStart(2, "0")} / {t(CHECK_KEYS[check.id as keyof typeof CHECK_KEYS].title)}
                </span>
                <span className="block muted">{t(CHECK_KEYS[check.id as keyof typeof CHECK_KEYS].prompt)}</span>
              </span>
            </label>
          </li>
        ))}
      </ul>
    </section>
  );
}
