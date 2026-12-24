import type { Metadata } from "next";
import { Fraunces, Outfit } from "next/font/google";
import { cookies } from "next/headers";
import { SpeedInsights } from "@vercel/speed-insights/next";
import { ContactBar } from "@/components/ContactBar";
import { CurrencyProvider } from "@/components/CurrencyProvider";
import { I18nProvider } from "@/components/I18nProvider";
import { InstallAppBar } from "@/components/InstallAppBar";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { SkipLink } from "@/components/SkipLink";
import { VoiceGuide } from "@/components/VoiceGuide";
import { CURRENCY_COOKIE, normalizeCurrency } from "@/lib/fx/currencies";
import { getDailyFxRates } from "@/lib/fx/rates";
import { LOCALE_COOKIE, localeMeta, normalizeLocale } from "@/lib/i18n/locales";
import { HOME_DESCRIPTION, HOME_TITLE, SITE_NAME, SITE_URL } from "@/lib/seo";
import "./globals.css";

const outfit = Outfit({
  variable: "--font-outfit",
  subsets: ["latin", "latin-ext"],
});

const fraunces = Fraunces({
  variable: "--font-fraunces",
  subsets: ["latin", "latin-ext"],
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
      "Local and international marketplace for trades, labour, training and professional services. Local work in every city and region, plus international and cross-border jobs worldwide. Live at https://ubertradies.site.",
    siteName: SITE_NAME,
    type: "website",
    locale: "en_AU",
  },
  twitter: {
    card: "summary_large_image",
    title: HOME_TITLE,
    description:
      "Local and international marketplace for trades, labour, training and professional services. Local work in every city and region, plus international and cross-border jobs worldwide. Live at https://ubertradies.site.",
  },
  applicationName: SITE_NAME,
  appleWebApp: { capable: true, title: SITE_NAME, statusBarStyle: "default" },
  icons: { icon: "/icon.svg", apple: "/icon.svg" },
};

export const dynamic = "force-dynamic";

export default async function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const jar = await cookies();
  const locale = normalizeLocale(jar.get(LOCALE_COOKIE)?.value);
  const currency = normalizeCurrency(jar.get(CURRENCY_COOKIE)?.value);
  const meta = localeMeta(locale);
  const fx = await getDailyFxRates();

  return (
    <html lang={meta.htmlLang} dir={meta.dir}>
      <body className={`${outfit.variable} ${fraunces.variable} antialiased`}>
        <I18nProvider initialLocale={locale}>
          <CurrencyProvider initialCurrency={currency} initialFx={fx}>
            <SkipLink />
            <ContactBar />
            <SiteHeader />
            <InstallAppBar />
            <main id="main-content">{children}</main>
            <SiteFooter />
            <VoiceGuide />
            <SpeedInsights />
          </CurrencyProvider>
        </I18nProvider>
      </body>
    </html>
  );
}
