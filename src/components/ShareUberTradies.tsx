"use client";

import { useEffect, useState } from "react";
import { nativeSharePayload, shareLinks } from "@/lib/share";
import { useI18n } from "./I18nProvider";

export function ShareUberTradies({
  compact = false,
  url,
  text,
  subject,
}: {
  compact?: boolean;
  url?: string;
  text?: string;
  subject?: string;
}) {
  const { t } = useI18n();
  const [copied, setCopied] = useState(false);
  const [canNativeShare, setCanNativeShare] = useState(false);
  const shareUrl = url || "https://ubertradies.site";
  const shareText = text || t("shareText");
  const links = shareLinks(shareUrl, shareText, subject || t("shareEmailSubject"));

  useEffect(() => {
    setCanNativeShare(typeof navigator.share === "function");
  }, []);

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  }

  async function nativeShare() {
    if (!navigator.share) return;
    try {
      await navigator.share(nativeSharePayload(shareUrl, shareText));
    } catch {
      // Ignore a cancelled share sheet.
    }
  }

  return (
    <section className={`share-bar ${compact ? "share-bar-compact" : "card p-5"}`} aria-labelledby="share-uber-tradies">
      <h2 id="share-uber-tradies" className={compact ? "text-base font-semibold" : "text-2xl"}>
        {t("shareUberTradies")}
      </h2>
      {compact ? null : <p className="muted mt-2 leading-7">{t("shareLead")}</p>}
      <div className="mt-3 flex flex-wrap gap-2">
        {canNativeShare ? (
          <button type="button" className="btn btn-primary tap-target" onClick={nativeShare}>
            {t("shareNative")}
          </button>
        ) : null}
        <button type="button" className="btn btn-ghost tap-target" onClick={copyLink}>
          {copied ? t("shareCopied") : t("shareCopyLink")}
        </button>
        <a className="btn btn-ghost tap-target" href={links.whatsapp} rel="noreferrer" target="_blank">
          {t("shareWhatsApp")}
        </a>
        <a className="btn btn-ghost tap-target" href={links.facebook} rel="noreferrer" target="_blank">
          {t("shareFacebook")}
        </a>
        <a className="btn btn-ghost tap-target" href={links.x} rel="noreferrer" target="_blank">
          {t("shareX")}
        </a>
        <a className="btn btn-ghost tap-target" href={links.linkedin} rel="noreferrer" target="_blank">
          {t("shareLinkedIn")}
        </a>
        <a className="btn btn-ghost tap-target" href={links.email}>
          {t("shareEmail")}
        </a>
      </div>
      <p className="sr-only" aria-live="polite">
        {copied ? t("shareCopied") : ""}
      </p>
    </section>
  );
}
