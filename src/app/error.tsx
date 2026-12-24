"use client";

import Link from "next/link";
import { useI18n } from "@/components/I18nProvider";

export default function ErrorPage({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const { t } = useI18n();
  return (
    <div className="shell py-16">
      <h1 className="text-4xl">{t("errorTitle")}</h1>
      <p className="muted mt-3 leading-7">{t("errorLead")}</p>
      <div className="mt-6 flex flex-wrap gap-3">
        <button type="button" className="btn btn-primary" onClick={() => reset()}>
          {t("tryAgain")}
        </button>
        <Link href="/" className="btn btn-forest">
          {t("backToMarketplace")}
        </Link>
        <Link href="/tradies" className="btn btn-ghost">
          {t("navFindProviders")}
        </Link>
        <Link href="/jobs/new" className="btn btn-ghost">
          {t("postJob")}
        </Link>
        <Link href="/contact" className="btn btn-ghost">
          {t("contactPageTitle")}
        </Link>
      </div>
    </div>
  );
}
