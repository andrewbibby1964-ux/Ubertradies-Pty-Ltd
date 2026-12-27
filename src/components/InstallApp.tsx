"use client";

import { useEffect, useState } from "react";
import { PWA_INSTALL_DISMISS_KEY } from "@/lib/pwa";
import { useI18n } from "./I18nProvider";

type InstallPrompt = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
};

function isStandaloneDisplay() {
  const media = window.matchMedia("(display-mode: standalone)").matches;
  const iosStandalone = "standalone" in navigator && Boolean((navigator as Navigator & { standalone?: boolean }).standalone);
  return media || iosStandalone;
}

function isIosDevice() {
  const ua = window.navigator.userAgent;
  const iOS = /iPad|iPhone|iPod/.test(ua);
  const iPadOs = window.navigator.platform === "MacIntel" && window.navigator.maxTouchPoints > 1;
  return iOS || iPadOs;
}

function isIosSafari() {
  if (!isIosDevice()) return false;
  return !/CriOS|FxiOS|EdgiOS|OPiOS/.test(window.navigator.userAgent);
}

function readDismissed() {
  try {
    return window.localStorage.getItem(PWA_INSTALL_DISMISS_KEY) === "1";
  } catch {
    return false;
  }
}

function saveDismissed() {
  try {
    window.localStorage.setItem(PWA_INSTALL_DISMISS_KEY, "1");
  } catch {
    // Ignore private-mode storage failures.
  }
}

export function InstallApp() {
  const { t } = useI18n();
  const [prompt, setPrompt] = useState<InstallPrompt | null>(null);
  const [installed, setInstalled] = useState(true);
  const [dismissed, setDismissed] = useState(true);
  const [iosHint, setIosHint] = useState(false);
  const [privacyPending, setPrivacyPending] = useState(true);

  useEffect(() => {
    setInstalled(isStandaloneDisplay());
    setDismissed(readDismissed());
    setIosHint(isIosSafari() && !isStandaloneDisplay());
    const syncPrivacy = () => setPrivacyPending(document.body.classList.contains("has-privacy-notice"));
    syncPrivacy();
    const observer = new MutationObserver(syncPrivacy);
    observer.observe(document.body, { attributes: true, attributeFilter: ["class"] });

    function onPrompt(event: Event) {
      event.preventDefault();
      setPrompt(event as InstallPrompt);
    }
    function onInstalled() {
      setInstalled(true);
      setPrompt(null);
    }
    window.addEventListener("beforeinstallprompt", onPrompt);
    window.addEventListener("appinstalled", onInstalled);
    return () => {
      observer.disconnect();
      window.removeEventListener("beforeinstallprompt", onPrompt);
      window.removeEventListener("appinstalled", onInstalled);
    };
  }, []);

  if (installed || dismissed || privacyPending) return null;
  if (!prompt && !iosHint) return null;

  return (
    <aside className="install-app-banner" role="region" aria-label={t("installAppTitle")}>
      <div className="install-app-copy">
        <p className="install-app-title">{t("installAppTitle")}</p>
        <p className="install-app-hint">{iosHint && !prompt ? t("installAppIosHint") : t("installAppAndroidHint")}</p>
      </div>
      <div className="install-app-actions">
        {prompt ? (
          <button
            className="btn btn-primary"
            type="button"
            onClick={async () => {
              await prompt.prompt();
              const choice = await prompt.userChoice;
              setPrompt(null);
              if (choice.outcome === "accepted") setInstalled(true);
            }}
          >
            {t("installApp")}
          </button>
        ) : null}
        <button
          className="btn btn-ghost"
          type="button"
          onClick={() => {
            saveDismissed();
            setDismissed(true);
          }}
        >
          {t("installAppDismiss")}
        </button>
      </div>
    </aside>
  );
}
