import type { Metadata, Viewport } from "next";
import { Fraunces, Outfit } from "next/font/google";
import { cookies, headers } from "next/headers";
import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";
import { AnalyticsGate } from "@/components/AnalyticsGate";
import { ContactBar } from "@/components/ContactBar";
import { GoogleTagManager, GoogleTagManagerNoscript } from "@/components/GoogleTagManager";
import { PrivacyNotice } from "@/components/PrivacyNotice";
import { CurrencyProvider } from "@/components/CurrencyProvider";
import { I18nProvider } from "@/components/I18nProvider";
import { InstallAppBar } from "@/components/InstallAppBar";
import { ServiceWorkerRegister } from "@/components/ServiceWorkerRegister";
import { SiteFooter } from "@/components/SiteFooter";
import { FloatingSupportCall } from "@/components/SupportCall";
import { SiteHeader } from "@/components/SiteHeader";
import { SkipLink } from "@/components/SkipLink";
import { VoiceGuide } from "@/components/VoiceGuide";
import { ListenButton } from "@/components/ListenButton";
import { CURRENCY_COOKIE, normalizeCurrency } from "@/lib/fx/currencies";
import { getDailyFxRates } from "@/lib/fx/rates";
import { LOCALE_COOKIE, localeMeta, normalizeLocale } from "@/lib/i18n/locales";
import { HOME_DESCRIPTION, HOME_TITLE, OG_ALTERNATE_LOCALES, SITE_NAME, SITE_URL } from "@/lib/seo";
import "./globals.css";

const outfit = Outfit({
  variable: "--font-outfit",
  subsets: ["latin", "latin-ext"],
  display: "swap",
});

const fraunces = Fraunces({
  variable: "--font-fraunces",
  subsets: ["latin", "latin-ext"],
  display: "swap",
});

export const viewport: Viewport = {
  themeColor: "#1b5e45",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: HOME_TITLE,
    template: "%s | Uber Tradies",
  },
  description: HOME_DESCRIPTION,
  openGraph: {
    title: HOME_TITLE,
    description: HOME_DESCRIPTION,
    siteName: SITE_NAME,
    type: "website",
    locale: "en_AU",
    alternateLocale: OG_ALTERNATE_LOCALES,
  },
  twitter: {
    card: "summary_large_image",
    title: HOME_TITLE,
    description: HOME_DESCRIPTION,
  },
  applicationName: SITE_NAME,
  appleWebApp: { capable: true, title: SITE_NAME, statusBarStyle: "default" },
  formatDetection: { telephone: false },
  verification: {
    google: "ZGP3fL0SLNyj_LxZbtyV1MIq94M8pB3r10-EupWqoh4",
    other: { "msvalidate.01": "C25049BB1C5D105205B0FB2B5D81E086" },
  },
  icons: {
    icon: [
      { url: "/icon.svg", type: "image/svg+xml" },
      { url: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { url: "/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
    apple: [{ url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" }],
  },
};

export const dynamic = "force-dynamic";

export default async function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const jar = await cookies();
  const headerLocale = (await headers()).get("x-ut-locale");
  const locale = normalizeLocale(headerLocale || jar.get(LOCALE_COOKIE)?.value);
  const currency = normalizeCurrency(jar.get(CURRENCY_COOKIE)?.value);
  const meta = localeMeta(locale);
  const fx = await getDailyFxRates();

  return (
    <html lang={meta.htmlLang} dir={meta.dir}>
      <body className={`${outfit.variable} ${fraunces.variable} antialiased`}>
        <AnalyticsGate>
          <GoogleTagManagerNoscript />
          <GoogleTagManager />
        </AnalyticsGate>
        <I18nProvider initialLocale={locale}>
          <CurrencyProvider initialCurrency={currency} initialFx={fx}>
            <SkipLink />
            <ContactBar />
            <SiteHeader />
            <InstallAppBar />
            <ServiceWorkerRegister />
            <ListenButton />
            <main id="main-content" className="pb-24">{children}</main>
            <SiteFooter />
            <FloatingSupportCall />
            <VoiceGuide />
            <PrivacyNotice />
            <AnalyticsGate>
              <Analytics />
              <SpeedInsights />
            </AnalyticsGate>
          </CurrencyProvider>
        </I18nProvider>
      </body>
    </html>
  );
}
