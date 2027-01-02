"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { AUTH_CHANGED_EVENT, DEMO_SWITCHED_EVENT } from "@/lib/auth-events";
import { BrandMark } from "./BrandMark";
import { CurrencySelector } from "./CurrencySelector";
import { DemoSwitcher } from "./DemoSwitcher";
import { LanguageSelector } from "./LanguageSelector";
import { LogoutButton } from "./LogoutButton";
import { PartnersMenu } from "./PartnersMenu";
import { useI18n } from "./I18nProvider";
import { SupportCallLink } from "./SupportCall";

type HeaderUser = {
  role: string;
  isDemo?: boolean;
};

export function SiteHeader() {
  const pathname = usePathname();
  const { t } = useI18n();
  const homePage = pathname === "/";
  const authPage = pathname === "/login" || pathname === "/register";
  const [user, setUser] = useState<HeaderUser | null>(null);
  const [operator, setOperator] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      try {
        const res = await fetch("/api/auth/me");
        const data = await res.json();
        if (cancelled) return;
        setUser(data.user ?? null);
        setOperator(Boolean(data.operator));
      } catch {
        if (!cancelled) {
          setUser(null);
          setOperator(false);
        }
      }
    }
    load();
    window.addEventListener(AUTH_CHANGED_EVENT, load);
    window.addEventListener(DEMO_SWITCHED_EVENT, load);
    return () => {
      cancelled = true;
      window.removeEventListener(AUTH_CHANGED_EVENT, load);
      window.removeEventListener(DEMO_SWITCHED_EVENT, load);
    };
  }, [pathname]);

  const tradieViewer = user?.role === "tradie" || user?.role === "admin";
  const links = [
    { href: "/tradies", label: t("navFindProviders") },
    { href: "/jobs/new", label: t("postJob") },
    ...(tradieViewer ? [{ href: "/tradie/jobs", label: t("openJobs") }] : []),
    { href: "/how-it-works", label: t("navHowItWorks") },
    { href: "/founding-tradies", label: t("foundingCampaignNav") },
    { href: "/safety", label: t("navSafety") },
    { href: "/pricing", label: t("navPricing") },
    { href: "/faq", label: t("navFaq") },
    ...(tradieViewer ? [{ href: "/benchmarks", label: t("navBenchmarks") }] : []),
    ...(tradieViewer ? [{ href: "/payments", label: t("navCredits") }] : []),
  ];

  return (
    <header className={`site-header border-b border-[var(--line)] bg-[rgba(255,253,249,0.92)] backdrop-blur sticky top-0 ${homePage ? "site-header-home" : ""} ${authPage ? "site-header-auth" : ""}`}>
      <div className={`shell flex flex-col ${authPage ? "py-2 gap-2" : homePage ? "py-2 gap-1.5 sm:pt-3 sm:pb-2 sm:gap-2" : "py-2 gap-2 sm:py-3 sm:gap-3"}`}>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <Link href="/" className="flex min-w-0 items-center gap-2 overflow-visible no-underline sm:gap-2.5">
            <BrandMark prominent={homePage} />
            <span className="min-w-0">
              <span className={`display block leading-none ${homePage ? "text-xl sm:text-2xl" : "text-lg"}`}>Ubertradies</span>
              <span className="hidden text-xs muted sm:inline">UBERTRADIES PTY LTD</span>
            </span>
          </Link>
          <nav className="hidden xl:flex items-center gap-3 text-sm font-medium" aria-label="Primary">
            {links.map((link) => (
              <Link key={link.href} href={link.href} className="site-nav-link whitespace-nowrap">
                {link.label}
              </Link>
            ))}
          </nav>
          <div className="flex min-w-0 flex-wrap items-center justify-end gap-1.5 sm:gap-2">
            <span className="header-locale-controls">
              <LanguageSelector />
              <CurrencySelector compact />
            </span>
            <button
              type="button"
              className="btn btn-ghost menu-toggle text-sm"
              aria-expanded={menuOpen}
              aria-controls="site-menu"
              onClick={() => setMenuOpen((open) => !open)}
            >
              {menuOpen ? t("navCloseMenu") : t("navMenu")}
            </button>
            {operator ? (
              <Link href="/admin" className="btn btn-primary !py-2 !px-3 text-sm whitespace-nowrap">
                {t("navOperator")}
              </Link>
            ) : null}
            {user ? (
              <>
                <Link href="/dashboard" className="btn btn-forest !py-2 !px-3 text-sm whitespace-nowrap">
                  {t("navDashboard")}
                </Link>
                <LogoutButton />
              </>
            ) : (
              <>
                <Link
                  href="/login?role=tradie&next=/tradie/jobs"
                  className="btn btn-ghost header-tradie-signin !py-2 !px-2.5 sm:!px-3 text-sm whitespace-nowrap"
                >
                  {t("navTradieSignIn")}
                </Link>
                <Link
                  href="/login"
                  className={`btn btn-ghost !py-2 !px-2.5 sm:!px-3 text-sm whitespace-nowrap ${pathname === "/login" ? "is-active" : ""}`}
                  aria-current={pathname === "/login" ? "page" : undefined}
                >
                  {t("navSignIn")}
                </Link>
                <Link
                  href="/register"
                  className={`btn btn-primary !py-2 !px-2.5 sm:!px-3 text-sm whitespace-nowrap ${pathname === "/register" ? "is-active" : ""}`}
                  aria-current={pathname === "/register" ? "page" : undefined}
                >
                  {t("navJoin")}
                </Link>
              </>
            )}
          </div>
        </div>
        <div
          id="site-menu"
          className={`flex flex-col gap-2 md:flex-row md:items-center md:justify-between ${authPage ? "hidden" : ""} ${menuOpen ? "" : "max-xl:hidden"}`}
        >
          <nav className="flex xl:hidden flex-wrap gap-3 text-sm font-medium" aria-label="Primary mobile">
            {links.map((link) => (
              <Link key={link.href} href={link.href} className="site-nav-link" onClick={() => setMenuOpen(false)}>
                {link.label}
              </Link>
            ))}
          </nav>
          <div className="flex flex-wrap items-center gap-2">
            <span className="header-menu-locale">
              <LanguageSelector />
              <CurrencySelector compact />
            </span>
            {(!user || user.isDemo) && !authPage ? <DemoSwitcher currentRole={user?.role} /> : null}
            {!authPage ? <PartnersMenu /> : null}
            <p className="header-menu-contacts text-sm">
              <a href="mailto:enquiries@ubertradies.org">{t("enquiriesLabel")}: enquiries@ubertradies.org</a>
              {" · "}
              <a href="mailto:support@ubertradies.org">{t("supportLabel")}: support@ubertradies.org</a>
              {" · "}
              <SupportCallLink compact />
            </p>
          </div>
        </div>
      </div>
    </header>
  );
}
