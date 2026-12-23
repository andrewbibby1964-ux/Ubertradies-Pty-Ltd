"use client";

import { useEffect, useState } from "react";
import { useI18n } from "./I18nProvider";

type InstallPrompt = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
};

export function InstallApp() {
  const { t } = useI18n();
  const [prompt, setPrompt] = useState<InstallPrompt | null>(null);
  const [installed, setInstalled] = useState(false);

  useEffect(() => {
    const standalone = window.matchMedia("(display-mode: standalone)").matches;
    setInstalled(standalone);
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
      window.removeEventListener("beforeinstallprompt", onPrompt);
      window.removeEventListener("appinstalled", onInstalled);
    };
  }, []);

  if (installed) return null;

  return (
    <div className="flex flex-wrap items-center gap-2">
      {prompt ? (
        <button
          className="btn btn-ghost !py-1.5 !px-3 text-sm"
          type="button"
          onClick={async () => {
            await prompt.prompt();
            setPrompt(null);
          }}
        >
          {t("installApp")}
        </button>
      ) : (
        <p className="text-xs muted">{t("installAppHint")}</p>
      )}
    </div>
  );
}
