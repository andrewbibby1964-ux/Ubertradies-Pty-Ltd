"use client";

import Link from "next/link";
import { useI18n } from "@/components/I18nProvider";

export function HomeFreeListings({ role }: { role?: string }) {
  const { t } = useI18n();
  const providerHref = role === "tradie" ? "/tradie/profile" : "/register?role=provider";

  return (
    <section className="shell home-wide py-8" aria-labelledby="home-recruit-heading">
      <div className="card p-6 sm:p-8 grid gap-4">
        <p className="text-sm font-semibold text-[var(--forest)]">{t("homeRecruitFounding")}</p>
        <h2 id="home-recruit-heading" className="text-3xl leading-tight">
          {t("homeRecruitTitle")}
        </h2>
        <p className="muted leading-7">{t("homeRecruitLead")}</p>
        <p className="leading-7">{t("homeRecruitFoundingLead")}</p>
        <div className="flex flex-wrap gap-3">
          <Link href={providerHref} className="btn btn-primary tap-target">
            {t(role === "tradie" ? "editProfile" : "homeRegisterBusiness")}
          </Link>
          <Link href="/founding-tradies" className="btn btn-ghost tap-target">
            {t("foundingCampaignCta")}
          </Link>
        </div>
      </div>
    </section>
  );
}
