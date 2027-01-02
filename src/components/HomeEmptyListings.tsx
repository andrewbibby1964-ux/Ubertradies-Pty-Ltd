"use client";

import { EmptyStateArt } from "@/components/EmptyStateArt";
import { useI18n } from "@/components/I18nProvider";

export function HomeEmptyListings() {
  const { t } = useI18n();
  return <EmptyStateArt title={t("homeEmptyTitle")} body={t("homeEmptyListings")} />;
}
