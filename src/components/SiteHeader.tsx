"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { DemoSwitcher } from "./DemoSwitcher";
import { LogoutButton } from "./LogoutButton";

type HeaderUser = {
  role: string;
  isDemo?: boolean;
};

export function SiteHeader() {
  const pathname = usePathname();
  const authPage = pathname === "/login" || pathname === "/register";
  const [user, setUser] = useState<HeaderUser | null>(null);
  const [operator, setOperator] = useState(false);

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
    window.addEventListener("ut-demo-switched", load);
    return () => {
      cancelled = true;
      window.removeEventListener("ut-demo-switched", load);
    };
  }, [pathname]);

  return (
    <header className="border-b border-[var(--line)] bg-[rgba(255,253,249,0.92)] backdrop-blur sticky top-0 z-30">
      <div className={`shell flex flex-col ${authPage ? "py-2 gap-2" : "py-3 gap-3"}`}>
        <div className="flex items-center justify-between gap-3">
          <Link href="/" className="flex items-center gap-2 no-underline">
            <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-[var(--forest)] text-white font-bold">
              UT
            </span>
            <span>
              <span className="display block text-lg leading-none">Uber Tradies</span>
              <span className="text-xs muted">UBERTRADIES PTY LTD</span>
            </span>
          </Link>
          <nav className="hidden md:flex items-center gap-4 text-sm font-medium">
            <Link href="/tradies">Find providers</Link>
            <Link href="/markets">Markets</Link>
            <Link href="/categories">Categories</Link>
            <Link href="/how-it-works">How it works</Link>
            <Link href="/safety">Safety</Link>
            <Link href="/readiness">Readiness</Link>
            <Link href="/pathways">Pathways</Link>
            <Link href="/secretary">Secretary</Link>
            <Link href="/payments">Credits</Link>
          </nav>
          <div className="flex items-center gap-2">
            {operator ? (
              <Link href="/admin" className="btn btn-primary !py-2 !px-3 text-sm">
                Operator
              </Link>
            ) : null}
            {user ? (
              <>
                <Link href="/dashboard" className="btn btn-forest !py-2 !px-3 text-sm">
                  Dashboard
                </Link>
                <LogoutButton />
              </>
            ) : (
              <>
                <Link
                  href="/login"
                  className={`btn btn-ghost !py-2 !px-3 text-sm${pathname === "/login" ? " is-active" : ""}`}
                  aria-current={pathname === "/login" ? "page" : undefined}
                >
                  Sign in
                </Link>
                <Link
                  href="/register"
                  className={`btn btn-primary !py-2 !px-3 text-sm${pathname === "/register" ? " is-active" : ""}`}
                  aria-current={pathname === "/register" ? "page" : undefined}
                >
                  Join
                </Link>
              </>
            )}
          </div>
        </div>
        <div className={`flex flex-col gap-2 md:flex-row md:items-center md:justify-between${authPage ? " md:hidden" : ""}`}>
          <nav className="flex md:hidden flex-wrap gap-3 text-sm font-medium">
            <Link href="/tradies">Find providers</Link>
            <Link href="/markets">Markets</Link>
            <Link href="/categories">Categories</Link>
            <Link href="/how-it-works">How it works</Link>
            <Link href="/safety">Safety</Link>
            <Link href="/readiness">Readiness</Link>
            <Link href="/pathways">Pathways</Link>
            <Link href="/secretary">Secretary</Link>
            <Link href="/payments">Credits</Link>
          </nav>
          {(!user || user.isDemo) && !authPage ? <DemoSwitcher currentRole={user?.role} /> : null}
        </div>
      </div>
    </header>
  );
}
