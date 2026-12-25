"use client";

import { FormEvent, useCallback, useEffect, useId, useRef, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { interpolate } from "@/lib/i18n/interpolate";
import { localeMeta, type LocaleCode } from "@/lib/i18n/locales";
import type { VoiceMessageKey } from "@/lib/i18n/voice-en";
import { speechLocaleFor } from "@/lib/voice/speech-locales";
import {
  localizeVoiceResult,
  routeVoiceCommand,
  routeVoiceDestination,
  VOICE_EXAMPLE_SUGGESTIONS,
  type VoiceDestinationId,
  type VoiceRouteResult,
  type VoiceSuggestion,
} from "@/lib/voice/intent-router";
import { useI18n } from "./I18nProvider";

type SpeechRecognitionLike = {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  start: () => void;
  stop: () => void;
  abort: () => void;
  onresult: ((event: SpeechRecognitionResultEventLike) => void) | null;
  onerror: ((event: { error?: string }) => void) | null;
  onend: (() => void) | null;
};

type SpeechRecognitionResultEventLike = {
  resultIndex: number;
  results: ArrayLike<{
    isFinal: boolean;
    0: { transcript: string };
  }>;
};

type SpeechRecognitionConstructor = new () => SpeechRecognitionLike;

function getSpeechRecognition(): SpeechRecognitionConstructor | null {
  if (typeof window === "undefined") return null;
  const speechWindow = window as Window & {
    SpeechRecognition?: SpeechRecognitionConstructor;
    webkitSpeechRecognition?: SpeechRecognitionConstructor;
  };
  return speechWindow.SpeechRecognition ?? speechWindow.webkitSpeechRecognition ?? null;
}

function speakText(text: string, locale: LocaleCode, muted: boolean) {
  if (muted || typeof window === "undefined" || !window.speechSynthesis) return;
  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  const tag = speechLocaleFor(locale);
  utterance.lang = tag;
  const voices = window.speechSynthesis.getVoices();
  const match =
    voices.find((voice) => voice.lang === tag) ??
    voices.find((voice) => {
      const language = tag.split("-")[0]?.toLowerCase() ?? "";
      const voiceLang = voice.lang.toLowerCase();
      return voiceLang === language || voiceLang.startsWith(`${language}-`);
    });
  if (match) utterance.voice = match;
  window.speechSynthesis.speak(utterance);
}

function spokenCopy(locale: LocaleCode, key: VoiceMessageKey, vars?: Record<string, string>) {
  const dictionary = getDictionary(locale);
  return interpolate(dictionary[key] ?? "", vars);
}

function ReplyText({ text }: { text: string }) {
  const parts = text.split(/(\+?\d[\d\s-]{6,}\d|[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,})/gi);
  return (
    <>
      {parts.map((part, index) =>
        /@|\d/.test(part) && (part.includes("@") || part.trim().startsWith("+") || /\d{3}/.test(part)) ? (
          <bdi key={`${part}-${index}`} dir="ltr">
            {part}
          </bdi>
        ) : (
          <span key={`${part}-${index}`}>{part}</span>
        ),
      )}
    </>
  );
}

export function VoiceGuide() {
  const { locale, dir, t, setLocale } = useI18n();
  const router = useRouter();
  const pathname = usePathname();
  const panelId = useId();
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);
  const panelRef = useRef<HTMLElement | null>(null);
  const [open, setOpen] = useState(false);
  const [listening, setListening] = useState(false);
  const [muted, setMuted] = useState(false);
  const [supported, setSupported] = useState(true);
  const [transcript, setTranscript] = useState("");
  const [typed, setTyped] = useState("");
  const [reply, setReply] = useState("");
  const [lastResult, setLastResult] = useState<VoiceRouteResult | null>(null);
  const [suggestions, setSuggestions] = useState<VoiceSuggestion[]>(VOICE_EXAMPLE_SUGGESTIONS);
  const [busy, setBusy] = useState(false);
  const [voiceFallback, setVoiceFallback] = useState(false);

  useEffect(() => {
    setSupported(Boolean(getSpeechRecognition()));
  }, []);

  useEffect(() => {
    if (typeof window === "undefined" || !window.speechSynthesis) {
      setVoiceFallback(true);
      return;
    }
    const tag = speechLocaleFor(locale);
    const language = tag.split("-")[0]?.toLowerCase() ?? locale.toLowerCase();
    function refreshVoices() {
      const voices = window.speechSynthesis.getVoices();
      if (voices.length === 0) return;
      const native = voices.some((voice) => {
        const voiceLang = voice.lang.toLowerCase();
        return voiceLang === tag.toLowerCase() || voiceLang === language || voiceLang.startsWith(`${language}-`);
      });
      setVoiceFallback(!native);
    }
    refreshVoices();
    window.speechSynthesis.addEventListener("voiceschanged", refreshVoices);
    return () => window.speechSynthesis.removeEventListener("voiceschanged", refreshVoices);
  }, [locale]);

  useEffect(() => {
    if (!lastResult) return;
    const localized = localizeVoiceResult(lastResult, locale);
    setReply(spokenCopy(locale, localized.spokenKey, localized.spokenVars));
  }, [lastResult, locale]);

  const applyResult = useCallback(
    (result: VoiceRouteResult, spokenLocale: LocaleCode) => {
      const localized = localizeVoiceResult(result, spokenLocale);
      const text = spokenCopy(spokenLocale, localized.spokenKey, localized.spokenVars);
      setLastResult(result);
      setReply(text);
      speakText(text, spokenLocale, muted);

      switch (result.kind) {
        case "language":
          setLocale(result.locale);
          return;
        case "back":
          if (typeof window !== "undefined" && window.history.length > 1) router.back();
          else router.push("/");
          return;
        case "navigate":
        case "contact":
          router.push(result.href);
          return;
        case "unclear":
          setSuggestions(result.suggestions);
          return;
        default: {
          const exhaustive: never = result;
          return exhaustive;
        }
      }
    },
    [muted, router, setLocale],
  );

  const handleUtterance = useCallback(
    (value: string) => {
      const trimmed = value.trim();
      if (!trimmed) return;
      setTranscript(trimmed);
      setBusy(true);
      const result = routeVoiceCommand(trimmed, locale);
      const nextLocale = result.kind === "language" ? result.locale : locale;
      applyResult(result, nextLocale);
      setBusy(false);
    },
    [applyResult, locale],
  );

  const stopListening = useCallback(() => {
    recognitionRef.current?.stop();
    setListening(false);
  }, []);

  const startListening = useCallback(() => {
    const Recognition = getSpeechRecognition();
    if (!Recognition) {
      setSupported(false);
      return;
    }
    recognitionRef.current?.abort();
    const recognition = new Recognition();
    recognition.lang = speechLocaleFor(locale);
    recognition.continuous = false;
    recognition.interimResults = true;
    recognition.onresult = (event) => {
      let interim = "";
      let finalText = "";
      for (let index = event.resultIndex; index < event.results.length; index += 1) {
        const piece = event.results[index];
        const text = piece?.[0]?.transcript ?? "";
        if (piece?.isFinal) finalText += text;
        else interim += text;
      }
      if (interim) setTranscript(interim);
      if (finalText.trim()) handleUtterance(finalText);
    };
    recognition.onerror = () => {
      setListening(false);
      const text = spokenCopy(locale, "voiceSpeakMicError");
      setReply(text);
      speakText(text, locale, muted);
    };
    recognition.onend = () => setListening(false);
    recognitionRef.current = recognition;
    setTranscript("");
    setListening(true);
    recognition.start();
  }, [handleUtterance, locale, muted]);

  useEffect(() => {
    if (!listening) return;
    if (recognitionRef.current) recognitionRef.current.lang = speechLocaleFor(locale);
  }, [listening, locale]);

  useEffect(() => {
    return () => {
      recognitionRef.current?.abort();
      if (typeof window !== "undefined") window.speechSynthesis?.cancel();
    };
  }, []);

  useEffect(() => {
    if (open && panelRef.current) panelRef.current.scrollTop = 0;
  }, [open, reply, locale]);

  useEffect(() => {
    if (!open) return;
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") {
        stopListening();
        setOpen(false);
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, stopListening]);

  function onTypedSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    handleUtterance(typed);
    setTyped("");
  }

  function onChip(destination: VoiceDestinationId) {
    const result = routeVoiceDestination(destination);
    applyResult(result, locale);
  }

  if (pathname === "/login" || pathname === "/register") return null;

  return (
    <div className="voice-guide" dir={dir} data-testid="voice-guide">
      {open ? (
        <section
          ref={panelRef}
          id={panelId}
          className="voice-guide-panel card"
          role="dialog"
          aria-modal="false"
          aria-labelledby={`${panelId}-title`}
          data-testid="voice-guide-panel"
        >
          <div className="voice-guide-head">
            <div>
              <h2 id={`${panelId}-title`} className="text-xl">
                {t("voiceGuideTitle")}
              </h2>
            </div>
            <button
              type="button"
              className="btn btn-ghost voice-guide-close"
              aria-label={t("voiceGuideClose")}
              onClick={() => { stopListening(); setOpen(false); }}
            >
              {t("voiceGuideClose")}
            </button>
          </div>

          <div className="voice-guide-listen">
            <button
              type="button"
              className={`voice-guide-mic ${listening ? "is-listening" : ""}`}
              aria-pressed={listening}
              aria-label={listening ? t("voiceGuideStop") : t("voiceGuideStart")}
              onClick={() => (listening ? stopListening() : startListening())}
              data-testid="voice-guide-mic"
            >
              <MicIcon />
            </button>
            <div>
              <p className="font-semibold" aria-live="polite">
                {listening ? t("voiceGuideStop") : t("voiceGuideStart")}
              </p>
              <p className="muted mt-1 text-sm leading-5">
                {listening ? t("voiceGuideListening") : t("voiceGuideIdle")}
              </p>
              {listening ? <span className="voice-guide-pulse" aria-hidden="true" /> : null}
            </div>
          </div>

          {!supported ? <p className="notice text-sm leading-6">{t("voiceGuideMicUnsupported")}</p> : null}
          {voiceFallback ? (
            <p className="notice text-sm leading-6" data-testid="voice-guide-fallback">
              {t("voiceGuideVoiceFallback", { language: localeMeta(locale).label })}
            </p>
          ) : (
            <p className="muted text-sm leading-6">{t("voiceGuideVoiceReady", { language: localeMeta(locale).label })}</p>
          )}

          <div className="voice-guide-examples">
            <p className="label">{t("voiceGuideExamples")}</p>
            <div className="voice-guide-chips">
              {suggestions.map((item) => (
                <button
                  key={`${item.destination}-${item.href}`}
                  type="button"
                  className="btn btn-ghost voice-guide-chip"
                  onClick={() => onChip(item.destination)}
                >
                  {t(item.labelKey)}
                </button>
              ))}
            </div>
          </div>

          {reply ? (
            <p className="voice-guide-reply" aria-live="polite" data-testid="voice-guide-reply">
              <span className="label">{t("voiceResponseLabel")}</span>
              <span className="mt-1 block voice-guide-reply-text">
                <ReplyText text={reply} />
              </span>
            </p>
          ) : null}

          <form className="grid gap-2" onSubmit={onTypedSubmit}>
            <label className="field">
              <span>{t("voiceGuideTypeLabel")}</span>
              <input
                className="input"
                value={typed}
                onChange={(event) => setTyped(event.target.value)}
                placeholder={t("voiceGuideTypePlaceholder")}
                data-testid="voice-guide-input"
              />
            </label>
            <button className="btn btn-primary" type="submit" disabled={busy || !typed.trim()} data-testid="voice-guide-go">
              {busy ? t("voiceStatusWorking") : t("voiceGuideTypeSubmit")}
            </button>
          </form>

          <button
            type="button"
            className="btn btn-ghost w-full"
            aria-pressed={muted}
            onClick={() => {
              setMuted((value) => {
                const next = !value;
                if (next && typeof window !== "undefined") window.speechSynthesis?.cancel();
                return next;
              });
            }}
          >
            {muted ? t("voiceGuideUnmute") : t("voiceGuideMute")}
          </button>

          <div className="voice-guide-transcript" aria-live="polite">
            <p className="label">{t("voiceGuideTranscript")}</p>
            <p className="mt-1 min-h-8 text-sm leading-5">{transcript || t("voiceGuideTranscriptEmpty")}</p>
          </div>

        </section>
      ) : null}

      <button
        type="button"
        className="voice-guide-fab"
        aria-expanded={open}
        aria-controls={panelId}
        aria-label={open ? t("voiceGuideClose") : t("voiceGuideOpen")}
        onClick={() => {
          if (open) stopListening();
          setOpen((value) => !value);
        }}
        data-testid="voice-guide-toggle"
      >
        <MicIcon />
      </button>
      <span className="sr-only">{localeMeta(locale).label}</span>
    </div>
  );
}

function MicIcon() {
  return (
    <svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.8">
      <rect x="9" y="3.5" width="6" height="11" rx="3" />
      <path d="M6.5 11.5a5.5 5.5 0 0 0 11 0" />
      <path d="M12 17v3.5" />
      <path d="M9 20.5h6" />
    </svg>
  );
}
