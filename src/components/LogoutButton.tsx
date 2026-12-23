"use client";

import { useRouter } from "next/navigation";
import { useI18n } from "./I18nProvider";

export function LogoutButton() {
  const router = useRouter();
  const { t } = useI18n();
  return (
    <button
      type="button"
      className="btn btn-ghost !py-2 !px-3 text-sm whitespace-nowrap"
      onClick={async () => {
        await fetch("/api/auth/logout", { method: "POST" });
        router.push("/");
        router.refresh();
      }}
    >
      {t("signOut")}
    </button>
  );
}
