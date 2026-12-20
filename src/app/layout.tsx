import type { Metadata } from "next";
import { Fraunces, Outfit } from "next/font/google";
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
  title: "Uber Tradies — global trades and training marketplace",
  description:
    "Uber Tradies marketplace for UBERTRADIES PTY LTD (ABN 72 702 459 256). Live job requests, quotes, and bookings for trades, trainers, and educators, launched first in NSW and then opened across Australia, New Zealand, the United Kingdom, Canada, the United States, and listed world markets. Stripe Checkout is used once payments are connected.",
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
      </body>
    </html>
  );
}
