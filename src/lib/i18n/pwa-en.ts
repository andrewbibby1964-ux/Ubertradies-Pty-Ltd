export const pwaEn = {
  installAppTitle: "Install Ubertradies",
  installAppIosHint: "Tap Share, then Add to Home Screen.",
  installAppAndroidHint: "Install this site as an app for quicker access on this device.",
  installAppDismiss: "Not now",
  offlineTitle: "You are offline",
  offlineLead:
    "Ubertradies needs an internet connection for live listings, sign-in, and payments. Reconnect, then try again.",
  offlineRetry: "Try again",
  offlineHome: "Back to home",
} as const;

export type PwaMessageKey = keyof typeof pwaEn;
