"use client";

import { useI18n } from "./I18nProvider";
import type { MessageKey } from "@/lib/i18n/dictionaries";

export function T({
  k,
  vars,
}: {
  k: MessageKey;
  vars?: Record<string, string | number>;
}) {
  const { t } = useI18n();
  return <>{t(k, vars)}</>;
}
