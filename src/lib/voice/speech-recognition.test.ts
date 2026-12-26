import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { describe, it } from "node:test";
import { LOCALES } from "../i18n/locales.ts";
import { getDictionary, en } from "../i18n/dictionaries.ts";
import {
  abortSpeechRecognition,
  cancelSpeechPlayback,
  classifySpeechError,
  collectRecognitionTranscript,
  configureSpeechRecognition,
  getSpeechRecognitionConstructor,
  isAppleMobileBrowser,
  isSecureSpeechContext,
  isSpeechRecognitionSupported,
  micIssueMessageKey,
  recognitionSettingsFor,
  shouldFocusCommandInput,
  shouldSpeakMicIssue,
  startSpeechRecognition,
  stopSpeechRecognition,
  type SpeechRecognitionLike,
} from "./speech-recognition.ts";

const voiceGuideSource = readFileSync(new URL("../../components/VoiceGuide.tsx", import.meta.url), "utf8");
const middlewareSource = readFileSync(new URL("../../middleware.ts", import.meta.url), "utf8");
const nextConfigSource = readFileSync(new URL("../../../next.config.ts", import.meta.url), "utf8");

class FakeRecognition implements SpeechRecognitionLike {
  lang = "";
  continuous = true;
  interimResults = false;
  maxAlternatives = 0;
  started = 0;
  stopped = 0;
  aborted = 0;
  failStart = false;
  onresult: SpeechRecognitionLike["onresult"] = null;
  onerror: SpeechRecognitionLike["onerror"] = null;
  onend: SpeechRecognitionLike["onend"] = null;
  onstart: SpeechRecognitionLike["onstart"] = null;
  start() {
    this.started += 1;
    if (this.failStart) throw new Error("InvalidStateError");
    this.onstart?.();
  }
  stop() {
    this.stopped += 1;
    this.onend?.();
  }
  abort() {
    this.aborted += 1;
    this.onend?.();
  }
}

describe("Speech recognition support detection", () => {
  it("prefers the standard constructor and falls back to webkitSpeechRecognition", () => {
    class Standard {}
    class Webkit {}
    assert.equal(getSpeechRecognitionConstructor({ SpeechRecognition: Standard as never }), Standard);
    assert.equal(getSpeechRecognitionConstructor({ webkitSpeechRecognition: Webkit as never }), Webkit);
    assert.equal(
      getSpeechRecognitionConstructor({
        SpeechRecognition: Standard as never,
        webkitSpeechRecognition: Webkit as never,
      }),
      Standard,
    );
    assert.equal(isSpeechRecognitionSupported({}), false);
    assert.equal(isSpeechRecognitionSupported(null), false);
  });

  it("treats missing secure-context as insecure and HTTPS as secure", () => {
    assert.equal(isSecureSpeechContext({ isSecureContext: true }), true);
    assert.equal(isSecureSpeechContext({ isSecureContext: false }), false);
    assert.equal(isSecureSpeechContext({}), true);
  });

  it("detects iPhone, iPad, and iPadOS desktop user agents", () => {
    assert.equal(isAppleMobileBrowser({ navigator: { userAgent: "Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X)" } }), true);
    assert.equal(isAppleMobileBrowser({ navigator: { userAgent: "Mozilla/5.0 (iPad; CPU OS 16_0 like Mac OS X)" } }), true);
    assert.equal(
      isAppleMobileBrowser({ navigator: { userAgent: "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)", platform: "MacIntel", maxTouchPoints: 5 } }),
      true,
    );
    assert.equal(
      isAppleMobileBrowser({ navigator: { userAgent: "Mozilla/5.0 (Linux; Android 14)", platform: "Linux armv8l", maxTouchPoints: 5 } }),
      false,
    );
  });
});

describe("Speech recognition session control", () => {
  it("cancels speech synthesis before a new listening session", () => {
    let cancelled = 0;
    cancelSpeechPlayback({
      speechSynthesis: {
        cancel() {
          cancelled += 1;
        },
      },
    });
    assert.equal(cancelled, 1);
    cancelSpeechPlayback({
      speechSynthesis: {
        cancel() {
          throw new Error("not started");
        },
      },
    });
  });

  it("uses iOS-safe recognition settings and keeps desktop interim results", () => {
    assert.deepEqual(recognitionSettingsFor(true), {
      continuous: false,
      interimResults: false,
      maxAlternatives: 1,
    });
    assert.deepEqual(recognitionSettingsFor(false), {
      continuous: false,
      interimResults: true,
      maxAlternatives: 1,
    });
    const recognition = new FakeRecognition();
    configureSpeechRecognition(recognition, "en-AU", true);
    assert.equal(recognition.lang, "en-AU");
    assert.equal(recognition.continuous, false);
    assert.equal(recognition.interimResults, false);
    configureSpeechRecognition(recognition, "ja-JP", false);
    assert.equal(recognition.lang, "ja-JP");
    assert.equal(recognition.interimResults, true);
  });

  it("starts, stops, and recovers from a thrown start()", () => {
    const recognition = new FakeRecognition();
    assert.equal(startSpeechRecognition(recognition), null);
    assert.equal(recognition.started, 1);
    stopSpeechRecognition(recognition);
    assert.equal(recognition.stopped, 1);
    recognition.failStart = true;
    assert.equal(startSpeechRecognition(recognition), "start-failed");
    abortSpeechRecognition(recognition);
    assert.equal(recognition.aborted, 1);
    assert.equal(recognition.onresult, null);
    assert.equal(recognition.onerror, null);
    assert.equal(recognition.onend, null);
  });

  it("collects interim and final transcripts", () => {
    const collected = collectRecognitionTranscript({
      resultIndex: 0,
      results: [
        { isFinal: false, 0: { transcript: "find a " } },
        { isFinal: true, 0: { transcript: "plumber" } },
      ],
    });
    assert.equal(collected.interim, "find a ");
    assert.equal(collected.finalText, "plumber");
  });
});

describe("Speech recognition error handling", () => {
  it("maps browser error codes to recoverable microphone issues", () => {
    assert.equal(classifySpeechError("not-allowed"), "permission");
    assert.equal(classifySpeechError("service-not-allowed"), "service");
    assert.equal(classifySpeechError("audio-capture"), "audio-capture");
    assert.equal(classifySpeechError("no-speech"), "no-speech");
    assert.equal(classifySpeechError("network"), "network");
    assert.equal(classifySpeechError("aborted"), "aborted");
    assert.equal(classifySpeechError("language-not-supported"), "language");
    assert.equal(classifySpeechError("something-else"), "unknown");
  });

  it("focuses the command box for blocked or unsupported microphones", () => {
    assert.equal(shouldFocusCommandInput("unsupported"), true);
    assert.equal(shouldFocusCommandInput("permission"), true);
    assert.equal(shouldFocusCommandInput("service"), true);
    assert.equal(shouldFocusCommandInput("audio-capture"), true);
    assert.equal(shouldFocusCommandInput("insecure"), true);
    assert.equal(shouldFocusCommandInput("start-failed"), true);
    assert.equal(shouldFocusCommandInput("no-speech"), false);
    assert.equal(shouldFocusCommandInput("aborted"), false);
    assert.equal(shouldSpeakMicIssue("permission"), false);
    assert.equal(shouldSpeakMicIssue("no-speech"), true);
    assert.equal(micIssueMessageKey("permission"), "voiceGuideMicPermissionDenied");
    assert.equal(micIssueMessageKey("unsupported"), "voiceGuideMicUnsupported");
    assert.equal(micIssueMessageKey("aborted"), null);
  });
});

describe("Voice Guide microphone wiring", () => {
  it("cancels spoken replies before starting recognition and never calls getUserMedia", () => {
    assert.match(voiceGuideSource, /cancelSpeechPlayback\(win\)/);
    assert.match(voiceGuideSource, /startSpeechRecognition\(recognition\)/);
    assert.match(voiceGuideSource, /onClick=\{onMicTap\}/);
    assert.doesNotMatch(voiceGuideSource, /getUserMedia/);
    assert.doesNotMatch(voiceGuideSource, /MediaRecorder/);
    assert.doesNotMatch(voiceGuideSource, /await /);
    const startIndex = voiceGuideSource.indexOf("const startListening");
    const startBody = voiceGuideSource.slice(startIndex, voiceGuideSource.indexOf("const onMicTap"));
    assert.ok(startBody.indexOf("cancelSpeechPlayback(win)") < startBody.indexOf("startSpeechRecognition(recognition)"));
    assert.match(startBody, /sessionRef\.current !== session/);
  });

  it("keeps same-origin microphone access in Permissions-Policy", () => {
    const policy = "camera=(), microphone=(self), geolocation=(), payment=(self)";
    assert.match(nextConfigSource, new RegExp(policy.replace(/[()]/g, "\\$&")));
    assert.match(middlewareSource, new RegExp(policy.replace(/[()]/g, "\\$&")));
  });

  it("localizes microphone fallback copy in all 24 languages", () => {
    const keys = [
      "voiceGuideMicUnsupported",
      "voiceGuideMicPermissionDenied",
      "voiceGuideMicServiceBlocked",
      "voiceGuideMicAudioCapture",
      "voiceGuideMicNoSpeech",
      "voiceGuideMicNetwork",
      "voiceGuideMicInsecure",
      "voiceGuideMicStartFailed",
      "voiceGuideMicLanguage",
      "voiceGuideKeyboardHint",
    ] as const;
    for (const locale of LOCALES) {
      const dictionary = getDictionary(locale.code);
      for (const key of keys) {
        assert.ok(dictionary[key].length > 20, `${locale.code} ${key}`);
        if (locale.code !== "en") assert.notEqual(dictionary[key], en[key], `${locale.code} ${key}`);
      }
      assert.match(dictionary.voiceGuideMicUnsupported, /Safari|Chrome|キーボード|键盘|鍵盤|แป้นพิมพ์|клавиатур|клавіатур|لوحة|کی بورڈ|מקלדת|kibodi| bàn phím|papan ketik|klavy|tastatur|teclado|tastiera|toetsenbord|klawiatur|πληκτρο|keyboard/i);
    }
  });
});
