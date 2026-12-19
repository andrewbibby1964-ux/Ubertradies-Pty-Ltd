import Link from "next/link";
import { getCurrentUser } from "@/lib/auth";
import { isOperator } from "@/lib/operator";
import { DemoSwitcher } from "./DemoSwitcher";
import { LogoutButton } from "./LogoutButton";

export async function SiteHeader() {
  const user = await getCurrentUser();
  const operator = await isOperator();

  return (
    <header className="border-b border-[var(--line)] bg-[rgba(255,253,249,0.92)] backdrop-blur sticky top-0 z-30">
      <div className="shell py-3 flex flex-col gap-3">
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
            <Link href="/tradies">Find tradies</Link>
            <Link href="/markets">Markets</Link>
            <Link href="/categories">Categories</Link>
            <Link href="/how-it-works">How it works</Link>
            <Link href="/safety">Safety</Link>
            <Link href="/pathways">NSW Pathways</Link>
            <Link href="/secretary">Secretary</Link>
            <Link href="/payments">Payments</Link>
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
                <Link href="/login" className="btn btn-ghost !py-2 !px-3 text-sm">
                  Sign in
                </Link>
                <Link href="/register" className="btn btn-primary !py-2 !px-3 text-sm">
                  Join
                </Link>
              </>
            )}
          </div>
        </div>
        <div className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
          <nav className="flex md:hidden flex-wrap gap-3 text-sm font-medium">
            <Link href="/tradies">Find tradies</Link>
            <Link href="/markets">Markets</Link>
            <Link href="/categories">Categories</Link>
            <Link href="/how-it-works">How it works</Link>
            <Link href="/safety">Safety</Link>
            <Link href="/pathways">NSW Pathways</Link>
            <Link href="/secretary">Secretary</Link>
            <Link href="/payments">Payments</Link>
          </nav>
          {!user || user.is_demo ? <DemoSwitcher currentRole={user?.role} /> : null}
        </div>
      </div>
    </header>
  );
}
