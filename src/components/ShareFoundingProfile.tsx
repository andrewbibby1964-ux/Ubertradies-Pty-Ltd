"use client";

import { useEffect, useMemo, useState } from "react";
import { shareProfileUrl } from "@/lib/founding";
import { useI18n } from "./I18nProvider";

export function ShareFoundingProfile({
  profileId,
  referralCode,
  businessName,
  referralCount,
  bonusCredits,
  remainingAwards,
}: {
  profileId: string;
  referralCode: string | null;
  businessName?: string | null;
  referralCount?: number;
  bonusCredits?: number;
  remainingAwards?: number;
}) {
  const { t } = useI18n();
  const [copied, setCopied] = useState(false);
  const [canNativeShare, setCanNativeShare] = useState(false);
  const url = useMemo(
    () => shareProfileUrl(profileId, referralCode, typeof window === "undefined" ? "https://ubertradies.site" : window.location.origin),
    [profileId, referralCode],
  );
  const text = businessName
    ? `${businessName} is listed on Uber Tradies. ${url}`
    : `View this Uber Tradies profile: ${url}`;

  useEffect(() => {
    setCanNativeShare(typeof navigator.share === "function");
  }, []);

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  }

  async function nativeShare() {
    if (!navigator.share) return;
    try {
      await navigator.share({ title: businessName || "Uber Tradies", text, url });
    } catch {
      // Ignore a cancelled share sheet.
    }
  }

  const smsHref = `sms:?&body=${encodeURIComponent(`${text}`)}`;
  const emailHref = `mailto:?subject=${encodeURIComponent(t("shareProfileTitle"))}&body=${encodeURIComponent(`${text}`)}`;
  const facebookHref = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`;
  const xHref = `https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}&url=${encodeURIComponent(url)}`;

  return (
    <section className="card p-5 grid gap-3" aria-labelledby="share-founding-profile">
      <h2 id="share-founding-profile" className="text-2xl">
        {t("shareProfileTitle")}
      </h2>
      <p className="muted leading-7">{t("shareProfileLead")}</p>
      <p className="text-sm break-all">
        <a href={url}>{url}</a>
      </p>
      {referralCode ? (
        <p className="text-sm">
          {t("foundingReferralCode")}: <strong>{referralCode}</strong>
        </p>
      ) : null}
      {typeof referralCount === "number" ? (
        <p className="text-sm">
          {t("referralCountLabel")}: {referralCount} · {t("referralBonusCreditsLabel")}: {bonusCredits ?? 0}
          {typeof remainingAwards === "number" ? ` · ${t("referralRemainingLabel")}: ${remainingAwards}` : ""}
        </p>
      ) : null}
      <div className="flex flex-wrap gap-2">
        <button type="button" className="btn btn-primary tap-target" onClick={copyLink}>
          {copied ? t("shareProfileCopied") : t("shareProfileCopy")}
        </button>
        {canNativeShare ? (
          <button type="button" className="btn btn-ghost tap-target" onClick={nativeShare}>
            {t("shareProfileNative")}
          </button>
        ) : null}
        <a className="btn btn-ghost tap-target" href={smsHref}>
          {t("shareProfileSms")}
        </a>
        <a className="btn btn-ghost tap-target" href={emailHref}>
          {t("shareProfileEmail")}
        </a>
        <a className="btn btn-ghost tap-target" href={facebookHref} rel="noreferrer" target="_blank">
          {t("shareProfileFacebook")}
        </a>
        <a className="btn btn-ghost tap-target" href={xHref} rel="noreferrer" target="_blank">
          {t("shareProfileX")}
        </a>
      </div>
      <p className="muted text-sm leading-6">{t("shareProfileBonusNote")}</p>
    </section>
  );
}
