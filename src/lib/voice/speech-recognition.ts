export type SpeechRecognitionLike = {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  maxAlternatives: number;
  start: () => void;
  stop: () => void;
  abort: () => void;
  onresult: ((event: SpeechRecognitionResultEventLike) => void) | null;
  onerror: ((event: { error?: string }) => void) | null;
  onend: (() => void) | null;
  onstart: (() => void) | null;
};

export type SpeechRecognitionResultEventLike = {
  resultIndex: number;
  results: ArrayLike<{
    isFinal: boolean;
    0: { transcript: string };
  }>;
};

export type SpeechRecognitionConstructor = new () => SpeechRecognitionLike;

export type MicIssue =
  | "unsupported"
  | "insecure"
  | "permission"
  | "service"
  | "audio-capture"
  | "no-speech"
  | "network"
  | "language"
  | "start-failed"
  | "aborted"
  | "unknown";

export type SpeechWindow = {
  SpeechRecognition?: SpeechRecognitionConstructor;
  webkitSpeechRecognition?: SpeechRecognitionConstructor;
  speechSynthesis?: { cancel: () => void };
  isSecureContext?: boolean;
  navigator?: {
    userAgent?: string;
    platform?: string;
    maxTouchPoints?: number;
  };
};

export function getSpeechRecognitionConstructor(
  win: SpeechWindow | null | undefined,
): SpeechRecognitionConstructor | null {
  if (!win) return null;
  return win.SpeechRecognition ?? win.webkitSpeechRecognition ?? null;
}

export function isSpeechRecognitionSupported(win: SpeechWindow | null | undefined): boolean {
  return Boolean(getSpeechRecognitionConstructor(win));
}

export function isSecureSpeechContext(win: SpeechWindow | null | undefined): boolean {
  if (!win) return false;
  return win.isSecureContext !== false;
}

export function isAppleMobileBrowser(win: SpeechWindow | null | undefined): boolean {
  const ua = win?.navigator?.userAgent ?? "";
  const platform = win?.navigator?.platform ?? "";
  const touchPoints = win?.navigator?.maxTouchPoints ?? 0;
  if (/iPhone|iPad|iPod/i.test(ua)) return true;
  return platform === "MacIntel" && touchPoints > 1;
}

export function recognitionSettingsFor(appleMobile: boolean): {
  continuous: boolean;
  interimResults: boolean;
  maxAlternatives: number;
} {
  return {
    continuous: false,
    interimResults: !appleMobile,
    maxAlternatives: 1,
  };
}

export function cancelSpeechPlayback(win: SpeechWindow | null | undefined): void {
  try {
    win?.speechSynthesis?.cancel();
  } catch {
    // Some mobile browsers throw if synthesis was never started.
  }
}

export function classifySpeechError(error: string | undefined): MicIssue {
  switch (error) {
    case "aborted":
      return "aborted";
    case "not-allowed":
      return "permission";
    case "service-not-allowed":
      return "service";
    case "audio-capture":
      return "audio-capture";
    case "no-speech":
      return "no-speech";
    case "network":
      return "network";
    case "language-not-supported":
      return "language";
    case "bad-grammar":
      return "unknown";
    default:
      return "unknown";
  }
}

export function shouldFocusCommandInput(issue: MicIssue): boolean {
  switch (issue) {
    case "unsupported":
    case "insecure":
    case "permission":
    case "service":
    case "audio-capture":
    case "start-failed":
      return true;
    case "no-speech":
    case "network":
    case "language":
    case "aborted":
    case "unknown":
      return false;
    default: {
      const exhaustive: never = issue;
      return exhaustive;
    }
  }
}

export function shouldSpeakMicIssue(issue: MicIssue): boolean {
  switch (issue) {
    case "no-speech":
    case "network":
    case "language":
    case "unknown":
      return true;
    case "unsupported":
    case "insecure":
    case "permission":
    case "service":
    case "audio-capture":
    case "start-failed":
    case "aborted":
      return false;
    default: {
      const exhaustive: never = issue;
      return exhaustive;
    }
  }
}

export function micIssueMessageKey(
  issue: MicIssue,
):
  | "voiceGuideMicUnsupported"
  | "voiceGuideMicPermissionDenied"
  | "voiceGuideMicServiceBlocked"
  | "voiceGuideMicAudioCapture"
  | "voiceGuideMicNoSpeech"
  | "voiceGuideMicNetwork"
  | "voiceGuideMicInsecure"
  | "voiceGuideMicStartFailed"
  | "voiceGuideMicLanguage"
  | "voiceSpeakMicError"
  | null {
  switch (issue) {
    case "unsupported":
      return "voiceGuideMicUnsupported";
    case "insecure":
      return "voiceGuideMicInsecure";
    case "permission":
      return "voiceGuideMicPermissionDenied";
    case "service":
      return "voiceGuideMicServiceBlocked";
    case "audio-capture":
      return "voiceGuideMicAudioCapture";
    case "no-speech":
      return "voiceGuideMicNoSpeech";
    case "network":
      return "voiceGuideMicNetwork";
    case "language":
      return "voiceGuideMicLanguage";
    case "start-failed":
      return "voiceGuideMicStartFailed";
    case "unknown":
      return "voiceSpeakMicError";
    case "aborted":
      return null;
    default: {
      const exhaustive: never = issue;
      return exhaustive;
    }
  }
}

export function collectRecognitionTranscript(event: SpeechRecognitionResultEventLike): {
  interim: string;
  finalText: string;
} {
  let interim = "";
  let finalText = "";
  for (let index = event.resultIndex; index < event.results.length; index += 1) {
    const piece = event.results[index];
    const text = piece?.[0]?.transcript ?? "";
    if (piece?.isFinal) finalText += text;
    else interim += text;
  }
  return { interim, finalText };
}

export function configureSpeechRecognition(
  recognition: SpeechRecognitionLike,
  lang: string,
  appleMobile: boolean,
): void {
  const settings = recognitionSettingsFor(appleMobile);
  recognition.lang = lang;
  recognition.continuous = settings.continuous;
  recognition.interimResults = settings.interimResults;
  recognition.maxAlternatives = settings.maxAlternatives;
}

export function startSpeechRecognition(recognition: SpeechRecognitionLike): MicIssue | null {
  try {
    recognition.start();
    return null;
  } catch {
    return "start-failed";
  }
}

export function stopSpeechRecognition(recognition: SpeechRecognitionLike | null | undefined): void {
  if (!recognition) return;
  try {
    recognition.stop();
  } catch {
    try {
      recognition.abort();
    } catch {
      // Ignore stop failures from an already-ended session.
    }
  }
}

export function abortSpeechRecognition(recognition: SpeechRecognitionLike | null | undefined): void {
  if (!recognition) return;
  recognition.onresult = null;
  recognition.onerror = null;
  recognition.onend = null;
  recognition.onstart = null;
  try {
    recognition.abort();
  } catch {
    // Ignore abort failures from an already-ended session.
  }
}
