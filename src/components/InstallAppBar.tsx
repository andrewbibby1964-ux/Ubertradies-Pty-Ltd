"use client";

import { usePathname } from "next/navigation";
import { InstallApp } from "./InstallApp";

const AUTH_PATHS = new Set(["/login", "/register"]);

export function InstallAppBar() {
  const pathname = usePathname();
  if (AUTH_PATHS.has(pathname)) return null;

  return (
    <div className="shell pt-3">
      <InstallApp />
    </div>
  );
}
