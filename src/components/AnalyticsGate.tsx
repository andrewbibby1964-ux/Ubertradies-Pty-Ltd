"use client";

import { usePathname } from "next/navigation";
import { useState } from "react";

const PRIVATE_PATH = "/reset-password";

/**
 * Keeps analytics scripts off the reset page, because its address arrives with a one-time password token.
 * A visit that starts there stays without them until the next full page load.
 */
export function AnalyticsGate({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [startedPrivate] = useState(pathname === PRIVATE_PATH);
  return startedPrivate || pathname === PRIVATE_PATH ? null : children;
}
