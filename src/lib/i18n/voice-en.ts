export const voiceEn = {
  voiceGuideTitle: "Voice Guide",
  voiceGuideOpen: "Open Voice Guide",
  voiceGuideClose: "Close Voice Guide",
  voiceGuideLead: "Speak or type what you need. I will take you to the right page.",
  voiceGuideStart: "Start listening",
  voiceGuideStop: "Stop listening",
  voiceGuideListening: "Listening…",
  voiceGuideIdle: "Tap the microphone and speak, or type a command.",
  voiceGuideTranscript: "What I heard",
  voiceGuideTranscriptEmpty: "Your words will appear here.",
  voiceGuideSpokenOn: "Spoken replies on",
  voiceGuideSpokenOff: "Spoken replies muted",
  voiceGuideMute: "Mute spoken replies",
  voiceGuideUnmute: "Unmute spoken replies",
  voiceGuideTypeLabel: "Type a command",
  voiceGuideTypePlaceholder: "For example: find a plumber in Sydney",
  voiceGuideTypeSubmit: "Go",
  voiceGuideMicUnsupported:
    "Live speech recognition is not available in this browser. Tap the command box and type, or use your phone keyboard's microphone. You can also open this site in Safari or Chrome.",
  voiceGuideMicPermissionDenied:
    "Microphone access is blocked. Allow the microphone for ubertradies.site in your browser settings, then tap the microphone again. You can also tap the command box and type, or use your phone keyboard's microphone.",
  voiceGuideMicServiceBlocked:
    "This browser blocked speech recognition. Open the site in Safari or Chrome, or tap the command box and type. On a phone, you can also use the keyboard microphone.",
  voiceGuideMicAudioCapture:
    "The microphone could not be used. Check that no other app is using it, then try again. You can also tap the command box and type, or use your phone keyboard's microphone.",
  voiceGuideMicNoSpeech: "I did not hear anything. Tap the microphone and speak again, or type a command.",
  voiceGuideMicNetwork:
    "Speech recognition needs a network connection. Check your connection, then try again, or type a command.",
  voiceGuideMicInsecure:
    "The microphone only works on a secure HTTPS connection. Open https://ubertradies.site and try again, or type a command.",
  voiceGuideMicStartFailed: "Listening could not start. Tap the microphone again, or type a command.",
  voiceGuideMicLanguage:
    "Speech recognition is not available for this language in your browser. Tap the command box and type, or switch language and try again.",
  voiceGuideKeyboardHint: "Tip: tap the command box and use your phone keyboard's microphone to dictate.",
  voiceGuideExamples: "Try one of these",
  voiceChipFindTradie: "Find a tradie",
  voiceChipPostJob: "Post a job",
  voiceChipRegisterTradie: "Register as a tradie",
  voiceChipJobAlerts: "Job alerts",
  voiceChipPricing: "Pricing & payments",
  voiceChipHowItWorks: "How it works",
  voiceStatusWorking: "Taking you there…",
  voiceResponseLabel: "Voice Guide reply",
  voiceSpeakFind: "Opening the provider directory.",
  voiceSpeakFindTrade: "Opening {trade} listings.",
  voiceSpeakFindLocation: "Opening provider listings in {location}.",
  voiceSpeakFindTradeLocation: "Opening {trade} listings in {location}.",
  voiceSpeakPostJob: "Opening the job posting page.",
  voiceSpeakRegisterTradie: "Opening registration for tradies, professionals, and partners.",
  voiceSpeakRegisterCustomer: "Opening customer registration.",
  voiceSpeakJobAlerts: "Opening work-area job alerts.",
  voiceSpeakPricing: "Opening pricing, paid trade leads, credit packs, and payments.",
  voiceSpeakHowItWorks: "Opening how it works and the demonstration videos.",
  voiceSpeakRecommendations: "Opening recommendations.",
  voiceSpeakContact: "Opening Administration contact details.",
  voiceSpeakContactDetails:
    "Administration phone {phone}. Email {email}. Full contacts: {help}, {support}, {operations}, {admin}, and {backup}.",
  voiceSpeakHome: "Going to the home page.",
  voiceSpeakBack: "Going back.",
  voiceSpeakLanguage: "The site language is now {language}.",
  voiceSpeakUnclear:
    "I did not catch that. Try Find a tradie, Post a job, Register as a tradie, Job alerts, Pricing and payments, or How it works.",
  voiceSpeakMicError: "I could not hear that. Please try again or type a command.",
  voiceGuideVoiceFallback:
    "This browser has no native voice for {language}. Spoken replies may use another available voice, or you can read the reply on screen.",
  voiceGuideVoiceReady: "A native voice is available for {language}.",
} as const;

export type VoiceMessageKey = keyof typeof voiceEn;
