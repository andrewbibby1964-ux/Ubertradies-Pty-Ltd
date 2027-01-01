"use client";

import { useEffect, useState } from "react";
import {
  getSpeechRecognitionConstructor,
  isSpeechRecognitionSupported,
  type SpeechRecognitionLike,
} from "@/lib/voice/speech-recognition";

export function VoiceDictateButton({
  label,
  onText,
}: {
  label: string;
  onText: (text: string) => void;
}) {
  const [supported, setSupported] = useState(false);
  const [listening, setListening] = useState(false);

  useEffect(() => {
    setSupported(isSpeechRecognitionSupported(window));
  }, []);

  if (!supported) return null;

  function start() {
    const Ctor = getSpeechRecognitionConstructor(window);
    if (!Ctor) return;
    const recognition: SpeechRecognitionLike = new Ctor();
    recognition.lang = "en-AU";
    recognition.continuous = false;
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;
    recognition.onresult = (event) => {
      const transcript = event.results[0]?.[0]?.transcript?.trim();
      if (transcript) onText(transcript);
    };
    recognition.onend = () => setListening(false);
    recognition.onerror = () => setListening(false);
    setListening(true);
    recognition.start();
  }

  return (
    <button type="button" className="btn btn-ghost tap-target" onClick={start} aria-label={label} aria-pressed={listening}>
      {listening ? "Listening…" : "Dictate"}
    </button>
  );
}
