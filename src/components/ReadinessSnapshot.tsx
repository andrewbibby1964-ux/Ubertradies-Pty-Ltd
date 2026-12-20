"use client";

import { useEffect, useState } from "react";
import { READINESS_PRIVACY_NOTE } from "@/lib/entity";
import {
  READINESS_CHECKS,
  READINESS_STORAGE_KEY,
  completedReadinessCount,
  emptyReadinessState,
} from "@/lib/readiness";

export function ReadinessSnapshot() {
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
      <p className="text-sm font-semibold text-[var(--copper)]">Readiness snapshot</p>
      <h2 id="readiness-snapshot-heading" className="text-3xl mt-1">
        Get your facts in order first
      </h2>
      <p className="muted mt-2 leading-7">
        This checklist is a private planning aid. It does not collect documents, send anything to Uber Tradies, or
        guarantee approval, licensing, recognition, employment, insurance or international acceptance.
      </p>
      <p className="notice mt-4">{READINESS_PRIVACY_NOTE} Your progress is held only in this browser session.</p>
      <p className="mt-4 text-sm font-semibold">
        {complete}/{READINESS_CHECKS.length} checks complete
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
                  {String(index + 1).padStart(2, "0")} / {check.title}
                </span>
                <span className="block muted">{check.prompt}</span>
              </span>
            </label>
          </li>
        ))}
      </ul>
    </section>
  );
}
