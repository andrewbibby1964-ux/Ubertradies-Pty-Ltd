"use client";

import { PUBLIC_ROADMAP } from "@/lib/constants";
import { useI18n } from "./I18nProvider";

export function LaunchRoadmap() {
  const { t } = useI18n();
  return (
    <ol className="grid gap-3 md:grid-cols-3">
      {PUBLIC_ROADMAP.map((step, index) => (
        <li key={step.id} className="card p-4">
          <p className="text-sm font-semibold text-[var(--forest)]">
            {String(index + 1).padStart(2, "0")} · {step.status === "live" ? t("liveNow") : step.status === "next" ? t("next") : t("later")}
          </p>
          <p className="mt-2 font-semibold leading-6">
            {roadmapLabel(step.id, t)}
          </p>
        </li>
      ))}
    </ol>
  );
}

function roadmapLabel(
  id: (typeof PUBLIC_ROADMAP)[number]["id"],
  t: (key: "liveTradingTitle" | "remoteCrossBorder" | "multilingualAccess") => string,
) {
  switch (id) {
    case "worldwide_live":
      return t("liveTradingTitle");
    case "cross_border":
      return t("remoteCrossBorder");
    case "multilingual":
      return t("multilingualAccess");
    default: {
      const exhaustive: never = id;
      return exhaustive;
    }
  }
}
