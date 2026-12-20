import type { Metadata } from "next";
import { Fraunces, Outfit } from "next/font/google";
import { SpeedInsights } from "@vercel/speed-insights/next";
import { InstallApp } from "@/components/InstallApp";
import { PrelaunchBanner } from "@/components/PrelaunchBanner";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import "./globals.css";

const outfit = Outfit({
  variable: "--font-outfit",
  subsets: ["latin"],
});

const fraunces = Fraunces({
  variable: "--font-fraunces",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL("https://ubertradies.site"),
  title: "Uber Tradies — Australia-wide marketplace for lawful skills, trades, and professions",
  description:
    "Uber Tradies marketplace for UBERTRADIES PTY LTD (ABN 72 702 459 256). Anyone offering lawful work can list a skill, trade, profession, or business, including legal NDIS work in Australia. Live job requests, quotes, and bookings launched first in NSW and are now open Australia-wide across NSW, VIC, QLD, WA, SA, TAS, ACT, and NT. Next: New Zealand. Then: United Kingdom. Then Global. Stripe Checkout is used once payments are connected.",
  openGraph: {
    title: "Uber Tradies — lawful work marketplace",
    description:
      "List a lawful skill, trade, profession, or business, or post a job and compare quotes. Live at https://ubertradies.site.",
    url: "https://ubertradies.site",
    siteName: "Uber Tradies",
    type: "website",
  },
  applicationName: "Uber Tradies",
  alternates: { canonical: "/" },
  appleWebApp: { capable: true, title: "Uber Tradies", statusBarStyle: "default" },
  icons: { icon: "/icon.svg", apple: "/icon.svg" },
};

export const dynamic = "force-dynamic";

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en-AU">
      <body className={`${outfit.variable} ${fraunces.variable} antialiased`}>
        <SiteHeader />
        <div className="shell pt-3">
          <InstallApp />
        </div>
        <PrelaunchBanner />
        <main>{children}</main>
        <SiteFooter />
        <SpeedInsights />
      </body>
    </html>
  );
}
