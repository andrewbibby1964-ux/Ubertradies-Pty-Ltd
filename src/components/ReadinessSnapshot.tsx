"use client";

import { useEffect, useState } from "react";
import {
  READINESS_CHECKS,
  READINESS_LOCAL_STORAGE_KEY,
  READINESS_STORAGE_KEY,
  completedReadinessCount,
  emptyReadinessState,
  parseReadinessState,
  readinessProgressLabel,
  serializeReadinessState,
  toggleReadinessCheck,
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

function readStoredReadiness(): Record<string, boolean> {
  try {
    const local = localStorage.getItem(READINESS_LOCAL_STORAGE_KEY);
    if (local) return parseReadinessState(local);
  } catch {
    // Browser storage can be blocked; keep the checklist usable in memory.
  }
  try {
    return parseReadinessState(sessionStorage.getItem(READINESS_STORAGE_KEY));
  } catch {
    return emptyReadinessState();
  }
}

function writeStoredReadiness(checks: Record<string, boolean>) {
  const payload = serializeReadinessState(checks);
  try {
    localStorage.setItem(READINESS_LOCAL_STORAGE_KEY, payload);
  } catch {
    // Ignore quota or privacy-mode failures.
  }
  try {
    sessionStorage.setItem(READINESS_STORAGE_KEY, payload);
  } catch {
    // Ignore quota or privacy-mode failures.
  }
}

function clearStoredReadiness() {
  try {
    localStorage.removeItem(READINESS_LOCAL_STORAGE_KEY);
  } catch {
    // Ignore storage failures.
  }
  try {
    sessionStorage.removeItem(READINESS_STORAGE_KEY);
  } catch {
    // Ignore storage failures.
  }
}

export function ReadinessSnapshot() {
  const { t } = useI18n();
  const [checks, setChecks] = useState<Record<string, boolean>>(emptyReadinessState);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setChecks(readStoredReadiness());
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    writeStoredReadiness(checks);
  }, [checks, ready]);

  const complete = completedReadinessCount(checks);
  const total = READINESS_CHECKS.length;
  const progress = readinessProgressLabel(checks);

  return (
    <section className="card p-6" id="checklist" aria-labelledby="readiness-snapshot-heading">
      <p className="text-sm font-semibold text-[var(--forest)]">{t("readinessChecklist")}</p>
      <h2 id="readiness-snapshot-heading" className="text-3xl mt-1">
        {t("readinessSnapshotTitle")}
      </h2>
      <p className="muted mt-2 leading-7">{t("readinessSnapshotLead")}</p>
      <p className="notice mt-4 leading-7">
        {t("readinessPrivacyNote")} {t("readinessSessionNote")}
      </p>
      <div className="mt-5 flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-sm font-semibold">{t("readinessProgressLabel")}</p>
          <p className="display text-4xl mt-1" aria-live="polite" data-readiness-progress={progress}>
            {progress}
          </p>
          <p className="muted text-sm mt-1">{t("checksComplete", { complete, total })}</p>
        </div>
        <button
          type="button"
          className="btn btn-ghost"
          onClick={() => {
            const next = emptyReadinessState();
            setChecks(next);
            clearStoredReadiness();
          }}
        >
          {t("readinessReset")}
        </button>
      </div>
      <div
        className="readiness-progress mt-3"
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={total}
        aria-valuenow={complete}
        aria-label={t("readinessProgressLabel")}
      >
        <span style={{ width: `${(complete / total) * 100}%` }} />
      </div>
      <ul className="mt-4 grid gap-3">
        {READINESS_CHECKS.map((check, index) => {
          const keys = CHECK_KEYS[check.id as keyof typeof CHECK_KEYS];
          return (
            <li key={check.id} className="readiness-check">
              <label className="flex items-start gap-3 text-sm leading-6">
                <input
                  type="checkbox"
                  className="mt-1"
                  checked={Boolean(checks[check.id])}
                  onChange={(event) =>
                    setChecks((current) => toggleReadinessCheck(current, check.id, event.target.checked))
                  }
                />
                <span>
                  <span className="font-semibold">
                    {String(index + 1).padStart(2, "0")} / {t(keys.title)}
                  </span>
                  <span className="block muted">{t(keys.prompt)}</span>
                </span>
              </label>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
