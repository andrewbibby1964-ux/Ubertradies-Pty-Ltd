"use client";

import { CATEGORY_GROUPS, TRADES } from "@/lib/constants";
import { GROUP_KEYS, TRADE_KEYS } from "@/lib/i18n/catalog";
import { useI18n } from "./I18nProvider";

export function CategoryOptions({ includeAll = false }: { includeAll?: boolean }) {
  const { t } = useI18n();
  return (
    <>
      {includeAll ? <option value="">{t("allCategories")}</option> : null}
      {CATEGORY_GROUPS.map((group) => (
        <optgroup key={group.id} label={t(GROUP_KEYS[group.id])}>
          {TRADES.filter((item) => item.group === group.id).map((item) => (
            <option key={item.slug} value={item.slug}>
              {TRADE_KEYS[item.slug] ? t(TRADE_KEYS[item.slug]) : item.name}
            </option>
          ))}
        </optgroup>
      ))}
    </>
  );
}
