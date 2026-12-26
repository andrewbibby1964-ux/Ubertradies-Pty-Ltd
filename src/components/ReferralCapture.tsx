"use client";

import { useEffect } from "react";
import { REFERRAL_STORAGE_KEY, normalizeReferralCode } from "@/lib/founding";

export function ReferralCapture() {
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const code = normalizeReferralCode(params.get("ref"));
    if (!code) return;
    try {
      sessionStorage.setItem(REFERRAL_STORAGE_KEY, code);
    } catch {
      // Ignore private-mode storage failures.
    }
  }, []);
  return null;
}

export function readStoredReferralCode(): string {
  try {
    return normalizeReferralCode(sessionStorage.getItem(REFERRAL_STORAGE_KEY));
  } catch {
    return "";
  }
}
