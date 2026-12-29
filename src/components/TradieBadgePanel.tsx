"use client";

import { useState } from "react";
import { tradieBadgeHtml, tradieBadgeSvgUrl, tradieProfileUrl } from "@/lib/tradie-badge";
import { useI18n } from "./I18nProvider";

export function TradieBadgePanel({ tradieId, businessName }: { tradieId: string; businessName: string }) {
  const { t } = useI18n();
  const [copied, setCopied] = useState(false);
  const html = tradieBadgeHtml(tradieId, businessName);

  async function copyHtml() {
    try {
      await navigator.clipboard.writeText(html);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  }

  return (
    <section className="card p-6">
      <h2 className="text-2xl">{t("badgeTitle")}</h2>
      <p className="muted mt-2 text-sm leading-6">{t("badgeLead")}</p>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className="mt-4" src={tradieBadgeSvgUrl(tradieId)} alt="" width={220} height={48} />
      <p className="mt-3 break-all text-sm">{tradieProfileUrl(tradieId)}</p>
      <button className="btn btn-ghost mt-3" type="button" onClick={copyHtml}>
        {copied ? t("badgeCopied") : t("badgeCopyHtml")}
      </button>
    </section>
  );
}
