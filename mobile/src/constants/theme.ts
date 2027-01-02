import { Platform } from "react-native";
import { COLORS } from "@/constants/brand";

export const Colors = {
  light: {
    text: COLORS.ink,
    background: COLORS.cream,
    backgroundElement: COLORS.card,
    backgroundSelected: "#e7efe9",
    textSecondary: COLORS.muted,
  },
  dark: {
    text: COLORS.cream,
    background: COLORS.ink,
    backgroundElement: "#1b2c26",
    backgroundSelected: "#243830",
    textSecondary: "#c5d0c8",
  },
} as const;

export type ThemeColor = keyof typeof Colors.light & keyof typeof Colors.dark;

export const Fonts = Platform.select({
  ios: {
    sans: "system-ui",
    serif: "ui-serif",
    rounded: "ui-rounded",
    mono: "ui-monospace",
  },
  default: {
    sans: "normal",
    serif: "serif",
    rounded: "normal",
    mono: "monospace",
  },
  web: {
    sans: "system-ui",
    serif: "Georgia, serif",
    rounded: "system-ui",
    mono: "ui-monospace",
  },
});
