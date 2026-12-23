"use client";

import { GROUP_KEYS, TRADE_KEYS } from "@/lib/i18n/catalog";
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
