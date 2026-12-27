"use client";

import { usePathname } from "next/navigation";
import { InstallApp } from "./InstallApp";

const HIDDEN_PATHS = new Set(["/login", "/register", "/offline"]);

export function InstallAppBar() {
  const pathname = usePathname();
  if (HIDDEN_PATHS.has(pathname)) return null;

  return (
    <div className="shell install-app-bar pt-3">
      <InstallApp />
    </div>
  );
}
