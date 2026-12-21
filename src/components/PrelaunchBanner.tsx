"use client";

import { SAMPLE_DATA_NOTICE } from "@/lib/entity";
import { AUSTRALIA_PILOT_NOTICE } from "@/lib/pilot";
import { useI18n } from "./I18nProvider";

export function PrelaunchBanner() {
  const { t } = useI18n();
  return (
    <div className="border-b border-[#cfe3d6] bg-[#eef7f1]">
      <div className="shell py-2 text-sm leading-5 text-[#1b5e45] md:py-3 md:leading-6">
        <p className="font-semibold">{t("bannerTitle")}</p>
        <p>{AUSTRALIA_PILOT_NOTICE}</p>
        <p className="mt-1 hidden sm:block">{SAMPLE_DATA_NOTICE}</p>
      </div>
    </div>
  );
}
