"use client";

import { useEffect } from "react";
import { PWA_SW_PATH } from "@/lib/pwa";

export function ServiceWorkerRegister() {
  useEffect(() => {
    if (!("serviceWorker" in navigator)) return;
    const register = () => {
      navigator.serviceWorker.register(PWA_SW_PATH, { scope: "/" }).catch(() => {
        // Registration can fail in unsupported or private contexts.
      });
    };
    if (document.readyState === "complete") {
      register();
      return;
    }
    window.addEventListener("load", register);
    return () => window.removeEventListener("load", register);
  }, []);

  return null;
}
