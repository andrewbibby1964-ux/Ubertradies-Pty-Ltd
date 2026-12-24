"use client";

import Link from "next/link";
import { useEffect, useId, useRef, useState } from "react";
import { useI18n } from "./I18nProvider";

const PARTNER_LINKS = [
  { href: "/categories#professional", key: "partnersProfessionals" },
  { href: "/insurance", key: "partnersInsurance" },
  { href: "/finance", key: "partnersFinance" },
  { href: "/categories#training", key: "partnersEducators" },
  { href: "/categories#business", key: "partnersSuppliers" },
  { href: "/jobs/new?intent=quote", key: "partnersCommercial" },
] as const;

export function PartnersMenu() {
  const { t } = useI18n();
  const [open, setOpen] = useState(false);
  const menuId = useId();
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function onPointer(event: MouseEvent) {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    }
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(false);
    }
    document.addEventListener("mousedown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, []);

  return (
    <div className="relative" ref={rootRef}>
      <button
        type="button"
        className="btn btn-ghost text-sm"
        aria-expanded={open}
        aria-controls={menuId}
        onClick={() => setOpen((value) => !value)}
      >
        {t("partnersMenu")}
      </button>
      {open ? (
        <div
          id={menuId}
          role="menu"
          className="absolute z-40 mt-2 min-w-56 rounded-xl border border-[var(--line)] bg-[var(--card)] p-2 shadow-lg"
        >
          {PARTNER_LINKS.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              role="menuitem"
              className="partners-menu-item flex items-center rounded-lg px-3 py-2 text-sm no-underline hover:bg-[var(--sand)]"
              onClick={() => setOpen(false)}
            >
              {t(item.key)}
            </Link>
          ))}
        </div>
      ) : null}
    </div>
  );
}
