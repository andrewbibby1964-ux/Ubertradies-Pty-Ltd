"use client";

import { useEffect, useRef, useState } from "react";
import { useI18n } from "./I18nProvider";

export const PRIVACY_NOTICE_KEY = "ut_privacy_notice";
export const PRIVACY_NOTICE_VALUE = "accepted";

function readAcknowledgement(): boolean {
  try {
    if (window.localStorage.getItem(PRIVACY_NOTICE_KEY) === PRIVACY_NOTICE_VALUE) return true;
  } catch {
    // Ignore private-mode storage failures.
  }
  return document.cookie.split(";").some((part) => part.trim() === `${PRIVACY_NOTICE_KEY}=${PRIVACY_NOTICE_VALUE}`);
}

function saveAcknowledgement() {
  try {
    window.localStorage.setItem(PRIVACY_NOTICE_KEY, PRIVACY_NOTICE_VALUE);
  } catch {
    // Ignore private-mode storage failures.
  }
  document.cookie = `${PRIVACY_NOTICE_KEY}=${PRIVACY_NOTICE_VALUE}; path=/; max-age=31536000; samesite=lax`;
}

export function PrivacyNotice() {
  const { t } = useI18n();
  const [visible, setVisible] = useState(false);
  const noticeRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setVisible(!readAcknowledgement());
  }, []);

  useEffect(() => {
    document.body.classList.toggle("has-privacy-notice", visible);
    return () => document.body.classList.remove("has-privacy-notice");
  }, [visible]);

  useEffect(() => {
    if (!visible || !noticeRef.current) return;
    const node = noticeRef.current;
    const updateHeight = () => {
      document.body.style.setProperty("--privacy-notice-height", `${node.offsetHeight}px`);
    };
    updateHeight();
    const observer = new ResizeObserver(updateHeight);
    observer.observe(node);
    return () => {
      observer.disconnect();
      document.body.style.removeProperty("--privacy-notice-height");
    };
  }, [visible]);

  if (!visible) return null;

  return (
    <div ref={noticeRef} className="privacy-notice" role="region" aria-label={t("privacyPolicy")}>
      <p className="privacy-notice-copy">
        {t("privacyNoticeText")}{" "}
        <a href="/privacy">{t("privacyPolicy")}</a>
        {" · "}
        <a href="/terms">{t("termsOfUse")}</a>
      </p>
      <button
        className="btn btn-primary privacy-notice-accept"
        type="button"
        onClick={() => {
          saveAcknowledgement();
          setVisible(false);
        }}
      >
        {t("privacyNoticeAccept")}
      </button>
    </div>
  );
}
