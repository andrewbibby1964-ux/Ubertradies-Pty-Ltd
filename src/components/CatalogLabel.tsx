"use client";

import { FAMILY_KEYS, GROUP_KEYS, MARKET_BLURB_KEYS, TRADE_BLURB_KEYS, TRADE_KEYS } from "@/lib/i18n/catalog";
import { useI18n } from "./I18nProvider";

export function GroupLabel({ id, fallback }: { id: string; fallback: string }) {
  const { t } = useI18n();
  const key = GROUP_KEYS[id as keyof typeof GROUP_KEYS];
  return <>{key ? t(key) : fallback}</>;
}

export function TradeLabel({ slug, fallback }: { slug: string; fallback: string }) {
  const { t } = useI18n();
  const key = TRADE_KEYS[slug];
  return <>{key ? t(key) : fallback}</>;
}

export function TradeBlurb({ slug, fallback }: { slug: string; fallback: string }) {
  const { t } = useI18n();
  const key = TRADE_BLURB_KEYS[slug];
  return <>{key ? t(key) : fallback}</>;
}

export function MarketBlurb({ region, fallback }: { region: string; fallback: string }) {
  const { t } = useI18n();
  const key = MARKET_BLURB_KEYS[region as keyof typeof MARKET_BLURB_KEYS];
  return <>{key ? t(key) : fallback}</>;
}

export function FamilyCopy({
  id,
  field,
  fallback,
}: {
  id: string;
  field: "title" | "examples" | "checks" | "summary";
  fallback: string;
}) {
  const { t } = useI18n();
  const keys = FAMILY_KEYS[id as keyof typeof FAMILY_KEYS];
  return <>{keys ? t(keys[field]) : fallback}</>;
}
