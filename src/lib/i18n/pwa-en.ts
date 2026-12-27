export const pwaEn = {
  installAppTitle: "Install Uber Tradies",
  installAppIosHint: "Tap Share, then Add to Home Screen.",
  installAppAndroidHint: "Install this site as an app for quicker access on this device.",
  installAppDismiss: "Not now",
  offlineTitle: "You are offline",
  offlineLead:
    "Uber Tradies needs an internet connection for live listings, sign-in, and payments. Reconnect, then try again.",
  offlineRetry: "Try again",
  offlineHome: "Back to home",
} as const;

export type PwaMessageKey = keyof typeof pwaEn;
