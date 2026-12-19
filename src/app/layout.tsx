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
  title: "Uber Tradies — global trades marketplace",
  description:
    "Uber Tradies website and app for UBERTRADIES PTY LTD. Primary launch area: Sydney, Central Coast and Newcastle, NSW. Wider Australia and a global catalogue are open for private/team testing.",
  applicationName: "Uber Tradies",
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
