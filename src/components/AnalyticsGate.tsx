"use client";

import { usePathname } from "next/navigation";
import { useLayoutEffect, useState } from "react";
import { forgetStoredToken } from "@/lib/reset-token";

const PRIVATE_PATH = "/reset-password";

/**
 * Keeps analytics scripts off the reset page, because its address arrives with a one-time password token.
 * A visit that starts there stays without them until the next full page load.
 */
export function AnalyticsGate({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [startedPrivate] = useState(pathname === PRIVATE_PATH);
  // A full page load out of the reset page skips that page's own cleanup, so every other page drops a leftover token.
  // A layout effect runs before the effects that load the analytics scripts.
  useLayoutEffect(() => {
    if (pathname !== PRIVATE_PATH) forgetStoredToken();
  }, [pathname]);
  return startedPrivate || pathname === PRIVATE_PATH ? null : children;
}
