"use client";

import Link from "next/link";
import { useI18n } from "@/components/I18nProvider";

export function HomeFreeListings({ role }: { role?: string }) {
  const { t } = useI18n();
  const providerHref = role === "tradie" ? "/tradie/profile" : "/register?role=provider";
  const workHref = role === "tradie" ? "/tradie/jobs" : "/find-work";

  return (
    <section className="shell home-wide pb-6" aria-labelledby="home-value-heading">
      <p className="text-center text-lg sm:text-xl font-semibold leading-8 mb-5">{t("homePositioningLine")}</p>
      <h2 id="home-value-heading" className="sr-only">
        {t("homeValueTitle")}
      </h2>
      <div className="grid gap-4 md:grid-cols-3">
        <div className="card p-5 sm:p-6 flex flex-col gap-4">
          <h3 className="text-2xl leading-tight">{t("homeValueRegister")}</h3>
          <p className="muted leading-7">{t("homeValueRegisterBody")}</p>
          <Link href={providerHref} className="btn btn-forest mt-auto">
            {t("homeValueRegister")}
          </Link>
        </div>
        <div className="card p-5 sm:p-6 flex flex-col gap-4">
          <h3 className="text-2xl leading-tight">{t("homeValuePost")}</h3>
          <p className="muted leading-7">{t("homeValuePostBody")}</p>
          <Link href="/jobs/new" className="btn btn-primary mt-auto">
            {t("homeValuePost")}
          </Link>
        </div>
        <div className="card p-5 sm:p-6 flex flex-col gap-4">
          <h3 className="text-2xl leading-tight">{t("homeValueFind")}</h3>
          <p className="muted leading-7">{t("homeValueFindBody")}</p>
          <Link href={workHref} className="btn btn-ghost mt-auto">
            {t("homeValueFind")}
          </Link>
        </div>
      </div>
    </section>
  );
}
