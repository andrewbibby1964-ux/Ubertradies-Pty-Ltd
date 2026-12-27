"use client";

import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { DEMO_SWITCHED_EVENT } from "@/lib/auth-events";
import { useI18n } from "./I18nProvider";

const ROLES = [
  { role: "customer", labelKey: "demoCustomer" },
  { role: "tradie", labelKey: "demoTradie" },
] as const;

export function DemoSwitcher({ currentRole }: { currentRole?: string | null }) {
  const { t } = useI18n();
  const router = useRouter();
  const pathname = usePathname();
  const [busy, setBusy] = useState<string | null>(null);
  const stayHere = pathname === "/secretary" || pathname.startsWith("/jobs");

  async function switchRole(role: string) {
    setBusy(role);
    try {
      const res = await fetch("/api/auth/demo", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ role }),
      });
      if (!res.ok) throw new Error("Could not switch demo role");
      window.dispatchEvent(new Event(DEMO_SWITCHED_EVENT));
      if (!stayHere) {
        const next = new URLSearchParams(window.location.search).get("next");
        const safeNext = next && next.startsWith("/") && !next.startsWith("//") ? next : "/dashboard";
        router.push(pathname === "/login" ? safeNext : role === "tradie" ? "/tradie/jobs" : "/dashboard");
      }
      router.refresh();
    } finally {
      setBusy(null);
    }
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      <span className="text-xs font-semibold uppercase tracking-wide text-[var(--ink-soft)]">{t("tryDemoRole")}</span>
      {ROLES.map((item) => (
        <button
          key={item.role}
          type="button"
          className={`btn ${currentRole === item.role ? "btn-forest" : "btn-ghost"} text-sm`}
          onClick={() => switchRole(item.role)}
          disabled={busy !== null}
        >
          {busy === item.role ? t("switching") : t(item.labelKey)}
        </button>
      ))}
    </div>
  );
}
