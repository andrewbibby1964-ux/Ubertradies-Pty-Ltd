"use client";

import { useI18n } from "./I18nProvider";

export function PrelaunchBanner({ showTradieCopy = false }: { showTradieCopy?: boolean }) {
  const { t } = useI18n();
  return (
    <div className="border-b border-[#cfe3d6] bg-[#eef7f1]">
      <div className="shell py-2 text-sm leading-5 text-[#1b5e45] md:py-3 md:leading-6">
        <p className="font-semibold">{t("bannerTitle")}</p>
        <p>{showTradieCopy ? t("bannerBody") : t("bannerBodyPublic")}</p>
      </div>
    </div>
  );
}
