"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useI18n } from "./I18nProvider";

type InviteState = {
  inviteUrl: string | null;
  inviteKind: "tradie" | "customer" | "partner";
  referralCount: number;
  bonusCredits: number;
  remainingAwards: number;
  visits: number;
  signups: number;
  promisesReward: boolean;
};

export function InvitePanel() {
  const { t } = useI18n();
  const [data, setData] = useState<InviteState | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    fetch("/api/invite/me")
      .then((res) => res.json())
      .then((payload) => {
        if (payload.inviteUrl) setData(payload);
      })
      .catch(() => undefined);
  }, []);

  if (!data?.inviteUrl) return null;

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(data!.inviteUrl!);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  }

  return (
    <section className="card p-6 mt-6">
      <h2 className="text-2xl">{t("inviteTitle")}</h2>
      <p className="muted mt-2 leading-7">{t("inviteLead")}</p>
      {data.promisesReward ? (
        <p className="mt-3 leading-7">{t("referralBonusNote")}</p>
      ) : (
        <p className="mt-3 leading-7">{t("referralNoReward")}</p>
      )}
      <p className="muted mt-2 text-sm leading-6">{t("referralActiveTrigger")}</p>
      <p className="mt-3 break-all text-sm">{data.inviteUrl}</p>
      <div className="mt-3 flex flex-wrap gap-3">
        <button className="btn btn-primary" type="button" onClick={copyLink}>
          {copied ? t("inviteCopied") : t("inviteCopy")}
        </button>
        <Link href="/referral-terms" className="btn btn-ghost">
          {t("referralTermsTitle")}
        </Link>
      </div>
      <p className="muted mt-3 text-sm">
        {t("inviteStats", { visits: data.visits, signups: data.signups, awards: data.referralCount })}
      </p>
    </section>
  );
}
