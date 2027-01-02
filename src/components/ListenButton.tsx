"use client";

import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { useI18n } from "@/components/I18nProvider";

const KEY_PATHS = ["/", "/how-it-works", "/pricing", "/safety", "/secretary"];

function isKeyPage(pathname: string): boolean {
  if (KEY_PATHS.includes(pathname)) return true;
  return pathname.startsWith("/jobs/") || pathname.startsWith("/tradies/");
}

function pickVoice(): SpeechSynthesisVoice | null {
  const voices = window.speechSynthesis.getVoices();
  return voices.find((voice) => voice.lang.toLowerCase() === "en-au") ?? voices.find((voice) => voice.lang.toLowerCase().startsWith("en")) ?? null;
}

export function ListenButton() {
  const pathname = usePathname();
  const { t, locale } = useI18n();
  const [supported, setSupported] = useState(false);
  const [speaking, setSpeaking] = useState(false);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    setSupported(typeof window !== "undefined" && "speechSynthesis" in window);
    return () => {
      window.speechSynthesis?.cancel();
    };
  }, [pathname]);

  if (!supported || !isKeyPage(pathname)) return null;

  function pageText(): string {
    const main = document.getElementById("main-content");
    return (main?.innerText || document.body.innerText || "").replace(/\s+/g, " ").trim().slice(0, 4000);
  }

  function play() {
    const text = pageText();
    if (!text) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = locale === "en" ? "en-AU" : locale;
    const voices = window.speechSynthesis.getVoices();
    const voice =
      locale === "en"
        ? pickVoice()
        : voices.find((item) => item.lang.toLowerCase().startsWith(locale.toLowerCase())) ?? null;
    if (voice) utterance.voice = voice;
    utterance.onend = () => {
      setSpeaking(false);
      setPaused(false);
    };
    window.speechSynthesis.speak(utterance);
    setSpeaking(true);
    setPaused(false);
  }

  function pauseOrResume() {
    if (!speaking) {
      play();
      return;
    }
    if (paused) {
      window.speechSynthesis.resume();
      setPaused(false);
      return;
    }
    window.speechSynthesis.pause();
    setPaused(true);
  }

  function stop() {
    window.speechSynthesis.cancel();
    setSpeaking(false);
    setPaused(false);
  }

  return (
    <div className="listen-bar" role="region" aria-label={t("listenPageRegion")}>
      <button type="button" className="btn btn-primary tap-target" onClick={pauseOrResume} aria-pressed={speaking && !paused}>
        {speaking && !paused ? t("pauseListen") : paused ? t("resumeListen") : t("listenPage")}
      </button>
      <button type="button" className="btn btn-ghost tap-target" onClick={stop} disabled={!speaking && !paused}>
        {t("stopListen")}
      </button>
    </div>
  );
}
