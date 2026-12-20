import type { Metadata } from "next";
import { Fraunces, Outfit } from "next/font/google";
import { SpeedInsights } from "@vercel/speed-insights/next";
import { InstallApp } from "@/components/InstallApp";
import { PrelaunchBanner } from "@/components/PrelaunchBanner";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { HOME_DESCRIPTION, HOME_TITLE, SITE_NAME, SITE_URL } from "@/lib/seo";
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
  metadataBase: new URL(SITE_URL),
  title: {
    default: HOME_TITLE,
    template: "%s | Uber Tradies",
  },
  description: HOME_DESCRIPTION,
  openGraph: {
    title: HOME_TITLE,
    description:
      "List a lawful skill, trade, profession, or business, or post a job and compare quotes. Live at https://ubertradies.site.",
    siteName: SITE_NAME,
    type: "website",
    locale: "en_AU",
  },
  twitter: {
    card: "summary_large_image",
    title: HOME_TITLE,
    description:
      "List a lawful skill, trade, profession, or business, or post a job and compare quotes. Live at https://ubertradies.site.",
  },
  applicationName: SITE_NAME,
  appleWebApp: { capable: true, title: SITE_NAME, statusBarStyle: "default" },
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
