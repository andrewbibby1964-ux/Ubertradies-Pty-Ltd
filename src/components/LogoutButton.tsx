"use client";

import { useRouter } from "next/navigation";
import { notifyAuthChanged } from "@/lib/auth-events";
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
        notifyAuthChanged();
        router.push("/");
        router.refresh();
      }}
    >
      {t("signOut")}
    </button>
  );
}
