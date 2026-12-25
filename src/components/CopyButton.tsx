"use client";

import { useState } from "react";
import { useI18n } from "./I18nProvider";

export function CopyButton({ text, label }: { text: string; label?: string }) {
  const { t } = useI18n();
  const [copied, setCopied] = useState(false);

  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  }

  return (
    <button type="button" className="btn btn-ghost tap-target" onClick={copy}>
      {copied ? t("promoCopied") : (label ?? t("promoCopy"))}
    </button>
  );
}
